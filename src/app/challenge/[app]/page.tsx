"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useFormState, useFormStatus } from 'react-dom';
import { useSpcMode } from '@/context/spc-mode-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { refinePushupDetection, RefinePushupDetectionOutput } from '@/ai/flows/refine-pushup-detection';
import { SpcModeLogo } from '@/components/icons';
import { Loader2, CheckCircle, XCircle, ArrowRight, CameraOff, RefreshCw, ArrowLeft } from 'lucide-react';

type ChallengeState = 'idle' | 'tracking' | 'analyzing' | 'result';

type AIState = {
  result: RefinePushupDetectionOutput | null;
  error: string | null;
};

const initialState: AIState = {
  result: null,
  error: null,
};

async function handlePushupAnalysis(
  previousState: AIState,
  formData: FormData
): Promise<AIState> {
  const pushupCount = parseInt(formData.get('pushupCount') as string, 10);
  const videoDataUri = formData.get('videoDataUri') as string;

  if (!videoDataUri || !videoDataUri.startsWith('data:image/jpeg;base64,')) {
    return { result: null, error: 'A valid video frame is required for analysis.' };
  }

  // Simulate gyroscope data for the AI flow
  const dummyGyroCSV = `timestamp,x,y,z\n${Array.from({ length: pushupCount * 2 }, (_, i) => `${i * 100},${(Math.random() - 0.5) * 5},${-9.8 + (Math.random() - 0.5)},${(Math.random() - 0.5) * 2}`).join('\n')}`;
  
  let base64Data: string;
  if (typeof window !== 'undefined') {
    base64Data = window.btoa(dummyGyroCSV);
  } else {
    base64Data = Buffer.from(dummyGyroCSV).toString('base64');
  }

  const gyroDataUri = `data:text/csv;base64,${base64Data}`;

  try {
    const result = await refinePushupDetection({
      gyroData: gyroDataUri,
      videoDataUri: videoDataUri,
      pushUpCount: pushupCount,
      userDescription: "User is performing standard push-ups on a flat surface, being recorded by their phone's camera.",
    });
    return { result, error: null };
  } catch (e: any) {
    console.error("AI Error:", e);
    return { result: null, error: e.message || 'An unknown error occurred.' };
  }
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" disabled={pending} className="w-full">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Analyzing...
        </>
      ) : (
        'Finish & Analyze Form'
      )}
    </Button>
  );
}


export default function ChallengePage() {
  const router = useRouter();
  const params = useParams();
  const { app } = params;
  const { settings, addScrollingTime, addWorkout } = useSpcMode();
  const [challengeState, setChallengeState] = useState<ChallengeState>('idle');
  const [reps, setReps] = useState(0);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();

  const [aiState, formAction] = useFormState(handlePushupAnalysis, initialState);

  // Motion detection states
  const motionState = useRef({ isGoingDown: false, lastPeak: 0 });

  const handleStart = () => {
    setReps(0);
    motionState.current = { isGoingDown: false, lastPeak: 0 };
    setChallengeState('tracking');
  };
  
  const handleMotion = useCallback((event: DeviceMotionEvent) => {
    const accelerationY = event.accelerationIncludingGravity?.y;
    if (!accelerationY) return;

    const PEAK_THRESHOLD = -4; // Peak acceleration when pushing up
    const VALLEY_THRESHOLD = -12; // Valley acceleration at the bottom of a push-up

    // State machine for push-up detection
    if (!motionState.current.isGoingDown) {
      // We are in "up" state, waiting to go down
      if (accelerationY < VALLEY_THRESHOLD) {
        motionState.current.isGoingDown = true;
      }
    } else {
      // We are in "down" state, waiting to go up
      if (accelerationY > PEAK_THRESHOLD) {
        // We've completed a rep
        setReps(r => r + 1);
        motionState.current.isGoingDown = false;
      }
    }
  }, []);

  useEffect(() => {
    async function getCameraPermission() {
      if (typeof window.DeviceMotionEvent === "undefined" || typeof (DeviceMotionEvent as any).requestPermission !== "function") {
         console.log("Device motion not available or does not require permission.");
      } else {
        try {
            const permissionState = await (DeviceMotionEvent as any).requestPermission();
            if (permissionState !== 'granted') {
                toast({
                    variant: 'destructive',
                    title: 'Motion Access Denied',
                    description: 'Motion sensor access is needed to count push-ups.',
                });
            }
        } catch (error) {
            console.error('Error requesting motion permission:', error);
        }
      }

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setHasCameraPermission(false);
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setHasCameraPermission(true);
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings to use this feature.',
        });
      }
    }
    if (challengeState === 'tracking') {
      getCameraPermission();
      window.addEventListener('devicemotion', handleMotion);
    }
    
    return () => {
        window.removeEventListener('devicemotion', handleMotion);
        // Stop camera stream on cleanup
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    };
  }, [challengeState, toast, handleMotion]);

  const handleFinish = () => {
    const video = videoRef.current;
    let videoDataUri = '';
    if (video && hasCameraPermission && video.readyState >= 2) { // Ensure video has data
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        try {
            videoDataUri = canvas.toDataURL('image/jpeg', 0.8); // Add quality parameter
        } catch (e) {
            console.error("Error creating data URL:", e);
             toast({
              variant: 'destructive',
              title: 'Capture Failed',
              description: 'Could not capture a video frame. Please try again.',
            });
            setChallengeState('tracking'); // Go back to tracking
            return;
        }
      }
    }

    const formData = new FormData();
    formData.append('pushupCount', reps.toString());
    formData.append('videoDataUri', videoDataUri);
    formAction(formData);
    setChallengeState('analyzing');
  };

  const handleStartScrolling = () => {
    if (aiState.result) {
      const timeEarned = aiState.result.adjustedPushUpCount * settings.timePerPushup;
      addScrollingTime(timeEarned);
      addWorkout({
          date: new Date().toISOString().split('T')[0],
          reps: aiState.result.adjustedPushUpCount,
          timeEarned: timeEarned
      });
    }
    router.push(`/scrolling/${app}`);
  };
  
  const handleRetry = () => {
      setChallengeState('idle');
      // A more robust solution might use a key on the form or a dedicated reset action
      window.location.reload(); 
  }

  const appName = typeof app === 'string' ? app.charAt(0).toUpperCase() + app.slice(1) : "App";

  if (challengeState === 'tracking') {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-between bg-background p-4 text-center">
        <div className="w-full max-w-md pt-8">
            <video ref={videoRef} className="w-full aspect-video rounded-md bg-muted" autoPlay muted playsInline />
            {hasCameraPermission === false && (
                <Alert variant="destructive" className="mt-4">
                  <CameraOff className="h-4 w-4" />
                  <AlertTitle>Camera Not Available</AlertTitle>
                  <AlertDescription>
                    Camera permission is required to analyze your form. You can still log reps.
                  </AlertDescription>
                </Alert>
            )}
        </div>

        <div>
            <p className="text-6xl font-bold tracking-tighter text-foreground">{reps}</p>
            <p className="text-muted-foreground">Push-ups</p>
        </div>
        
        <div className="w-full max-w-md pb-4 space-y-4">
          <form onSubmit={(e) => { e.preventDefault(); handleFinish(); }}>
            <SubmitButton />
          </form>
        </div>
      </div>
    )
  }

  if (challengeState === 'analyzing' || aiState.result || aiState.error) {
     return (
       <div className="flex min-h-[100dvh] w-full flex-col items-center justify-center p-4">
         <Card className="w-full max-w-md animate-fade-in-up">
           <CardHeader>
             <CardTitle className="text-center text-2xl">
                {challengeState === 'analyzing' && !aiState.result && !aiState.error ? 'Analyzing...' : 'Analysis Complete'}
             </CardTitle>
           </CardHeader>
           <CardContent className="space-y-6 text-center">
            {challengeState === 'analyzing' && !aiState.result && !aiState.error && (
                <div className="flex justify-center items-center p-8">
                    <Loader2 className="h-12 w-12 animate-spin text-primary" />
                </div>
            )}
             {aiState.error && (
                <>
                 <div className="space-y-2 text-destructive">
                   <XCircle className="mx-auto h-12 w-12" />
                   <p className="font-semibold">Analysis Failed</p>
                   <p className="text-sm">{aiState.error}</p>
                 </div>
                  <Button size="lg" className="w-full" onClick={handleRetry} variant="outline">
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Try Again
                  </Button>
                </>
             )}
             {aiState.result && (
                <>
                 <div className="space-y-4">
                   <div className="space-y-2">
                     <CheckCircle className="mx-auto h-12 w-12 text-green-500" />
                     <p className="text-lg font-semibold">Great work!</p>
                   </div>
                   <div>
                     <p className="text-4xl font-bold text-primary">{aiState.result.adjustedPushUpCount} <span className="text-2xl text-muted-foreground">reps</span></p>
                     <p className="text-sm text-muted-foreground">counted by AI</p>
                   </div>
                   <div className="rounded-lg bg-muted p-4 text-left text-sm">
                     <p className="font-semibold">AI Feedback:</p>
                     <p className="text-muted-foreground">{aiState.result.feedback}</p>
                   </div>
                   <div className="font-semibold">
                     You've earned <span className="text-primary">{Math.round(aiState.result.adjustedPushUpCount * settings.timePerPushup / 60)} minutes</span> of scroll time!
                   </div>
                 </div>
                 <Button size="lg" className="w-full" onClick={handleStartScrolling}>
                   Start Scrolling on {appName}
                   <ArrowRight className="ml-2 h-4 w-4" />
                 </Button>
                </>
             )}
           </CardContent>
         </Card>
       </div>
     );
  }

  return (
    <div className="flex min-h-[100dvh] w-full flex-col">
       <header className="sticky top-0 z-40">
            <div className="container mx-auto flex h-20 items-center px-4">
                <Button variant="ghost" size="icon" className="mr-2" onClick={() => router.back()}>
                    <ArrowLeft />
                </Button>
                <h1 className="text-xl font-bold tracking-tight">Challenge</h1>
            </div>
        </header>
      <div className="flex flex-1 flex-col items-center justify-center p-4 -mt-20">
        <Card className="w-full max-w-md animate-fade-in-up text-center">
            <CardHeader>
            <SpcModeLogo className="mx-auto h-12 w-12 text-primary" />
            <CardTitle className="pt-4 text-2xl font-bold tracking-tight">Time to Work!</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
            <p className="text-muted-foreground">
                Complete{' '}
                <span className="font-bold text-primary">
                {settings.pushupsPerSession} push-ups
                </span>{' '}
                to unlock{' '}
                <span className="font-bold text-primary">
                {Math.floor((settings.pushupsPerSession * settings.timePerPushup) / 60)} minutes
                </span>{' '}
                of scrolling on {appName}.
            </p>
            <p className="text-sm text-muted-foreground/80">Place your phone on the floor to track your form with the camera and motion sensors.</p>
            <Button onClick={handleStart} size="lg" className="w-full">
                Start Challenge
            </Button>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
