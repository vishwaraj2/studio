'use server';

/**
 * @fileOverview An AI flow to count humans in an image and provide bounding boxes.
 *
 * - countHumansInImage - A function that takes an image and returns the number of humans and their locations.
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
  humans: z
    .array(
      z.object({
        box: z.object({
          x: z.number().describe('The normalized x-coordinate (0-1) of the top-left corner of the bounding box.'),
          y: z.number().describe('The normalized y-coordinate (0-1) of the top-left corner of the bounding box.'),
          width: z.number().describe('The normalized width (0-1) of the bounding box.'),
          height: z.number().describe('The normalized height (0-1) of the bounding box.'),
        }),
      })
    )
    .describe('A list of detected humans with their bounding boxes.'),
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
  prompt: `You are an expert in analyzing images to detect humans with high accuracy.
  
Analyze the provided image and identify all visible humans. It is critical that you identify people even if they are partially obscured or if only a single body part (like an arm, leg, head, face, or torso) is visible. A visible face should always be identified as a person. Be diligent in finding anyone who could reasonably be identified as a person.
  
For each human you detect, return an object with a 'box' field containing the normalized bounding box coordinates (x, y, width, height), ranging from 0 to 1.
  
Return the results in the 'humans' array. If you find no humans, return an empty array.
  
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
