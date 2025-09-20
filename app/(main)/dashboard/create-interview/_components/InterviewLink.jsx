'use client';
import Image from "next/image";
import React, { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Calendar, Clock, Copy, Link as LinkIcon, List, Mail } from "lucide-react";
import {Button} from "@/components/ui/button"
import { toast } from "sonner";
import Link from "next/link";
import { useRouter } from "next/navigation";
function InterviewLink({interview_id,formData}) {
    const router = useRouter();

    // Get the base URL - always use the deployed domain
    const getBaseUrl = () => {
        // Always use the production domain for interview links
        return 'https://voicementorai.vercel.app/interview';
    };

    const url = `${getBaseUrl()}/${interview_id}`;

    const GetInterviewUrl=()=>{
        return url;
    }
    const onCopyLink=async()=>{
        await navigator.clipboard.writeText(url);
        toast('Link Copied')
    }

    const shareViaEmail = () => {
        const subject = encodeURIComponent(`AI Interview Invitation - ${formData?.jobPosition || 'Position'}`);
        const body = encodeURIComponent(
            `Hi there!\n\n` +
            `I'd like to invite you to participate in an AI-powered interview for the ${formData?.jobPosition || 'position'} role.\n\n` +
            `Interview Details:\n` +
            `• Duration: ${formData?.duration} minutes\n` +
            `• Questions: AI-Generated\n` +
            `• Link: ${url}\n\n` +
            `Please click the link above to start your interview when you're ready. Good luck!\n\n` +
            `Best regards`
        );
        
        const mailtoUrl = `mailto:?subject=${subject}&body=${body}`;
        window.open(mailtoUrl, '_blank');
        toast('Email client opened');
    }

    const shareViaSlack = () => {
        const slackMessage = encodeURIComponent(
            `🎉 AI Interview Invitation\n\n` +
            `I'd like to invite you to participate in an AI-powered interview for the *${formData?.jobPosition || 'position'}* role.\n\n` +
            `📋 *Interview Details:*\n` +
            `• Duration: ${formData?.duration} minutes\n` +
            `• Questions: AI-Generated\n` +
            `• Link: ${url}\n\n` +
            `Please click the link above to start your interview when you're ready. Good luck! 🚀`
        );
        
        const slackUrl = `https://slack.com/intl/en-in/help/articles/201330736-Share-posts-and-links-in-Slack#share-a-link-1`;
        // Open Slack web app or prompt user to share manually
        const userConfirmed = confirm(
            'Slack sharing requires manual action. Click OK to open Slack, then paste this message:\n\n' +
            decodeURIComponent(slackMessage)
        );
        
        if (userConfirmed) {
            window.open('https://slack.com', '_blank');
            // Also copy the message to clipboard
            navigator.clipboard.writeText(decodeURIComponent(slackMessage));
            toast('Message copied to clipboard. Paste it in Slack!');
        }
    }

    const shareViaWhatsApp = () => {
        const whatsappMessage = encodeURIComponent(
            `🎉 *AI Interview Invitation*\n\n` +
            `Hi! I'd like to invite you to participate in an AI-powered interview for the *${formData?.jobPosition || 'position'}* role.\n\n` +
            `📋 *Interview Details:*\n` +
            `• Duration: ${formData?.duration} minutes\n` +
            `• Questions: AI-Generated\n` +
            `• Link: ${url}\n\n` +
            `Please click the link above to start your interview when you're ready. Good luck! 🚀`
        );
        
        const whatsappUrl = `https://wa.me/?text=${whatsappMessage}`;
        window.open(whatsappUrl, '_blank');
        toast('WhatsApp opened');
    }

    const handleBackToDashboard = () => {
        // Force refresh the dashboard by navigating to it
        router.push('/dashboard');
        // Trigger a custom event to refresh the interview list
        window.dispatchEvent(new CustomEvent('refreshDashboard'));
    }



    return (
        <div className='min-h-screen flex flex-col items-center justify-center space-y-6 lg:space-y-8 px-4'>
            {/* Success Header */}
            <div className="text-center">
                <div className="flex items-center justify-center w-20 h-20 lg:w-24 lg:h-24 bg-purple-600 rounded-2xl mb-6 shadow-lg mx-auto">
                    <LinkIcon className='w-10 h-10 lg:w-12 lg:h-12 text-white' />
                </div>
                <h2 className='text-3xl lg:text-4xl font-bold text-gray-900 mb-4'>🎉 Your AI Interview is Ready!</h2>
                <p className='text-lg lg:text-xl text-gray-600 max-w-2xl mx-auto'>
                    Share this link with your candidates to start the interview process.
                    They'll receive personalized AI-powered questions.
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
                        onClick={shareViaEmail}
                        className="flex items-center justify-center gap-3 p-3 lg:p-4 h-auto border-2 border-purple-200 hover:border-purple-400 hover:bg-purple-50 rounded-xl transition-all duration-300"
                    >
                        <Mail className="h-4 w-4 lg:h-5 lg:w-5 text-purple-600" />
                        <span className="font-medium text-sm lg:text-base">Email</span>
                    </Button>
                    <Button
                        variant={'outline'}
                        onClick={shareViaSlack}
                        className="flex items-center justify-center gap-3 p-3 lg:p-4 h-auto border-2 border-purple-200 hover:border-purple-400 hover:bg-purple-50 rounded-xl transition-all duration-300"
                    >
                        <div className="w-4 h-4 lg:w-5 lg:h-5 bg-purple-600 rounded text-white text-xs flex items-center justify-center font-bold">S</div>
                        <span className="font-medium text-sm lg:text-base">Slack</span>
                    </Button>
                    <Button
                        variant={'outline'}
                        onClick={shareViaWhatsApp}
                        className="flex items-center justify-center gap-3 p-3 lg:p-4 h-auto border-2 border-purple-200 hover:border-purple-400 hover:bg-purple-50 rounded-xl transition-all duration-300"
                    >
                        <div className="w-4 h-4 lg:w-5 lg:h-5 bg-purple-600 rounded text-white text-xs flex items-center justify-center font-bold">W</div>
                        <span className="font-medium text-sm lg:text-base">WhatsApp</span>
                    </Button>
                </div>
            </div>

            {/* Navigation Buttons */}
            <div className='flex justify-center w-full max-w-md'>
                <Button
                    onClick={handleBackToDashboard}
                    variant={'outline'}
                    className="w-full flex items-center justify-center gap-2 lg:gap-3 p-3 lg:p-4 border-2 border-gray-300 hover:border-purple-400 hover:bg-purple-50 rounded-xl transition-all duration-300"
                >
                    <ArrowLeft className="h-4 w-4" />
                    <span className="text-sm lg:text-base">Back to Dashboard</span>
                </Button>
            </div>
        </div>
        
    
)}

export default InterviewLink