"use client";

import React, { useState, useEffect } from 'react';

interface ProgressRingProps {
  initialTime: number; // in seconds
  onTimeUp: () => void;
  isPaused: boolean;
}

const ProgressRing: React.FC<ProgressRingProps> = ({ initialTime, onTimeUp, isPaused }) => {
  const [remainingTime, setRemainingTime] = useState(initialTime);
  const radius = 50;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    setRemainingTime(initialTime);
  }, [initialTime]);

  useEffect(() => {
    if (isPaused || remainingTime <= 0) {
      if (remainingTime <= 0) {
        onTimeUp();
      }
      return;
    }

    const timer = setInterval(() => {
      setRemainingTime(prevTime => {
        if (prevTime <= 1) {
          clearInterval(timer);
          onTimeUp();
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [remainingTime, onTimeUp, isPaused]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const progress = (remainingTime / initialTime) * 100;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative flex h-32 w-32 items-center justify-center">
      <svg className="h-full w-full" viewBox="0 0 120 120">
        <circle
          className="text-primary/10"
          stroke="currentColor"
          strokeWidth="10"
          fill="transparent"
          r={radius}
          cx="60"
          cy="60"
        />
        <circle
          className="text-primary transition-all duration-1000 ease-linear"
          stroke="currentColor"
          strokeWidth="10"
          strokeLinecap="round"
          fill="transparent"
          r={radius}
          cx="60"
          cy="60"
          style={{
            strokeDasharray: circumference,
            strokeDashoffset: offset,
            transform: 'rotate(-90deg)',
            transformOrigin: '50% 50%',
          }}
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center text-center">
        <span className="text-3xl font-bold tracking-tighter text-white">
          {formatTime(remainingTime)}
        </span>
        <span className="text-xs font-medium uppercase text-white/70">
          Time Left
        </span>
      </div>
    </div>
  );
};

export default ProgressRing;
