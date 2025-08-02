'use client';

import { useState, useEffect } from 'react';

export const useDemoMode = () => {
  const [isDemoMode, setIsDemoMode] = useState(false);

  useEffect(() => {
    // Check if demo mode is enabled
    const demoMode = sessionStorage.getItem('demoMode');
    setIsDemoMode(!!demoMode);
  }, []);

  const enableDemoMode = () => {
    sessionStorage.setItem('demoMode', 'true');
    setIsDemoMode(true);
  };

  const disableDemoMode = () => {
    sessionStorage.removeItem('demoMode');
    setIsDemoMode(false);
  };

  const clearAllAuthData = () => {
    // Clear all authentication-related data
    sessionStorage.clear();
    localStorage.clear();
    
    // Set demo mode and logout flag
    sessionStorage.setItem('demoMode', 'true');
    sessionStorage.setItem('justLoggedOut', 'true');
  };

  return {
    isDemoMode,
    enableDemoMode,
    disableDemoMode,
    clearAllAuthData
  };
};
