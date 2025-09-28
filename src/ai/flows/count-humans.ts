'use server';

/**
 * @fileOverview An AI flow to count humans in an image.
 *
 * - countHumansInImage - A function that takes an image and returns the number of humans.
 * - CountHumansInput - The input type for the countHumansInImage function.
 * - CountHumansOutput - The return type for the countHumansInImage function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const CountHumansInputSchema = z.object({
  imageDataUri: z
    .string()
    .describe(
      "A photo of a scene, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type CountHumansInput = z.infer<typeof CountHumansInputSchema>;

const CountHumansOutputSchema = z.object({
  humanCount: z.number().describe('The number of humans detected in the image.'),
});
export type CountHumansOutput = z.infer<typeof CountHumansOutputSchema>;

export async function countHumansInImage(
  input: CountHumansInput
): Promise<CountHumansOutput> {
  return countHumansFlow(input);
}

const prompt = ai.definePrompt({
  name: 'countHumansPrompt',
  input: { schema: CountHumansInputSchema },
  output: { schema: CountHumansOutputSchema },
  prompt: `You are an expert in analyzing images to detect humans.
  
  Analyze the provided image and count how many humans are visible. People who are partially obscured should still be counted if they are reasonably identifiable as a person.
  
  Return only the total count of humans in the 'humanCount' field.
  
  Image: {{media url=imageDataUri}}`,
});

const countHumansFlow = ai.defineFlow(
  {
    name: 'countHumansFlow',
    inputSchema: CountHumansInputSchema,
    outputSchema: CountHumansOutputSchema,
  },
  async input => {
    const { output } = await prompt(input);
    return output!;
  }
);
