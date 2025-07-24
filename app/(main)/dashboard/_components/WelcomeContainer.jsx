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
    <div className="bg-gradient-to-r from-purple-500 to-blue-600 rounded-2xl p-6 shadow-lg flex items-center justify-between w-full mb-6 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-12 -translate-x-12"></div>

      <div className="flex items-center gap-4 relative z-10">
        {/* Icon */}
        <div className="flex items-center justify-center w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl">
          <Sparkles className="h-6 w-6 text-white" />
        </div>

        {/* Welcome Text */}
        <div>
          <h1 className="text-xl font-bold text-white mb-1">
            {getCurrentGreeting()}, {user?.name || user?.email || 'User'}! 👋
          </h1>
          <p className="text-purple-100 text-sm flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            {getCurrentDate()} • AI-Driven Interviews, Hassle-Free Hiring
          </p>
        </div>
      </div>

      {/* Profile Picture */}
      <div className="relative z-10">
        {user?.picture && user.picture.trim() !== '' && user.picture.startsWith('http') ? (
          <div className="relative">
            <Image
              src={user.picture}
              alt="Profile"
              width={48}
              height={48}
              className="rounded-full border-2 border-white/30 object-cover shadow-lg"
            />
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white"></div>
          </div>
        ) : (
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center border-2 border-white/30">
            <span className="text-white font-bold text-lg">
              {user?.name?.[0] || user?.email?.[0]?.toUpperCase() || 'U'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default WelcomeContainer;
