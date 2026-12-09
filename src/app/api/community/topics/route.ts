import { NextResponse } from 'next/server';
import { listActiveForumTopics } from '@/lib/community-queries';

export async function GET() {
  return NextResponse.json({ topics: listActiveForumTopics() });
}
