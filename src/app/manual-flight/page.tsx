import { AppLayout } from '@/components/app-layout';
import { ManualFlightControl } from '@/components/manual-flight-control';

export default function ManualFlightPage() {
  return (
    <AppLayout>
      <div className="w-full h-full">
        <ManualFlightControl />
      </div>
    </AppLayout>
  );
}
