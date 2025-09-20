'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useUser } from '@/app/provider';

export const useCredits = () => {
  const { user } = useUser();
  const [userCredits, setUserCredits] = useState(3);
  const [isPremium, setIsPremium] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isCalculating, setIsCalculating] = useState(false);

  const calculateCredits = async () => {
    console.log('🔄 calculateCredits called for user:', user?.email);
    
    if (isCalculating) {
      console.log('⏳ Already calculating, skipping...');
      return;
    }
    
    if (!user?.email) {
      console.log('❌ No user email, setting defaults');
      setUserCredits(3);
      setIsPremium(false);
      setLoading(false);
      return;
    }

    try {
      setIsCalculating(true);
      setLoading(true);
      console.log('📊 Fetching user data and interview count...');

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

      console.log('👤 User result:', userResult);
      console.log('📝 Interview result:', interviewResult);

      const isPremiumUser = userResult.data?.isPremium || false;
      const interviewCount = interviewResult.data?.length || 0;
      const remainingCredits = Math.max(0, 3 - interviewCount);

      console.log('💰 Credits calculation:', {
        isPremiumUser,
        interviewCount,
        remainingCredits
      });

      setIsPremium(isPremiumUser);
      setUserCredits(remainingCredits);
    } catch (error) {
      console.error('❌ Error calculating credits:', error);
      // On error, give users default credits to prevent blocking
      setUserCredits(3);
      setIsPremium(false);
    } finally {
      setIsCalculating(false);
      setLoading(false);
      console.log('✅ Credits calculation complete');
    }
  };

  useEffect(() => {
    calculateCredits();
  }, [user?.email]);

  // Separate effect for timeout protection
  useEffect(() => {
    if (!loading) return;
    
    const timeoutId = setTimeout(() => {
      console.log('⏰ Credits calculation timeout, setting defaults');
      setUserCredits(3);
      setIsPremium(false);
      setLoading(false);
      setIsCalculating(false);
    }, 10000); // 10 second timeout
    
    return () => clearTimeout(timeoutId);
  }, [loading]);

  const refreshCredits = () => {
    calculateCredits();
  };

  return {
    userCredits,
    isPremium,
    loading,
    refreshCredits,
    canCreateInterview: isPremium || userCredits > 0
  };
};
