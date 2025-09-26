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

      // Get user's premium status and credits used in parallel
      const [userResult, creditsResult] = await Promise.all([
        supabase
          .from('Users')
          .select('isPremium, creditsUsed')
          .eq('email', user.email)
          .single(),
        supabase
          .from('Interviews')
          .select('id')
          .eq('userEmail', user.email)
          .eq('usedCredit', true) // Only count interviews that used credits
      ]);

      const isPremiumUser = userResult.data?.isPremium || false;
      const creditsUsed = userResult.data?.creditsUsed || 0;
      const creditUsedInterviews = creditsResult.data?.length || 0;
      
      // Use the higher of the two values (creditsUsed from user table or counted interviews)
      const totalCreditsUsed = Math.max(creditsUsed, creditUsedInterviews);
      const remainingCredits = Math.max(0, 3 - totalCreditsUsed);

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

  const updateCredits = useCallback(async (creditChange) => {
    if (!user?.email || isPremium) {
      return; // Don't update credits for premium users
    }

    try {
      // Update the user's creditsUsed in the database
      const { error } = await supabase
        .from('Users')
        .update({ 
          creditsUsed: Math.max(0, (userCredits - creditChange) - 3) // Convert to credits used
        })
        .eq('email', user.email);

      if (error) {
        console.error('Error updating credits:', error);
        throw error;
      }

      // Update local state
      setUserCredits(prev => Math.max(0, prev + creditChange));
    } catch (error) {
      console.error('Error updating credits:', error);
      throw error;
    }
  }, [user?.email, isPremium, userCredits]);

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
    updateCredits,
    canCreateInterview: isPremium || userCredits > 0
  };
};
