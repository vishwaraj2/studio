import { AppLayout } from '@/components/app-layout';
import { ManualFlightControl } from '@/components/manual-flight-control';

export default function ManualFlightPage() {
  return (
    <AppLayout>
      <div className="flex w-full h-full justify-center">
        <ManualFlightControl />
      </div>
    </AppLayout>
  );
}
