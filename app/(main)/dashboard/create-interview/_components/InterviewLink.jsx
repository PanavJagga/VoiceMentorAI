'use client';
import Image from "next/image";
import React, { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Calendar, Clock, Copy, Link as LinkIcon, List, Mail, Plus, Mic } from "lucide-react";
import {Button} from "@/components/ui/button"
import { toast } from "sonner";
import Link from "next/link";
import { useRouter } from "next/navigation";
function InterviewLink({interview_id,formData}) {
    const router = useRouter();
    const [countdown, setCountdown] = useState(5);

    // Get the base URL - use environment variable if available, otherwise construct from window.location
    const getBaseUrl = () => {
        if (process.env.NEXT_PUBLIC_HOST_URL) {
            // Environment variable already includes /interview path
            return process.env.NEXT_PUBLIC_HOST_URL;
        }
        // Fallback for when environment variable is not set
        if (typeof window !== 'undefined') {
            return `${window.location.protocol}//${window.location.host}/interview`;
        }
        // Server-side fallback
        return 'https://voicementorai.vercel.app/interview';
    };

    const url = `${getBaseUrl()}/${interview_id}`;

    // Auto-redirect to interview page with countdown
    useEffect(() => {
        const countdownInterval = setInterval(() => {
            setCountdown((prev) => {
                if (prev <= 1) {
                    clearInterval(countdownInterval);
                    router.push(`/interview/${interview_id}`);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(countdownInterval);
    }, [interview_id, router]);

    const GetInterviewUrl=()=>{
        return url;
    }
    const onCopyLink=async()=>{
        await navigator.clipboard.writeText(url);
        toast('Link Copied')
    }

    const handleGoToInterview = () => {
        router.push(`/interview/${interview_id}`);
    }

    return (
        <div className='min-h-screen flex flex-col items-center justify-center space-y-6 lg:space-y-8 px-4'>
            {/* Success Header */}
            <div className="text-center">
                <div className="flex items-center justify-center w-20 h-20 lg:w-24 lg:h-24 bg-purple-600 rounded-2xl mb-6 shadow-lg mx-auto">
                    <Mic className='w-10 h-10 lg:w-12 lg:h-12 text-white' />
                </div>
                <h2 className='text-3xl lg:text-4xl font-bold text-gray-900 mb-4'>🎉 Your AI Interview is Ready!</h2>
                <p className='text-lg lg:text-xl text-gray-600 max-w-2xl mx-auto'>
                    Share this link with your candidates to start the interview process.
                    They'll receive personalized AI-powered questions.
                </p>
                <p className='text-sm text-purple-600 mt-2 font-medium'>
                    Redirecting to interview page in {countdown} seconds...
                </p>
            </div>

            {/* Interview Link Card */}
            <div className='w-full max-w-3xl bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200 p-6 lg:p-8'>
                <div className='flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6'>
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
                            <LinkIcon className="h-4 w-4 text-white" />
                        </div>
                        <h3 className='text-lg lg:text-xl font-bold text-gray-900'>Interview Link</h3>
                    </div>
                    <span className='px-3 lg:px-4 py-2 text-purple-700 bg-purple-100 rounded-full text-xs lg:text-sm font-medium'>
                        Valid for 30 days
                    </span>
                </div>

                <div className='flex flex-col sm:flex-row gap-3 mb-6'>
                    <Input
                        defaultValue={GetInterviewUrl()}
                        disabled={true}
                        className="flex-1 px-4 py-3 text-sm lg:text-base bg-gray-50 border-gray-300 rounded-xl"
                    />
                    <Button
                        onClick={()=>onCopyLink()}
                        className='bg-purple-600 hover:bg-purple-700 text-white px-4 lg:px-6 py-3 rounded-xl font-medium transition-all duration-300 hover:scale-105 shadow-lg whitespace-nowrap'
                    >
                        <Copy className="h-4 w-4 mr-2" />
                        Copy Link
                    </Button>
                </div>

                <hr className='border-gray-200 mb-6'></hr>

                <div className='flex flex-col sm:flex-row gap-4 lg:gap-6 justify-center'>
                    <div className='flex items-center gap-2 text-gray-600'>
                        <Clock className='h-4 w-4 lg:h-5 lg:w-5 text-purple-500'/>
                        <span className="font-medium text-sm lg:text-base">{formData?.duration} Minutes</span>
                    </div>
                    <div className='flex items-center gap-2 text-gray-600'>
                        <List className='h-4 w-4 lg:h-5 lg:w-5 text-purple-500'/>
                        <span className="font-medium text-sm lg:text-base">AI-Generated Questions</span>
                    </div>
                </div>
            </div>

            {/* Share Options */}
            <div className='w-full max-w-3xl bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200 p-6 lg:p-8'>
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
                        <Mail className="h-4 w-4 text-white" />
                    </div>
                    <h3 className='text-lg lg:text-xl font-bold text-gray-900'>Share Interview</h3>
                </div>
                <div className='grid grid-cols-1 sm:grid-cols-3 gap-3 lg:gap-4'>
                    <Button
                        variant={'outline'}
                        className="flex items-center justify-center gap-3 p-3 lg:p-4 h-auto border-2 border-purple-200 hover:border-purple-400 hover:bg-purple-50 rounded-xl transition-all duration-300"
                    >
                        <Mail className="h-4 w-4 lg:h-5 lg:w-5 text-purple-600" />
                        <span className="font-medium text-sm lg:text-base">Email</span>
                    </Button>
                    <Button
                        variant={'outline'}
                        className="flex items-center justify-center gap-3 p-3 lg:p-4 h-auto border-2 border-purple-200 hover:border-purple-400 hover:bg-purple-50 rounded-xl transition-all duration-300"
                    >
                        <div className="w-4 h-4 lg:w-5 lg:h-5 bg-purple-600 rounded text-white text-xs flex items-center justify-center font-bold">S</div>
                        <span className="font-medium text-sm lg:text-base">Slack</span>
                    </Button>
                    <Button
                        variant={'outline'}
                        className="flex items-center justify-center gap-3 p-3 lg:p-4 h-auto border-2 border-purple-200 hover:border-purple-400 hover:bg-purple-50 rounded-xl transition-all duration-300"
                    >
                        <div className="w-4 h-4 lg:w-5 lg:h-5 bg-purple-600 rounded text-white text-xs flex items-center justify-center font-bold">W</div>
                        <span className="font-medium text-sm lg:text-base">WhatsApp</span>
                    </Button>
                </div>
            </div>

            {/* Navigation Buttons */}
            <div className='flex flex-col sm:flex-row gap-3 lg:gap-4 justify-center w-full max-w-2xl'>
                <Button
                    onClick={handleGoToInterview}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white p-3 lg:p-4 rounded-xl font-medium transition-all duration-300 hover:scale-105 shadow-lg"
                >
                    <Mic className="h-4 w-4 mr-2" />
                    <span className="text-sm lg:text-base">Go to Interview</span>
                </Button>
                <Link href={'/dashboard?refresh=' + Date.now()} className="flex-1">
                    <Button
                        variant={'outline'}
                        className="w-full flex items-center justify-center gap-2 lg:gap-3 p-3 lg:p-4 border-2 border-gray-300 hover:border-purple-400 hover:bg-purple-50 rounded-xl transition-all duration-300"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span className="text-sm lg:text-base">Back to Dashboard</span>
                    </Button>
                </Link>
                <Link href={'/dashboard/create-interview'} className="flex-1">
                    <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white p-3 lg:p-4 rounded-xl font-medium transition-all duration-300 hover:scale-105 shadow-lg">
                        <Plus className="h-4 w-4 mr-2" />
                        <span className="text-sm lg:text-base">Create New</span>
                    </Button>
                </Link>
            </div>
        </div>
        
    
)}

export default InterviewLink