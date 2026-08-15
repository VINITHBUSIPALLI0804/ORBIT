import type { Metadata } from 'next';
import ScenarioLab from '@/components/orbit/ScenarioLab';

export const metadata: Metadata = {
  title: 'ORBIT · Scenario Lab',
  description: 'Stress-test the energy network before the disruption stress-tests you.',
};

export default function SimulatePage() {
  return <ScenarioLab />;
}
