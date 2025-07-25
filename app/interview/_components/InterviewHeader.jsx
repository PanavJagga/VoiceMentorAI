"use client";
import React from "react";
import { useRouter } from 'next/navigation';
import { useUser } from '@/app/provider';
import { supabase } from '@/lib/supabaseClient';
import { toast } from 'sonner';
import { LogOut } from 'lucide-react';

function InterviewHeader() {
    const router = useRouter();
    const { user } = useUser();

    const handleLogout = async () => {
        try {
            // Sign out from Supabase
            const { error } = await supabase.auth.signOut();
            if (error) {
                console.error('Logout error:', error);
                toast.error('Failed to log out. Please try again.');
                return;
            }

            // Set flag to prevent auto-redirect to dashboard
            sessionStorage.setItem('justLoggedOut', 'true');

            // Show success message
            toast.success('Logged out successfully!');

            // Force redirect to home page using window.location
            window.location.href = '/';

        } catch (error) {
            console.error('Unexpected logout error:', error);
            toast.error('An error occurred during logout.');
        }
    };

    return (
        <div className='p-6 bg-white/80 backdrop-blur-sm border-b border-gray-200 shadow-sm'>
            <div className="flex items-center justify-between">
                <span className='text-2xl font-bold tracking-tight' style={{ color: '#8b5cf6' }}>VoiceMentorAI</span>

                {/* Logout Button */}
                {user && (
                    <button
                        onClick={handleLogout}
                        className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors text-sm font-medium cursor-pointer"
                    >
                        <LogOut className="h-4 w-4" />
                        Logout
                    </button>
                )}
            </div>
        </div>
    )
}
export default InterviewHeader