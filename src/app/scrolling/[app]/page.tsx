"use client";

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { useSpcMode } from '@/context/spc-mode-context';
import ProgressRing from '@/components/progress-ring';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Button } from '@/components/ui/button';
import { SpcModeLogo } from '@/components/icons';
import { useToast } from '@/hooks/use-toast';
import { Sparkles, Shield } from 'lucide-react';

export default function ScrollingPage() {
  const router = useRouter();
  const { app } = useParams();
  const { scrollingTime, setScrollingTime, useGracePeriod, graceMode } = useSpcMode();
  const { toast } = useToast();
  const [isTimeUp, setIsTimeUp] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (scrollingTime <= 0) {
      setIsTimeUp(true);
    }
  }, [scrollingTime]);

  const handleTimeUp = useCallback(() => {
    setScrollingTime(0);
    setIsTimeUp(true);
  }, [setScrollingTime]);

  const handleUseGracePeriod = () => {
    const success = useGracePeriod();
    if(success) {
        setIsTimeUp(false);
        toast({
            title: "Grace Period Activated!",
            description: "You've got 1 extra minute of scrolling.",
            action: <Sparkles className="h-5 w-5 text-primary" />,
        });
    } else {
        toast({
            variant: "destructive",
            title: "No Grace Periods Left",
            description: `You have used all your grace periods for today.`,
        });
    }
  };

  const appName = typeof app === 'string' ? app.charAt(0).toUpperCase() + app.slice(1) : "App";

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-black">
      {/* Fake Video Feed */}
      <div className="h-full w-full snap-y snap-mandatory overflow-y-auto">
        {PlaceHolderImages.map((image) => (
          <div key={image.id} className="relative h-full w-full snap-start">
            <Image
              src={image.imageUrl}
              alt={image.description}
              fill
              className="object-cover"
              data-ai-hint={image.imageHint}
              priority={image.id === '1'}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
            <div className="absolute bottom-16 left-4 text-white">
                <p className="font-bold">@username</p>
                <p className="text-sm">{image.description}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Timer Overlay */}
      <div className="pointer-events-none absolute right-4 top-4">
        <ProgressRing
          initialTime={scrollingTime}
          onTimeUp={handleTimeUp}
          isPaused={isTimeUp || isPaused}
        />
      </div>

      {/* Time's Up Overlay */}
      {isTimeUp && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/80 p-8 text-center backdrop-blur-md animate-in fade-in">
          <SpcModeLogo className="h-16 w-16 text-primary" />
          <h2 className="mt-6 text-3xl font-bold">Time's Up!</h2>
          <p className="mt-2 text-muted-foreground">
            Your scrolling time has run out. Complete another challenge to earn more.
          </p>
          <div className="mt-8 flex w-full flex-col gap-4">
            <Button
              size="lg"
              onClick={() => router.push(`/challenge/${app}`)}
            >
              Start New Challenge
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={handleUseGracePeriod}
              disabled={graceMode.usesLeft <= 0}
            >
              <Shield className="mr-2 h-4 w-4" />
              Use Grace Period ({graceMode.usesLeft} left)
            </Button>
            <Button
              variant="ghost"
              onClick={() => router.push('/')}
            >
              Back to Dashboard
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
