import crypto from 'node:crypto';
import type { NextRequest } from 'next/server';

export function getWebAuthnRp(req: NextRequest) {
  const hostHeader =
    req.headers.get('x-forwarded-host')?.split(',')[0].trim() ||
    req.headers.get('host') ||
    req.nextUrl.host;
  const proto =
    req.headers.get('x-forwarded-proto')?.split(',')[0].trim() ||
    req.nextUrl.protocol.replace(':', '') ||
    'https';
  const rpId = hostHeader.split(':')[0].toLowerCase();
  const origin = `${proto}://${hostHeader}`;
  return { rpId, origin };
}

function decodeCbor(buffer: Buffer): unknown {
  let offset = 0;

  function readUint(additional: number): number {
    if (additional < 24) return additional;
    if (additional === 24) {
      const v = buffer.readUInt8(offset);
      offset += 1;
      return v;
    }
    if (additional === 25) {
      const v = buffer.readUInt16BE(offset);
      offset += 2;
      return v;
    }
    if (additional === 26) {
      const v = buffer.readUInt32BE(offset);
      offset += 4;
      return v;
    }
    if (additional === 27) {
      const v = Number(buffer.readBigUInt64BE(offset));
      offset += 8;
      return v;
    }
    throw new Error(`Unsupported CBOR length: ${additional}`);
  }

  function readValue(): unknown {
    if (offset >= buffer.length) {
      throw new Error('Unexpected end of CBOR input.');
    }
    const initial = buffer[offset];
    offset += 1;
    const major = initial >>> 5;
    const additional = initial & 0x1f;

    if (major === 0) return readUint(additional);
    if (major === 1) return -1 - readUint(additional);
    if (major === 2) {
      const len = readUint(additional);
      const slice = buffer.subarray(offset, offset + len);
      offset += len;
      return Buffer.from(slice);
    }
    if (major === 3) {
      const len = readUint(additional);
      const slice = buffer.subarray(offset, offset + len);
      offset += len;
      return slice.toString('utf8');
    }
    if (major === 4) {
      const len = readUint(additional);
      const arr: unknown[] = [];
      for (let i = 0; i < len; i += 1) arr.push(readValue());
      return arr;
    }
    if (major === 5) {
      const len = readUint(additional);
      const map = new Map<unknown, unknown>();
      for (let i = 0; i < len; i += 1) {
        const k = readValue();
        const v = readValue();
        map.set(k, v);
      }
      return map;
    }
    if (major === 7) {
      if (additional === 20) return false;
      if (additional === 21) return true;
      if (additional === 22) return null;
      if (additional === 23) return undefined;
    }
    throw new Error(`Unsupported CBOR major type: ${major}`);
  }

  return readValue();
}

function coseKeyToPem(coseMap: Map<unknown, unknown>): string {
  const kty = coseMap.get(1);
  if (kty === 2) {
    const crv = coseMap.get(-1);
    if (crv !== 1) throw new Error(`Unsupported EC2 curve: ${String(crv)}`);
    const x = coseMap.get(-2) as Buffer;
    const y = coseMap.get(-3) as Buffer;
    const jwk = {
      kty: 'EC',
      crv: 'P-256',
      x: Buffer.from(x).toString('base64url'),
      y: Buffer.from(y).toString('base64url'),
    };
    return crypto.createPublicKey({ key: jwk, format: 'jwk' }).export({ type: 'spki', format: 'pem' }).toString();
  }
  if (kty === 3) {
    const n = coseMap.get(-1) as Buffer;
    const e = coseMap.get(-2) as Buffer;
    const jwk = {
      kty: 'RSA',
      n: Buffer.from(n).toString('base64url'),
      e: Buffer.from(e).toString('base64url'),
    };
    return crypto.createPublicKey({ key: jwk, format: 'jwk' }).export({ type: 'spki', format: 'pem' }).toString();
  }
  throw new Error(`Unsupported COSE key type: ${String(kty)}`);
}

function parseClientData(
  clientDataB64Url: string,
  expectedType: string,
  expectedChallenge: string,
  expectedOrigin: string
) {
  const rawJson = Buffer.from(String(clientDataB64Url || ''), 'base64url').toString('utf8');
  const clientData = JSON.parse(rawJson) as { type: string; challenge: string; origin: string };
  if (clientData.type !== expectedType) {
    throw new Error(`Invalid WebAuthn type: ${clientData.type}`);
  }
  if (clientData.challenge !== expectedChallenge) {
    throw new Error('WebAuthn challenge mismatch.');
  }
  if (expectedOrigin && clientData.origin !== expectedOrigin) {
    throw new Error(`WebAuthn origin mismatch: ${clientData.origin}`);
  }
  return clientData;
}

function verifyRpIdHash(authData: Buffer, expectedRpId: string | string[]) {
  const rpIdHash = authData.subarray(0, 32);
  const candidates = Array.isArray(expectedRpId) ? expectedRpId : [expectedRpId];
  const matched = candidates.some((candidate) => {
    const expectedHash = crypto.createHash('sha256').update(String(candidate)).digest();
    return crypto.timingSafeEqual(rpIdHash, expectedHash);
  });
  if (!matched) {
    throw new Error('WebAuthn RP ID hash mismatch.');
  }
}

export interface RegistrationCredentialPayload {
  id: string;
  rawId?: string;
  type: string;
  response: {
    clientDataJSON: string;
    attestationObject: string;
    transports?: string[];
  };
}

export interface AuthenticationCredentialPayload {
  id: string;
  rawId?: string;
  type: string;
  response: {
    clientDataJSON: string;
    authenticatorData: string;
    signature: string;
    userHandle?: string | null;
  };
}

export function verifyRegistrationResponse({
  credential,
  expectedChallenge,
  expectedOrigin,
  expectedRpId,
}: {
  credential: RegistrationCredentialPayload;
  expectedChallenge: string;
  expectedOrigin: string;
  expectedRpId: string | string[];
}) {
  if (!credential?.response?.clientDataJSON || !credential?.response?.attestationObject) {
    throw new Error('Incomplete WebAuthn registration credential.');
  }

  parseClientData(credential.response.clientDataJSON, 'webauthn.create', expectedChallenge, expectedOrigin);

  const attestationBuffer = Buffer.from(credential.response.attestationObject, 'base64url');
  const attestation = decodeCbor(attestationBuffer) as Map<unknown, unknown>;
  const authData = attestation.get('authData') as Buffer;
  if (!Buffer.isBuffer(authData) || authData.length < 55) {
    throw new Error('Invalid WebAuthn authenticator data.');
  }

  verifyRpIdHash(authData, expectedRpId);
  const flags = authData[32];
  const userPresent = Boolean(flags & 0x01);
  const attestedCredentialData = Boolean(flags & 0x40);
  if (!userPresent || !attestedCredentialData) {
    throw new Error('WebAuthn registration missing user presence or credential data.');
  }

  const counter = authData.readUInt32BE(33);
  const credIdLen = authData.readUInt16BE(53);
  const credentialIdBuf = authData.subarray(55, 55 + credIdLen);
  const coseKeyBuf = authData.subarray(55 + credIdLen);
  const coseMap = decodeCbor(coseKeyBuf) as Map<unknown, unknown>;
  const publicKeyPem = coseKeyToPem(coseMap);

  return {
    credentialId: credentialIdBuf.toString('base64url'),
    publicKeyPem,
    counter,
    transports: Array.isArray(credential.response.transports) ? credential.response.transports : [],
  };
}

export function verifyAuthenticationResponse({
  credential,
  expectedChallenge,
  expectedOrigin,
  expectedRpId,
  publicKeyPem,
  prevCounter = 0,
}: {
  credential: AuthenticationCredentialPayload;
  expectedChallenge: string;
  expectedOrigin: string;
  expectedRpId: string | string[];
  publicKeyPem: string;
  prevCounter?: number;
}) {
  if (!credential?.response?.clientDataJSON || !credential?.response?.authenticatorData || !credential?.response?.signature) {
    throw new Error('Incomplete WebAuthn assertion credential.');
  }

  const clientDataBuf = Buffer.from(credential.response.clientDataJSON, 'base64url');
  parseClientData(credential.response.clientDataJSON, 'webauthn.get', expectedChallenge, expectedOrigin);

  const authData = Buffer.from(credential.response.authenticatorData, 'base64url');
  if (authData.length < 37) {
    throw new Error('Invalid WebAuthn authenticatorData.');
  }

  verifyRpIdHash(authData, expectedRpId);
  const flags = authData[32];
  if (!(flags & 0x01)) {
    throw new Error('WebAuthn user presence flag not set.');
  }

  const counter = authData.readUInt32BE(33);
  const clientDataHash = crypto.createHash('sha256').update(clientDataBuf).digest();
  const signedData = Buffer.concat([authData, clientDataHash]);
  const signature = Buffer.from(credential.response.signature, 'base64url');

  const ok = crypto.verify('sha256', signedData, publicKeyPem, signature);
  if (!ok) {
    throw new Error('Invalid passkey signature.');
  }

  if (prevCounter > 0 && counter > 0 && counter <= prevCounter) {
    throw new Error('Passkey counter regression detected.');
  }

  return { counter };
}
