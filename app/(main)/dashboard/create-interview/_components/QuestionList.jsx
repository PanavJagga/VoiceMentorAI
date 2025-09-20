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
      const { data, error } = await supabase
        .from('Interviews')
        .insert([
          {
            ...formData,
            questionList: questionList,
            userEmail: user?.email,
            interview_id: interview_id,
          },
        ])
        .select();

      if (error) {
        console.error('Error creating interview:', error);
        toast.error('Failed to create interview. Please try again.');
        return;
      }

      toast.success('Interview created successfully!');
      onCreateLink(interview_id);
    } catch (error) {
      console.error('Error creating interview:', error);
      toast.error('Failed to create interview. Please try again.');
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
        <div className="p-5 bg-blue-50 rounded-xl border border-gray-100 flex gap-5 items-center">
          <Loader2Icon className="animate-spin" />
          <div>
            <h2 className="font-semibold">Generating Interview Questions</h2>
            <p className="text-sm text-gray-700">
              Our AI is crafting personalized questions based on your job position.
            </p>
          </div>
        </div>
      )}

      {!loading && questionList.length > 0 && (
        <div className="mt-6">
          <QuestionListContainer questionList={questionList} />

          {/* ✅ Finish Button */}
          <div className="pt-6">
            <Button onClick={() => handleFinish()} disabled={saveLoading} className="w-full">
              {saveLoading && <Loader2 className="animate-spin" />}
              Finish & Create Interview
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default QuestionList;
