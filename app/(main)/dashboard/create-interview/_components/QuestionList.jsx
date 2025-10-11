'use client';

import axios from 'axios';
import { Loader2Icon } from 'lucide-react';
import { Loader2 } from 'lucide-react';
import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import QuestionListContainer from './QuestionListContainer';
import { supabase } from '@/lib/supabaseClient';
import { v4 as uuidv4 } from 'uuid';
import { useUser } from '@/app/provider';

function QuestionList({ formData, onCreateLink }) {
  const [loading, setLoading] = useState(true);
  const [questionList, setQuestionList] = useState([]);
  const { user } = useUser();
  const [saveLoading, setSaveLoading] = useState(false);
  const isMountedAndCalled = useRef(false);

  // Generate AI questions
  const generateQuestionList = async () => {
    setLoading(true);
    try {
      const response = await axios.post('/api/ai-model', { ...formData });
      const rawText = response.data.raw;
      console.log('✅ Raw AI response:', rawText);

      const cleaned = rawText.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleaned);

      const uniqueQuestions = Array.from(
        new Map(parsed.interviewQuestions.map(q => [q.question, q])).values()
      );

      setQuestionList(uniqueQuestions);
    } catch (err) {
      console.error('❌ Error generating questions:', err);
      toast.error('Something went wrong while generating questions.');
    } finally {
      setLoading(false);
    }
  };

  // Generate questions on mount
  useEffect(() => {
    if (formData?.jobPosition && formData?.jobDescription && !isMountedAndCalled.current) {
      isMountedAndCalled.current = true;
      generateQuestionList();
    }
  }, [formData]);

  // Handle Finish & Create Interview
  const handleFinish = async () => {
    setSaveLoading(true);
    const interview_id = uuidv4();

    try {
      const { error } = await supabase
        .from('Interviews')
        .insert([
          {
            ...formData,
            questionList: questionList,
            userEmail: user?.email,
            interview_id: interview_id,
          },
        ]);

      if (error) {
        console.error('Supabase insert error:', error);
        toast.error('Failed to create interview. Please try again.');
        return;
      }

      // Navigate immediately
      onCreateLink(interview_id);
    } catch (err) {
      console.error('handleFinish error:', err);
      toast.error('Something went wrong. Please try again.');
    } finally {
      setSaveLoading(false); // Always reset loading
    }
  };

  // Validation
  if (!formData?.jobPosition || !formData?.jobDescription) {
    return (
      <div className="p-10 text-red-500">
        Job position and description are required.
      </div>
    );
  }

  return (
    <div>
      {/* Loading state */}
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

      {/* Question list and Finish button */}
      {!loading && questionList.length > 0 && (
        <div className="space-y-6">
          <QuestionListContainer questionList={questionList} />

          {/* Finish Button */}
          <div className="pt-6">
            <Button
              onClick={handleFinish}
              disabled={saveLoading}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white py-4 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saveLoading && <Loader2 className="animate-spin mr-3 h-5 w-5" />}
              {saveLoading ? 'Creating Interview...' : 'Finish & Create Interview'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default QuestionList;
