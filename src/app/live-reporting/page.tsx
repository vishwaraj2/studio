import { AppLayout } from '@/components/app-layout';
import { LiveReportingClient } from '@/components/live-reporting-client';

export default function LiveReportingPage() {
  return (
    <AppLayout>
      <div className="flex w-full justify-center">
        <LiveReportingClient />
      </div>
    </AppLayout>
  );
}
