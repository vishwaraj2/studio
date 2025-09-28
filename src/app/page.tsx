import { AppLayout } from '@/components/app-layout';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tight">DroneMed Assistance</h1>
        <p className="mt-4 text-muted-foreground">
          Autonomous drone-based medical assistance.
        </p>
        <Button asChild className="mt-6">
          <Link href="/login">Login to Dashboard</Link>
        </Button>
      </div>
    </div>
  );
}
