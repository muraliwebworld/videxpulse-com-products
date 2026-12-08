import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const SESSION_COOKIE = 'videxpulse_session';

let cachedSecret: Uint8Array | null = null;

function getSecretKey(): Uint8Array {
  if (cachedSecret) return cachedSecret;
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length > 0) {
    cachedSecret = new TextEncoder().encode(process.env.JWT_SECRET.trim());
    return cachedSecret;
  }
  const dataDir = process.env.DATA_DIR || path.join(process.cwd(), 'data');
  const secretFile = path.join(dataDir, '.jwt_secret');
  fs.mkdirSync(dataDir, { recursive: true });
  let hex = '';
  if (fs.existsSync(secretFile)) {
    hex = fs.readFileSync(secretFile, 'utf8').trim();
  }
  if (!hex) {
    hex = crypto.randomBytes(32).toString('hex');
    fs.writeFileSync(secretFile, hex, { mode: 0o600 });
  }
  cachedSecret = new TextEncoder().encode(hex);
  return cachedSecret;
}

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'admin';
}

export async function signSession(user: SessionUser): Promise<string> {
  return new SignJWT({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getSecretKey());
}

export async function verifySession(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return {
      id: Number(payload.id),
      name: String(payload.name),
      email: String(payload.email),
      role: payload.role === 'admin' ? 'admin' : 'user',
    };
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySession(token);
}
