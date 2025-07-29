import React, { useState, useEffect } from 'react';
import { Video, Plus, Mic, Crown, Lock } from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';
import { useUser } from '@/app/provider';
import { useUserData } from '@/context/UserDataContext';
import { toast } from 'sonner';
import { usePathname } from 'next/navigation';

function CreateOptions() {
  const { user } = useUser();
  const { refreshTrigger } = useUserData();
  const pathname = usePathname();
  const [userCredits, setUserCredits] = useState(0);
  const [isPremium, setIsPremium] = useState(false);
  const [loading, setLoading] = useState(true);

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

          if (!interviewError && interviews) {
            const interviewCount = interviews.length;
            const remainingCredits = Math.max(0, 3 - interviewCount); // 3 is the free limit
            setUserCredits(remainingCredits);
          }
        } catch (error) {
          console.error('Error fetching user credits:', error);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchUserCredits();
  }, [user, pathname, refreshTrigger]); // Add refreshTrigger to dependencies

  const handleCreateInterviewClick = (e) => {
    if (!isPremium && userCredits <= 0) {
      e.preventDefault();
      toast.error('You have no credits remaining. Please upgrade to Premium for unlimited interviews.');
    }
  };

  const canCreateInterview = isPremium || userCredits > 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 w-full">
      {/* Create New Interview Card */}
      {canCreateInterview ? (
        <Link
          href={'/dashboard/create-interview'}
          className="group bg-white hover:bg-gradient-to-br hover:from-purple-50 hover:to-blue-50 border border-gray-200 hover:border-purple-300 rounded-lg sm:rounded-xl p-4 sm:p-6 cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-105"
        >
          <div className="flex items-center justify-center w-12 sm:w-14 h-12 sm:h-14 bg-gradient-to-br from-purple-500 to-blue-600 rounded-lg sm:rounded-xl mb-3 sm:mb-4 group-hover:scale-110 transition-transform duration-300">
            <Video className="h-6 sm:h-7 w-6 sm:w-7 text-white" />
          </div>
          <h2 className="font-bold text-lg sm:text-xl text-gray-900 mb-2">Create New Interview</h2>
          <p className="text-gray-600 text-xs sm:text-sm leading-relaxed">
            Create AI-powered interviews and schedule them with candidates
          </p>
          <div className="mt-3 sm:mt-4 flex items-center text-purple-600 text-xs sm:text-sm font-medium">
            <span>Get Started</span>
            <Plus className="ml-2 h-3 sm:h-4 w-3 sm:w-4 group-hover:translate-x-1 transition-transform duration-300" />
          </div>
        </Link>
      ) : (
        <div
          onClick={handleCreateInterviewClick}
          className="group bg-white border border-gray-200 rounded-lg sm:rounded-xl p-4 sm:p-6 cursor-pointer transition-all duration-300 relative opacity-75"
        >
          <div className="flex items-center justify-center w-12 sm:w-14 h-12 sm:h-14 bg-gradient-to-br from-gray-400 to-gray-500 rounded-lg sm:rounded-xl mb-3 sm:mb-4">
            <Lock className="h-6 sm:h-7 w-6 sm:w-7 text-white" />
          </div>
          <h2 className="font-bold text-lg sm:text-xl text-gray-900 mb-2">Create New Interview</h2>
          <p className="text-gray-600 text-xs sm:text-sm leading-relaxed">
            Upgrade to Premium or get more credits to create interviews
          </p>
          <div className="mt-3 sm:mt-4 flex items-center text-gray-500 text-xs sm:text-sm font-medium">
            <span>No Credits</span>
            <Crown className="ml-2 h-3 sm:h-4 w-3 sm:w-4" />
          </div>
          <div className="mt-2 sm:mt-3">
            <Link href="/premium">
              <div className="inline-flex items-center px-2 sm:px-3 py-1 bg-gradient-to-r from-purple-600 to-blue-600 text-white text-xs font-medium rounded-full hover:from-purple-700 hover:to-blue-700 transition-colors">
                <Crown className="h-3 w-3 mr-1" />
                Upgrade to Premium
              </div>
            </Link>
          </div>
        </div>
      )}

      {/* Quick Practice Card */}
      <div className="group bg-white hover:bg-gradient-to-br hover:from-blue-50 hover:to-purple-50 border border-gray-200 hover:border-blue-300 rounded-lg sm:rounded-xl p-4 sm:p-6 cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-105">
        <div className="flex items-center justify-center w-12 sm:w-14 h-12 sm:h-14 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg sm:rounded-xl mb-3 sm:mb-4 group-hover:scale-110 transition-transform duration-300">
          <Mic className="h-6 sm:h-7 w-6 sm:w-7 text-white" />
        </div>
        <h2 className="font-bold text-lg sm:text-xl text-gray-900 mb-2">Quick Practice</h2>
        <p className="text-gray-600 text-xs sm:text-sm leading-relaxed">
          Practice with common interview questions to improve your skills
        </p>
        <div className="mt-3 sm:mt-4 flex items-center text-blue-600 text-xs sm:text-sm font-medium">
          <span>Coming Soon</span>
          <Plus className="ml-2 h-3 sm:h-4 w-3 sm:w-4 opacity-50" />
        </div>
      </div>

      {/* Analytics Card */}
      <div className="group bg-white hover:bg-gradient-to-br hover:from-green-50 hover:to-blue-50 border border-gray-200 hover:border-green-300 rounded-lg sm:rounded-xl p-4 sm:p-6 cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-105">
        <div className="flex items-center justify-center w-12 sm:w-14 h-12 sm:h-14 bg-gradient-to-br from-green-500 to-blue-600 rounded-lg sm:rounded-xl mb-3 sm:mb-4 group-hover:scale-110 transition-transform duration-300">
          <div className="text-white text-lg sm:text-xl font-bold">📊</div>
        </div>
        <h2 className="font-bold text-lg sm:text-xl text-gray-900 mb-2">View Analytics</h2>
        <p className="text-gray-600 text-xs sm:text-sm leading-relaxed">
          Track your interview performance and improvement over time
        </p>
        <div className="mt-3 sm:mt-4 flex items-center text-green-600 text-xs sm:text-sm font-medium">
          <span>Coming Soon</span>
          <Plus className="ml-2 h-3 sm:h-4 w-3 sm:w-4 opacity-50" />
        </div>
      </div>
    </div>
  );
}

export default CreateOptions;
