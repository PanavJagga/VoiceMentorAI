"use client";

import React, { useEffect, useState, useContext } from "react";
import { useParams, useRouter } from "next/navigation";
import { InterviewDataContext } from "../../../context/InterviewDataContext";
import { supabase } from "@/lib/supabaseClient";
import { toast } from "sonner";
import Image from "next/image";
import { Clock, Info, Loader2Icon, Video } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

function Interview() {
  const { interview_id } = useParams();
  const router = useRouter();
  const { setInterviewInfo } = useContext(InterviewDataContext);
  const [userEmail,setUserEmail]=useState('');
  const [interviewData, setInterviewData] = useState();
  const [userName, setUserName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (interview_id) {
      fetchInterviewMetadata();
    }
  }, [interview_id]);

  const fetchInterviewMetadata = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("Interviews")
        .select("jobPosition, jobDescription, duration, type")
        .eq("interview_id", interview_id)
        .single();

      if (error || !data) {
        toast.error("Invalid interview link");
        setLoading(false);
        return;
      }

      setInterviewData(data);
    } catch (err) {
      console.error("Error fetching interview:", err);
      toast.error("Failed to load interview");
    }
    setLoading(false);
  };

  const onJoinInterview = async () => {
    if (!userName?.trim() || !userEmail?.trim()) {
      toast.error("Please enter your name and email");
      return;
    }

    setLoading(true);

    // Add timeout to prevent infinite loading
    const timeoutId = setTimeout(() => {
      setLoading(false);
      toast.error("Request timed out. Please try again.");
    }, 10000); // 10 second timeout

    try {
      const { data, error } = await supabase
        .from("Interviews")
        .select("*")
        .eq("interview_id", interview_id)
        .single();

      clearTimeout(timeoutId);

      if (error || !data) {
        toast.error("Interview not found");
        setLoading(false);
        return;
      }

      const interviewData = {
        ...data,
        userName: userName.trim(),
        userEmail: userEmail.trim(),
      };

      console.log('Setting interview info:', interviewData);
      setInterviewInfo(interviewData);

      // Use replace to avoid back button issues and ensure clean navigation
      console.log('Navigating to start page...');
      router.replace(`/interview/${interview_id}/start`);

    } catch (error) {
      clearTimeout(timeoutId);
      console.error("Error joining interview:", error);
      toast.error("Failed to join interview");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ minHeight: '100vh', minHeight: '100dvh' }}>
      <div className="w-full max-w-2xl">
        <div className="bg-white/90 backdrop-blur-sm border border-gray-200 rounded-2xl shadow-2xl p-8 lg:p-12">
          {/* Header Section */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <span className="text-3xl font-bold tracking-tight" style={{ color: '#8b5cf6' }}>VoiceMentorAI</span>
            </div>
            <p className="text-lg text-gray-600">AI-powered Interview Platform</p>
          </div>

          {/* Interview Image */}
          <div className="flex justify-center mb-8">
            <Image
              src={"/interview.png"}
              alt="interview"
              width={400}
              height={400}
              className="w-[300px] lg:w-[350px] rounded-xl shadow-lg"
            />
          </div>

          {/* Interview Details */}
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-3">{interviewData?.jobPosition}</h2>
            <div className="flex justify-center items-center gap-2 text-gray-600">
              <Clock className="h-5 w-5 text-purple-600" />
              <span className="text-lg font-medium">{interviewData?.duration} Minutes</span>
            </div>
          </div>

          {/* User Information Form */}
          <div className="space-y-6 mb-8">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Enter your full name
              </label>
              <Input
                placeholder="e.g. Panav Jagga"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full px-4 py-3 text-lg border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Enter your Email ID
              </label>
              <Input
                placeholder="e.g. panav@gmail.com"
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                className="w-full px-4 py-3 text-lg border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Instructions */}
          <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-xl p-6 mb-8">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                <Info className="h-6 w-6 text-purple-600 mt-1" />
              </div>
              <div>
                <h3 className="font-bold text-purple-900 text-lg mb-3">Before you begin</h3>
                <ul className="space-y-2">
                  <li className="flex items-center text-purple-800">
                    <span className="w-2 h-2 bg-purple-600 rounded-full mr-3"></span>
                    Test your camera and microphone
                  </li>
                  <li className="flex items-center text-purple-800">
                    <span className="w-2 h-2 bg-purple-600 rounded-full mr-3"></span>
                    Ensure you have a stable internet connection
                  </li>
                  <li className="flex items-center text-purple-800">
                    <span className="w-2 h-2 bg-purple-600 rounded-full mr-3"></span>
                    Find a quiet place for the interview
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Join Button */}
          <Button
            className="w-full py-4 text-lg font-bold bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading || !userName?.trim() || !userEmail?.trim()}
            onClick={onJoinInterview}
          >
            {loading ? (
              <>
                <Loader2Icon className="animate-spin mr-3 h-5 w-5" />
                Joining Interview...
              </>
            ) : (
              <>
                <Video className="mr-3 h-5 w-5" />
                Join Interview
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default Interview;
