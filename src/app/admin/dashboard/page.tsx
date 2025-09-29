import { AdminLayout } from '@/components/admin-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { get, getDatabase, ref } from '@/lib/firebase';
import type { DeliveryRequest } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';
import { CheckCircle, Clock, Package, Truck } from 'lucide-react';
import Link from 'next/link';

async function getDeliveryRequests() {
  const db = getDatabase();
  const requestsRef = ref(db, 'delivery_requests');
  const snapshot = await get(requestsRef);
  if (snapshot.exists()) {
    // The mock returns an array, a real Firebase response would be an object
    const data = snapshot.val();
    return Array.isArray(data) ? data.reverse() : Object.values(data).reverse();
  }
  return [];
}


export default async function AdminDashboardPage() {
    const requests: DeliveryRequest[] = await getDeliveryRequests();

    const statusIcons = {
        pending: <Clock className="size-4 text-yellow-500" />,
        'in-progress': <Truck className="size-4 text-blue-500" />,
        delivered: <CheckCircle className="size-4 text-green-500" />,
        cancelled: <CheckCircle className="size-4 text-red-500" />,
    };

    return (
        <AdminLayout>
            <div className="flex flex-col gap-4">
                <h1 className="font-headline text-3xl font-bold tracking-tight">Admin Dashboard</h1>
                <p className="text-muted-foreground">
                    Overview of all drone operations and requests.
                </p>

                <Card>
                    <CardHeader>
                        <CardTitle>Recent Delivery Requests</CardTitle>
                        <CardDescription>A list of the most recent delivery requests.</CardDescription>
                    </CardHeader>
                    <CardContent>
                         <div className="space-y-4">
                            {requests.map((request) => (
                            <div key={request.id} className="flex items-center p-2 rounded-lg hover:bg-secondary">
                                <div className={`mr-4 p-2 rounded-full ${request.isUrgent ? 'bg-red-500/20' : 'bg-gray-500/20'}`}>
                                    <Package className={`size-6 ${request.isUrgent ? 'text-red-500' : 'text-gray-500'}`} />
                                </div>
                                <div className="flex-1">
                                    <p className="font-medium">{request.payload}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {formatDistanceToNow(new Date(request.timestamp), { addSuffix: true })}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2 text-sm capitalize">
                                    {statusIcons[request.status]}
                                    {request.status}
                                </div>
                            </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AdminLayout>
    );
}
