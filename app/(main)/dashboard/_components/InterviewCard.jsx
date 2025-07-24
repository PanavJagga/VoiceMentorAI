import React, { useState, useEffect } from 'react';
import { Calendar, Clock, ArrowRight, Video, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';

function InterviewCard({ interview }) {
  const [hasReport, setHasReport] = useState(false);
  const [checkingReport, setCheckingReport] = useState(true);

  // Format the created date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Format the created time
  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Check if interview has completed feedback
  useEffect(() => {
    const checkForReport = async () => {
      try {
        const { data, error } = await supabase
          .from('interview-feedback')
          .select('id')
          .eq('interview_id', interview.interview_id)
          .limit(1);

        if (!error && data && data.length > 0) {
          setHasReport(true);
        }
      } catch (error) {
        console.error('Error checking for report:', error);
      } finally {
        setCheckingReport(false);
      }
    };

    if (interview.interview_id) {
      checkForReport();
    } else {
      setCheckingReport(false);
    }
  }, [interview.interview_id]);

  return (
    <div className="bg-white border border-gray-200 hover:border-purple-300 rounded-xl p-6 hover:shadow-lg transition-all duration-300 group">
      <div className="flex items-start justify-between">
        {/* Left Section - Interview Info */}
        <div className="flex-1">
          <div className="flex items-center mb-3">
            <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-600 rounded-xl mr-4">
              <Video className="h-6 w-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 group-hover:text-purple-600 transition-colors duration-300">
                {interview.jobPosition || 'Interview Session'}
              </h3>
              <p className="text-sm text-gray-600">
                {interview.jobDescription ?
                  `${interview.jobDescription.substring(0, 60)}${interview.jobDescription.length > 60 ? '...' : ''}`
                  : 'AI-powered interview session'
                }
              </p>
            </div>
          </div>

          {/* Interview Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="flex items-center text-sm text-gray-600">
              <Calendar className="h-4 w-4 mr-2 text-purple-500" />
              <span>{formatDate(interview.created_at)}</span>
            </div>
            <div className="flex items-center text-sm text-gray-600">
              <Clock className="h-4 w-4 mr-2 text-blue-500" />
              <span>{formatTime(interview.created_at)}</span>
            </div>
          </div>

          {/* Status and Additional Info */}
          <div className="flex items-center justify-between mb-3">
            {interview.interview_id && (
              <div className="text-xs text-gray-500">
                Interview ID: {interview.interview_id}
              </div>
            )}
            {!checkingReport && (
              <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                hasReport
                  ? 'bg-green-100 text-green-700'
                  : 'bg-blue-100 text-blue-700'
              }`}>
                {hasReport ? 'Completed' : 'Pending'}
              </div>
            )}
          </div>
        </div>

        {/* Right Section - Action Buttons */}
        <div className="ml-6 flex flex-col gap-2">
          {!checkingReport && hasReport && (
            <Link href={`/interview/${interview.interview_id}/completed`}>
              <Button className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-6 py-2 rounded-lg font-medium transition-all duration-300 hover:scale-105 hover:shadow-lg group w-full">
                <FileText className="h-4 w-4 mr-2" />
                <span>View Report</span>
              </Button>
            </Link>
          )}

          <Link href={`/interview/${interview.interview_id}`}>
            <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-all duration-300 hover:scale-105 hover:shadow-lg group w-full">
              <span className="mr-2">{hasReport ? 'Start New Interview' : 'Start Interview'}</span>
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default InterviewCard;