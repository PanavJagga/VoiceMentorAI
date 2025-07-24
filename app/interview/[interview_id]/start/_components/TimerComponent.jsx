'use client';

import React, { useState, useEffect } from 'react';
import { Timer } from 'lucide-react';

const TimerComponent = ({ isCallStarted }) => {
  const [seconds, setSeconds] = useState(0);

  // This effect handles the timer logic
  useEffect(() => {
    let interval = null;

    // Only start the interval if the call has started
    if (isCallStarted) {
      interval = setInterval(() => {
        setSeconds(prevSeconds => prevSeconds + 1);
      }, 1000); // Ticks every second
    }

    // Cleanup function to clear the interval on unmount
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isCallStarted]); // Reruns the effect when isCallStarted changes

  // Formats total seconds into HH:MM:SS
  const formatTime = (totalSeconds) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    const paddedHours = String(hours).padStart(2, '0');
    const paddedMinutes = String(minutes).padStart(2, '0');
    const paddedSeconds = String(secs).padStart(2, '0');

    return `${paddedHours}:${paddedMinutes}:${paddedSeconds}`;
  };

  return (
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
        <Timer className="w-4 h-4 text-white" />
      </div>
      <div className="text-right">
        <div className="text-xs text-gray-500 uppercase tracking-wide font-medium">Duration</div>
        <div className="text-lg font-bold text-gray-900 font-mono">
          {formatTime(seconds)}
        </div>
      </div>
    </div>
  );
};

export default TimerComponent;