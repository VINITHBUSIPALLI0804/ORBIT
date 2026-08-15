import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { logMapInteraction } from '@/lib/logging';

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: true });
  }

  try {
    const body = await request.json();
    await logMapInteraction(
      user.id,
      body.action,
      body.entityType,
      body.entityId,
      body.entityName,
      body.details,
      body.page,
    );
  } catch {
    // Silent fail
  }

  return NextResponse.json({ ok: true });
}
