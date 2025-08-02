"use client";
import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import WelcomeContainer from './dashboard/_components/WelcomeContainer';
import { usePathname, useSearchParams } from 'next/navigation';
import { useUser } from '@/app/provider';
import { supabase } from '@/lib/supabaseClient';
import { toast } from 'sonner';
import { LogOut } from 'lucide-react';

function DashBoardProviderContent({ children }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const step = searchParams.get('step');
  const router = useRouter();
  const { user } = useUser();
  const [isLoading, setIsLoading] = useState(true);

  const isCreateInterviewPage = pathname === '/dashboard/create-interview';
  const shouldShowWelcome = !(isCreateInterviewPage && step === '3');
  const isStep3 = isCreateInterviewPage && step === '3';

  // Redirect to landing page if user is not authenticated
  useEffect(() => {
    // Clear any problematic flags and interview-related state
    sessionStorage.removeItem('navigationInterrupted');
    sessionStorage.removeItem('mockFeedback');

    // Check if user just logged out
    const justLoggedOut = sessionStorage.getItem('justLoggedOut');
    if (justLoggedOut) {
      sessionStorage.removeItem('justLoggedOut');
      setIsLoading(false);
      router.push('/');
      return;
    }



    // Wait for user state to be determined
    if (user === undefined) {
      console.log('Dashboard: User state is undefined, waiting...');
      // Don't set loading to false here, let the timeout handle it
      return; // Still loading
    }

    if (user === null) {
      console.log('Dashboard: User is null, redirecting to landing page');
      setIsLoading(false);
      router.push('/');
      return;
    }

    // User is authenticated
    console.log('Dashboard: User authenticated, loading dashboard');
    setIsLoading(false);
  }, [user, router]);

  // Add timeout to prevent infinite loading
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (isLoading && user === undefined) {
        console.log('Dashboard loading timeout, redirecting to home');
        setIsLoading(false);
        router.push('/');
      } else if (isLoading) {
        console.log('Dashboard loading timeout, forcing load');
        setIsLoading(false);
      }
    }, 3000); // 3 second timeout (reduced from 5)

    return () => clearTimeout(timeout);
  }, [isLoading, user, router]);

  // Show loading while determining auth state
  if (isLoading || user === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  const handleLogout = async () => {
    try {
      // Set flag first to prevent race conditions
      sessionStorage.setItem('justLoggedOut', 'true');

      // Sign out from Supabase with retry mechanism
      let retryCount = 0;
      const maxRetries = 3;

      while (retryCount < maxRetries) {
        try {
          const { error } = await supabase.auth.signOut();
          if (!error) break;

          if (retryCount === maxRetries - 1) {
            throw error;
          }
          retryCount++;
          await new Promise(resolve => setTimeout(resolve, 500));
        } catch (err) {
          if (retryCount === maxRetries - 1) {
            throw err;
          }
          retryCount++;
        }
      }

      // Clear all session/local storage
      sessionStorage.clear();
      localStorage.clear();
      sessionStorage.setItem('justLoggedOut', 'true');

      // Show success message
      toast.success('Logged out successfully!');

      // Force redirect to home page
      window.location.href = '/';

    } catch (error) {
      console.error('Logout error:', error);

      // Force logout even if Supabase fails
      sessionStorage.clear();
      localStorage.clear();
      sessionStorage.setItem('justLoggedOut', 'true');

      toast.success('Logged out successfully!');
      window.location.href = '/';
    }
  };

  // Demo logout function for presentations
  const handleDemoLogout = async () => {
    try {
      // Clear all auth state immediately
      sessionStorage.clear();
      localStorage.clear();

      // Set demo mode to prevent auto-login
      sessionStorage.setItem('demoMode', 'true');
      sessionStorage.setItem('justLoggedOut', 'true');

      // Sign out from Supabase without waiting
      supabase.auth.signOut().catch(() => {
        // Ignore errors in demo mode
      });

      toast.success('Demo logout successful!');

      // Force redirect to home page
      window.location.href = '/';
    } catch (error) {
      console.error('Demo logout error:', error);
      // Force logout anyway
      window.location.href = '/';
    }
  };

  // All pages now render without sidebar - full screen
  return (
    <div className="full-viewport w-full bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Top Header with VoiceMentorAI Title */}
      <div className="w-full bg-white/90 backdrop-blur-sm border-b border-gray-200 shadow-sm sticky top-0 z-50">
        <div className="w-full px-4 py-3 flex items-center justify-between">
          <Link
            href="/"
            className="inline-block"
            onClick={() => {
              // Set flag to allow logged-in users to stay on landing page
              sessionStorage.setItem('fromDashboard', 'true');
            }}
          >
            <span className="text-2xl font-bold tracking-tight cursor-pointer hover:opacity-80 transition-opacity duration-200" style={{ color: '#8b5cf6' }}>
              VoiceMentorAI
            </span>
          </Link>

          {/* Logout Button */}
          {user && (
            <div className="flex items-center gap-2">
              {/* Demo Logout Button (for presentations) */}
              <button
                onClick={handleDemoLogout}
                className="bg-orange-500 hover:bg-orange-600 text-white px-3 py-2 rounded-lg flex items-center gap-2 transition-colors text-xs font-medium cursor-pointer"
                title="Demo Logout (for presentations)"
              >
                <LogOut className="h-3 w-3" />
                Demo
              </button>

              {/* Regular Logout Button */}
              <button
                onClick={handleLogout}
                className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors text-sm font-medium cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>

      {shouldShowWelcome && (
        <div className="p-4 sm:p-6 lg:p-8">
          <WelcomeContainer/>
        </div>
      )}
      {children}
    </div>
  );
}

function DashBoardProvider({ children }) {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <DashBoardProviderContent>{children}</DashBoardProviderContent>
    </Suspense>
  );
}

export default DashBoardProvider;
