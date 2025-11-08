"use client";

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useSpcMode } from '@/context/spc-mode-context';
import AppShell from '@/components/app-shell';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const settingsSchema = z.object({
  pushupsPerSession: z.number().min(1, "Must be at least 1").max(50, "Max 50"),
  timePerPushup: z.number().min(10, "Min 10 seconds").max(300, "Max 300 seconds"),
});

type SettingsFormValues = z.infer<typeof settingsSchema>;

export default function SettingsPage() {
  const { settings, updateSettings } = useSpcMode();
  const { toast } = useToast();

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      pushupsPerSession: settings.pushupsPerSession,
      timePerPushup: settings.timePerPushup,
    },
  });

  const onSubmit = (data: SettingsFormValues) => {
    updateSettings(data);
    toast({
      title: "Settings Saved",
      description: "Your new preferences have been applied.",
    });
  };

  return (
    <AppShell>
      <div className="p-4">
        <Card>
          <CardHeader>
            <CardTitle>Challenge Configuration</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <FormField
                  control={form.control}
                  name="pushupsPerSession"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Push-ups per Session</FormLabel>
                      <FormControl>
                        <div className="flex items-center gap-4">
                           <Slider
                            min={1}
                            max={50}
                            step={1}
                            value={[field.value]}
                            onValueChange={(value) => field.onChange(value[0])}
                          />
                          <Input
                            type="number"
                            className="w-20"
                            {...field}
                            onChange={e => field.onChange(Number(e.target.value))}
                            />
                        </div>
                      </FormControl>
                      <FormDescription>
                        Number of push-ups required to start a scrolling session.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="timePerPushup"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Time per Push-up (seconds)</FormLabel>
                       <FormControl>
                        <div className="flex items-center gap-4">
                           <Slider
                            min={10}
                            max={300}
                            step={10}
                            value={[field.value]}
                            onValueChange={(value) => field.onChange(value[0])}
                          />
                          <Input
                            type="number"
                            className="w-20"
                            {...field}
                            onChange={e => field.onChange(Number(e.target.value))}
                            />
                        </div>
                      </FormControl>
                      <FormDescription>
                        Scrolling time (in seconds) earned for each valid push-up.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit">Save Changes</Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
