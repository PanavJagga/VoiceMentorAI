'use client'

import React, { useState, useEffect } from "react";
import { Camera } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from "@/lib/supabaseClient";
import InterviewCard from "./InterviewCard";
import { useUser } from '@/app/provider';
import { usePathname, useRouter } from 'next/navigation';

function LatestInterviewList() {
  const [interviewList, setInterviewList] = useState([]);
  const { user } = useUser();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (user?.email) {
      console.log('LatestInterviewList: User detected, fetching interviews');

      // Check for dashboard refresh signal
      const refreshSignal = localStorage.getItem('dashboardRefresh');
      if (refreshSignal) {
        localStorage.removeItem('dashboardRefresh');
      }

      // Immediate fetch for better responsiveness
      GetInterviewList();
    } else if (user === null) {
      // User is explicitly null (logged out)
      console.log('LatestInterviewList: No user, clearing list');
      setInterviewList([]);
    }
    // If user is undefined, keep current state (still loading)
  }, [user?.email]);

  // Refresh when window gains focus or navigation occurs
  useEffect(() => {
    const handleFocus = () => {
      if (user?.email) {
        console.log('LatestInterviewList: Window focus, refreshing interviews');
        GetInterviewList();
      }
    };

    const handleVisibilityChange = () => {
      if (!document.hidden && user?.email) {
        console.log('LatestInterviewList: Visibility change, refreshing interviews');
        GetInterviewList();
      }
    };

    const handleStorageChange = (e) => {
      // Handle storage changes (like interview creation)
      if ((e.key === 'interviewCreated' || e.key === 'dashboardRefresh') && user?.email) {
        console.log('LatestInterviewList: Storage event detected:', e.key);
        // Add small delay to ensure database consistency
        setTimeout(() => {
          GetInterviewList();
        }, 500);
        localStorage.removeItem(e.key);
      }
    };

    window.addEventListener('focus', handleFocus);
    window.addEventListener('storage', handleStorageChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('storage', handleStorageChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [user?.email]);

  const GetInterviewList = async () => {
    if (!user?.email) {
      console.log('No user email, setting empty list');
      setInterviewList([]);
      return;
    }

    try {
      console.log('Fetching interviews for user:', user.email);

      const { data, error } = await supabase
        .from('Interviews')
        .select('*')
        .eq('userEmail', user.email)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Supabase error fetching interviews:', error);
        setInterviewList([]);
        return;
      }

      console.log('Successfully fetched interviews:', data?.length || 0, 'interviews');
      setInterviewList(data || []);
    } catch (error) {
      console.error('Error fetching interviews:', error);
      setInterviewList([]);
    }
  };

  return (
    <div className='my-8'>
      <h2 className='text-2xl font-semibold text-gray-900 mb-6'>Your Interview History</h2>

      {interviewList?.length === 0 && (
        <div className='flex flex-col items-center justify-center mx-auto mt-12 mb-8 p-12 bg-white rounded-2xl shadow-lg border border-gray-100' style={{ maxWidth: 500, minHeight: 320 }}>
          <div className="flex items-center justify-center w-20 h-20 bg-gradient-to-br from-purple-500 to-blue-600 rounded-2xl mb-6">
            <Camera className='h-10 w-10 text-white' />
          </div>
          <h3 className='text-xl font-semibold text-gray-900 mb-3 text-center'>No Interviews Yet</h3>
          <p className='text-gray-600 mb-6 text-center leading-relaxed'>
            Start your interview journey by creating your first AI-powered interview session
          </p>
          <Button
            className='bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white cursor-pointer px-8 py-3 text-base font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105'
            style={{ minWidth: 220 }}
            onClick={() => router.push('/dashboard/create-interview')}
          >
            Create Your First Interview
          </Button>
        </div>
      )}

      {interviewList && interviewList.length > 0 && (
        <div className="space-y-4">
          {interviewList.map((interview, index) => (
            <InterviewCard interview={interview} key={index} />
          ))}
        </div>
      )}
    </div>
  );
}

export default LatestInterviewList;
