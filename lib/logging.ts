import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';

export async function logPageView(userId: string | null, page: string, referrer?: string) {
  try {
    await prisma.pageView.create({
      data: { userId, page, referrer },
    });
  } catch {
    // Silent fail — logging should not break the app
  }
}

export async function logScenarioRun(
  userId: string,
  data: {
    scenarioId: string;
    scenarioLabel: string;
    durationDays: number;
    freightIndex?: number;
    warRiskPct?: number;
    altSupplierPct?: number;
    demandDeltaPct?: number;
    ociScore?: number;
    daysToBreach?: number;
    coveragePct?: number;
    shortfallKbd?: number;
    routeCount?: number;
    facilityCount?: number;
  },
) {
  try {
    await prisma.scenarioRun.create({ data: { userId, ...data } });
  } catch {
    // Silent fail
  }
}

export async function logMapInteraction(
  userId: string,
  action: string,
  entityType: string,
  entityId?: string,
  entityName?: string,
  details?: Record<string, unknown>,
  page?: string,
) {
  try {
    await prisma.mapInteraction.create({
      data: {
        userId,
        action,
        entityType,
        entityId,
        entityName,
        details: (details ?? {}) as Prisma.InputJsonValue,
        page,
      },
    });
  } catch {
    // Silent fail
  }
}

export async function logAudit(
  userId: string | null,
  action: string,
  entity: string,
  entityId?: string,
  before?: Record<string, unknown>,
  after?: Record<string, unknown>,
  ip?: string,
  userAgent?: string,
) {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        action,
        entity,
        entityId,
        before: (before ?? {}) as Prisma.InputJsonValue,
        after: (after ?? {}) as Prisma.InputJsonValue,
        ip,
        userAgent,
      },
    });
  } catch {
    // Silent fail
  }
}
