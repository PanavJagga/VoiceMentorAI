'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useUser } from '@/app/provider';

export const useCredits = () => {
  const { user } = useUser();
  const [userCredits, setUserCredits] = useState(3);
  const [isPremium, setIsPremium] = useState(false);
  const [loading, setLoading] = useState(true);

  const calculateCredits = useCallback(async () => {
    if (!user?.email) {
      setUserCredits(3);
      setIsPremium(false);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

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

      const isPremiumUser = userResult.data?.isPremium || false;
      const interviewCount = interviewResult.data?.length || 0;
      const remainingCredits = Math.max(0, 3 - interviewCount);

      setIsPremium(isPremiumUser);
      setUserCredits(remainingCredits);
    } catch (error) {
      console.error('Error calculating credits:', error);
      setUserCredits(3); // Default to 3 credits on error for new users
      setIsPremium(false);
    } finally {
      setLoading(false);
    }
  }, [user?.email]);

  useEffect(() => {
    calculateCredits();
  }, [calculateCredits]);

  const refreshCredits = useCallback(async () => {
    await calculateCredits();
  }, [calculateCredits]);

  // Listen for custom events to refresh credits
  useEffect(() => {
    const handleRefreshCredits = () => {
      refreshCredits();
    };

    window.addEventListener('refreshCredits', handleRefreshCredits);
    return () => {
      window.removeEventListener('refreshCredits', handleRefreshCredits);
    };
  }, [refreshCredits]);

  return {
    userCredits,
    isPremium,
    loading,
    refreshCredits,
    canCreateInterview: isPremium || userCredits > 0
  };
};
