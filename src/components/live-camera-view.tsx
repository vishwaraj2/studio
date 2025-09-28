'use client';

import { getHumanCount } from '@/app/live-reporting/actions';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Camera, Loader2, Scan, Users, VideoOff } from 'lucide-react';
import { useEffect, useRef, useState, useTransition } from 'react';

type CameraState = {
  hasPermission: boolean | null;
  error: string | null;
};

export function LiveCameraView() {
  const [cameraState, setCameraState] = useState<CameraState>({
    hasPermission: null,
    error: null,
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [humanCount, setHumanCount] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    async function setupCamera() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraState({ hasPermission: false, error: 'Camera access is not supported by your browser.' });
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setCameraState({ hasPermission: true, error: null });
      } catch (err) {
        console.error("Camera permission error:", err);
        setCameraState({ hasPermission: false, error: 'Camera access denied. Please enable permissions in your browser settings.' });
      }
    }
    setupCamera();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleAnalyzeFrame = () => {
    if (!videoRef.current || !canvasRef.current) return;

    setIsProcessing(true);
    setHumanCount(null);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (context) {
      // Set canvas dimensions to match video
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      // Draw the current video frame to the canvas
      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Get the image data from the canvas
      const imageDataUri = canvas.toDataURL('image/jpeg');

      startTransition(async () => {
        const result = await getHumanCount(imageDataUri);
        if (result.success) {
          setHumanCount(result.count);
        } else {
          toast({
            variant: 'destructive',
            title: 'Analysis Failed',
            description: result.error || 'Could not analyze the video frame.',
          });
        }
        setIsProcessing(false);
      });
    }
  };


  const isLoading = cameraState.hasPermission === null;
  const showCamera = cameraState.hasPermission === true;

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Camera /> Live Camera Feed</CardTitle>
        <CardDescription>Analyze the live video feed to count the number of people visible.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="aspect-video w-full overflow-hidden rounded-lg border bg-secondary flex items-center justify-center relative">
          {isLoading && <Loader2 className="size-8 animate-spin text-muted-foreground" />}
          {!isLoading && !showCamera && (
             <div className="text-center text-muted-foreground p-4">
                <VideoOff className="mx-auto mb-2 size-8" />
                <p className="text-sm">{cameraState.error || 'Camera not available.'}</p>
             </div>
          )}
          <video ref={videoRef} autoPlay playsInline muted className={showCamera ? 'h-full w-full object-cover' : 'hidden'} />
           {humanCount !== null && (
            <div className="absolute bottom-2 right-2 bg-black/50 text-white p-2 rounded-md flex items-center gap-2">
              <Users className="size-5" />
              <span className="font-bold text-lg">{humanCount}</span>
            </div>
          )}
        </div>
        <canvas ref={canvasRef} className="hidden"></canvas>
        
        <Button onClick={handleAnalyzeFrame} disabled={!showCamera || isPending || isProcessing} className="w-full">
          {isPending || isProcessing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Scan/>
              Count People in View
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
