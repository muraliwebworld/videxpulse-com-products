import { NextResponse } from 'next/server';

export async function GET() {
  const apiKey = String(process.env.FIREBASE_API_KEY || '').trim();
  const authDomain = String(process.env.FIREBASE_AUTH_DOMAIN || '').trim();
  const projectId = String(process.env.FIREBASE_PROJECT_ID || '').trim();
  const appId = String(process.env.FIREBASE_APP_ID || '').trim();
  const messagingSenderId = String(process.env.FIREBASE_MESSAGING_SENDER_ID || '').trim();

  const enabled = Boolean(apiKey && authDomain && projectId && appId);

  return NextResponse.json({
    enabled,
    firebase: enabled
      ? { apiKey, authDomain, projectId, appId, messagingSenderId }
      : null,
  });
}
