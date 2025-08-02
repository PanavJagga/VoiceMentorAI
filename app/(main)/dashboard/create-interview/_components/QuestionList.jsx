'use client';

import axios from 'axios';
import { Loader2Icon, Crown, CreditCard } from 'lucide-react';
import { Loader2 } from 'lucide-react';
import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import QuestionListContainer from './QuestionListContainer';
import { supabase } from '@/lib/supabaseClient';
import { v4 as uuidv4 } from 'uuid';
import { useUser } from '@/app/provider';
import { useCredits } from '@/hooks/useCredits';
import Link from 'next/link';

function QuestionList({ formData, onCreateLink }) {
  const [loading, setLoading] = useState(true);
  const [questionList, setQuestionList] = useState([]);
  const { user } = useUser();
  const { userCredits, isPremium, refreshCredits, canCreateInterview } = useCredits();
  const [saveLoading, setSaveLoading] = useState(false);
  const isMountedAndCalled = useRef(false);
  const isCreatingInterview = useRef(false);

  const generateQuestionList = async () => {
    setLoading(true);

    // Add timeout to prevent infinite loading
    const timeoutId = setTimeout(() => {
      console.log('Question generation timeout');
      setLoading(false);
      toast.error('Request timed out. Please try again.');
    }, 30000); // 30 seconds timeout

    try {
      console.log('Generating questions for:', formData.jobPosition);

      const response = await axios.post('/api/ai-model', {
        ...formData,
      });

      clearTimeout(timeoutId);

      const rawText = response.data.raw;
      console.log('✅ Raw from Gemini:', rawText);

      const cleaned = rawText.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleaned);

      const uniqueQuestions = Array.from(
        new Map(parsed.interviewQuestions.map((q) => [q.question, q])).values()
      );

      console.log('✅ Generated questions:', uniqueQuestions.length);
      setQuestionList(uniqueQuestions);
    } catch (error) {
      clearTimeout(timeoutId);
      console.error('❌ Error parsing response:', error);
      toast.error('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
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

  // Cleanup effect to reset flags on unmount
  useEffect(() => {
    return () => {
      isCreatingInterview.current = false;
    };
  }, []);

  // Test function to bypass database
  const handleTestFinish = () => {
    console.log('🧪 Test finish called - bypassing database');
    const test_interview_id = 'test-' + Date.now();
    onCreateLink(test_interview_id);
  };

  const handleFinish = async () => {
    // Prevent multiple simultaneous calls
    if (saveLoading || handleFinish.isRunning) {
      console.log('Interview creation already in progress');
      return;
    }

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

    console.log('🚀 Starting interview creation...');
    handleFinish.isRunning = true;
    setSaveLoading(true);

    // Add timeout protection
    const timeoutId = setTimeout(() => {
      console.log('⏰ Interview creation timeout');
      setSaveLoading(false);
      handleFinish.isRunning = false;
      toast.error('Interview creation timed out. Please try again.');
    }, 10000); // 10 seconds timeout

    const interview_id = uuidv4();

    try {
      console.log('Creating interview with data:', {
        jobPosition: formData.jobPosition,
        jobDescription: formData.jobDescription?.substring(0, 100) + '...',
        duration: formData.duration,
        type: formData.type,
        userEmail: user.email,
        questionCount: questionList.length,
        interview_id: interview_id,
        questionListSample: questionList.slice(0, 2)
      });

      console.log('Starting Supabase insert operation...');

      // Create the Supabase operation
      const supabaseOperation = supabase
        .from('Interviews')
        .insert([{
          jobPosition: formData.jobPosition,
          jobDescription: formData.jobDescription,
          duration: formData.duration,
          type: formData.type,
          questionList: questionList,
          userEmail: user.email,
          interview_id: interview_id,
        }])
        .select();

      // Create a timeout promise
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => {
          reject(new Error('Supabase operation timeout after 8 seconds'));
        }, 8000);
      });

      // Race between the operation and timeout
      const { data, error } = await Promise.race([supabaseOperation, timeoutPromise]);

      console.log('Supabase operation completed');

      clearTimeout(timeoutId);

      if (error) {
        console.error('❌ Supabase error:', error);
        throw error;
      }

      console.log('✅ Interview created successfully:', data);
      toast.success('Interview created successfully!');

      // Trigger state updates across the app
      try {
        refreshCredits();
        localStorage.setItem('interviewCreated', Date.now().toString());
        localStorage.setItem('creditUpdate', Date.now().toString());
      } catch (storageError) {
        console.warn('Storage update failed:', storageError);
      }

      console.log('📋 Calling onCreateLink...');
      onCreateLink(interview_id);
    } catch (error) {
      clearTimeout(timeoutId);
      console.error('❌ Error creating interview:', error);
      toast.error('Failed to create interview. Please try again.');
    } finally {
      setSaveLoading(false);
      handleFinish.isRunning = false;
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
              disabled={saveLoading || (!isPremium && userCredits <= 0)}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white py-4 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saveLoading && <Loader2 className="animate-spin mr-3 h-5 w-5" />}
              {saveLoading ? 'Creating Interview...' :
               (!isPremium && userCredits <= 0) ? 'No Credits Available' :
               'Finish & Create Interview'}
            </Button>

            {/* Test Button - for debugging */}
            <Button
              onClick={handleTestFinish}
              variant="outline"
              className="w-full mt-3 border-blue-300 text-blue-600 hover:bg-blue-50"
            >
              🧪 Test Skip Database (Debug)
            </Button>

            {/* Reset Button - appears when stuck loading */}
            {saveLoading && (
              <Button
                onClick={() => {
                  console.log('Manual reset triggered');
                  setSaveLoading(false);
                  handleFinish.isRunning = false;
                  toast.info('Reset loading state. You can try again.');
                }}
                variant="outline"
                className="w-full mt-3 border-red-300 text-red-600 hover:bg-red-50"
              >
                Reset & Try Again
              </Button>
            )}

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
