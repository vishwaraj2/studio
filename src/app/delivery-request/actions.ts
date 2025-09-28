'use server';

import { assessDeliveryRequestUrgency } from '@/ai/flows/delivery-request-urgency';
import { getDatabase, push, ref } from '@/lib/firebase';
import type { DeliveryRequest } from '@/lib/types';
import { z } from 'zod';

const RequestSchema = z.object({
  payload: z.string().min(10, 'Payload description must be at least 10 characters.'),
  lat: z.number(),
  lng: z.number(),
});

export async function submitDeliveryRequest(formData: FormData) {
  try {
    const parsed = RequestSchema.safeParse({
      payload: formData.get('payload'),
      lat: parseFloat(formData.get('lat') as string),
      lng: parseFloat(formData.get('lng') as string),
    });

    if (!parsed.success) {
      return { success: false, error: parsed.error.flatten().fieldErrors };
    }

    const { payload, lat, lng } = parsed.data;

    // Call GenAI flow to assess urgency
    const urgencyResult = await assessDeliveryRequestUrgency({ payload, lat, lng });

    const newRequest: DeliveryRequest = {
      payload,
      lat,
      lng,
      status: 'pending',
      timestamp: Date.now(),
      isUrgent: urgencyResult.isUrgent,
      urgencyReason: urgencyResult.reason,
    };

    // "Save" to Firebase
    const db = getDatabase();
    await push(ref(db, 'delivery_requests'), newRequest);
    
    return { success: true, isUrgent: urgencyResult.isUrgent, reason: urgencyResult.reason };
  } catch (error) {
    console.error('Error submitting delivery request:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred.';
    return { success: false, error: { _errors: [errorMessage] } };
  }
}
