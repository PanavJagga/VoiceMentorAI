"use client"
import React, { useState } from "react";
import InterviewHeader from "./_components/InterviewHeader";
import { InterviewDataContext } from "../../context/InterviewDataContext";

function InterviewLayout({children}) {
    const [interviewInfo, setInterviewInfo] = useState();
    return (
       <InterviewDataContext.Provider value={{interviewInfo,setInterviewInfo}}>
       <div className='min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50' style={{ minHeight: '100vh', minHeight: '100dvh' }}>
       <InterviewHeader/>
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
          {children}
        </div>
    </div>
    </InterviewDataContext.Provider>
        )

}
export default InterviewLayout