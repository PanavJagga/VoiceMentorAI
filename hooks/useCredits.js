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

      // First, try to get user's premium status
      const { data: userData, error: userError } = await supabase
        .from('Users')
        .select('isPremium, creditsUsed')
        .eq('email', user.email)
        .single();

      console.log('User data from database:', userData, 'Error:', userError);

      const isPremiumUser = userData?.isPremium || false;
      console.log('Is premium user:', isPremiumUser);

      // If user is premium, set unlimited credits
      if (isPremiumUser) {
        setIsPremium(true);
        setUserCredits(999); // Set a high number for premium users
        setLoading(false);
        return;
      }

      // For free users, calculate credits based on interview count
      const { data: interviews, error: interviewError } = await supabase
        .from('Interviews')
        .select('id')
        .eq('userEmail', user.email);

      console.log('Interviews data:', interviews, 'Error:', interviewError);

      const interviewCount = interviews?.length || 0;
      const remainingCredits = Math.max(0, 3 - interviewCount);

      console.log('Interview count:', interviewCount, 'Remaining credits:', remainingCredits);

      setIsPremium(false);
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
