"use client";
import React from "react";
import WelcomeContainer from "./_components/WelcomeContainer";
import CreateOptions from "./_components/CreateOptions";
import LatestInterviewList from "./_components/LatestInterviewList";
import CreditsDisplay from "./_components/CreditsDisplay";

function DashBoard() {
  return (
    <div className="w-full min-h-screen px-0 py-0 flex flex-col items-center">
      <div className="w-full max-w-[1400px] py-10 px-2 sm:px-4 md:px-8">
        {/* Welcome Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Welcome to Your Dashboard
          </h1>
          <p className="text-lg text-gray-600">
            Create AI-powered interviews and track your progress
          </p>
        </div>

        {/* Credits Display */}
        <div className="mb-12">
          <CreditsDisplay />
        </div>

        {/* Create Options Section */}
        <div className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">Get Started</h2>
          <CreateOptions />
        </div>

        {/* Interview History Section */}
        <div>
          <LatestInterviewList />
        </div>
      </div>
    </div>
  );
}

export default DashBoard;
