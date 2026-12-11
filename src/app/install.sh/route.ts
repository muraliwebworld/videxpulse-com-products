import { NextResponse } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';
import { BUILDS_DIR } from '@/lib/db';

export async function GET() {
  const installShPath = path.join(BUILDS_DIR, 'install.sh');
  if (!fs.existsSync(installShPath)) {
    return new NextResponse(
      '#!/usr/bin/env bash\necho "install.sh has not been uploaded by the administrator yet." >&2\nexit 1\n',
      {
        status: 404,
        headers: { 'Content-Type': 'text/x-shellscript; charset=utf-8' },
      }
    );
  }

  const content = fs.readFileSync(installShPath, 'utf8');
  return new NextResponse(content, {
    status: 200,
    headers: {
      'Content-Type': 'text/x-shellscript; charset=utf-8',
      'Content-Disposition': 'inline; filename="install.sh"',
      'Cache-Control': 'no-store',
    },
  });
}
