"use client"
import React, { useState, useEffect } from "react";
import InterviewHeader from "./_components/InterviewHeader";
import { InterviewDataContext } from "../../context/InterviewDataContext";

function InterviewLayout({children}) {
    const [interviewInfo, setInterviewInfo] = useState();

    useEffect(() => {
        // Handle navigation recovery
        const handlePopState = () => {
            // Clear interview info on back navigation to prevent stale data
            setInterviewInfo(null);
        };

        const handleBeforeUnload = () => {
            // Clear interview data when leaving
            setInterviewInfo(null);
        };

        window.addEventListener('popstate', handlePopState);
        window.addEventListener('beforeunload', handleBeforeUnload);

        return () => {
            window.removeEventListener('popstate', handlePopState);
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, []);

    return (
       <InterviewDataContext.Provider value={{interviewInfo,setInterviewInfo}}>
       <div className='min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 pb-0 md:pb-0' style={{ minHeight: '100vh', minHeight: '100dvh' }}>
       <InterviewHeader/>
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 pb-0 md:pb-0">
          {children}
        </div>
    </div>
    </InterviewDataContext.Provider>
        )

}
export default InterviewLayout