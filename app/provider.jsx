"use client";
import { supabase } from '../lib/supabaseClient';
import React, { useEffect, useState, useContext } from 'react';
import { UserDetailContext } from '../context/UserDetailContext';

function Provider({ children }) {
  const [user, setUser] = useState();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      // Check if user just logged out
      const justLoggedOut = sessionStorage.getItem('justLoggedOut');
      if (justLoggedOut) {
        sessionStorage.removeItem('justLoggedOut');
        setUser(null);
        setLoading(false);
        return;
      }

      await CreateNewUser();
    };

    initializeAuth();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!mounted) return;

        if (event === 'SIGNED_OUT') {
          setUser(null);
          setLoading(false);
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
    const handleBeforeUnload = () => {
      // Clear any pending operations
      sessionStorage.setItem('navigationInterrupted', 'true');
    };

    const handlePopState = () => {
      // Handle back button navigation
      if (mounted && user) {
        // Refresh user state when navigating back
        setTimeout(() => {
          CreateNewUser();
        }, 100);
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('popstate', handlePopState);

    return () => {
      mounted = false;
      subscription.unsubscribe();
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const CreateNewUser = async () => {
    try {
      setLoading(true);

      const { data: { user: authUser }, error } = await supabase.auth.getUser();
      if (error || !authUser?.email) {
        setUser(null);
        setLoading(false);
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
          setLoading(false);
          return;
        }

        userData = newUser;
      } else if (fetchError) {
        console.error('Error fetching user:', fetchError);
        setUser(null);
        setLoading(false);
        return;
      }

      setUser(userData);
      setLoading(false);
    } catch (error) {
      console.error('Error in CreateNewUser:', error);
      setUser(null);
      setLoading(false);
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
