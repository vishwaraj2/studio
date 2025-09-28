'use client';

import { AlertCircle, Camera, Loader2, VideoOff } from 'lucide-react';
import { useEffect, useRef, useState, useTransition } from 'react';

import { submitLiveReport } from '@/app/live-reporting/actions';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';

type CameraState = {
  hasPermission: boolean | null;
  error: string | null;
  isRecording: boolean;
  isProcessing: boolean;
  countdown: number;
};

const RECORDING_DURATION = 10; // in seconds

export function LiveReportingClient() {
  const [cameraState, setCameraState] = useState<CameraState>({
    hasPermission: null,
    error: null,
    isRecording: false,
    isProcessing: false,
    countdown: RECORDING_DURATION,
  });
  const [isSubmitting, startSubmitTransition] = useTransition();

  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const { toast } = useToast();

  useEffect(() => {
    async function setupCamera() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraState((prev) => ({ ...prev, hasPermission: false, error: 'Camera access is not supported by your browser.' }));
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setCameraState((prev) => ({ ...prev, hasPermission: true }));
      } catch (err) {
        console.error("Camera permission error:", err);
        setCameraState((prev) => ({ ...prev, hasPermission: false, error: 'Camera and microphone access denied. Please enable permissions in your browser settings.' }));
      }
    }
    setupCamera();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
      }
    };
  }, []);

  const handleStartRecording = () => {
    if (!streamRef.current || cameraState.isRecording) return;

    recordedChunksRef.current = [];
    try {
      const recorder = new MediaRecorder(streamRef.current, { mimeType: 'video/webm' });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = handleUpload;

      recorder.start();
      setCameraState((prev) => ({ ...prev, isRecording: true, countdown: RECORDING_DURATION, isProcessing: false, error: null }));

      countdownIntervalRef.current = setInterval(() => {
        setCameraState(prev => ({ ...prev, countdown: Math.max(0, prev.countdown - 1) }));
      }, 1000);

      setTimeout(() => {
        if (mediaRecorderRef.current?.state === 'recording') {
          mediaRecorderRef.current.stop();
        }
        if (countdownIntervalRef.current) {
          clearInterval(countdownIntervalRef.current);
        }
        setCameraState((prev) => ({ ...prev, isRecording: false, isProcessing: true }));
      }, RECORDING_DURATION * 1000);

    } catch (e) {
      console.error("Recording failed to start", e);
      setCameraState(prev => ({...prev, error: "Could not start recording. Your browser might not support it."}));
    }
  };

  const handleUpload = async () => {
    if (recordedChunksRef.current.length === 0) {
      setCameraState(prev => ({...prev, isProcessing: false, error: 'No video data was recorded.' }));
      return;
    }

    const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
    const file = new File([blob], "live_report.webm", { type: "video/webm" });

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const formData = new FormData();
        formData.append('video', file);
        formData.append('lat', position.coords.latitude.toString());
        formData.append('lng', position.coords.longitude.toString());

        startSubmitTransition(async () => {
          const result = await submitLiveReport(formData);
          if (result.success) {
            toast({
              title: '✅ Report Uploaded!',
              description: 'Your live report has been successfully submitted.',
            });
          } else {
            toast({
              variant: 'destructive',
              title: '❌ Upload Failed',
              description: result.error || 'An unknown error occurred.',
            });
          }
          setCameraState(prev => ({...prev, isProcessing: false}));
        });
      },
      (error) => {
        toast({
          variant: 'destructive',
          title: '❌ Location Error',
          description: 'Could not get location for the report. Please enable location services.',
        });
        setCameraState(prev => ({...prev, isProcessing: false}));
      }
    );
  };
  
  const isLoading = cameraState.hasPermission === null;
  const showCamera = cameraState.hasPermission === true;
  const isButtonDisabled = !showCamera || cameraState.isRecording || cameraState.isProcessing || isSubmitting;

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Live Incident Reporting</CardTitle>
        <CardDescription>Record a {RECORDING_DURATION}-second video clip of the situation. Your location will be tagged automatically.</CardDescription>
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
        
        {cameraState.isRecording && (
          <div className="space-y-2">
            <Progress value={(RECORDING_DURATION - cameraState.countdown) / RECORDING_DURATION * 100} className="h-2" />
            <p className="text-center text-sm font-code text-primary">Recording... {cameraState.countdown}s left</p>
          </div>
        )}

        {cameraState.error && !isLoading && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{cameraState.error}</AlertDescription>
            </Alert>
        )}
        
        <Button onClick={handleStartRecording} disabled={isButtonDisabled} className="w-full">
          { (cameraState.isProcessing || isSubmitting) && <Loader2 className="animate-spin" /> }
          { !cameraState.isProcessing && !isSubmitting && <Camera /> }
          { cameraState.isRecording && "Recording..." }
          { (cameraState.isProcessing || isSubmitting) && "Processing & Uploading..." }
          { !cameraState.isRecording && !cameraState.isProcessing && !isSubmitting && `Record ${RECORDING_DURATION}s & Upload` }
        </Button>
      </CardContent>
    </Card>
  );
}
