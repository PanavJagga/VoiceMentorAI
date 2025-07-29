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
            // Sign out from Supabase with retry
            let retryCount = 0;
            const maxRetries = 3;

            while (retryCount < maxRetries) {
                try {
                    const { error } = await supabase.auth.signOut();
                    if (!error) break;

                    if (retryCount === maxRetries - 1) {
                        throw error;
                    }
                    retryCount++;
                    await new Promise(resolve => setTimeout(resolve, 500));
                } catch (err) {
                    if (retryCount === maxRetries - 1) {
                        throw err;
                    }
                    retryCount++;
                }
            }

            // Clear all data and set logout flag
            sessionStorage.clear();
            localStorage.clear();
            sessionStorage.setItem('justLoggedOut', 'true');

            // Show success message
            toast.success('Logged out successfully!');

            // Force redirect to home page
            window.location.href = '/';

        } catch (error) {
            console.error('Logout error:', error);

            // Force logout even if Supabase fails
            sessionStorage.clear();
            localStorage.clear();
            sessionStorage.setItem('justLoggedOut', 'true');

            toast.success('Logged out successfully!');
            window.location.href = '/';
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