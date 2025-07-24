import { NextResponse } from "next/server";
import { QUESTIONS_PROMPT } from "@/lib/Constants";
import { GoogleGenAI } from "@google/genai";

export async function POST(req) {
  try {
    const { jobPosition, JobDescription, duration, type } = await req.json();

    const FINAL_PROMPT = QUESTIONS_PROMPT
      .replace('{{jobTitle}}', jobPosition)
      .replace('{{jobDescription}}', JobDescription)
      .replace('{{duration}}', duration)
      .replace('{{type}}', type);

    console.log("Generated Prompt:\n", FINAL_PROMPT);

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: FINAL_PROMPT,
    });

    console.log("Gemini Raw Text:\n", response.text);

    // ✅ Just return the raw string response
    return NextResponse.json({
      raw: response.text,
    });
  } catch (error) {
    console.error("Error in Gemini API:", error);
    return new NextResponse("Failed to generate questions", { status: 500 });
  }
}
