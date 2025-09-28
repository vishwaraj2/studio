import { AppLayout } from '@/components/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Plane, Send, Video } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  return (
    <AppLayout>
      <div className="flex flex-col gap-4">
        <h1 className="font-headline text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome to DroneMed Assistance. Select an action below.
        </p>
        <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3">
          <Card className="flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Video className="size-6 text-primary" />
                Live Reporting
              </CardTitle>
              <CardDescription>
                View the drone's live video feed and automated analysis of the situation on the ground.
              </CardDescription>
            </CardHeader>
            <CardContent className="mt-auto flex pt-0">
              <Button asChild className="w-full">
                <Link href="/live-reporting">View Live Feed</Link>
              </Button>
            </CardContent>
          </Card>
          <Card className="flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Send className="size-6 text-primary" />
                New Delivery Request
              </CardTitle>
              <CardDescription>
                Request a drone to deliver medical supplies to your current location.
              </CardDescription>
            </CardHeader>
            <CardContent className="mt-auto flex pt-0">
              <Button asChild className="w-full">
                <Link href="/delivery-request">Create Request</Link>
              </Button>
            </CardContent>
          </Card>
          <Card className="flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Plane className="size-6 text-primary" />
                Manual Flight
              </CardTitle>
              <CardDescription>
                Take direct control of the drone with a manual flight interface.
              </CardDescription>
            </CardHeader>
            <CardContent className="mt-auto flex pt-0">
              <Button asChild className="w-full">
                <Link href="/manual-flight">Fly Manually</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
