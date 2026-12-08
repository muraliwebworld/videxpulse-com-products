import { NextResponse } from 'next/server';
import { getDB } from '@/lib/db';

export async function GET() {
  try {
    getDB();
    return NextResponse.json({
      status: 'ok',
      service: 'videxpulse.com',
      adminConfigured: Boolean(process.env.ADMIN_EMAIL?.trim() && process.env.ADMIN_PASSWORD),
    });
  } catch (err) {
    return NextResponse.json({ status: 'error', error: String(err) }, { status: 500 });
  }
}
