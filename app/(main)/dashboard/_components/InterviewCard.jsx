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
    <div className="bg-white border border-gray-200 hover:border-purple-300 rounded-lg sm:rounded-xl p-4 sm:p-6 hover:shadow-lg transition-all duration-300 group">
      {/* Mobile: Stack layout, Desktop: Side by side */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 sm:gap-6">
        {/* Interview Info Section */}
        <div className="flex-1 min-w-0">
          {/* Header with Icon and Title */}
          <div className="flex items-start gap-3 mb-3 sm:mb-4">
            <div className="flex items-center justify-center w-10 sm:w-12 h-10 sm:h-12 bg-gradient-to-br from-purple-500 to-blue-600 rounded-lg sm:rounded-xl flex-shrink-0">
              <Video className="h-5 sm:h-6 w-5 sm:w-6 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 group-hover:text-purple-600 transition-colors duration-300 truncate">
                {interview.jobPosition || 'Interview Session'}
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 line-clamp-2 mt-1">
                {interview.jobDescription ?
                  `${interview.jobDescription.substring(0, 80)}${interview.jobDescription.length > 80 ? '...' : ''}`
                  : 'AI-powered interview session'
                }
              </p>
            </div>
          </div>

          {/* Interview Details - Mobile: Stack, Desktop: Grid */}
          <div className="flex flex-col sm:grid sm:grid-cols-2 gap-2 sm:gap-4 mb-3 sm:mb-4">
            <div className="flex items-center text-xs sm:text-sm text-gray-600">
              <Calendar className="h-3 sm:h-4 w-3 sm:w-4 mr-2 text-purple-500 flex-shrink-0" />
              <span>{formatDate(interview.created_at)}</span>
            </div>
            <div className="flex items-center text-xs sm:text-sm text-gray-600">
              <Clock className="h-3 sm:h-4 w-3 sm:w-4 mr-2 text-blue-500 flex-shrink-0" />
              <span>{formatTime(interview.created_at)}</span>
            </div>
          </div>

          {/* Status and ID - Mobile: Stack, Desktop: Side by side */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0">
            {interview.interview_id && (
              <div className="text-xs text-gray-500 truncate">
                ID: {interview.interview_id.substring(0, 8)}...
              </div>
            )}
            {!checkingReport && (
              <div className={`px-2 py-1 rounded-full text-xs font-medium self-start sm:self-auto ${
                hasReport
                  ? 'bg-green-100 text-green-700'
                  : 'bg-blue-100 text-blue-700'
              }`}>
                {hasReport ? 'Completed' : 'Pending'}
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons Section */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:min-w-0">
          {!checkingReport && hasReport && (
            <Link href={`/interview/${interview.interview_id}/completed`}>
              <Button className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-4 sm:px-5 py-2 rounded-lg font-medium transition-all duration-300 hover:scale-105 hover:shadow-lg group w-full sm:w-[140px] text-sm">
                <FileText className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">View Report</span>
                <span className="sm:hidden">Report</span>
              </Button>
            </Link>
          )}

          <Link href={`/interview/${interview.interview_id}`}>
            <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-4 sm:px-5 py-2 rounded-lg font-medium transition-all duration-300 hover:scale-105 hover:shadow-lg group w-full sm:w-[140px] text-sm">
              <span className="mr-2 hidden sm:inline">{hasReport ? 'Start New' : 'Start Interview'}</span>
              <span className="mr-2 sm:hidden">{hasReport ? 'New' : 'Start'}</span>
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default InterviewCard;