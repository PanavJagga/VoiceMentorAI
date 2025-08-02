'use client';

import { useState, useEffect, useRef } from 'react';

export const useLoadingManager = (initialState = false, timeout = 10000) => {
  const [loading, setLoading] = useState(initialState);
  const timeoutRef = useRef(null);
  const isActiveRef = useRef(true);

  const startLoading = () => {
    if (!isActiveRef.current) return;
    
    setLoading(true);
    
    // Clear any existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    // Set new timeout
    timeoutRef.current = setTimeout(() => {
      if (isActiveRef.current) {
        console.warn('Loading timeout reached, forcing completion');
        setLoading(false);
      }
    }, timeout);
  };

  const stopLoading = () => {
    if (!isActiveRef.current) return;
    
    setLoading(false);
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  const resetLoading = () => {
    stopLoading();
    if (isActiveRef.current) {
      setLoading(initialState);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isActiveRef.current = false;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return {
    loading,
    startLoading,
    stopLoading,
    resetLoading,
    setLoading: (state) => {
      if (state) {
        startLoading();
      } else {
        stopLoading();
      }
    }
  };
};

// Global loading state manager for app-wide loading states
class GlobalLoadingManager {
  constructor() {
    this.listeners = new Set();
    this.loadingStates = new Map();
  }

  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  setLoading(key, isLoading) {
    if (isLoading) {
      this.loadingStates.set(key, true);
    } else {
      this.loadingStates.delete(key);
    }
    
    this.notifyListeners();
  }

  isLoading(key) {
    return this.loadingStates.has(key);
  }

  hasAnyLoading() {
    return this.loadingStates.size > 0;
  }

  clearAll() {
    this.loadingStates.clear();
    this.notifyListeners();
  }

  notifyListeners() {
    this.listeners.forEach(callback => callback(this.loadingStates));
  }
}

export const globalLoadingManager = new GlobalLoadingManager();

export const useGlobalLoading = () => {
  const [loadingStates, setLoadingStates] = useState(new Map());

  useEffect(() => {
    return globalLoadingManager.subscribe(setLoadingStates);
  }, []);

  return {
    loadingStates,
    setLoading: globalLoadingManager.setLoading.bind(globalLoadingManager),
    isLoading: globalLoadingManager.isLoading.bind(globalLoadingManager),
    hasAnyLoading: globalLoadingManager.hasAnyLoading.bind(globalLoadingManager),
    clearAll: globalLoadingManager.clearAll.bind(globalLoadingManager)
  };
};
