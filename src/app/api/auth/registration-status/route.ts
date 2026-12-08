import { NextResponse } from 'next/server';
import { isRegistrationEnabled } from '@/lib/db';

export async function GET() {
  return NextResponse.json({ registration_enabled: isRegistrationEnabled() });
}
