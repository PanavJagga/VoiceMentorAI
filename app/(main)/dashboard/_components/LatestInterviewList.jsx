'use client'

import React from "react";
import { Camera } from 'lucide-react';
import { Button } from '@/components/ui/button';
import InterviewCard from "./InterviewCard";
import { useUser } from '@/app/provider';
import { useRouter } from 'next/navigation';
import { useDashboard } from '@/context/DashboardContext';

function LatestInterviewList() {
  const { user } = useUser();
  const router = useRouter();
  const { interviewList, loading } = useDashboard();

  return (
    <div className='my-8'>
      <h2 className='text-2xl font-semibold text-gray-900 mb-6'>Your Interview History</h2>

      {interviewList?.length === 0 && (
        <div className='dashboard-card flex flex-col items-center justify-center mx-auto mt-12 mb-8 p-12 bg-white rounded-2xl shadow-lg border border-gray-100' style={{ maxWidth: 500, minHeight: 320 }}>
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
