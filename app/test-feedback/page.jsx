'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { Loader2Icon, FlaskConical } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';

// 1. A MOCK CONVERSATION TO SEND TO YOUR AI
const mockConversation = [
  { 
    role: 'assistant', 
    content: "Hi there! Let's start with our first question. Can you tell me about a time you faced a significant technical challenge?" 
  },
  { 
    role: 'user', 
    content: "Sure. In my last project, our database was getting really slow. I found that we were missing some critical indexes on our main tables. I added them, and query times improved by over 80%." 
  },
  { 
    role: 'assistant', 
    content: "That sounds like a great result. Next question: how do you approach learning a new technology?" 
  },
  {
    role: 'user',
    content: "I usually start with the official documentation to understand the core concepts. Then I build a small project with it to get hands-on experience. For example, when I learned Next.js, I rebuilt my personal portfolio site."
  }
];

function TestFeedbackPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleGenerateAndRedirect = async () => {
    setLoading(true);
    toast.info("Sending mock conversation to AI for feedback...");

    try {
      // 2. CALL YOUR REAL AI API ROUTE
      const result = await axios.post('/api/ai-feedback', {
        conversation: mockConversation,
      });

      const content = result.data.content;
      // Clean up potential JSON markdown
      const FINAL_CONTENT = content.replace(/```json/g, '').replace(/```/g, '');
      
      let feedbackData;
      try {
        feedbackData = JSON.parse(FINAL_CONTENT);
      } catch (parseError) {
        console.error('❌ Error parsing JSON feedback from AI:', parseError);
        toast.error('The AI returned invalid feedback. Check the console.');
        setLoading(false);
        return;
      }
      
      // Log the feedback to the console as requested
      console.log("✅ AI Generated Feedback:", feedbackData);
      toast.success("Feedback received from AI!");

      // 3. STORE FEEDBACK IN TEMPORARY SESSION STORAGE
      // This is how we'll pass it to the next page without a database.
      sessionStorage.setItem('mockFeedback', JSON.stringify(feedbackData));
      
      // Also store mock interview details for testing
      sessionStorage.setItem('mockInterviewDetails', JSON.stringify({
        candidateName: 'Panav',
        candidateEmail: 'panav@gmail.com',
        interviewDate: new Date(),
        sessionNumber: 1,
        jobPosition: 'Software Engineer'
      }));

      // 4. REDIRECT TO THE COMPLETED PAGE
      // We use a placeholder ID since we aren't saving to the DB.
      router.push('/interview/test-mock-id/completed');

    } catch (err) {
      console.error('❌ Error calling API:', err);
      toast.error('Failed to get feedback from the AI service.');
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
      <div className="w-full max-w-md p-8 text-center bg-white rounded-2xl shadow-lg border">
        <FlaskConical className="mx-auto h-16 w-16 text-purple-600 mb-4" />
        <h1 className="text-2xl font-bold text-gray-800">Live AI Feedback Test</h1>
        <p className="text-gray-600 mt-2 mb-6">
          This will send a hardcoded conversation to your Gemini API to generate real feedback and test the results page.
        </p>
        
        <Button
          onClick={handleGenerateAndRedirect}
          disabled={loading}
          className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-4 rounded-lg text-lg"
          size="lg"
        >
          {loading ? (
            <Loader2Icon className="mr-2 h-5 w-5 animate-spin" />
          ) : (
            'Generate & View Report'
          )}
        </Button>
      </div>
    </div>
  );
}

export default TestFeedbackPage;