
'use client';

import { useState, useTransition } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, LogIn, Mail, Shield } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Alert, AlertDescription } from '@/components/ui/alert';
import Link from 'next/link';

type LoginStep = 'email' | 'password';

export default function LoginPage() {
  const [step, setStep] = useState<LoginStep>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const router = useRouter();

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(() => {
      // In a real app, you'd trigger an email sending service here.
      if (email) {
        toast({
          title: 'Check your inbox',
          description: 'A password has been sent to your email address.',
        });
        setStep('password');
      } else {
        toast({
          variant: 'destructive',
          title: 'Email Required',
          description: 'Please enter your email address.',
        });
      }
    });
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(() => {
      // For this demo, we'll simulate a successful login with any password.
      if (password) {
        toast({
          title: 'Login Successful',
          description: 'Redirecting to the dashboard...',
        });
        // Redirect to the dashboard page after a short delay
        setTimeout(() => router.push('/dashboard'), 1000);
      } else {
        toast({
          variant: 'destructive',
          title: 'Login Failed',
          description: 'Please enter the password from your email.',
        });
      }
    });
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle>Welcome</CardTitle>
          <CardDescription>
            {step === 'email'
              ? 'Enter your email to receive a login password'
              : 'Enter the password sent to your email'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {step === 'email' ? (
            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="medic@dronemed.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isPending}
                />
              </div>
              <Button type="submit" className="w-full" disabled={isPending}>
                {isPending ? <Loader2 className="animate-spin" /> : <Mail />}
                Send Password
              </Button>
            </form>
          ) : (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email-display">Email</Label>
                <Input
                  id="email-display"
                  type="email"
                  value={email}
                  disabled
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoFocus
                  disabled={isPending}
                />
              </div>
               <Alert>
                <Mail className="h-4 w-4" />
                <AlertDescription>
                  We've sent a password to your email.
                </AlertDescription>
              </Alert>
              <Button type="submit" className="w-full" disabled={isPending}>
                {isPending ? <Loader2 className="animate-spin" /> : <LogIn />}
                Login
              </Button>
              <Button variant="link" size="sm" className="w-full" onClick={() => setStep('email')} disabled={isPending}>
                Use a different email
              </Button>
            </form>
          )}
          <div className="mt-4 text-center text-sm">
            <Link href="/admin/login" className="text-muted-foreground hover:text-primary flex items-center justify-center gap-2">
              <Shield className="size-4" />
              Admin Login
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
