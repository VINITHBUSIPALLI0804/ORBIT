'use client';

import { useCallback } from 'react';
import { usePathname } from 'next/navigation';

export function useLogAction() {
  const pathname = usePathname();

  const log = useCallback(
    async (action: string, entityType: string, entityId?: string, entityName?: string, details?: Record<string, unknown>) => {
      try {
        await fetch('/api/log', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action, entityType, entityId, entityName, details, page: pathname }),
        });
      } catch {
        // Silent fail
      }
    },
    [pathname],
  );

  return log;
}
