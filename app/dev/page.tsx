import SolverDebug from '@/components/dev/SolverDebug';
import network from '@/data/network';

export const metadata = {
  title: 'ORBIT · Solver verification',
};

export default function DevPage() {
  return <SolverDebug network={network} />;
}
