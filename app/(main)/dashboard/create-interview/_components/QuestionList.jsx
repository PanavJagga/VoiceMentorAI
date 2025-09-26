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
  // We need the updateCredits function from the hook
  const { userCredits, isPremium, updateCredits, loading: creditsLoading } = useCredits();
  
  // Debug logging
  console.log('QuestionList - User:', user?.email);
  console.log('QuestionList - isPremium:', isPremium);
  console.log('QuestionList - userCredits:', userCredits);
  console.log('QuestionList - creditsLoading:', creditsLoading);
  console.log('QuestionList - saveLoading:', saveLoading);
  console.log('QuestionList - Button should be disabled:', saveLoading || (creditsLoading && !isPremium) || (!isPremium && userCredits <= 0)); 
  const [saveLoading, setSaveLoading] = useState(false);
  const isMountedAndCalled = useRef(false);

  // Reliability helpers
  const withTimeout = async (promise, ms, label) => {
    return Promise.race([
      promise,
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error(`${label || 'Operation'} timed out`)), ms)
      ),
    ]);
  };

  const retry = async (fn, attempts = 2, delayMs = 800) => {
    let lastErr;
    for (let i = 0; i < attempts; i++) {
      try {
        return await fn();
      } catch (err) {
        lastErr = err;
        await new Promise(r => setTimeout(r, delayMs));
      }
    }
    throw lastErr;
  };

  const generateQuestionList = async () => {
    setLoading(true);
    try {
      const response = await axios.post('/api/ai-model', {
        ...formData,
      });

      const rawText = response.data.raw;
      console.log('✅ Raw from Gemini:', rawText);

      const cleaned = rawText.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleaned);

      const uniqueQuestions = Array.from(
        new Map(parsed.interviewQuestions.map((q) => [q.question, q])).values()
      );

      setQuestionList(uniqueQuestions);
    } catch (error) {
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

  const handleFinish = async () => {
    setSaveLoading(true);
    const interview_id = uuidv4();

    try {
      // 1. Check if the user has credits before proceeding, even though the button is disabled.
      if (!isPremium && userCredits <= 0) {
        toast.error('You do not have enough credits to create an interview.');
        return;
      }

      // 2. Insert interview first with timeout + retry
      const insertOnce = async () => {
        return withTimeout(
          supabase
            .from('Interviews')
            .insert([
              {
                ...formData,
                questionList: questionList,
                userEmail: user?.email,
                interview_id: interview_id,
                usedCredit: !isPremium,
              },
            ])
            .select(),
          12000,
          'Saving interview'
        );
      };

      const { data, error } = await retry(insertOnce, 3, 1000);

      if (error) {
        console.error('❌ Error creating interview:', error);
        toast.error('Failed to create interview. Please try again.');
        return; // Stop execution if saving the interview fails
      }

      // 3. If interview creation is successful, update credits for free users only
      if (!isPremium && data) {
        try {
          await updateCredits(-1); // Decrease credit count by 1
        } catch (creditError) {
          console.error('❌ Error updating credits:', creditError);
          // Display a non-critical error about credits to the user.
          toast.warning('Interview created, but there was an issue updating your credits. Please refresh.');
        }
      }

      // 4. Navigate to the interview link
      onCreateLink(interview_id);
    } catch (error) {
      console.error('❌ Unexpected error in handleFinish:', error);
      toast.error(error?.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setSaveLoading(false);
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
            {/* Credits Display - Only show for free users */}
            {!isPremium && (
              <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CreditCard className="h-6 w-6 text-blue-600" />
                    <div>
                      <p className="text-sm font-semibold text-gray-900">
                        Credits Remaining: <span className="text-blue-600">{creditsLoading ? '...' : userCredits}</span>
                      </p>
                      <p className="text-xs text-gray-600">
                        {userCredits > 0 ? 'Each interview uses 1 credit' : 'No credits remaining'}
                      </p>
                    </div>
                  </div>
                  {!creditsLoading && userCredits <= 1 && (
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

            {/* Finish Button */}
            <Button
              onClick={handleFinish}
              disabled={saveLoading || (creditsLoading && !isPremium) || (!isPremium && userCredits <= 0)}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white py-4 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saveLoading && <Loader2 className="animate-spin mr-3 h-5 w-5" />}
              {saveLoading ? 'Creating Interview...' :
                (creditsLoading && !isPremium) ? 'Loading...' :
                (!isPremium && userCredits <= 0) ? 'No Credits Available' :
                'Finish & Create Interview'}
            </Button>

            {!isPremium && !creditsLoading && userCredits <= 0 && (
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