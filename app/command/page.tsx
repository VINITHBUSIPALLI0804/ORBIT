import type { Metadata } from 'next';
import CommandCenter from '@/components/orbit/CommandCenter';

export const metadata: Metadata = {
  title: 'ORBIT · Command Center',
  description:
    'Where the network stands right now — the executive operating view of ORBIT.',
};

export default function CommandPage() {
  return <CommandCenter />;
}
