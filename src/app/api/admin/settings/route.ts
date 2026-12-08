import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { isRegistrationEnabled, setRegistrationEnabled } from '@/lib/db';

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }
  return NextResponse.json({ registration_enabled: isRegistrationEnabled() });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }
  const { registration_enabled } = await req.json();
  const enabled = Boolean(registration_enabled);
  setRegistrationEnabled(enabled);
  return NextResponse.json({ registration_enabled: enabled });
}
