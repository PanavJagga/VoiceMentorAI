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
        return;
      }

      await CreateNewUser();
    };

    initializeAuth();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!mounted) return;

        console.log('Auth state change:', event, !!session);

        if (event === 'SIGNED_OUT') {
          setUser(null);
          setLoading(false);
        } else if (event === 'SIGNED_IN' && session?.user) {
          await CreateNewUser();
        } else if (event === 'TOKEN_REFRESHED' && session?.user) {
          await CreateNewUser();
        }
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const CreateNewUser = async () => {
    try {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error) {
        console.log('Auth error (can be ignored):', error.message);
        setUser(null);
        setLoading(false);
        return;
      }
      if (!user?.email) {
        setUser(null);
        setLoading(false);
        return;
      }

    let { data: Users } = await supabase
      .from('Users')
      .select("*")
      .eq('email', user?.email);

    if (Users?.length === 0) {
      // Determine if user signed up with email/password or Google
      const isEmailSignup = !user?.user_metadata?.name && !user?.user_metadata?.picture;

      const { data, error } = await supabase.from("Users").insert([
        {
          name: user?.user_metadata?.name || null,
          email: user?.email,
          picture: user?.user_metadata?.picture || null,
          isPremium: false,
          signupMethod: isEmailSignup ? 'email' : 'google'
        }
      ]);

      if (error) {
        console.error('Error creating user:', error);
      }

      // Fetch the created user data
      const { data: newUser } = await supabase
        .from('Users')
        .select("*")
        .eq('email', user?.email)
        .single();

      setUser(newUser);
      setLoading(false);
      return;
    }

    // Set user data and log session info
    const userData = Users?.[0];
    setUser(userData);

    // Single consolidated log with all relevant info
    console.log('User Session:', {
      email: user?.email,
      name: userData?.name || user?.user_metadata?.name,
      credits: userData?.credits,
      hasInterviews: userData ? 'Will fetch separately' : 'New user'
    });

    setLoading(false);
    } catch (error) {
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
