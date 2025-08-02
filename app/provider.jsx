"use client";
import { supabase } from '../lib/supabaseClient';
import React, { useEffect, useState, useContext } from 'react';
import { UserDetailContext } from '../context/UserDetailContext';
import { useLoadingManager } from '../hooks/useLoadingManager';

function Provider({ children }) {
  const [user, setUser] = useState();
  const { loading, startLoading, stopLoading } = useLoadingManager(true, 8000);

  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      try {
        // Check if user just logged out
        const justLoggedOut = sessionStorage.getItem('justLoggedOut');
        if (justLoggedOut) {
          sessionStorage.removeItem('justLoggedOut');
          setUser(null);
          stopLoading();
          return;
        }



        // Check current session without auto-refresh
        const { data: { session }, error } = await supabase.auth.getSession();

        if (error) {
          console.error('Session error:', error);
          setUser(null);
          stopLoading();
          return;
        }

        if (session?.user) {
          await CreateNewUser();
        } else {
          setUser(null);
          stopLoading();
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        setUser(null);
        stopLoading();
      }
    };

    initializeAuth();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!mounted) return;

        if (event === 'SIGNED_OUT') {
          setUser(null);
          stopLoading();
          // Clear any cached data
          sessionStorage.removeItem('userCredits');
          sessionStorage.removeItem('interviewData');
        } else if (event === 'SIGNED_IN' && session?.user) {
          await CreateNewUser();
        } else if (event === 'TOKEN_REFRESHED' && session?.user) {
          await CreateNewUser();
        }
      }
    );

    // Handle browser navigation events
    const handlePopState = () => {
      // Handle back button navigation
      if (mounted && user) {
        // Refresh user state when navigating back
        setTimeout(() => {
          CreateNewUser();
        }, 100);
      }
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      mounted = false;
      subscription.unsubscribe();
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const CreateNewUser = async () => {
    try {
      // Prevent multiple simultaneous calls
      if (CreateNewUser.isRunning) {
        console.log('CreateNewUser already running, skipping');
        return;
      }
      CreateNewUser.isRunning = true;

      startLoading();

      const { data: { user: authUser }, error } = await supabase.auth.getUser();
      if (error || !authUser?.email) {
        console.log('No authenticated user found');
        setUser(null);
        stopLoading();
        CreateNewUser.isRunning = false;
        return;
      }

      // Get or create user
      let { data: userData, error: fetchError } = await supabase
        .from('Users')
        .select("*")
        .eq('email', authUser.email)
        .single();

      if (fetchError && fetchError.code === 'PGRST116') {
        // User doesn't exist, create them
        const isEmailSignup = !authUser.user_metadata?.name && !authUser.user_metadata?.picture;

        const { data: newUser, error: createError } = await supabase
          .from("Users")
          .insert([{
            name: authUser.user_metadata?.name || null,
            email: authUser.email,
            picture: authUser.user_metadata?.picture || null,
            isPremium: false,
            signupMethod: isEmailSignup ? 'email' : 'google'
          }])
          .select()
          .single();

        if (createError) {
          console.error('Error creating user:', createError);
          setUser(null);
          stopLoading();
          CreateNewUser.isRunning = false;
          return;
        }

        userData = newUser;
      } else if (fetchError) {
        console.error('Error fetching user:', fetchError);
        setUser(null);
        stopLoading();
        CreateNewUser.isRunning = false;
        return;
      }

      console.log('User authenticated successfully:', userData.email);
      setUser(userData);
      stopLoading();
      CreateNewUser.isRunning = false;
    } catch (error) {
      console.error('Error in CreateNewUser:', error);
      setUser(null);
      stopLoading();
      CreateNewUser.isRunning = false;
    }
  };

  const updateUser = async (updates) => {
    if (!user?.email) return { data: null, error: 'No user email' };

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

  const value = {
    user,
    setUser,
    loading,
    updateUser
  };

  return (
    <UserDetailContext.Provider value={value}>
      <div>{children}</div>
    </UserDetailContext.Provider>
  );
}

export default Provider;

export const useUser = () => {
  const context = useContext(UserDetailContext);
  return context;
};
