import { AppLayout } from '@/components/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PackagePlus, Video } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  return (
    <AppLayout>
      <div className="flex flex-col gap-4">
        <h1 className="font-headline text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome to DroneMed Assistance. Get started by creating a new delivery request or filing a live report.
        </p>
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <PackagePlus className="size-6 text-primary" />
                New Delivery Request
              </CardTitle>
              <CardDescription>
                Request urgent medical supplies to your current location. Our AI will assess the urgency.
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
                <Video className="size-6 text-primary" />
                Live Reporting
              </CardTitle>
              <CardDescription>
                Record and upload a live video report from the field to provide situational awareness.
              </CardDescription>
            </CardHeader>
            <CardContent className="mt-auto flex pt-0">
              <Button asChild className="w-full">
                <Link href="/live-reporting">Start Report</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
