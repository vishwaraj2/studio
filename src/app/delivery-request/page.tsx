import { AppLayout } from '@/components/app-layout';
import { DeliveryRequestForm } from '@/components/delivery-request-form';

export default function DeliveryRequestPage() {
  return (
    <AppLayout>
      <div className="flex w-full justify-center">
        <DeliveryRequestForm />
      </div>
    </AppLayout>
  );
}
