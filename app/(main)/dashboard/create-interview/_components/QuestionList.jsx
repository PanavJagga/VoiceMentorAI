'use client';

import axios from 'axios';
import { Loader2Icon, Crown, CreditCard, Loader2 } from 'lucide-react';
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
  const {
    userCredits,
    isPremium,
    updateCredits,
    refreshCredits,
    loading: creditsLoading,
  } = useCredits();
  const [saveLoading, setSaveLoading] = useState(false);
  const isMountedAndCalled = useRef(false);

  // ✅ Generate AI question list once
  useEffect(() => {
    const generateQuestionList = async () => {
      setLoading(true);
      try {
        const response = await axios.post('/api/ai-model', { ...formData });
        const rawText = response.data.raw || '';
        console.log('✅ Raw from Gemini:', rawText);

        const cleaned = rawText.replace(/```json|```/g, '').trim();
        const parsed = JSON.parse(cleaned);

        const uniqueQuestions = Array.from(
          new Map(parsed.interviewQuestions.map((q) => [q.question, q])).values()
        );

        setQuestionList(uniqueQuestions);
      } catch (error) {
        console.error('❌ Error generating questions:', error);
        toast.error('Something went wrong while generating questions.');
      } finally {
        setLoading(false);
      }
    };

    if (formData?.jobPosition && formData?.jobDescription && !isMountedAndCalled.current) {
      isMountedAndCalled.current = true;
      generateQuestionList();
    }
  }, [formData]);

  // ✅ Handle Finish Interview
  const handleFinish = async () => {
    if (!user) {
      toast.error('Please log in first.');
      return;
    }

    if (!isPremium && userCredits <= 0) {
      toast.error('No credits remaining. Please upgrade to Premium.');
      return;
    }

    setSaveLoading(true);
    const interview_id = uuidv4();

    try {
      // 1️⃣ Deduct credit immediately for free users to avoid delay hangs
      if (!isPremium) {
        try {
          await updateCredits(-1);
          window.dispatchEvent(new CustomEvent('refreshCredits'));
        } catch (creditError) {
          console.error('Credit deduction failed:', creditError);
          toast.error('Unable to update credits. Try again.');
          setSaveLoading(false);
          return;
        }
      }

      // 2️⃣ Insert interview into Supabase
      const { error } = await supabase.from('Interviews').insert([
        {
          ...formData,
          questionList,
          userEmail: user.email,
          interview_id,
          usedCredit: !isPremium,
        },
      ]);

      if (error) throw error;

      // 3️⃣ Refresh local credit data for smooth UI sync
      if (!isPremium && refreshCredits) await refreshCredits();

      // 4️⃣ Redirect to interview link
      onCreateLink(interview_id);
    } catch (err) {
      console.error('❌ Error creating interview:', err);
      toast.error('Something went wrong. Please try again.');
      // Refund credit if interview creation failed
      if (!isPremium) await updateCredits(+1);
    } finally {
      setSaveLoading(false);
    }
  };

  if (!formData?.jobPosition || !formData?.jobDescription) {
    return <div className="p-10 text-red-500">Job position and description are required.</div>;
  }

  return (
    <div>
      {/* ✅ AI Loading State */}
      {loading && (
        <div className="bg-white/90 backdrop-blur-sm border border-gray-200 rounded-2xl p-6 lg:p-8 shadow-xl">
          <div className="flex flex-col sm:flex-row items-center gap-4 lg:gap-6">
            <div className="flex items-center justify-center w-16 h-16 bg-purple-600 rounded-2xl flex-shrink-0">
              <Loader2Icon className="animate-spin h-8 w-8 text-white" />
            </div>
            <div className="text-center sm:text-left">
              <h2 className="text-xl lg:text-2xl font-bold text-gray-900 mb-2">
                Generating Interview Questions
              </h2>
              <p className="text-gray-600 leading-relaxed text-sm lg:text-base">
                Our AI is crafting personalized questions based on your job details.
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

      {/* ✅ Questions Loaded */}
      {!loading && questionList.length > 0 && (
        <div className="space-y-6">
          <QuestionListContainer questionList={questionList} />

          {/* ✅ Credit Info + Finish Button */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-gray-200">
            {!isPremium && (
              <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CreditCard className="h-6 w-6 text-blue-600" />
                    <div>
                      <p className="text-sm font-semibold text-gray-900">
                        Credits Remaining:{' '}
                        <span className="text-blue-600">
                          {creditsLoading ? '...' : userCredits}
                        </span>
                      </p>
                      <p className="text-xs text-gray-600">
                        {userCredits > 0 ? 'Each interview uses 1 credit' : 'No credits remaining'}
                      </p>
                    </div>
                  </div>
                  {!creditsLoading && userCredits <= 1 && (
                    <Link href="/premium">
                      <Button
                        size="sm"
                        className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
                      >
                        <Crown className="h-4 w-4 mr-2" /> Upgrade
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            )}

            {/* ✅ Finish Button */}
            <Button
              onClick={handleFinish}
              disabled={saveLoading || (!isPremium && !creditsLoading && userCredits <= 0)}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white py-4 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saveLoading && <Loader2 className="animate-spin mr-3 h-5 w-5" />}
              {saveLoading
                ? 'Creating Interview...'
                : (!isPremium && !creditsLoading && userCredits <= 0)
                ? 'No Credits Available'
                : 'Finish & Create Interview'}
            </Button>

            {/* ✅ No Credits Left */}
            {!isPremium && !creditsLoading && userCredits <= 0 && (
              <div className="mt-4 text-center">
                <p className="text-sm text-gray-600 mb-3">
                  You’ve used all your free credits. Upgrade to Premium for unlimited interviews!
                </p>
                <Link href="/premium">
                  <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white">
                    <Crown className="h-4 w-4 mr-2" /> Go Premium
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
