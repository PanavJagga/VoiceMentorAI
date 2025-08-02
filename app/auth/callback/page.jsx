'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { toast } from 'sonner';

export default function AuthCallback() {
  const router = useRouter();

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        console.log('Auth callback - Current URL:', window.location.href);

        // Clear any logout flags
        sessionStorage.removeItem('justLoggedOut');

        // Check for URL hash parameters (OAuth callback)
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const accessToken = hashParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token');

        if (accessToken && refreshToken) {
          console.log('Setting session with tokens');
          // Set the session using the tokens from the URL
          const { data: sessionData, error: sessionError } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken
          });

          if (sessionError) {
            console.error('Session error:', sessionError);
            toast.error('Authentication failed. Please try again.');
            router.replace('/auth');
            return;
          }

          if (sessionData.session) {
            console.log('Session created successfully');
            toast.success('Successfully signed in! Welcome to VoiceMentorAI!');
            // Clean the URL and redirect
            window.history.replaceState({}, document.title, '/auth/callback');
            router.replace('/dashboard');
            return;
          }
        }

        // Check if we already have a session
        const { data, error } = await supabase.auth.getSession();

        if (data.session && !error) {
          console.log('Existing session found, redirecting to dashboard');
          toast.success('Successfully signed in! Welcome to VoiceMentorAI!');
          router.replace('/dashboard');
          return;
        }

        // If we get here, no valid session was found
        console.log('No valid session found, redirecting to auth');
        router.replace('/auth');
      } catch (error) {
        console.error('Unexpected error:', error);
        toast.error('Something went wrong. Please try again.');
        router.replace('/auth');
      }
    };

    // Execute immediately
    handleAuthCallback();
  }, [router]);

  return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Redirecting...</h2>
      </div>
    </div>
  );
}
