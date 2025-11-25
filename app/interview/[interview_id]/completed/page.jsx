'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Loader2Icon, XCircle, ThumbsUp, ThumbsDown, User, Mail, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
// Correctly import your existing Supabase client
import { supabase } from '@/lib/supabaseClient';
import { useUser } from '@/app/provider';

const CompletedInterview = () => {
  const { interview_id } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const userRef = useRef(user);
  // No need to create a client here, as it's already imported

  const [feedbackList, setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [interviewDetails, setInterviewDetails] = useState(null);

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

  // Helper function to format date
  const formatDate = (dateString) => {
    if (!dateString) return new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
    
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    if (!interview_id) return;

    let mounted = true;

    const getFeedback = async () => {
      if (!mounted) return;

      setLoading(true);

      try {
        // Check if this is the test mock case
        if (interview_id === 'test-mock-id') {
          const mockFeedback = sessionStorage.getItem('mockFeedback');
          const mockInterviewDetails = sessionStorage.getItem('mockInterviewDetails');
          
          if (mockFeedback) {
            try {
              const parsedMockFeedback = JSON.parse(mockFeedback);
              if (mounted) {
                setFeedbackList([{
                  reviewer: 'AI Recruiter',
                  candidateName: 'Panav',
                  candidateEmail: 'panav@gmail.com',
                  feedbackDate: new Date(),
                  sessionNumber: 1,
                  ...parsedMockFeedback.feedback
                }]);
                
                // Set mock interview details
                if (mockInterviewDetails) {
                  try {
                    const parsedDetails = JSON.parse(mockInterviewDetails);
                    setInterviewDetails(parsedDetails);
                  } catch (error) {
                    console.error('Error parsing mock interview details:', error);
                    // Fallback to default mock details
                    setInterviewDetails({
                      candidateName: 'Panav',
                      candidateEmail: 'panav@gmail.com',
                      interviewDate: new Date(),
                      sessionNumber: 1,
                      jobPosition: 'Software Engineer'
                    });
                  }
                } else {
                  // Fallback to default mock details
                  setInterviewDetails({
                    candidateName: 'Panav',
                    candidateEmail: 'panav@gmail.com',
                    interviewDate: new Date(),
                    sessionNumber: 1,
                    jobPosition: 'Software Engineer'
                  });
                }
              }
            } catch (error) {
              console.error('Error parsing mock feedback:', error);
            }
          }
          return;
        }

        const fallbackUser = userRef.current;

        // Get interview details from the Interviews table
        const { data: interviewData, error: interviewError } = await supabase
          .from('Interviews')
          .select('created_at, jobPosition, candidate_name, candidate_email, session_number')
          .eq('interview_id', interview_id)
          .single();

        if (interviewError && interviewError.code !== 'PGRST116') {
          console.error("Error fetching interview details:", interviewError);
        }

        if (interviewData && mounted) {
          setInterviewDetails({
            candidateName: interviewData.candidate_name || fallbackUser?.name || 'Unknown Candidate',
            candidateEmail: interviewData.candidate_email || fallbackUser?.email || 'No email provided',
            interviewDate: interviewData.created_at,
            jobPosition: interviewData.jobPosition,
            sessionNumber: interviewData.session_number || 1
          });
        }

        const { data, error } = await supabase
          .from('interview-feedback')
          .select('userName, userEmail, feedback, created_at')
          .eq('interview_id', interview_id);

        if (!mounted) return;

        if (error) {
          console.error("Error fetching feedback from Supabase:", error);
          return;
        }

        if (data && data.length > 0) {
          console.log('Raw feedback data from DB:', data);

          // Sort all feedback by created_at date (oldest first) to get the sequence
          // This will be specific to THIS interview_id only
          const sortedData = data.sort((a, b) => 
            new Date(a.created_at) - new Date(b.created_at)
          );

          const parsed = sortedData.map((entry, index) => {
            let parsedFeedback = entry.feedback;

            // Handle different feedback data structures
            if (parsedFeedback) {
              // If feedback has a nested 'feedback' property (from AI response)
              if (parsedFeedback.feedback && typeof parsedFeedback.feedback === 'object') {
                return {
                  reviewer: entry.userName || 'AI Recruiter',
                  candidateName: entry.userName || fallbackUser?.name || 'Unknown Candidate',
                  candidateEmail: entry.userEmail || fallbackUser?.email || 'No email provided',
                  feedbackDate: entry.created_at,
                  sessionNumber: index + 1, // Sequential number for THIS interview only
                  ...parsedFeedback.feedback
                };
              }
              // If feedback is directly the feedback object
              else if (parsedFeedback.rating && parsedFeedback.summary) {
                return {
                  reviewer: entry.userName || 'AI Recruiter',
                  candidateName: entry.userName || fallbackUser?.name || 'Unknown Candidate',
                  candidateEmail: entry.userEmail || fallbackUser?.email || 'No email provided',
                  feedbackDate: entry.created_at,
                  sessionNumber: index + 1, // Sequential number for THIS interview only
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
        } else if (mounted) {
          setFeedbackList([]);
        }
      } catch (error) {
        console.error('Unhandled error while fetching feedback:', error);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    getFeedback();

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
          router.push('/dashboard');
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
        <Card key={index} className="mb-6 shadow-md border-2 border-purple-200 bg-white">
          <CardContent className="p-6 space-y-6">
            {/* Candidate Information Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-gray-200 pb-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-gray-600" />
                  <span className="text-xl font-bold text-gray-800">
                    {feedback.candidateName || interviewDetails?.candidateName || 'Unknown Candidate'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-gray-600" />
                  <span className="text-gray-600">
                    {feedback.candidateEmail || interviewDetails?.candidateEmail || 'No email provided'}
                  </span>
                </div>
                {interviewDetails?.jobPosition && (
                  <div className="text-sm text-gray-500">
                    Position: {interviewDetails.jobPosition}
                  </div>
                )}
              </div>
              <div className="space-y-1 text-right">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gray-600" />
                  <span className="text-gray-600">
                    {formatDate(feedback.feedbackDate || interviewDetails?.interviewDate)}
                  </span>
                </div>
                <div className="text-sm text-gray-600">
                  Interview Session #{feedback.sessionNumber || interviewDetails?.sessionNumber || 1}
                </div>
              </div>
            </div>

            {/* Recommendation Section */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Recommendation</h3>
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
              {feedback.recommendationMsg && (
                <p className="text-gray-600 mt-3 text-sm leading-relaxed">{feedback.recommendationMsg}</p>
              )}
            </div>

            {/* Summary Section */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Summary</h3>
              <p className="text-gray-600 whitespace-pre-line leading-relaxed">{feedback.summary}</p>
            </div>

            {/* Ratings Section */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Ratings (out of 10)</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries(feedback.rating).map(([skill, score]) => (
                   <div key={skill} className="bg-gray-100 p-4 rounded-lg text-center">
                     <span className="text-sm capitalize text-gray-600 block mb-2">
                       {skill.replace(/([A-Z])/g, ' $1').trim()}
                     </span>
                     <span className="text-2xl font-bold text-purple-700 block">{score}</span>
                   </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      <div className="flex justify-center mt-8">
        <Button onClick={() => {
          router.push('/dashboard');
        }} className="bg-purple-600 hover:bg-purple-700 text-white">
          Back to Dashboard
        </Button>
      </div>
    </div>
  );
};

export default CompletedInterview;