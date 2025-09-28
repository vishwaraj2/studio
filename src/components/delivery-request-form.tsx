'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Loader2, MapPin, Send } from 'lucide-react';
import { useEffect, useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { submitDeliveryRequest } from '@/app/delivery-request/actions';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

const formSchema = z.object({
  payload: z.string().min(10, {
    message: 'Please provide a detailed description (at least 10 characters).',
  }),
  lat: z.number(),
  lng: z.number(),
});

type FormValues = z.infer<typeof formSchema>;

type LocationState = {
  coords: { latitude: number; longitude: number } | null;
  error: string | null;
  loading: boolean;
};

export function DeliveryRequestForm() {
  const [location, setLocation] = useState<LocationState>({
    coords: null,
    error: null,
    loading: true,
  });
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      payload: '',
      lat: 0,
      lng: 0,
    },
  });

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocation({ coords: null, error: 'Geolocation is not supported by your browser.', loading: false });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setLocation({ coords: { latitude, longitude }, error: null, loading: false });
        form.setValue('lat', latitude);
        form.setValue('lng', longitude);
      },
      (error) => {
        setLocation({ coords: null, error: `Error: ${error.message}. Please enable location services.`, loading: false });
      }
    );
  }, [form]);
  
  const onSubmit = (values: FormValues) => {
    const formData = new FormData();
    formData.append('payload', values.payload);
    formData.append('lat', values.lat.toString());
    formData.append('lng', values.lng.toString());

    startTransition(async () => {
      const result = await submitDeliveryRequest(formData);

      if (result.success) {
        toast({
          title: '✅ Request Submitted!',
          description: `AI Assessment: ${result.isUrgent ? 'Urgent' : 'Normal'}. Reason: ${result.reason}`,
        });
        form.reset();
      } else {
        const errorMessage = result.error?._errors?.join(', ') || 'Submission failed. Please try again.';
        toast({
          variant: 'destructive',
          title: '❌ Submission Error',
          description: errorMessage,
        });
      }
    });
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>New Delivery Request</CardTitle>
        <CardDescription>Fill out the details below. Your location will be automatically detected.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="payload"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Payload Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., 'Emergency first-aid kit with defibrillator' or 'Box of 50 plasma units, Type O-negative'"
                      className="min-h-[120px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormItem>
              <FormLabel>Your Location</FormLabel>
              <div className="flex items-center gap-3 rounded-md border p-3 bg-secondary">
                {location.loading && <><Loader2 className="size-5 animate-spin text-muted-foreground" /> <span className="text-muted-foreground">Fetching location...</span></>}
                {location.error && <><AlertCircle className="size-5 text-destructive" /> <span className="text-destructive text-sm">{location.error}</span></>}
                {location.coords && <><MapPin className="size-5 text-primary" /> <span className="font-code text-sm">{`${location.coords.latitude.toFixed(5)}, ${location.coords.longitude.toFixed(5)}`}</span></>}
              </div>
            </FormItem>

            {form.formState.isDirty && !location.coords && !location.loading && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Location Required</AlertTitle>
                <AlertDescription>
                  Cannot submit a request without your location. Please enable location services for this site.
                </AlertDescription>
              </Alert>
            )}

            <Button type="submit" className="w-full" disabled={isPending || !location.coords}>
              {isPending ? <Loader2 className="animate-spin" /> : <Send />}
              Send Delivery Request
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
