import type { Metadata } from 'next';
import NetworkExposure from '@/components/orbit/NetworkExposure';

export const metadata: Metadata = {
  title: 'ORBIT · Network & Exposure',
  description: 'Where the dependency sits, who creates it, and what cannot be substituted.',
};

export default function NetworkPage() {
  return <NetworkExposure />;
}
