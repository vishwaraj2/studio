import { AppLayout } from '@/components/app-layout';
import { LiveCameraView } from '@/components/live-camera-view';

export default function LiveReportingPage() {
  return (
    <AppLayout>
      <div className="w-full flex justify-center">
        <LiveCameraView />
      </div>
    </AppLayout>
  );
}
