"use client";
import React, { Suspense, useEffect } from 'react';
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

  const isCreateInterviewPage = pathname === '/dashboard/create-interview';
  const shouldShowWelcome = !(isCreateInterviewPage && step === '3');
  const isStep3 = isCreateInterviewPage && step === '3';

  // Redirect to landing page if user is not authenticated
  useEffect(() => {
    // Check if user just logged out
    const justLoggedOut = sessionStorage.getItem('justLoggedOut');
    if (justLoggedOut || !user) {
      router.push('/');
    }
  }, [user, router]);

  const handleLogout = async () => {
    console.log('Dashboard logout clicked');
    try {
      // Sign out from Supabase
      console.log('Calling supabase.auth.signOut()');
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('Logout error:', error);
        toast.error('Failed to log out. Please try again.');
        return;
      }
      console.log('Supabase signOut successful');

      // Clear session storage
      sessionStorage.clear();

      // Set flag to prevent auto-redirect to dashboard
      sessionStorage.setItem('justLoggedOut', 'true');

      // Show success message
      toast.success('Logged out successfully!');

      // Force redirect to home page using window.location
      window.location.href = '/';

    } catch (error) {
      console.error('Unexpected logout error:', error);
      toast.error('An error occurred during logout.');
    }
  };

  // All pages now render without sidebar - full screen
  return (
    <div className="full-viewport w-full bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Top Header with VoiceMentorAI Title */}
      <div className="w-full bg-white/90 backdrop-blur-sm border-b border-gray-200 shadow-sm sticky top-0 z-50">
        <div className="w-full px-4 py-3 flex items-center justify-between">
          <Link href="/" className="inline-block">
            <span className="text-2xl font-bold tracking-tight cursor-pointer hover:opacity-80 transition-opacity duration-200" style={{ color: '#8b5cf6' }}>
              VoiceMentorAI
            </span>
          </Link>

          {/* Logout Button */}
          {user && (
            <button
              onClick={handleLogout}
              className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors text-sm font-medium cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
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
