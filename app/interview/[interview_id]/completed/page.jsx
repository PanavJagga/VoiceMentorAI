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
  const [interviewMetadata, setInterviewMetadata] = useState(null);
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

  const formatDateTime = (dateString) => {
    if (!dateString) return 'Unknown';
    try {
      const date = new Date(dateString);
      return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    } catch (error) {
      return 'Invalid Date';
    }
  };

  useEffect(() => {
    let mounted = true;

    const getInterviewMetadata = async () => {
      if (!mounted || interview_id === 'test-mock-id') return;

      try {
        const { data, error } = await supabase
          .from('Interviews')
          .select('jobPosition, jobDescription, duration, type, created_at')
          .eq('interview_id', interview_id)
          .single();

        if (!error && data && mounted) {
          setInterviewMetadata(data);
        }
      } catch (error) {
        console.error('Error fetching interview metadata:', error);
      }
    };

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
                reviewer: 'Test User',
                userEmail: 'test@example.com',
                created_at: new Date().toISOString(),
                ...parsedMockFeedback.feedback
              }]);
              setInterviewMetadata({
                jobPosition: 'Test Position',
                jobDescription: 'This is a test interview',
                duration: '10',
                type: 'Technical',
                created_at: new Date().toISOString()
              });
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
        .select('userName, userEmail, feedback, created_at')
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
                userEmail: entry.userEmail,
                created_at: entry.created_at,
                ...parsedFeedback.feedback
              };
            }
            // If feedback is directly the feedback object
            else if (parsedFeedback.rating && parsedFeedback.summary) {
              return {
                reviewer: entry.userName || 'AI Recruiter',
                userEmail: entry.userEmail,
                created_at: entry.created_at,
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
        getInterviewMetadata();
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
        Interview Feedback Report
      </h1>

      {/* Interview Overview Section */}
      {interviewMetadata && (
        <Card className="mb-6 shadow-lg border-t-4 border-blue-600">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-2">
              📋 Interview Overview
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-semibold text-gray-700">Position</h4>
                <p className="text-gray-600">{interviewMetadata.jobPosition}</p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-700">Interview Type</h4>
                <p className="text-gray-600">{interviewMetadata.type}</p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-700">Duration</h4>
                <p className="text-gray-600">{interviewMetadata.duration} minutes</p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-700">Created On</h4>
                <p className="text-gray-600">{formatDateTime(interviewMetadata.created_at)}</p>
              </div>
            </div>
            {interviewMetadata.jobDescription && (
              <div>
                <h4 className="font-semibold text-gray-700">Job Description</h4>
                <p className="text-gray-600 text-sm">{interviewMetadata.jobDescription}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Feedback Summary */}
      {feedbackList.length > 0 && (
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-4 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-800">
                📊 Feedback Summary
              </h3>
              <p className="text-sm text-gray-600">
                {feedbackList.length} interview session{feedbackList.length > 1 ? 's' : ''} completed
              </p>
            </div>
            <div className="flex gap-4 text-sm">
              <div className="text-center">
                <div className="font-semibold text-gray-800">{feedbackList.length}</div>
                <div className="text-gray-600">Total Sessions</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-gray-800">
                  {new Set(feedbackList.map(f => f.userEmail)).size}
                </div>
                <div className="text-gray-600">Unique Candidates</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {feedbackList.map((feedback, index) => (
        <Card key={index} className="mb-6 shadow-md border-t-4 border-purple-600">
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <CardTitle className="text-2xl font-bold text-gray-800">
                  👤 {feedback.reviewer}
                </CardTitle>
                {feedback.userEmail && (
                  <p className="text-sm text-gray-600 mt-1">
                    📧 {feedback.userEmail}
                  </p>
                )}
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    🕒 <span>{formatDateTime(feedback.created_at)}</span>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    Interview Session #{index + 1}
                  </div>
                </div>
              </div>
            </div>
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