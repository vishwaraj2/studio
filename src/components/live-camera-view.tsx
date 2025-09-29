'use client';

import { getHumanCount } from '@/app/live-reporting/actions';
import { useToast } from '@/hooks/use-toast';
import { Camera, Loader2, Users, VideoOff, MapPin, AlertCircle } from 'lucide-react';
import { useEffect, useRef, useState, useTransition } from 'react';

type CameraState = {
  hasPermission: boolean | null;
  error: string | null;
};

type LocationState = {
  coords: { latitude: number; longitude: number } | null;
  error: string | null;
  loading: boolean;
};


type HumanBox = {
  box: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
};

const ANALYSIS_INTERVAL_MS = 1500; // Run analysis every 1.5 seconds

export function LiveCameraView() {
  const [cameraState, setCameraState] = useState<CameraState>({
    hasPermission: null,
    error: null,
  });
  const [location, setLocation] = useState<LocationState>({
    coords: null,
    error: null,
    loading: true,
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [detectedHumans, setDetectedHumans] = useState<HumanBox[]>([]);
  const [isPending, startTransition] = useTransition();

  const videoRef = useRef<HTMLVideoElement>(null);
  const captureCanvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const analysisIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();

  const handleAnalyzeFrame = () => {
    if (!videoRef.current || !captureCanvasRef.current || isProcessing || isPending) return;

    setIsProcessing(true);

    const video = videoRef.current;
    const canvas = captureCanvasRef.current;
    const context = canvas.getContext('2d');

    if (context) {
      // Ensure canvas has a size before drawing
      if (video.videoWidth > 0 && video.videoHeight > 0) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageDataUri = canvas.toDataURL('image/jpeg', 0.5); // Use lower quality for faster processing

        startTransition(async () => {
          const result = await getHumanCount(imageDataUri);
          if (result.success && result.humans) {
            setDetectedHumans(result.humans);
          } else {
            // Silently fail or show a subtle indicator, toasting every few seconds is annoying
            console.error(result.error || 'Could not analyze frame');
          }
          setIsProcessing(false);
        });
      } else {
        setIsProcessing(false);
      }
    } else {
      setIsProcessing(false);
    }
  };

  useEffect(() => {
    let locationWatchId: number | null = null;
    
    async function setupCamera() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraState({ hasPermission: false, error: 'Camera access is not supported by your browser.' });
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            // Start analysis only after video is playing
            if (analysisIntervalRef.current) clearInterval(analysisIntervalRef.current);
            analysisIntervalRef.current = setInterval(handleAnalyzeFrame, ANALYSIS_INTERVAL_MS);
          };
        }
        setCameraState({ hasPermission: true, error: null });
      } catch (err) {
        console.error("Camera permission error:", err);
        setCameraState({ hasPermission: false, error: 'Camera access denied. Please enable permissions in your browser settings.' });
      }
    }

    function setupLocation() {
        if (!navigator.geolocation) {
            setLocation({ coords: null, error: 'Geolocation is not supported by your browser.', loading: false });
            return;
        }

        locationWatchId = navigator.geolocation.watchPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                setLocation({ coords: { latitude, longitude }, error: null, loading: false });
            },
            (error) => {
                setLocation({ coords: null, error: `Location Error: ${error.message}.`, loading: false });
            }
        );
    }


    setupCamera();
    setupLocation();


    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (analysisIntervalRef.current) {
        clearInterval(analysisIntervalRef.current);
      }
      if(locationWatchId) {
        navigator.geolocation.clearWatch(locationWatchId);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // Draw bounding boxes when detectedHumans state changes
    const overlayCanvas = overlayCanvasRef.current;
    const video = videoRef.current;
    if (overlayCanvas && video && cameraState.hasPermission) {
      const ctx = overlayCanvas.getContext('2d');
      if (ctx) {
        // Match canvas size to video element size
        overlayCanvas.width = video.clientWidth;
        overlayCanvas.height = video.clientHeight;

        ctx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
        ctx.strokeStyle = '#00FF00'; // Green boxes
        ctx.lineWidth = 4;
        ctx.font = '16px sans-serif';
        ctx.fillStyle = '#00FF00';

        detectedHumans.forEach(human => {
          const { x, y, width, height } = human.box;
          const rectX = x * overlayCanvas.width;
          const rectY = y * overlayCanvas.height;
          const rectWidth = width * overlayCanvas.width;
          const rectHeight = height * overlayCanvas.height;
          
          ctx.strokeRect(rectX, rectY, rectWidth, rectHeight);
        });
      }
    }
  }, [detectedHumans, cameraState.hasPermission]);

  const isLoading = cameraState.hasPermission === null;
  const showCamera = cameraState.hasPermission === true;
  const humanCount = detectedHumans.length;

  return (
    <div className="flex-1 w-full flex flex-col h-full">
       <div className="flex items-center gap-4 p-2 border-b">
         <div className="flex items-center gap-2">
            <Camera /> 
            <h2 className="text-lg font-semibold">Live Feed</h2>
         </div>

         <div className="flex items-center gap-2 text-sm">
            {location.loading && <><Loader2 className="size-5 animate-spin" /> <span>Fetching location...</span></>}
            {location.error && <><AlertCircle className="size-5 text-destructive" /> <span className="text-destructive">{location.error}</span></>}
            {location.coords && <><MapPin className="size-5 text-primary" /> <span>{`${location.coords.latitude.toFixed(5)}, ${location.coords.longitude.toFixed(5)}`}</span></>}
         </div>

         <div className="ml-auto flex items-center gap-2 text-sm">
            {isProcessing || isPending ? <Loader2 className="size-5 animate-spin" /> : <Users className="size-5" />}
            <span>{humanCount} {humanCount === 1 ? 'person' : 'people'} detected</span>
          </div>
       </div>
        <div className="flex-1 w-full overflow-hidden bg-secondary flex items-center justify-center relative">
          {isLoading && <Loader2 className="size-8 animate-spin text-muted-foreground" />}
          {!isLoading && !showCamera && (
             <div className="text-center text-muted-foreground p-4">
                <VideoOff className="mx-auto mb-2 size-8" />
                <p className="text-sm">{cameraState.error || 'Camera not available.'}</p>
             </div>
          )}
          <video ref={videoRef} autoPlay playsInline muted className={showCamera ? 'h-full w-full object-cover' : 'hidden'} />
          <canvas ref={overlayCanvasRef} className="absolute top-0 left-0 w-full h-full pointer-events-none" />
        </div>
        <canvas ref={captureCanvasRef} className="hidden"></canvas>
    </div>
  );
}
