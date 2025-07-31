'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Loader2Icon, XCircle, ThumbsUp, ThumbsDown } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
// Correctly import your existing Supabase client
import { supabase } from '@/lib/supabaseClient';

const CompletedInterview = () => {
  const { interview_id } = useParams();
  const router = useRouter();
  // No need to create a client here, as it's already imported

  const [feedbackList, setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Helper function to determine if recommendation is positive
  const isPositiveRecommendation = (recommendation) => {
    if (!recommendation) return false;
    const lowerRec = recommendation.toLowerCase();

    // Check for explicit positive indicators
    if (lowerRec.includes('yes') || lowerRec.includes('recommend') || lowerRec.includes('hire')) {
      // But exclude negative contexts like "not recommend", "do not hire", etc.
      if (lowerRec.includes('not') || lowerRec.includes("don't") || lowerRec.includes('no')) {
        return false;
      }
      return true;
    }

    // Check for explicit negative indicators
    if (lowerRec.includes('no') || lowerRec.includes('not') || lowerRec.includes("don't")) {
      return false;
    }

    // Default to positive if unclear (to maintain existing behavior)
    return true;
  };

  useEffect(() => {
    let mounted = true;

    const getFeedback = async () => {
      if (!mounted) return;

      // Check if this is the test mock case
      if (interview_id === 'test-mock-id') {
        const mockFeedback = sessionStorage.getItem('mockFeedback');
        if (mockFeedback) {
          try {
            const parsedMockFeedback = JSON.parse(mockFeedback);
            if (mounted) {
              setFeedbackList([{
                reviewer: 'AI Recruiter',
                ...parsedMockFeedback.feedback
              }]);
            }
          } catch (error) {
            console.error('Error parsing mock feedback:', error);
          }
        }
        if (mounted) setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('interview-feedback')
        .select('userName, feedback')
        .eq('interview_id', interview_id);

      if (!mounted) return;

      if (error) {
        console.error("Error fetching feedback from Supabase:", error);
        setLoading(false);
        return;
      }

      if (data && data.length > 0) {
        console.log('Raw feedback data from DB:', data);

        const parsed = data.map(entry => {
          let parsedFeedback = entry.feedback;

          // Handle different feedback data structures
          if (parsedFeedback) {
            // If feedback has a nested 'feedback' property (from AI response)
            if (parsedFeedback.feedback && typeof parsedFeedback.feedback === 'object') {
              return {
                reviewer: entry.userName || 'AI Recruiter',
                ...parsedFeedback.feedback
              };
            }
            // If feedback is directly the feedback object
            else if (parsedFeedback.rating && parsedFeedback.summary) {
              return {
                reviewer: entry.userName || 'AI Recruiter',
                ...parsedFeedback
              };
            }
          }
          return null;
        }).filter(Boolean);

        console.log('Parsed feedback:', parsed);
        if (mounted) {
          setFeedbackList(parsed);
        }
      }

      if (mounted) {
        setLoading(false);
      }
    };

    if (interview_id) {
        getFeedback();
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
        <Button onClick={() => {
          // Clear any interview-related state
          sessionStorage.removeItem('mockFeedback');
          // Use replace to avoid back button issues
          router.replace('/dashboard');
        }} className="mt-4 bg-purple-600 hover:bg-purple-700 text-white">Back to Dashboard</Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 space-y-6">
      <h1 className="text-3xl font-bold text-center text-gray-800 mb-6">
        Interview Feedback
      </h1>

      {feedbackList.map((feedback, index) => (
        <Card key={index} className="mb-6 shadow-md border-t-4 border-purple-600">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-800">
              Feedback for {feedback.reviewer}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Recommendation</h3>
              <div className={`flex items-center gap-3 p-4 rounded-lg border-2 ${
                isPositiveRecommendation(feedback.recommendation)
                  ? 'bg-green-50 border-green-200 text-green-800'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}>
                <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
                  isPositiveRecommendation(feedback.recommendation)
                    ? 'bg-green-100'
                    : 'bg-red-100'
                }`}>
                  {isPositiveRecommendation(feedback.recommendation)
                    ? <ThumbsUp className="w-6 h-6 text-green-600" />
                    : <ThumbsDown className="w-6 h-6 text-red-600" />
                  }
                </div>
                <div className="flex-1">
                  <span className="font-semibold text-lg">{feedback.recommendation}</span>
                </div>
              </div>
              <p className="text-gray-600 mt-3 text-sm leading-relaxed">{feedback.recommendationMsg}</p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-700">Summary</h3>
              <p className="text-gray-600 whitespace-pre-line mt-1">{feedback.summary}</p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Ratings (out of 10)</h3>
              <ul className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                {Object.entries(feedback.rating).map(([skill, score]) => (
                   <li key={skill} className="bg-gray-100 p-3 rounded-lg">
                     <span className="text-sm capitalize text-gray-600">{skill.replace(/([A-Z])/g, ' $1')}</span>
                     <strong className="block text-2xl text-purple-700">{score}</strong>
                   </li>
                ))}
              </ul>
            </div>

          </CardContent>
        </Card>
      ))}

      <div className="flex justify-center mt-8">
        <Button onClick={() => {
          // Clear any interview-related state
          sessionStorage.removeItem('mockFeedback');
          // Use replace to avoid back button issues
          router.replace('/dashboard');
        }} className="bg-purple-600 hover:bg-purple-700 text-white">
          Back to Dashboard
        </Button>
      </div>
    </div>
  );
};

export default CompletedInterview;