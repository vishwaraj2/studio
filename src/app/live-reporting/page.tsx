import { AppLayout } from '@/components/app-layout';
import { LiveCameraView } from '@/components/live-camera-view';

export default function LiveReportingPage() {
  return (
    <AppLayout>
      <div className="flex flex-col h-full w-full">
        <LiveCameraView />
      </div>
    </AppLayout>
  );
}
