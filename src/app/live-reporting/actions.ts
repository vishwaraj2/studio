'use server';

import { countHumansInImage } from '@/ai/flows/count-humans';

export async function getHumanCount(imageDataUri: string) {
  try {
    const result = await countHumansInImage({ imageDataUri });
    return { success: true, count: result.humanCount };
  } catch (error) {
    console.error('Error getting human count:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred.';
    return { success: false, error: errorMessage };
  }
}
