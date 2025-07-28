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

        // If we're on the landing page with tokens in hash, redirect to callback
        if (window.location.pathname === '/' && window.location.hash.includes('access_token')) {
          console.log('Redirecting from landing page to callback');
          router.replace('/auth/callback' + window.location.hash);
          return;
        }

        // Handle the auth callback by exchanging the code for a session
        const { data, error } = await supabase.auth.getSession();

        if (error) {
          console.error('Auth callback error:', error);
          toast.error('Authentication failed. Please try again.');
          router.replace('/auth');
          return;
        }

        if (data.session) {
          console.log('Session found, redirecting to dashboard');
          toast.success('Successfully signed in! Welcome to VoiceMentorAI!');
          // Clean the URL and redirect
          window.history.replaceState({}, document.title, '/auth/callback');
          router.replace('/dashboard?refresh=' + Date.now());
          return;
        }

        // If no session yet, check for URL hash parameters (OAuth callback)
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const accessToken = hashParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token');

        console.log('Hash params:', { accessToken: !!accessToken, refreshToken: !!refreshToken });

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
            router.push('/auth');
            return;
          }

          if (sessionData.session) {
            console.log('Session created successfully');
            toast.success('Successfully signed in! Welcome to VoiceMentorAI!');
            // Clean the URL by removing the hash
            window.history.replaceState({}, document.title, window.location.pathname);
            router.push('/dashboard?refresh=' + Date.now());
            return;
          }
        }

        // If we get here, no valid session was found
        console.log('No valid session found, redirecting to auth');
        router.push('/auth');
      } catch (error) {
        console.error('Unexpected error:', error);
        toast.error('Something went wrong. Please try again.');
        router.push('/auth');
      }
    };

    // Add a small delay to ensure the page has loaded
    const timer = setTimeout(handleAuthCallback, 100);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Verifying your account...</h2>
        <p className="text-gray-600">Please wait while we confirm your email address.</p>
      </div>
    </div>
  );
}
