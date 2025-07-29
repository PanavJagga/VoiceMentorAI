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
      
      // Get user's premium status
      const { data: userData, error: userError } = await supabase
        .from('Users')
        .select('isPremium')
        .eq('email', user.email)
        .single();

      if (userData) {
        setIsPremium(userData.isPremium || false);
      }

      // Count user's interviews to calculate remaining credits
      const { data: interviews, error: interviewError } = await supabase
        .from('Interviews')
        .select('id')
        .eq('userEmail', user.email);

      if (!interviewError) {
        const interviewCount = interviews ? interviews.length : 0;
        const remainingCredits = Math.max(0, 3 - interviewCount); // 3 is the free limit
        setUserCredits(remainingCredits);
        
        console.log('Credits calculation:', { 
          userEmail: user.email,
          interviewCount, 
          remainingCredits,
          isPremium: userData?.isPremium || false
        });
      }
    } catch (error) {
      console.error('Error calculating credits:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    calculateCredits();
  }, [user?.email]);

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
