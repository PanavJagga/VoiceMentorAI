"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ThumbsUp, ThumbsDown } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";

export default function CompletedInterview() {
  const { interview_id } = useParams();
  const [feedbackData, setFeedbackData] = useState(null);
  const [loading, setLoading] = useState(true);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  };

  const renderStars = (score) => {
    const totalStars = 5;
    return (
      <div className="flex space-x-0.5">
        {[...Array(totalStars)].map((_, i) => (
          <span
            key={i}
            className={`text-sm ${i < score ? "text-yellow-500" : "text-gray-300"}`}
          >
            ★
          </span>
        ))}
      </div>
    );
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);

      const { data, error } = await supabase
        .from("feedback")
        .select("*")
        .eq("interview_id", interview_id)
        .single();

      if (!error) {
        setFeedbackData(data);
      } else {
        console.error(error);
      }

      setLoading(false);
    };

    if (interview_id) fetchData();
  }, [interview_id]);

  if (loading) return <div className="p-6">Loading...</div>;
  if (!feedbackData) return <div className="p-6">No data found.</div>;

  const { created_at, userName, userEmail, interview_id: id, feedback, recommended } =
    feedbackData || {};

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Page Title */}
      <h1 className="text-2xl font-bold text-gray-900">
        Interview Feedback Report
      </h1>

      {/* Interview Overview */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-4">
        <h2 className="text-lg font-semibold text-gray-800">
          Interview Overview
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-500">Candidate Name</p>
            <p className="font-medium">{userName || "Unknown"}</p>
          </div>
          <div>
            <p className="text-gray-500">Candidate Email</p>
            <p className="font-medium">{userEmail || "-"}</p>
          </div>
          <div>
            <p className="text-gray-500">Interview ID</p>
            <p className="font-medium">{id}</p>
          </div>
          <div>
            <p className="text-gray-500">Date</p>
            <p className="font-medium">{formatDate(created_at)}</p>
          </div>
        </div>
      </div>

      {/* Feedback Summary */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-4">
        <h2 className="text-lg font-semibold text-gray-800">
          Feedback Summary
        </h2>

        {/* Recommendation */}
        <div className="flex items-center gap-3 p-4 rounded-lg bg-gray-50 border border-gray-200">
          {recommended ? (
            <div className="p-2 bg-green-100 rounded-lg">
              <ThumbsUp className="w-5 h-5 text-green-600" />
            </div>
          ) : (
            <div className="p-2 bg-red-100 rounded-lg">
              <ThumbsDown className="w-5 h-5 text-red-600" />
            </div>
          )}
          <div>
            <p className="font-medium text-gray-900">
              {feedback?.recommendation || (recommended ? "Recommended" : "Not Recommended")}
            </p>
            <p className="text-sm text-gray-500">Recommendation</p>
          </div>
        </div>

        {/* Summary */}
        <div>
          <p className="text-gray-500 text-sm mb-1">Summary</p>
          <p className="text-gray-800 text-sm leading-relaxed whitespace-pre-line">
            {feedback?.summary}
          </p>
        </div>

        {/* Recommendation Message */}
        {feedback?.recommendationMsg && (
          <div>
            <p className="text-gray-500 text-sm mb-1">Recommendation Details</p>
            <p className="text-gray-800 text-sm leading-relaxed whitespace-pre-line">
              {feedback.recommendationMsg}
            </p>
          </div>
        )}
      </div>

      {/* Ratings */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-4">
        <h2 className="text-lg font-semibold text-gray-800">Ratings</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {feedback?.rating &&
            Object.entries(feedback.rating).map(([category, score]) => (
              <div
                key={category}
                className="border border-gray-200 rounded-lg p-3 text-center"
              >
                <p className="font-medium capitalize text-gray-900">
                  {category}
                </p>
                {renderStars(score)}
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
