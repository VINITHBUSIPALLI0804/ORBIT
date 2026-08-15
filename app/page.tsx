import type { Metadata } from 'next';
import HomeThesis from '@/components/orbit/HomeThesis';

export const metadata: Metadata = {
  title: 'ORBIT — Energy Continuity Decision System',
  description:
    'When Hormuz closes, the clock starts. ORBIT models the physical gap between disrupted supply and replacement cargo, identifies the first point of failure, and lets decision-makers test the response before approving it.',
};

export default function Home() {
  return <HomeThesis />;
}
