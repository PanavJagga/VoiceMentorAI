'use client';

import React, { useContext, useEffect, useRef, useState } from 'react';
import { Loader2Icon, Mic, Phone } from 'lucide-react';
import { InterviewDataContext } from '../../../../context/InterviewDataContext';
import Image from 'next/image';
import { toast } from 'sonner';
import axios from 'axios';
import Vapi from '@vapi-ai/web';
import { supabase } from "@/lib/supabaseClient";
import { useParams, useRouter } from 'next/navigation';
import TimerComponent from './_components/TimerComponent';

const vapi = new Vapi(process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY);

function StartInterviewPage() {
  const { interviewInfo } = useContext(InterviewDataContext);
  const hasStartedRef = useRef(false);
  const [activeUser, setActiveUser] = useState(false);
  const [conversationHistory, setConversationHistory] = useState([]);
  const { interview_id } = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const conversationHistoryRef = useRef([]);
  const [isCallStarted, setIsCallStarted] = useState(false);
  const [latestMessage, setLatestMessage] = useState(null);

  useEffect(() => {
    conversationHistoryRef.current = conversationHistory;
  }, [conversationHistory]);

  useEffect(() => {
    console.log('Interview info in start page:', interviewInfo);

    // If no interview info after 5 seconds, redirect back
    const timeoutId = setTimeout(() => {
      if (!interviewInfo) {
        console.log('No interview info found, redirecting back...');
        toast.error('Interview data not found. Please try again.');
        router.replace(`/interview/${interview_id}`);
      }
    }, 5000);

    if (
      interviewInfo?.questionList &&
      interviewInfo.questionList.length > 0 &&
      !hasStartedRef.current
    ) {
      clearTimeout(timeoutId);
      hasStartedRef.current = true;
      startCall();
    }

    return () => clearTimeout(timeoutId);
  }, [interviewInfo, interview_id, router]);

  const startCall = () => {
    const questions = interviewInfo?.questionList;
    if (!Array.isArray(questions) || questions.length === 0) {
      console.warn('❌ No questions available.');
      return;
    }
    const questionList = questions.map((q) => q?.question?.trim()).filter(Boolean).join(', ');

    const assistantOptions = {
      name: 'AI Recruiter',
      firstMessage: `Hi ${interviewInfo?.userName}, how are you? Ready for your interview on ${interviewInfo?.jobPosition}?`,
      transcriber: { provider: 'deepgram', model: 'nova-2', language: 'en-US' },
      voice: { provider: 'playht', voiceId: 'jennifer' },
      model: {
        provider: 'openai',
        model: 'gpt-4',
        messages: [{
          role: 'system',
          content: `You are an AI voice assistant conducting interviews. Your job is to ask candidates provided interview questions and assess their responses. Begin with a friendly introduction: "Hey there! Welcome to your ${interviewInfo?.jobPosition} interview. Let’s get started with a few questions!" Ask one question at a time from the list below and wait for the response: Questions: ${questionList}. If they struggle, rephrase or offer a small hint. Give short feedback after each answer like "Nice! That’s solid." or "Hmm, not quite! Want to try again?". After 5–7 questions, wrap up: "That was great! You aced some tough questions. Keep sharpening your skills!". End with: "Thanks for chatting! Hope to see you crushing projects soon!". Be natural, conversational, and focused.`.trim(),
        }],
      },
    };
    vapi.start(assistantOptions);
  };

  const stopInterview = () => {
    setLoading(true);
    vapi.stop();
  };

  const GenerateFeedback = async () => {
    setLoading(true);

    // Add timeout to prevent infinite loading
    const timeoutId = setTimeout(() => {
      console.log('Feedback generation timeout');
      setLoading(false);
      toast.error('Feedback generation timed out. Please try again.');
    }, 60000); // 60 seconds timeout

    try {
      console.log('Generating feedback for interview:', interview_id);
      const currentConversation = conversationHistoryRef.current;

      if (!currentConversation || currentConversation.length === 0) {
        clearTimeout(timeoutId);
        toast.error('No conversation data available for feedback.');
        setLoading(false);
        return;
      }

      const result = await axios.post('/api/ai-feedback', {
        conversation: currentConversation,
      });

      clearTimeout(timeoutId);

      const content = result.data.content;
      const FINAL_CONTENT = content.replace(/```json/g, '').replace(/```/g, '');

      let feedbackData;
      try {
        feedbackData = JSON.parse(FINAL_CONTENT);
      } catch (parseError) {
        console.error('❌ Error parsing JSON feedback:', parseError);
        toast.error('Failed to parse AI feedback.');
        setLoading(false);
        return;
      }

      console.log('Saving feedback to database...');
      const { data, error } = await supabase
        .from('interview-feedback')
        .insert([{
          userName: interviewInfo?.userName,
          userEmail: interviewInfo?.userEmail,
          interview_id: interview_id,
          feedback: feedbackData,
        }])
        .select();

      if (error) {
        console.error('❌ Supabase insert error:', error);
        toast.error('Could not save feedback to the database.');
      } else {
        console.log('✅ Feedback saved to Supabase:', data);
        router.replace('/interview/' + interview_id + '/completed');
      }

    } catch (err) {
      clearTimeout(timeoutId);
      console.error('❌ Error generating or saving feedback:', err);
      toast.error('An error occurred during the feedback process.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handleCallStart = () => {
      console.log('✅ Call has started.');
      toast('✅ Call Connected...');
      setIsCallStarted(true);
    };
    const handleSpeechStart = () => {
      console.log('🎙️ Assistant speech started.');
      setActiveUser(false);
    };
    const handleSpeechEnd = () => {
      console.log('🤖 Assistant speech ended.');
      setActiveUser(true);
    };
    const handleCallEnd = () => {
      console.log('📞 Call has ended. Triggering feedback...');
      toast('📞 Interview Ended');
      GenerateFeedback();
    };
    const handleMessage = (message) => {
  // The `conversation` array is the most reliable source for all messages.
  if (Array.isArray(message?.conversation) && message.conversation.length > 0) {
    
    // Set the full history for feedback generation.
    setConversationHistory(message.conversation);

    // Get the very last message from the array for the real-time caption.
    const latest = message.conversation[message.conversation.length - 1];

    // Update the state for the caption display.
    // The `latest` object already has the correct role ('user' or 'assistant').
    if (latest && latest.content) {
      setLatestMessage(latest);
    }
  }
};

     vapi.on('call-start', handleCallStart);
     vapi.on('speech-start', handleSpeechStart);
     vapi.on('speech-end', handleSpeechEnd);
     vapi.on('call-end', handleCallEnd);
     vapi.on('message', handleMessage);

    return () => {
       vapi.off('call-start', handleCallStart);
       vapi.off('speech-start', handleSpeechStart);
       vapi.off('speech-end', handleSpeechEnd);
       vapi.off('call-end', handleCallEnd);
       vapi.off('message', handleMessage);
     };
  }, []);

  // Show loading state if no interview info
  if (!interviewInfo) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ minHeight: '100vh', minHeight: '100dvh' }}>
        <div className="text-center">
          <Loader2Icon className="w-8 h-8 animate-spin mx-auto mb-4 text-purple-600" />
          <p className="text-gray-600">Loading interview data...</p>
          <p className="text-sm text-gray-500 mt-2">If this takes too long, you'll be redirected back</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8" style={{ minHeight: '100vh', minHeight: '100dvh' }}>
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200 p-6 mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="text-center sm:text-left">
              <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
                🎯 AI Interview Session
              </h1>
              <p className="text-gray-600 text-sm lg:text-base">
                Position: <span className="font-semibold text-purple-600">{interviewInfo?.jobPosition}</span>
              </p>
            </div>
            <div className="bg-purple-50 border border-purple-200 rounded-xl px-4 py-3">
              <TimerComponent isCallStarted={isCallStarted} />
            </div>
          </div>
        </div>

        {/* Main Interview Area */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* AI Recruiter Card */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200 p-8 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-blue-500"></div>
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-6">
                {!activeUser && (
                  <div className="absolute inset-0 w-20 h-20 rounded-full bg-purple-500 opacity-30 animate-ping"></div>
                )}
                <div className="relative w-24 h-24 bg-gradient-to-br from-purple-600 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
                  <Image
                    src="/ai.png"
                    alt="AI Recruiter"
                    width={80}
                    height={80}
                    className="w-20 h-20 rounded-full object-cover"
                  />
                </div>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">AI Recruiter</h3>
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${!activeUser ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`}></div>
                <span className="text-sm text-gray-600">
                  {!activeUser ? 'Speaking...' : 'Listening'}
                </span>
              </div>
            </div>
          </div>

          {/* Candidate Card */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200 p-8 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-500"></div>
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-6">
                {activeUser && (
                  <div className="absolute inset-0 w-20 h-20 rounded-full bg-blue-500 opacity-30 animate-ping"></div>
                )}
                <div className="relative w-20 h-20 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-2xl font-bold text-white">
                    {interviewInfo?.userName?.[0]?.toUpperCase()}
                  </span>
                </div>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">{interviewInfo?.userName}</h3>
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${activeUser ? 'bg-blue-500 animate-pulse' : 'bg-gray-300'}`}></div>
                <span className="text-sm text-gray-600">
                  {activeUser ? 'Speaking...' : 'Listening'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Live Captions */}
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200 p-6 mb-8 min-h-[120px] flex items-center justify-center">
          {latestMessage && latestMessage.content ? (
            <div className="text-center max-w-4xl">
              <div className="flex items-center justify-center gap-2 mb-3">
                <div className={`w-3 h-3 rounded-full ${latestMessage.role === 'assistant' ? 'bg-purple-500' : 'bg-blue-500'}`}></div>
                <span className="text-sm font-semibold text-gray-600 uppercase tracking-wide">
                  {latestMessage.role === 'assistant' ? 'AI Recruiter' : interviewInfo?.userName}
                </span>
              </div>
              <p className="text-lg lg:text-xl text-gray-800 leading-relaxed font-medium">
                "{latestMessage.content}"
              </p>
            </div>
          ) : (
            <div className="text-center text-gray-500">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-3">
                <Mic className="w-4 h-4" />
              </div>
              <p className="text-lg">Waiting for conversation to begin...</p>
            </div>
          )}
        </div>

        {/* Control Buttons */}
        <div className="flex items-center justify-center gap-6">
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200 p-4">
            <div className="flex items-center gap-4">
              <div className="relative">
                <Mic className="h-14 w-14 p-4 bg-gradient-to-br from-green-500 to-green-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer hover:scale-105" />
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full animate-pulse"></div>
              </div>

              {!loading ? (
                <Phone
                  className="h-14 w-14 p-4 bg-gradient-to-br from-red-500 to-red-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer hover:scale-105"
                  onClick={stopInterview}
                />
              ) : (
                <div className="h-14 w-14 bg-gradient-to-br from-gray-400 to-gray-500 rounded-full flex items-center justify-center">
                  <Loader2Icon className='h-6 w-6 animate-spin text-white' />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Status Indicator */}
        <div className="text-center mt-6">
          <div className="inline-flex items-center gap-2 bg-white/90 backdrop-blur-sm rounded-full px-4 py-2 shadow-lg border border-gray-200">
            <div className={`w-2 h-2 rounded-full ${isCallStarted ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
            <span className="text-sm font-medium text-gray-700">
              {isCallStarted ? 'Interview Active' : 'Connecting...'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StartInterviewPage;