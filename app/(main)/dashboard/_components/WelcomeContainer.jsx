"use client";
import React from "react";
import Image from "next/image";
import { Sparkles, Calendar } from "lucide-react";
import { useUser } from '@/app/provider';

function WelcomeContainer() {
  const { user } = useUser();

  // Get current greeting based on time
  const getCurrentGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  // Get current date
  const getCurrentDate = () => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="bg-gradient-to-r from-purple-500 to-blue-600 rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-lg flex items-center justify-between w-full mb-4 sm:mb-6 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-24 sm:w-32 h-24 sm:h-32 bg-white/10 rounded-full -translate-y-12 sm:-translate-y-16 translate-x-12 sm:translate-x-16"></div>
      <div className="absolute bottom-0 left-0 w-16 sm:w-24 h-16 sm:h-24 bg-white/5 rounded-full translate-y-8 sm:translate-y-12 -translate-x-8 sm:-translate-x-12"></div>

      <div className="flex items-center gap-3 sm:gap-4 relative z-10 flex-1 min-w-0">
        {/* Icon */}
        <div className="flex items-center justify-center w-10 sm:w-12 h-10 sm:h-12 bg-white/20 backdrop-blur-sm rounded-lg sm:rounded-xl flex-shrink-0">
          <Sparkles className="h-5 sm:h-6 w-5 sm:w-6 text-white" />
        </div>

        {/* Welcome Text */}
        <div className="min-w-0 flex-1">
          <h1 className="text-base sm:text-lg md:text-xl font-bold text-white mb-1 truncate">
            {getCurrentGreeting()}, {user?.name || user?.email?.split('@')[0] || 'User'}! 👋
          </h1>
          <div className="text-purple-100 text-xs sm:text-sm flex items-center gap-1 sm:gap-2">
            <Calendar className="h-3 sm:h-4 w-3 sm:w-4 flex-shrink-0" />
            <span className="hidden sm:inline">{getCurrentDate()} • </span>
            <span className="sm:hidden">{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} • </span>
            <span className="truncate">AI-Driven Interviews</span>
          </div>
        </div>
      </div>

      {/* Profile Picture */}
      <div className="relative z-10 flex-shrink-0 ml-2 sm:ml-0">
        {user?.picture && user.picture.trim() !== '' && user.picture.startsWith('http') ? (
          <div className="relative">
            <Image
              src={user.picture}
              alt="Profile"
              width={40}
              height={40}
              className="w-10 sm:w-12 h-10 sm:h-12 rounded-full border-2 border-white/30 object-cover shadow-lg"
            />
            <div className="absolute -top-0.5 sm:-top-1 -right-0.5 sm:-right-1 w-3 sm:w-4 h-3 sm:h-4 bg-green-400 rounded-full border-1 sm:border-2 border-white"></div>
          </div>
        ) : (
          <div className="w-10 sm:w-12 h-10 sm:h-12 bg-white/20 rounded-full flex items-center justify-center border-2 border-white/30">
            <span className="text-white font-bold text-sm sm:text-lg">
              {user?.name?.[0] || user?.email?.[0]?.toUpperCase() || 'U'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default WelcomeContainer;
