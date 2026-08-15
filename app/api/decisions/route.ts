import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decisions = await prisma.decision.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return NextResponse.json({ decisions });
  } catch (e) {
    console.error('[decisions] GET error:', e);
    return NextResponse.json({ error: 'Failed to fetch decisions' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    if (!body.status || !body.scenarioLabel || !body.strategyName) {
      return NextResponse.json(
        { error: 'Missing required fields: status, scenarioLabel, strategyName' },
        { status: 400 },
      );
    }

    const decision = await prisma.decision.create({
      data: {
        userId: user.id,
        status: body.status,
        amended: body.amended ?? false,
        scenarioLabel: body.scenarioLabel,
        strategyName: body.strategyName,
        actionCount: body.actionCount ?? 0,
        projectedBreach: body.projectedBreach ?? null,
        rationale: body.rationale ?? '',
        frozenAssumptions: body.frozenAssumptions ?? [],
        actionsSnapshot: body.actions ?? [],
      },
    });

    return NextResponse.json({ decision }, { status: 201 });
  } catch (e) {
    console.error('[decisions] POST error:', e);
    return NextResponse.json(
      { error: 'Failed to save decision', detail: String(e) },
      { status: 500 },
    );
  }
}
