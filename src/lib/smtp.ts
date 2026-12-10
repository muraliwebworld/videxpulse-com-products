import net from 'node:net';
import tls from 'node:tls';

export interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
}

export function getSmtpConfig(env = process.env): SmtpConfig {
  const host = String(env.SMTP_HOST || '').trim();
  const port = Number(env.SMTP_PORT || 587);
  const secure = String(env.SMTP_SECURE || '').toLowerCase() === 'true' || port === 465;
  const user = String(env.SMTP_USER || '').trim();
  const pass = String(env.SMTP_PASSWORD || env.SMTP_PASS || '').trim();
  const from = String(env.SMTP_FROM || user || 'noreply@videxpulse.com').trim();
  return { host, port, secure, user, pass, from };
}

export function isSmtpConfigured(env = process.env): boolean {
  const cfg = getSmtpConfig(env);
  return Boolean(cfg.host && cfg.port);
}

function readSmtpResponse(socket: net.Socket | tls.TLSSocket): Promise<{ code: number; text: string }> {
  return new Promise((resolve, reject) => {
    let buffer = '';

    function cleanup() {
      socket.removeListener('data', onData);
      socket.removeListener('error', onError);
      socket.removeListener('close', onClose);
    }

    function onError(err: Error) {
      cleanup();
      reject(err);
    }

    function onClose() {
      cleanup();
      reject(new Error('SMTP connection closed unexpectedly.'));
    }

    function onData(chunk: Buffer) {
      buffer += chunk.toString('utf8');
      const lines = buffer.split(/\r?\n/);
      const completeLines = lines.slice(0, -1);
      for (let i = completeLines.length - 1; i >= 0; i -= 1) {
        const line = completeLines[i];
        if (/^\d{3} /.test(line)) {
          cleanup();
          resolve({
            code: Number(line.slice(0, 3)),
            text: completeLines.join('\n'),
          });
          return;
        }
      }
    }

    socket.on('data', onData);
    socket.on('error', onError);
    socket.on('close', onClose);
  });
}

async function sendSmtpCommand(
  socket: net.Socket | tls.TLSSocket,
  command: string | null,
  expectedCodes: number[]
) {
  if (command !== null) {
    socket.write(`${command}\r\n`);
  }
  const res = await readSmtpResponse(socket);
  if (!expectedCodes.includes(res.code)) {
    throw new Error(`SMTP error (${res.code}): ${res.text}`);
  }
  return res;
}

function upgradeToTls(socket: net.Socket, host: string): Promise<tls.TLSSocket> {
  return new Promise((resolve, reject) => {
    const tlsSocket = tls.connect(
      {
        socket,
        servername: host,
        rejectUnauthorized: true,
      },
      () => resolve(tlsSocket)
    );
    tlsSocket.once('error', reject);
  });
}

function connectSocket(cfg: SmtpConfig): Promise<net.Socket | tls.TLSSocket> {
  return new Promise((resolve, reject) => {
    const options = { host: cfg.host, port: cfg.port };
    const socket = cfg.secure
      ? tls.connect({ ...options, servername: cfg.host, rejectUnauthorized: true }, () =>
          resolve(socket)
        )
      : net.connect(options, () => resolve(socket));
    socket.setTimeout(15000, () => {
      socket.destroy(new Error('SMTP connection timed out.'));
    });
    socket.once('error', reject);
  });
}

export async function sendSmtpEmail({
  to,
  subject,
  text,
  html,
}: {
  to: string;
  subject: string;
  text: string;
  html?: string;
}) {
  const cfg = getSmtpConfig();
  if (!cfg.host) {
    throw new Error('SMTP is not configured (SMTP_HOST is missing).');
  }

  let socket = await connectSocket(cfg);
  try {
    await sendSmtpCommand(socket, null, [220]);
    const ehloHost = cfg.from.split('@')[1] || 'videxpulse.com';
    const ehlo = await sendSmtpCommand(socket, `EHLO ${ehloHost}`, [250]);

    if (!cfg.secure && /STARTTLS/i.test(ehlo.text) && socket instanceof net.Socket) {
      await sendSmtpCommand(socket, 'STARTTLS', [220]);
      socket = await upgradeToTls(socket, cfg.host);
      await sendSmtpCommand(socket, `EHLO ${ehloHost}`, [250]);
    }

    if (cfg.user && cfg.pass) {
      await sendSmtpCommand(socket, 'AUTH LOGIN', [334]);
      await sendSmtpCommand(socket, Buffer.from(cfg.user, 'utf8').toString('base64'), [334]);
      await sendSmtpCommand(socket, Buffer.from(cfg.pass, 'utf8').toString('base64'), [235]);
    }

    const fromAddr = cfg.from.match(/<([^>]+)>/)?.[1] || cfg.from;
    await sendSmtpCommand(socket, `MAIL FROM:<${fromAddr}>`, [250]);
    await sendSmtpCommand(socket, `RCPT TO:<${to}>`, [250, 251]);
    await sendSmtpCommand(socket, 'DATA', [354]);

    const boundary = `videxpulse_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    const safeSubject = String(subject || '').replace(/[\r\n]+/g, ' ').trim();
    const mimeLines = [
      `From: ${cfg.from}`,
      `To: <${to}>`,
      `Subject: ${safeSubject}`,
      `Date: ${new Date().toUTCString()}`,
      'MIME-Version: 1.0',
      `Content-Type: multipart/alternative; boundary="${boundary}"`,
      '',
      `--${boundary}`,
      'Content-Type: text/plain; charset=UTF-8',
      'Content-Transfer-Encoding: 8bit',
      '',
      String(text || ''),
      '',
      `--${boundary}`,
      'Content-Type: text/html; charset=UTF-8',
      'Content-Transfer-Encoding: 8bit',
      '',
      String(html || text || ''),
      '',
      `--${boundary}--`,
      '.',
    ].join('\r\n');

    await sendSmtpCommand(socket, mimeLines, [250]);
    await sendSmtpCommand(socket, 'QUIT', [221]).catch(() => {});
  } finally {
    socket.destroy();
  }
}
