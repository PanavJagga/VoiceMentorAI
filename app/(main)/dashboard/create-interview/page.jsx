"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { Progress } from "@/components/ui/progress";
import React, { useState, useEffect, Suspense } from "react";
import FormContainer from "./_components/FormContainer";
import QuestionList from "./_components/QuestionList";
import { toast } from "sonner";
import InterviewLink from "./_components/InterviewLink";
import { useCredits } from "@/hooks/useCredits";

function CreateInterviewContent() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [interviewId,setInterviewId]=useState();
  const { userCredits, isPremium, loading: creditsLoading } = useCredits();
  
  const [formData, setFormData] = useState({
    jobPosition: "",
    jobDescription: "",
    duration: "",
    type: [],
  });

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

    // Check credits before proceeding to question generation
    if (!isPremium && userCredits <= 0) {
      toast.error("No credits remaining. Please upgrade to Premium to create more interviews.");
      return;
    }

    setStep(step + 1);
  };

  useEffect(() => {
    console.log("FormData updated:", formData);
  }, [formData]);

  const onCreateLink = (interview_id) => {
    setInterviewId(interview_id);
    setStep(3);
  }

  const handleBackNavigation = () => {
    // If we're on step 1, go back to dashboard
    if (step === 1) {
      router.push('/dashboard');
      // Trigger refresh event
      window.dispatchEvent(new CustomEvent('refreshDashboard'));
    } else {
      // Otherwise, go back to previous step
      router.back();
    }
  }
  
  return (
    <div className="create-interview-shell min-h-screen w-full bg-purple-50">
      <div className="mx-auto min-h-full w-full max-w-[1400px] px-4 py-4 sm:px-6 sm:py-6 md:px-8 lg:py-8">
        <div className="w-full">
          {/* Progress - Only show for steps 1 and 2 */}
          {step !== 3 && (
            <>
            <div className="create-header-motion bg-white/90 backdrop-blur-sm rounded-2xl p-6 lg:p-8 shadow-xl border border-gray-200 mb-6 lg:mb-8">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
                <div
                  onClick={handleBackNavigation}
                  className="flex items-center justify-center w-12 h-12 bg-purple-600 rounded-xl cursor-pointer hover:-translate-y-0.5 hover:shadow-xl transition-all duration-300 shadow-lg"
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
          <div key={step} className="create-content transition-all duration-500 ease-in-out">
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

