import { AdminLayout } from '@/components/admin-layout';
import { LiveCameraView } from '@/components/live-camera-view';

export default function AdminLiveViewPage() {
  return (
    <AdminLayout>
      <div className="h-full w-full">
        <LiveCameraView />
      </div>
    </AdminLayout>
  );
}
