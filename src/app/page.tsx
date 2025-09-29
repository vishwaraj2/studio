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
        <div className="mt-6 flex justify-center gap-4">
          <Button asChild>
            <Link href="/login">User Login</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/admin/login">Admin Login</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
