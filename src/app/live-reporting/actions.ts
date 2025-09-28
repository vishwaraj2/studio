'use server';

import { getDatabase, getStorage, push, ref, getDownloadURL, storageRef, uploadBytes } from '@/lib/firebase';
import type { LiveReport } from '@/lib/types';

export async function submitLiveReport(formData: FormData) {
  try {
    const latStr = formData.get('lat') as string;
    const lngStr = formData.get('lng') as string;
    const video = formData.get('video') as File;

    if (!video || latStr === null || lngStr === null) {
      throw new Error("Missing required form data: video, latitude, or longitude.");
    }
    
    const lat = parseFloat(latStr);
    const lng = parseFloat(lngStr);

    if (isNaN(lat) || isNaN(lng)) {
      throw new Error("Invalid latitude or longitude values.");
    }

    // 1. "Upload" video to Storage
    const storage = getStorage();
    const videoPath = `reports/${Date.now()}_${video.name}`;
    const videoStorageRef = storageRef(storage, videoPath);
    await uploadBytes(videoStorageRef, video);

    // 2. Get download URL
    const videoUrl = await getDownloadURL(videoStorageRef);

    // 3. Create metadata and "save" to Database
    const newReport: LiveReport = {
      videoUrl,
      lat,
      lng,
      timestamp: Date.now(),
    };
    
    const db = getDatabase();
    await push(ref(db, 'live_reports'), newReport);

    return { success: true, data: newReport };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred during report submission.';
    console.error('Error submitting live report:', errorMessage);
    return { success: false, error: errorMessage };
  }
}
