-- AlterTable: Decision table - convert String columns to Json/Text
ALTER TABLE `decision`
  MODIFY `rationale` TEXT NOT NULL,
  MODIFY `frozenAssumptions` JSON NOT NULL,
  MODIFY `actionsSnapshot` JSON NOT NULL;

-- AlterTable: MapInteraction table - convert details to Json
ALTER TABLE `mapinteraction`
  MODIFY `details` JSON NOT NULL;

-- AlterTable: AuditLog table - convert before/after to Json
ALTER TABLE `auditlog`
  MODIFY `before` JSON NOT NULL,
  MODIFY `after` JSON NOT NULL;
