'use client';

import axios from 'axios';
import { Loader2Icon, Crown, CreditCard, RefreshCw } from 'lucide-react';
import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import QuestionListContainer from './QuestionListContainer';
import { supabase } from '@/lib/supabaseClient';
import { v4 as uuidv4 } from 'uuid';
import { useUser } from '@/app/provider';
import { useCredits } from '@/hooks/useCredits';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

function QuestionList({ formData }) {
  const [loading, setLoading] = useState(false);
  const [questionList, setQuestionList] = useState([]);
  const [error, setError] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const { user } = useUser();
  const { userCredits, isPremium, refreshCredits, canCreateInterview } = useCredits();
  const isMountedAndCalled = useRef(false);
  const router = useRouter();

  const generateQuestionList = async () => {
    setLoading(true);
    setError(null);

    const timeoutId = setTimeout(() => {
      setLoading(false);
      setError('Request timed out. Please try again.');
    }, 30000);

    try {
      const response = await axios.post('/api/ai-model', {
        ...formData,
      });

      clearTimeout(timeoutId);

      const rawText = response.data.raw;
      const cleaned = rawText.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleaned);

      const uniqueQuestions = Array.from(
        new Map(parsed.interviewQuestions.map((q) => [q.question, q])).values()
      );

      setQuestionList(uniqueQuestions);
      setError(null);
    } catch (error) {
      clearTimeout(timeoutId);
      console.error('Question generation error:', error);
      setError('Failed to generate questions. Please try again.');
      setQuestionList([]);
    } finally {
      setLoading(false);
    }
  };

  const resetAndRetry = () => {
    setError(null);
    setQuestionList([]);
    isMountedAndCalled.current = false;
    generateQuestionList();
  };



  useEffect(() => {
    if (
      formData?.jobPosition &&
      formData?.jobDescription &&
      !isMountedAndCalled.current
    ) {
      isMountedAndCalled.current = true;
      generateQuestionList();
    }
  }, [formData]);





  const handleFinish = async () => {
    if (!user?.email) {
      toast.error('Please log in to create an interview');
      return;
    }

    if (!questionList?.length) {
      toast.error('No questions available');
      return;
    }

    if (!canCreateInterview) {
      toast.error('No credits remaining. Please upgrade to Premium.');
      return;
    }

    setIsCreating(true);
    const interview_id = uuidv4();

    try {
      // Create interview first
      const { error } = await supabase
        .from('Interviews')
        .insert([{
          jobPosition: formData.jobPosition,
          jobDescription: formData.jobDescription,
          duration: formData.duration,
          type: formData.type,
          questionList: questionList,
          userEmail: user.email,
          interview_id: interview_id,
        }]);

      if (error) {
        throw error;
      }

      // Refresh credits
      refreshCredits();

      // Show success and redirect
      toast.success('Interview created successfully!');
      router.push(`/dashboard/create-interview?interview_id=${interview_id}&step=3`);
    } catch (error) {
      console.error('Interview creation error:', error);
      toast.error('Failed to create interview. Please try again.');
      setIsCreating(false);
    }
  };

  if (!formData?.jobPosition || !formData?.jobDescription) {
    return (
      <div className="p-10 text-red-500">
        Job position and description are required.
      </div>
    );
  }

  return (
    <div>
      {loading && (
        <div className="bg-white/90 backdrop-blur-sm border border-gray-200 rounded-2xl p-6 lg:p-8 shadow-xl">
          <div className="flex flex-col sm:flex-row items-center gap-4 lg:gap-6">
            <div className="flex items-center justify-center w-16 h-16 bg-purple-600 rounded-2xl flex-shrink-0">
              <Loader2Icon className="animate-spin h-8 w-8 text-white" />
            </div>
            <div className="text-center sm:text-left">
              <h2 className="text-xl lg:text-2xl font-bold text-gray-900 mb-2">Generating Interview Questions</h2>
              <p className="text-gray-600 leading-relaxed text-sm lg:text-base">
                Our AI is crafting personalized questions based on your job position and requirements.
              </p>
              <div className="mt-3 flex items-center justify-center sm:justify-start gap-2">
                <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse delay-100"></div>
                <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse delay-200"></div>
                <span className="text-sm text-gray-500 ml-2">This may take a few moments...</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {error && !loading && (
        <div className="bg-white/90 backdrop-blur-sm border border-red-200 rounded-2xl p-6 lg:p-8 shadow-xl">
          <div className="text-center">
            <div className="flex items-center justify-center w-16 h-16 bg-red-100 rounded-2xl mx-auto mb-4">
              <RefreshCw className="h-8 w-8 text-red-600" />
            </div>
            <h2 className="text-xl lg:text-2xl font-bold text-gray-900 mb-2">Something went wrong</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <Button
              onClick={resetAndRetry}
              className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Reset & Try Again
            </Button>
          </div>
        </div>
      )}

      {!loading && questionList.length > 0 && (
        <div className="space-y-6">
          <QuestionListContainer questionList={questionList} />

          {/* Credits Info & Finish Button */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-gray-200">
            {/* Credits Display */}
            {!isPremium && (
              <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CreditCard className="h-6 w-6 text-blue-600" />
                    <div>
                      <p className="text-sm font-semibold text-gray-900">
                        Credits Remaining: <span className="text-blue-600">{userCredits}</span>
                      </p>
                      <p className="text-xs text-gray-600">
                        {userCredits > 0 ? 'Each interview uses 1 credit' : 'No credits remaining'}
                      </p>
                    </div>
                  </div>
                  {userCredits <= 1 && (
                    <Link href="/premium">
                      <Button size="sm" className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white">
                        <Crown className="h-4 w-4 mr-2" />
                        Upgrade
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            )}

            {isPremium && (
              <div className="mb-6 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl border border-yellow-200">
                <div className="flex items-center gap-3">
                  <Crown className="h-6 w-6 text-yellow-600" />
                  <div>
                    <p className="text-sm font-semibold text-gray-900">Premium Member</p>
                    <p className="text-xs text-gray-600">Unlimited interviews available</p>
                  </div>
                </div>
              </div>
            )}

            {/* Finish Button */}
            <Button
              onClick={() => handleFinish()}
              disabled={(!isPremium && userCredits <= 0) || isCreating}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white py-4 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isCreating ? (
                <>
                  <Loader2Icon className="animate-spin h-5 w-5 mr-2" />
                  Creating Interview...
                </>
              ) : (!isPremium && userCredits <= 0) ? (
                'No Credits Available'
              ) : (
                'Finish & Create Interview'
              )}
            </Button>



            {!isPremium && userCredits <= 0 && (
              <div className="mt-4 text-center">
                <p className="text-sm text-gray-600 mb-3">
                  You've used all your free credits. Upgrade to Premium for unlimited interviews!
                </p>
                <Link href="/premium">
                  <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white">
                    <Crown className="h-4 w-4 mr-2" />
                    Go Premium
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default QuestionList;
