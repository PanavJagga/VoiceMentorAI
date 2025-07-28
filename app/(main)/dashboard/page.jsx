"use client";
import React, { useEffect, useState } from "react";
import CreateOptions from "./_components/CreateOptions";
import LatestInterviewList from "./_components/LatestInterviewList";
import CreditsDisplay from "./_components/CreditsDisplay";
import { usePathname, useSearchParams } from 'next/navigation';

function DashBoard() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [refreshKey, setRefreshKey] = useState(0);

  // Force refresh when navigating back to dashboard or when refresh param changes
  useEffect(() => {
    setRefreshKey(prev => prev + 1);
  }, [pathname, searchParams]);
  return (
    <div key={refreshKey} className="w-full min-h-screen px-0 py-0 flex flex-col items-center pb-16 md:pb-0">
      <div className="w-full max-w-[1400px] py-4 sm:py-6 md:py-8 px-4 sm:px-6 md:px-8">
        {/* Welcome Header */}
        <div className="mb-6 sm:mb-8 md:mb-10 text-center sm:text-left">
          <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 mb-2 sm:mb-3">
            Welcome to Your Dashboard
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-gray-600">
            Create AI-powered interviews and track your progress
          </p>
        </div>

        {/* Credits Display */}
        <div className="mb-6 sm:mb-8 md:mb-10">
          <CreditsDisplay key={`credits-${refreshKey}`} />
        </div>

        {/* Create Options Section */}
        <div className="mb-6 sm:mb-8 md:mb-10">
          <h2 className="text-lg sm:text-xl md:text-2xl font-semibold text-gray-900 mb-4 sm:mb-5 md:mb-6 text-center sm:text-left">Get Started</h2>
          <CreateOptions key={`options-${refreshKey}`} />
        </div>

        {/* Interview History Section */}
        <div>
          <LatestInterviewList key={`interviews-${refreshKey}`} />
        </div>
      </div>
    </div>
  );
}

export default DashBoard;
