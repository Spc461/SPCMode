"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import AppShell from "@/components/app-shell";
import { useSpcMode } from "@/context/spc-mode-context";
import { BarChart, Clock, Flame, Shield, ArrowRight } from "lucide-react";
import { SpcModeLogo, TikTokLogo, InstagramLogo, YouTubeLogo } from "@/components/icons";

export default function Home() {
  const { scrollingTime, history, settings, graceMode, useGracePeriod } = useSpcMode();

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const s = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  const today = new Date().toISOString().split('T')[0];
  const todayHistory = history.filter(h => h.date === today);
  const todayReps = todayHistory.reduce((acc, curr) => acc + curr.reps, 0);

  return (
    <AppShell>
      <div className="flex h-full flex-col p-4">
        <header className="mb-8 text-center flex flex-col items-center">
            <SpcModeLogo className="h-16 w-16 text-primary drop-shadow-[0_0_10px_hsl(var(--primary))] mb-4"/>
          <h1 className="text-4xl font-bold tracking-tighter text-primary [text-shadow:0_0_10px_hsl(var(--primary))]">
            SPCMode
          </h1>
          <p className="text-muted-foreground">Scroll. Push. Conquer.</p>
        </header>

        <Card className="mb-6 w-full bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-lg font-medium">
              <span>Time Bank</span>
              <Clock className="h-5 w-5 text-primary" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <p className="text-5xl font-bold tracking-tighter text-primary">
                {formatTime(scrollingTime)}
              </p>
              <p className="text-sm text-muted-foreground">
                Scrolling time available
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="mb-6">
            <Link href="/challenge/earn" passHref>
                <Button size="lg" className="w-full">
                    Start Push-up Challenge
                    <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
            </Link>
        </div>
        
        <p className="text-center text-sm text-muted-foreground mb-6">
            Complete push-ups to add time to your bank. This time will be used when you open short-video apps.
        </p>

        <div className="grid grid-cols-2 gap-4">
            <Card className="bg-card/50">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Today's Push-ups</CardTitle>
                    <Flame className="h-4 w-4 text-muted-foreground"/>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{todayReps}</div>
                    <p className="text-xs text-muted-foreground">reps completed</p>
                </CardContent>
            </Card>
             <Card className="bg-card/50">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Grace Periods</CardTitle>
                    <Shield className="h-4 w-4 text-muted-foreground"/>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{graceMode.usesLeft}</div>
                    <p className="text-xs text-muted-foreground">uses left today</p>
                </CardContent>
            </Card>
        </div>
        
        <div className="mt-auto pt-8">
            <h3 className="text-center text-sm font-medium text-muted-foreground mb-4">Monitored Apps</h3>
            <div className="flex justify-center items-center gap-8">
                <TikTokLogo className="h-8 w-8 text-primary/70" />
                <InstagramLogo className="h-8 w-8 text-primary/70" />
                <YouTubeLogo className="h-8 w-8 text-primary/70" />
            </div>
        </div>

      </div>
    </AppShell>
  );
}
