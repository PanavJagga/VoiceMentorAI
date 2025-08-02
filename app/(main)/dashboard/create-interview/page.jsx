"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { Progress } from "@/components/ui/progress";
import React, { useState, useEffect, Suspense } from "react";
import FormContainer from "./_components/FormContainer";
import QuestionList from "./_components/QuestionList";
import { toast } from "sonner";
import InterviewLink from "./_components/InterviewLink";

function CreateInterviewContent() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [interviewId,setInterviewId]=useState();
  const [isLoading, setIsLoading] = useState(true);
  const [showResetOption, setShowResetOption] = useState(false);

  const [formData, setFormData] = useState({
    jobPosition: "",
    jobDescription: "",
    duration: "",
    type: [],
  });

  // Initialize with fresh state - no auto-loading of saved data
  useEffect(() => {
    console.log('Initializing create interview page with fresh state');

    // Always start fresh - clear any old saved data
    localStorage.removeItem('interviewFormData');
    localStorage.removeItem('interviewStep');
    localStorage.removeItem('tempInterviewId');

    // Set initial state
    setStep(1);
    setFormData({
      jobPosition: "",
      jobDescription: "",
      duration: "",
      type: [],
    });
    setInterviewId(null);
    setIsLoading(false);

    console.log('Initialized with step 1 and empty form data');
  }, []);

  // No auto-saving - users should start fresh each time

  const onHandleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const onGoToNext = () => {
    const { jobPosition, jobDescription, duration, type } = formData;

    if (!jobPosition || !jobDescription || !duration || type.length === 0) {
      toast("Please enter all details");
      return;
    }

    setStep(step + 1);
  };

  useEffect(() => {
    console.log("FormData updated:", formData);
  }, [formData]);

  useEffect(() => {
    console.log("Step changed to:", step);
  }, [step]);

  const onCreateLink = (interview_id) => {
    console.log('📋 onCreateLink called with interview_id:', interview_id);
    console.log('📋 Current step before update:', step);

    setInterviewId(interview_id);
    setStep(3);

    console.log('📋 Step updated to 3, interviewId set');
  }





  // Add timeout to show reset option if loading takes too long
  useEffect(() => {
    if (isLoading) {
      const timer = setTimeout(() => {
        setShowResetOption(true);
      }, 5000); // Show reset option after 5 seconds
      return () => clearTimeout(timer);
    }
  }, [isLoading]);

  const handleReset = () => {
    console.log('Resetting interview creation...');
    // Clear any saved data
    localStorage.removeItem('interviewFormData');
    localStorage.removeItem('interviewStep');
    localStorage.removeItem('tempInterviewId');

    setStep(1);
    setInterviewId(null);
    setIsLoading(false);
    setShowResetOption(false);
    setFormData({
      jobPosition: "",
      jobDescription: "",
      duration: "",
      type: [],
    });
  };

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen w-full bg-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600 mb-4">Loading interview setup...</p>
          {showResetOption && (
            <button
              onClick={handleReset}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              Reset & Start Over
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-purple-50">
      <div className="min-h-full w-full p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-7xl mx-auto">
          {/* Progress - Only show for steps 1 and 2 */}
          {step !== 3 && (
            <>
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 lg:p-8 shadow-xl border border-gray-200 mb-6 lg:mb-8">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
                <div
                  onClick={() => {
                    // Clear saved data when going back
                    clearSavedData();
                    router.back();
                  }}
                  className="flex items-center justify-center w-12 h-12 bg-purple-600 rounded-xl cursor-pointer hover:scale-105 transition-transform duration-300 shadow-lg"
                >
                  <ArrowLeft className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1">
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900">Create New Interview</h1>
                  <p className="text-gray-600 mt-1 text-sm sm:text-base">Set up your AI-powered interview in 3 simple steps</p>
                </div>
              </div>

              {/* Enhanced Progress Bar */}
              <div className="relative">
                <div className="flex justify-between text-xs sm:text-sm text-gray-600 mb-3">
                  <span className={`${step >= 1 ? "text-purple-600 font-medium" : ""} text-center flex-1`}>
                    <span className="hidden sm:inline">Interview </span>Details
                  </span>
                  <span className={`${step >= 2 ? "text-purple-600 font-medium" : ""} text-center flex-1`}>
                    <span className="hidden sm:inline">Generate </span>Questions
                  </span>
                  <span className={`${step >= 3 ? "text-purple-600 font-medium" : ""} text-center flex-1`}>
                    <span className="hidden sm:inline">Share </span>Interview
                  </span>
                </div>
                <Progress
                  value={step * 33.33}
                  className="h-2 sm:h-3 bg-purple-100 rounded-full"
                  style={{ '--progress-bar-color': '#8b5cf6' }}
                />
              </div>
            </div>
            </>
          )}

          {/* Content Section */}
          <div className="transition-all duration-500 ease-in-out">
            {step === 1 ? (
              <FormContainer
                onHandleInputChange={onHandleInputChange}
                GoToNext={onGoToNext}
              />
            ) : step === 2 && formData.jobPosition && formData.jobDescription ? (
              <QuestionList formData={formData} onCreateLink={(interview_id)=>onCreateLink(interview_id)} />
            ) : step === 3 ? (
              <InterviewLink interview_id={interviewId} formData={formData} />
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function CreateInterview() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <CreateInterviewContent />
    </Suspense>
  );
}

export default CreateInterview;

