"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ThumbsUp, ThumbsDown } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";

export default function CompletedInterview() {
  const { interview_id } = useParams();
  const [interview, setInterview] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(true);

  // Format date in same style as your dashboard
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);

      // Get interview details
      const { data: interviewData, error: interviewError } = await supabase
        .from("interviews")
        .select("*")
        .eq("id", interview_id)
        .single();

      if (interviewError) {
        console.error(interviewError);
      } else {
        setInterview(interviewData);
      }

      // Get feedback
      const { data: feedbackData, error: feedbackError } = await supabase
        .from("feedback")
        .select("*")
        .eq("interview_id", interview_id)
        .single();

      if (feedbackError) {
        console.error(feedbackError);
      } else {
        setFeedback(feedbackData);
      }

      setLoading(false);
    };

    if (interview_id) fetchData();
  }, [interview_id]);

  if (loading) {
    return <div className="p-6">Loading...</div>;
  }

  if (!interview || !feedback) {
    return <div className="p-6">No data found.</div>;
  }

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      {/* Header */}
      <h1 className="text-2xl font-bold text-gray-900">
        Interview Feedback Report
      </h1>

      {/* Interview Overview */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-gray-500">Position</p>
            <p className="font-medium">{interview.position}</p>
          </div>
          <div>
            <p className="text-gray-500">Interview Type</p>
            <p className="font-medium">{interview.type}</p>
          </div>
          <div>
            <p className="text-gray-500">Duration</p>
            <p className="font-medium">{interview.duration} mins</p>
          </div>
          <div>
            <p className="text-gray-500">Date</p>
            <p className="font-medium">{formatDate(interview.created_at)}</p>
          </div>
        </div>

        {/* Job Description */}
        <div>
          <p className="text-gray-500 mb-1">Job Description</p>
          <p className="text-gray-800 text-sm leading-relaxed">
            {interview.jobDescription}
          </p>
        </div>
      </div>

      {/* Feedback Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <p className="text-gray-500 text-sm">Total Sessions</p>
          <p className="text-lg font-bold">{feedback.total_sessions || 1}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <p className="text-gray-500 text-sm">Total Candidates</p>
          <p className="text-lg font-bold">{feedback.total_candidates || 1}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <p className="text-gray-500 text-sm">Avg. Score</p>
          <p className="text-lg font-bold">{feedback.avg_score || "-"}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <p className="text-gray-500 text-sm">Recommendation</p>
          <p className="text-lg font-bold capitalize">
            {feedback.recommendation || "-"}
          </p>
        </div>
      </div>

      {/* Candidate Feedback */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
        {/* Candidate header */}
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center text-lg font-bold text-gray-700">
            {interview.candidate_name?.[0] || "U"}
          </div>
          <div>
            <p className="font-semibold text-gray-900">
              {interview.candidate_name || "Unknown Candidate"}
            </p>
            <p className="text-sm text-gray-500">{interview.candidate_email}</p>
          </div>
        </div>

        {/* Recommendation box */}
        <div className="flex items-center gap-3 p-4 rounded-xl bg-gray-50">
          {feedback.recommendation === "hire" ? (
            <div className="p-2 bg-green-100 rounded-lg">
              <ThumbsUp className="w-5 h-5 text-green-600" />
            </div>
          ) : (
            <div className="p-2 bg-red-100 rounded-lg">
              <ThumbsDown className="w-5 h-5 text-red-600" />
            </div>
          )}
          <div>
            <p className="font-medium text-gray-900 capitalize">
              {feedback.recommendation}
            </p>
            <p className="text-sm text-gray-500">Recommendation</p>
          </div>
        </div>

        {/* Summary */}
        <div>
          <p className="text-gray-500 text-sm mb-1">Summary</p>
          <p className="text-gray-800 text-sm leading-relaxed">
            {feedback.summary}
          </p>
        </div>

        {/* Ratings */}
        <div>
          <p className="text-gray-500 text-sm mb-3">Ratings</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {feedback.ratings &&
              Object.entries(feedback.ratings).map(([category, score]) => (
                <div
                  key={category}
                  className="bg-gray-50 rounded-lg p-3 flex flex-col items-center"
                >
                  <p className="font-medium capitalize text-gray-900">
                    {category}
                  </p>
                  <p className="text-sm text-gray-500">{score}/5</p>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
