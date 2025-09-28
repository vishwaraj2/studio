'use client';

import { Camera, Loader2, VideoOff } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

type CameraState = {
  hasPermission: boolean | null;
  error: string | null;
};

export function LiveCameraView() {
  const [cameraState, setCameraState] = useState<CameraState>({
    hasPermission: null,
    error: null,
  });

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    async function setupCamera() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraState((prev) => ({ ...prev, hasPermission: false, error: 'Camera access is not supported by your browser.' }));
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setCameraState((prev) => ({ ...prev, hasPermission: true }));
      } catch (err) {
        console.error("Camera permission error:", err);
        setCameraState((prev) => ({ ...prev, hasPermission: false, error: 'Camera access denied. Please enable permissions in your browser settings.' }));
      }
    }
    setupCamera();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const isLoading = cameraState.hasPermission === null;
  const showCamera = cameraState.hasPermission === true;

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Camera /> Live Camera Feed</CardTitle>
        <CardDescription>Displaying the live camera feed from your device. This is a view-only mode.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="aspect-video w-full overflow-hidden rounded-lg border bg-secondary flex items-center justify-center">
          {isLoading && <Loader2 className="size-8 animate-spin text-muted-foreground" />}
          {!isLoading && !showCamera && (
             <div className="text-center text-muted-foreground p-4">
                <VideoOff className="mx-auto mb-2 size-8" />
                <p className="text-sm">{cameraState.error || 'Camera not available.'}</p>
             </div>
          )}
          <video ref={videoRef} autoPlay playsInline muted className={showCamera ? 'h-full w-full object-cover' : 'hidden'} />
        </div>
      </CardContent>
    </Card>
  );
}
