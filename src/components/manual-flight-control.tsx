'use client';

import { LiveCameraView } from './live-camera-view';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Plane,
} from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from './ui/card';

export function ManualFlightControl() {
  const handleControlClick = (direction: string) => {
    // In a real app, this would send a command to the drone's flight controller.
    console.log(`Drone command: ${direction}`);
  };

  return (
    <div className="grid w-full h-full grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2 w-full h-full">
        <LiveCameraView />
      </div>
      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plane /> Manual Controls
          </CardTitle>
          <CardDescription>
            Use the controls to fly the drone.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center gap-4 my-auto">
          <div className="grid grid-cols-3 gap-2">
            {/* Altitude Controls */}
            <div className="flex flex-col items-center justify-center gap-2">
              <Button
                variant="outline"
                size="icon"
                className="h-16 w-16"
                onClick={() => handleControlClick('up')}
                aria-label="Increase Altitude"
              >
                <ChevronUp className="h-8 w-8" />
              </Button>
              <span className="text-xs text-muted-foreground">Altitude</span>
              <Button
                variant="outline"
                size="icon"
                className="h-16 w-16"
                onClick={() => handleControlClick('down')}
                aria-label="Decrease Altitude"
              >
                <ChevronDown className="h-8 w-8" />
              </Button>
            </div>

            {/* Empty spacer */}
            <div></div>

            {/* Directional Controls (D-Pad) */}
            <div className="grid grid-cols-3 grid-rows-3 gap-1">
              <div></div>
              <Button
                variant="outline"
                size="icon"
                className="h-12 w-12"
                onClick={() => handleControlClick('forward')}
                aria-label="Fly Forward"
              >
                <ArrowUp />
              </Button>
              <div></div>
              <Button
                variant="outline"
                size="icon"
                className="h-12 w-12"
                onClick={() => handleControlClick('left')}
                aria-label="Fly Left"
              >
                <ArrowLeft />
              </Button>
              <div></div>
              <Button
                variant="outline"
                size="icon"
                className="h-12 w-12"
                onClick={() => handleControlClick('right')}
                aria-label="Fly Right"
              >
                <ArrowRight />
              </Button>
              <div></div>
              <Button
                variant="outline"
                size="icon"
                className="h-12 w-12"
                onClick={() => handleControlClick('backward')}
                aria-label="Fly Backward"
              >
                <ArrowDown />
              </Button>
              <div></div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
