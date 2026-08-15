import type { Metadata } from 'next';
import DecisionEngine from '@/components/orbit/DecisionEngine';

export const metadata: Metadata = {
  title: 'ORBIT · Decision Engine',
  description: 'Recommend, amend, re-solve, decide.',
};

export default function DecidePage() {
  return <DecisionEngine />;
}
