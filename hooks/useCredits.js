'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useUser } from '@/app/provider';

export const useCredits = () => {
  const { user } = useUser();
  const [userCredits, setUserCredits] = useState(3);
  const [isPremium, setIsPremium] = useState(false);
  const [loading, setLoading] = useState(true);

  const calculateCredits = async () => {
    if (!user?.email) {
      setUserCredits(3);
      setIsPremium(false);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      // Add timeout to prevent infinite loading
      const timeoutId = setTimeout(() => {
        console.log('Credits calculation timeout');
        setLoading(false);
      }, 10000); // 10 seconds timeout

      // Get user's premium status and interview count in parallel
      const [userResult, interviewResult] = await Promise.all([
        supabase
          .from('Users')
          .select('isPremium')
          .eq('email', user.email)
          .single(),
        supabase
          .from('Interviews')
          .select('id')
          .eq('userEmail', user.email)
      ]);

      clearTimeout(timeoutId);

      const isPremiumUser = userResult.data?.isPremium || false;
      const interviewCount = interviewResult.data?.length || 0;
      const remainingCredits = Math.max(0, 3 - interviewCount);

      setIsPremium(isPremiumUser);
      setUserCredits(remainingCredits);
    } catch (error) {
      console.error('Error calculating credits:', error);
      setUserCredits(0);
      setIsPremium(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.email) {
      console.log('useCredits: User detected, calculating credits for:', user.email);
      calculateCredits();
    } else if (user === null) {
      // User is explicitly null (logged out)
      console.log('useCredits: No user, setting default credits');
      setUserCredits(3);
      setIsPremium(false);
      setLoading(false);
    }
    // If user is undefined, keep loading state
  }, [user?.email]);

  // Handle navigation and state recovery
  useEffect(() => {
    const handleStorageChange = (e) => {
      if ((e.key === 'creditUpdate' || e.key === 'interviewCreated' || e.key === 'dashboardRefresh') && user?.email) {
        console.log('useCredits: Storage event detected:', e.key);
        // Add small delay to ensure database consistency
        setTimeout(() => {
          calculateCredits();
        }, 300);
        localStorage.removeItem(e.key);
      }
    };

    const handleFocus = () => {
      if (user?.email) {
        console.log('useCredits: Window focus, recalculating credits');
        calculateCredits();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('focus', handleFocus);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [user?.email]);

  const refreshCredits = () => {
    calculateCredits();
    // Trigger storage event for other tabs/components
    localStorage.setItem('creditUpdate', Date.now().toString());
  };

  return {
    userCredits,
    isPremium,
    loading,
    refreshCredits,
    canCreateInterview: isPremium || userCredits > 0
  };
};
