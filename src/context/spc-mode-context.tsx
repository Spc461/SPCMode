"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';

type Settings = {
  pushupsPerSession: number;
  timePerPushup: number; // in seconds
  apps: { id: string; name: string; enabled: boolean }[];
};

type Workout = {
  id: string;
  date: string; // YYYY-MM-DD
  reps: number;
  timeEarned: number; // in seconds
};

type GraceMode = {
  usesLeft: number;
  lastUsed: string | null; // ISO date string
}

type SpcModeContextType = {
  scrollingTime: number;
  addScrollingTime: (seconds: number) => void;
  useScrollingTime: (seconds: number) => void;
  setScrollingTime: (seconds: number) => void;
  settings: Settings;
  updateSettings: (newSettings: Partial<Settings>) => void;
  history: Workout[];
  addWorkout: (workout: Omit<Workout, 'id'>) => void;
  graceMode: GraceMode;
  useGracePeriod: () => boolean; // Returns true if successful
};

const SpcModeContext = createContext<SpcModeContextType | undefined>(undefined);

const DEFAULT_SETTINGS: Settings = {
  pushupsPerSession: 10,
  timePerPushup: 60, // 1 minute per push-up
  apps: [
    { id: 'tiktok', name: 'TikTok', enabled: true },
    { id: 'instagram', name: 'Instagram', enabled: true },
    { id: 'youtube', name: 'YouTube', enabled: true },
    { id: 'facebook', name: 'Facebook', enabled: false },
  ],
};

const GRACE_PERIOD_DURATION = 60; // 1 minute
const MAX_GRACE_USES_PER_DAY = 2;


export const SpcModeProvider = ({ children }: { children: ReactNode }) => {
  const [scrollingTime, setScrollingTime] = useState(0);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [history, setHistory] = useState<Workout[]>([]);
  const [graceMode, setGraceMode] = useState<GraceMode>({ usesLeft: MAX_GRACE_USES_PER_DAY, lastUsed: null });
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const storedTime = localStorage.getItem('spc_scrollingTime');
      const storedSettings = localStorage.getItem('spc_settings');
      const storedHistory = localStorage.getItem('spc_history');
      const storedGraceMode = localStorage.getItem('spc_graceMode');

      if (storedTime) setScrollingTime(JSON.parse(storedTime));
      if (storedSettings) setSettings(JSON.parse(storedSettings));
      if (storedHistory) setHistory(JSON.parse(storedHistory));
      if (storedGraceMode) {
        const parsedGraceMode: GraceMode = JSON.parse(storedGraceMode);
        const today = new Date().toISOString().split('T')[0];
        // Reset daily grace uses if it's a new day
        if(parsedGraceMode.lastUsed && parsedGraceMode.lastUsed.split('T')[0] !== today) {
          setGraceMode({ usesLeft: MAX_GRACE_USES_PER_DAY, lastUsed: null });
        } else {
          setGraceMode(parsedGraceMode);
        }
      }

    } catch (error) {
      console.error("Failed to load from localStorage", error);
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem('spc_scrollingTime', JSON.stringify(scrollingTime));
        localStorage.setItem('spc_settings', JSON.stringify(settings));
        localStorage.setItem('spc_history', JSON.stringify(history));
        localStorage.setItem('spc_graceMode', JSON.stringify(graceMode));
      } catch (error) {
        console.error("Failed to save to localStorage", error);
      }
    }
  }, [scrollingTime, settings, history, graceMode, isLoaded]);

  const addScrollingTime = useCallback((seconds: number) => {
    setScrollingTime((prev) => prev + seconds);
  }, []);

  const useScrollingTime = useCallback((seconds: number) => {
    setScrollingTime((prev) => Math.max(0, prev - seconds));
  }, []);

  const updateSettings = useCallback((newSettings: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  }, []);

  const addWorkout = useCallback((workout: Omit<Workout, 'id'>) => {
    const newWorkout: Workout = { ...workout, id: new Date().toISOString() };
    setHistory((prev) => [...prev, newWorkout]);
  }, []);
  
  const useGracePeriod = useCallback(() => {
    const today = new Date().toISOString();
    if(graceMode.lastUsed && graceMode.lastUsed.split('T')[0] !== today.split('T')[0]){
        // Reset on a new day
        setGraceMode({ usesLeft: MAX_GRACE_USES_PER_DAY, lastUsed: null });
        // It should try again on the next render
        return false;
    }
    
    if (graceMode.usesLeft > 0) {
      addScrollingTime(GRACE_PERIOD_DURATION);
      setGraceMode(prev => ({
        usesLeft: prev.usesLeft - 1,
        lastUsed: today,
      }));
      return true;
    }
    return false;
  }, [graceMode, addScrollingTime]);


  const value = {
    scrollingTime,
    addScrollingTime,
    useScrollingTime,
    setScrollingTime,
    settings,
    updateSettings,
    history,
    addWorkout,
    graceMode,
    useGracePeriod
  };

  return (
    <SpcModeContext.Provider value={value}>
      {children}
    </SpcModeContext.Provider>
  );
};

export const useSpcMode = () => {
  const context = useContext(SpcModeContext);
  if (context === undefined) {
    throw new Error('useSpcMode must be used within a SpcModeProvider');
  }
  return context;
};
