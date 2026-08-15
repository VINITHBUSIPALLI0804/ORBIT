import type { Metadata } from 'next';
import ContinuityLedger from '@/components/orbit/ContinuityLedger';

export const metadata: Metadata = {
  title: 'ORBIT · Continuity Ledger',
  description:
    'What was decided, why, and under which assumptions — the accountability layer of ORBIT.',
};

export default function LedgerPage() {
  return <ContinuityLedger />;
}
