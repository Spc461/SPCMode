"use client";

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, Bar } from 'recharts';
import AppShell from '@/components/app-shell';
import { useSpcMode } from '@/context/spc-mode-context';
import { Flame, Clock, TrendingUp } from 'lucide-react';
import type { ChartConfig } from '@/components/ui/chart';

export default function StatsPage() {
  const { history } = useSpcMode();

  const weeklyStats = useMemo(() => {
    const data: { date: string, reps: number }[] = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateString = date.toISOString().split('T')[0];
      const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
      
      const repsForDay = history
        .filter(h => h.date === dateString)
        .reduce((sum, h) => sum + h.reps, 0);

      data.push({ date: dayName, reps: repsForDay });
    }
    return data;
  }, [history]);

  const totalReps = history.reduce((sum, h) => sum + h.reps, 0);
  const totalTime = history.reduce((sum, h) => sum + h.timeEarned, 0);
  const totalSessions = history.length;

  const chartConfig = {
    reps: {
      label: 'Push-ups',
      color: 'hsl(var(--primary))',
    },
  } satisfies ChartConfig;

  return (
    <AppShell>
      <div className="p-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Push-ups</CardTitle>
              <Flame className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalReps}</div>
              <p className="text-xs text-muted-foreground">reps all time</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Time Earned</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{(totalTime / 3600).toFixed(1)}h</div>
              <p className="text-xs text-muted-foreground">from {totalSessions} sessions</p>
            </CardContent>
          </Card>
           <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg. Reps</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalSessions > 0 ? (totalReps / totalSessions).toFixed(1) : 0}</div>
              <p className="text-xs text-muted-foreground">per session</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Weekly Push-up Report</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-64 w-full">
              <BarChart accessibilityLayer data={weeklyStats}>
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent indicator="dot" />}
                />
                <Bar
                  dataKey="reps"
                  fill="var(--color-reps)"
                  radius={4}
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
