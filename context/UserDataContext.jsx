'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';

export const UserDataContext = createContext();

export const UserDataProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    // Get initial session
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        // Fetch user data from Users table
        const { data: userData } = await supabase
          .from('Users')
          .select('*')
          .eq('email', session.user.email)
          .single();
        
        setUser(userData);
      }
      setLoading(false);
    };

    getSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          // Fetch user data from Users table
          const { data: userData } = await supabase
            .from('Users')
            .select('*')
            .eq('email', session.user.email)
            .single();
          
          setUser(userData);
        } else {
          setUser(null);
        }
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const updateUser = async (updates) => {
    if (!user?.email) return;

    const { data, error } = await supabase
      .from('Users')
      .update(updates)
      .eq('email', user.email)
      .select()
      .single();

    if (!error && data) {
      setUser(data);
    }

    return { data, error };
  };

  const triggerRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const value = {
    user,
    setUser,
    loading,
    updateUser,
    refreshTrigger,
    triggerRefresh
  };

  return (
    <UserDataContext.Provider value={value}>
      {children}
    </UserDataContext.Provider>
  );
};

// Custom hook for easier usage
export const useUserData = () => {
  const context = useContext(UserDataContext);
  if (!context) {
    throw new Error('useUserData must be used within a UserDataProvider');
  }
  return context;
};
