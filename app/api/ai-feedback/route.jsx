import { GoogleGenAI } from "@google/genai"; // Keeping as per your request
import { NextResponse } from "next/server";
import { FEEDBACK_PROMPT } from "@/lib/Constants";

export async function POST(req) {
  try {
    const { conversation } = await req.json();

    // Add a check for empty or invalid conversation data
    if (!conversation || !Array.isArray(conversation) || conversation.length === 0) {
      console.warn("Received empty or invalid conversation data for feedback.");
      return NextResponse.json(
        { error: "No conversation data provided for feedback." },
        { status: 400 } // Bad Request
      );
    }

    // ✅ Format the conversation to readable dialogue
    const formattedConversation = conversation
      .filter(msg => msg.role !== "system") // ADDED: Filter out system messages
      .map((msg) => {
        // Ensure msg.content is a string before trimming
        const content = typeof msg.content === 'string' ? msg.content.trim() : String(msg.content).trim();
        const speaker =
          msg.role === "user"
            ? "Candidate"
            : msg.role === "assistant"
            ? "AI Interviewer"
            : "System"; // This 'System' label will now mostly be unused due to the filter
        return `${speaker}: ${content}`;
      })
      .join("\n");

    const FINAL_PROMPT = FEEDBACK_PROMPT.replace(
      "{{conversation}}",
      formattedConversation
    );

    console.log("📝 Generated Feedback Prompt:\n", FINAL_PROMPT);

    const ai = new GoogleGenAI({ // Keeping as per your request
      apiKey: process.env.GEMINI_API_KEY,
    });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash", // Keeping as per your request
      contents: [
        {
          role: "user",
          parts: [{ text: FINAL_PROMPT }],
        },
      ],
    });

    const text = response.text;

    console.log("✅ Gemini Feedback:\n", text);

    return NextResponse.json({ content: text });
  } catch (error) {
    console.error("❌ Gemini API Error:", error);
    return NextResponse.json(
      { error: "Failed to generate feedback." },
      { status: 500 }
    );
  }
}