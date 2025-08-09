'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Loader2Icon, XCircle, ThumbsUp, ThumbsDown } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/supabaseClient';
import dayjs from 'dayjs';

const CompletedInterview = () => {
  const { interview_id } = useParams();
  const router = useRouter();

  const [feedbackList, setFeedbackList] = useState([]);
  const [interviewInfo, setInterviewInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  const isPositiveRecommendation = (recommendation) => {
    if (!recommendation) return false;
    const lowerRec = recommendation.toLowerCase();
    if (lowerRec.includes('yes') || lowerRec.includes('recommend') || lowerRec.includes('hire')) {
      if (lowerRec.includes('not') || lowerRec.includes("don't") || lowerRec.includes('no')) {
        return false;
      }
      return true;
    }
    if (lowerRec.includes('no') || lowerRec.includes('not') || lowerRec.includes("don't")) {
      return false;
    }
    return true;
  };

  useEffect(() => {
    let mounted = true;

    const getData = async () => {
      if (!mounted) return;

      // Fetch interview info
      const { data: interviewData } = await supabase
        .from('interviews')
        .select('jobPosition, type, duration, created_at, jobDescription, userEmail, userName')
        .eq('interview_id', interview_id)
        .single();

      setInterviewInfo(interviewData || null);

      // Fetch feedback
      const { data: feedbackData } = await supabase
        .from('interview-feedback')
        .select('userName, feedback')
        .eq('interview_id', interview_id);

      if (feedbackData && feedbackData.length > 0) {
        const parsed = feedbackData.map(entry => {
          let parsedFeedback = entry.feedback;
          if (parsedFeedback?.feedback && typeof parsedFeedback.feedback === 'object') {
            return { reviewer: entry.userName || 'AI Recruiter', ...parsedFeedback.feedback };
          } else if (parsedFeedback?.rating && parsedFeedback?.summary) {
            return { reviewer: entry.userName || 'AI Recruiter', ...parsedFeedback };
          }
          return null;
        }).filter(Boolean);
        setFeedbackList(parsed);
      }

      setLoading(false);
    };

    if (interview_id) {
      getData();
    }

    return () => {
      mounted = false;
    };
  }, [interview_id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center text-gray-600">
        <Loader2Icon className="w-8 h-8 animate-spin text-purple-600 mb-4" />
        <p>Fetching interview feedback...</p>
      </div>
    );
  }

  if (!feedbackList.length) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center text-gray-600">
        <XCircle className="w-12 h-12 mb-2 text-red-500" />
        <p>Feedback not available for this interview.</p>
        <Button
          onClick={() => router.push('/dashboard')}
          className="mt-4 bg-gradient-to-r from-purple-600 to-purple-800 hover:from-purple-700 hover:to-purple-900 text-white rounded-full px-6"
        >
          Back to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
      {/* Header */}
      <h1 className="text-4xl font-extrabold text-center text-purple-800 mb-6">
        Interview Feedback Report
      </h1>

      {/* Interview Overview */}
      {interviewInfo && (
        <Card className="shadow-lg border-2 border-purple-200 rounded-2xl">
          <CardContent className="p-6">
            <h2 className="font-bold text-xl text-purple-700 mb-4 border-b-2 border-purple-100 pb-2">
              Interview Overview
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <p><strong>Position:</strong> {interviewInfo.jobPosition}</p>
              <p><strong>Interview Type:</strong> {Array.isArray(interviewInfo.type) ? interviewInfo.type.join(', ') : interviewInfo.type}</p>
              <p><strong>Duration:</strong> {interviewInfo.duration} minutes</p>
              <p><strong>Created On:</strong> {dayjs(interviewInfo.created_at).format('MMMM D, YYYY [at] hh:mm A')}</p>
            </div>
            <div className="mt-4 text-sm">
              <strong>Job Description:</strong>
              <div className="mt-1 p-3 bg-purple-50 border border-purple-100 rounded-lg text-gray-700">
                {interviewInfo.jobDescription}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Feedback Summary */}
      <Card className="shadow-lg border-2 border-purple-200 rounded-2xl">
        <CardContent className="p-6 flex justify-between items-center">
          <div>
            <p className="font-semibold text-purple-700">Feedback Summary</p>
            <p className="text-sm text-gray-600">{feedbackList.length} interview session{feedbackList.length > 1 ? 's' : ''} completed</p>
          </div>
          <div className="flex gap-8">
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-800">{feedbackList.length}</p>
              <p className="text-xs text-gray-500">Total Sessions</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-800">1</p>
              <p className="text-xs text-gray-500">Unique Candidates</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Candidate Feedback Cards */}
      {feedbackList.map((feedback, index) => (
        <Card key={index} className="shadow-lg border-2 border-purple-200 rounded-2xl">
          <CardContent className="p-6 space-y-6">
            {/* Profile Header */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-lg text-purple-800">{interviewInfo?.userName || 'Candidate'}</h2>
                <p className="text-sm text-gray-500">{interviewInfo?.userEmail}</p>
              </div>
              <p className="text-xs text-gray-500">
                {dayjs(interviewInfo?.created_at).format('MMMM D, YYYY [at] hh:mm A')}
              </p>
            </div>

            {/* Recommendation */}
            <div>
              <h3 className="font-semibold text-purple-700 mb-2">Recommendation</h3>
              <div className={`flex items-center gap-3 p-4 rounded-xl border-2 w-full ${
                isPositiveRecommendation(feedback.recommendation)
                  ? 'bg-green-50 border-green-300 text-green-800'
                  : 'bg-red-50 border-red-300 text-red-800'
              }`}>
                <div className={`flex items-center justify-center w-12 h-12 rounded-full ${
                  isPositiveRecommendation(feedback.recommendation) ? 'bg-green-100' : 'bg-red-100'
                }`}>
                  {isPositiveRecommendation(feedback.recommendation)
                    ? <ThumbsUp className="w-6 h-6 text-green-600" />
                    : <ThumbsDown className="w-6 h-6 text-red-600" />}
                </div>
                <span className="font-semibold text-lg">{feedback.recommendation}</span>
              </div>
              <p className="text-sm text-gray-600 mt-2">{feedback.recommendationMsg}</p>
            </div>

            {/* Summary */}
            <div>
              <h3 className="font-semibold text-purple-700 mb-1">Summary</h3>
              <p className="text-gray-700">{feedback.summary}</p>
            </div>

            {/* Ratings */}
            <div>
              <h3 className="font-semibold text-purple-700 mb-2">Ratings (out of 10)</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries(feedback.rating).map(([skill, score]) => (
                  <div key={skill} className="bg-purple-50 p-4 rounded-xl border border-purple-100 text-center">
                    <p className="text-sm text-purple-700">{skill.replace(/([A-Z])/g, ' $1')}</p>
                    <p className="text-2xl font-bold text-purple-800">{score}</p>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      <div className="flex justify-center">
        <Button
          onClick={() => router.push('/dashboard')}
          className="bg-gradient-to-r from-purple-600 to-purple-800 hover:from-purple-700 hover:to-purple-900 text-white rounded-full px-8 py-2"
        >
          Back to Dashboard
        </Button>
      </div>
    </div>
  );
};

export default CompletedInterview;
