'use server';

/**
 * @fileOverview A delivery request urgency assessment AI agent.
 *
 * - assessDeliveryRequestUrgency - A function that handles the delivery request urgency assessment process.
 * - AssessDeliveryRequestUrgencyInput - The input type for the assessDeliveryRequestUrgency function.
 * - AssessDeliveryRequestUrgencyOutput - The return type for the assessDeliveryRequestUrgency function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AssessDeliveryRequestUrgencyInputSchema = z.object({
  payload: z.string().describe('The description of the payload to be delivered.'),
  lat: z.number().describe('The latitude of the delivery location.'),
  lng: z.number().describe('The longitude of the delivery location.'),
});
export type AssessDeliveryRequestUrgencyInput = z.infer<
  typeof AssessDeliveryRequestUrgencyInputSchema
>;

const AssessDeliveryRequestUrgencyOutputSchema = z.object({
  isUrgent: z.boolean().describe('Whether the delivery request is urgent.'),
  reason: z.string().describe('The reason for the urgency assessment.'),
});
export type AssessDeliveryRequestUrgencyOutput = z.infer<
  typeof AssessDeliveryRequestUrgencyOutputSchema
>;

export async function assessDeliveryRequestUrgency(
  input: AssessDeliveryRequestUrgencyInput
): Promise<AssessDeliveryRequestUrgencyOutput> {
  return assessDeliveryRequestUrgencyFlow(input);
}

const prompt = ai.definePrompt({
  name: 'assessDeliveryRequestUrgencyPrompt',
  input: {schema: AssessDeliveryRequestUrgencyInputSchema},
  output: {schema: AssessDeliveryRequestUrgencyOutputSchema},
  prompt: `You are an expert in assessing the urgency of delivery requests for medical supplies.

  Based on the payload description, location (latitude: {{{lat}}}, longitude: {{{lng}}}), and any other relevant information, determine if the delivery request is urgent.

  Return a boolean value for isUrgent and a brief explanation for your assessment in the reason field.

  Consider factors such as the nature of the payload, the location, and the potential impact of delay.
  `,
});

const assessDeliveryRequestUrgencyFlow = ai.defineFlow(
  {
    name: 'assessDeliveryRequestUrgencyFlow',
    inputSchema: AssessDeliveryRequestUrgencyInputSchema,
    outputSchema: AssessDeliveryRequestUrgencyOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
