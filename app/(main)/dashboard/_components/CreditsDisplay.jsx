'use client';

import React, { useState, useEffect } from 'react';
import { CreditCard, Crown, Plus, X, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/supabaseClient';
import { useUser } from '@/app/provider';
import { toast } from 'sonner';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUserData } from '@/context/UserDataContext';

function CreditsDisplay() {
  const { user } = useUser();
  const { refreshTrigger } = useUserData();
  const pathname = usePathname();
  const [userCredits, setUserCredits] = useState(0);
  const [isPremium, setIsPremium] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    const fetchUserCredits = async () => {
      if (user?.email) {
        try {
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
            console.log('Credits calculation:', { interviewCount, remainingCredits });
          }
        } catch (error) {
          console.error('Error fetching user credits:', error);
        } finally {
          setLoading(false);
        }
      } else {
        // No user, set defaults
        setUserCredits(3);
        setIsPremium(false);
        setLoading(false);
      }
    };

    fetchUserCredits();
  }, [user, pathname, refreshTrigger]); // Add refreshTrigger to dependencies

  // Also refresh when window gains focus (user comes back from another tab/page)
  useEffect(() => {
    const handleFocus = () => {
      if (user?.email) {
        const fetchUserCredits = async () => {
          try {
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
              const remainingCredits = Math.max(0, 3 - interviewCount);
              setUserCredits(remainingCredits);
            }
          } catch (error) {
            console.error('Error refreshing user credits:', error);
          }
        };
        fetchUserCredits();
      }
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [user]);

  const handleCancelPremium = async () => {
    if (!user?.email) return;

    setCancelling(true);
    try {
      // Update user's premium status to false
      const { error } = await supabase
        .from('Users')
        .update({ isPremium: false })
        .eq('email', user.email);

      if (error) {
        console.error('Error cancelling premium:', error);
        toast.error('Failed to cancel premium. Please try again.');
        return;
      }

      // Update local state
      setIsPremium(false);
      setShowCancelConfirm(false);

      // Recalculate credits for free tier
      const { data: interviews } = await supabase
        .from('Interviews')
        .select('id')
        .eq('userEmail', user.email);

      if (interviews) {
        const interviewCount = interviews.length;
        const remainingCredits = Math.max(0, 3 - interviewCount);
        setUserCredits(remainingCredits);
      }

      toast.success('Premium subscription cancelled successfully!');
    } catch (error) {
      console.error('Unexpected error cancelling premium:', error);
      toast.error('An error occurred while cancelling premium.');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 animate-pulse">
        <div className="h-6 bg-gray-200 rounded mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg border border-gray-200 p-4 sm:p-6">
      {isPremium ? (
        <>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
              <div className="bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full p-2 sm:p-3 flex-shrink-0">
                <Crown className="h-5 sm:h-6 w-5 sm:w-6 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-base sm:text-lg font-bold text-gray-900 truncate">Premium Member</h3>
                <p className="text-xs sm:text-sm text-gray-600">Unlimited interviews available</p>
              </div>
            </div>
            <div className="text-right flex-shrink-0 ml-2">
              <div className="text-xl sm:text-2xl font-bold text-yellow-600">∞</div>
              <p className="text-xs text-gray-500">Unlimited</p>
            </div>
          </div>

          {/* Cancel Premium Section */}
          <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-gray-200">
            {!showCancelConfirm ? (
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-gray-900">
                    Manage Subscription
                  </p>
                  <p className="text-xs text-gray-600">
                    Cancel your premium subscription anytime
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300 w-full sm:w-auto"
                  onClick={() => setShowCancelConfirm(true)}
                >
                  <X className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Cancel Premium</span>
                  <span className="sm:hidden">Cancel</span>
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-amber-600">
                  <AlertTriangle className="h-4 w-4 flex-shrink-0" />
                  <p className="text-sm font-medium">
                    Are you sure you want to cancel Premium?
                  </p>
                </div>
                <p className="text-xs text-gray-600">
                  You'll lose access to unlimited interviews and return to the free plan (3 interviews total).
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowCancelConfirm(false)}
                    disabled={cancelling}
                    className="w-full sm:w-auto"
                  >
                    Keep Premium
                  </Button>
                  <Button
                    size="sm"
                    className="bg-red-600 hover:bg-red-700 text-white w-full sm:w-auto"
                    onClick={handleCancelPremium}
                    disabled={cancelling}
                  >
                    {cancelling ? 'Cancelling...' : 'Yes, Cancel'}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <div className="bg-gradient-to-r from-blue-500 to-purple-500 rounded-full p-2 sm:p-3 flex-shrink-0">
              <CreditCard className="h-5 sm:h-6 w-5 sm:w-6 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-base sm:text-lg font-bold text-gray-900 truncate">Interview Credits</h3>
              <p className="text-xs sm:text-sm text-gray-600">
                {userCredits > 0
                  ? `${userCredits} interview${userCredits === 1 ? '' : 's'} remaining`
                  : 'No credits remaining'
                }
              </p>
            </div>
          </div>
          <div className="text-right flex-shrink-0 ml-2">
            <div className={`text-xl sm:text-2xl font-bold ${userCredits > 0 ? 'text-blue-600' : 'text-red-500'}`}>
              {userCredits}
            </div>
            <p className="text-xs text-gray-500">Credits</p>
          </div>
        </div>
      )}

      {!isPremium && userCredits <= 1 && (
        <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-gray-200">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-gray-900">
                {userCredits === 0 ? 'Out of credits?' : 'Running low on credits?'}
              </p>
              <p className="text-xs text-gray-600">
                Upgrade to Premium for unlimited interviews
              </p>
            </div>
            <Link href="/premium">
              <Button size="sm" className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white w-full sm:w-auto">
                <Crown className="h-4 w-4 mr-2" />
                Upgrade
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default CreditsDisplay;
