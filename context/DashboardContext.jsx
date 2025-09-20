'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { useUser } from '@/app/provider';
import { supabase } from '@/lib/supabaseClient';

const DashboardContext = createContext();

export const useDashboard = () => {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
};

export const DashboardProvider = ({ children }) => {
  const { user } = useUser();
  const [interviewList, setInterviewList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(Date.now());

  const refreshInterviewList = async () => {
    if (!user?.email) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('Interviews')
        .select('*')
        .eq('userEmail', user.email)
        .order('created_at', { ascending: false });

      if (!error) {
        setInterviewList(data || []);
        setLastRefresh(Date.now());
        // Trigger credit refresh when interviews are refreshed
        window.dispatchEvent(new CustomEvent('refreshCredits'));
      }
    } catch (error) {
      console.error('Error fetching interviews:', error);
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    if (user) {
      refreshInterviewList();
    }
  }, [user]);

  // Listen for custom refresh events
  useEffect(() => {
    const handleRefreshDashboard = () => {
      refreshInterviewList();
    };

    window.addEventListener('refreshDashboard', handleRefreshDashboard);

    return () => {
      window.removeEventListener('refreshDashboard', handleRefreshDashboard);
    };
  }, [user]);

  // Listen for browser navigation events
  useEffect(() => {
    const handlePopState = () => {
      // Refresh when user navigates back to dashboard
      setTimeout(() => {
        if (window.location.pathname === '/dashboard') {
          refreshInterviewList();
        }
      }, 100);
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [user]);

  const value = {
    interviewList,
    loading,
    lastRefresh,
    refreshInterviewList,
  };

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
};
