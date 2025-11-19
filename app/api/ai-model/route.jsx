import { NextResponse } from "next/server";
import { QUESTIONS_PROMPT } from "@/lib/Constants";
import { GoogleGenAI } from "@google/genai";

const MODEL_ID = "gemini-2.5-flash";
const MAX_RETRIES = 3;
const INITIAL_BACKOFF_MS = 1000;

async function generateWithRetry(ai, prompt) {
  let attempt = 0;

  while (attempt < MAX_RETRIES) {
    try {
      const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }],
          },
        ],
      });

      // SDK returns a helper to turn the model response into text
      return response.response?.text?.() ?? response.text ?? "";
    } catch (error) {
      const status = error?.status ?? error?.response?.status;
      const isOverloaded = status === 503 || error?.statusText === "UNAVAILABLE";

      attempt += 1;

      if (!isOverloaded || attempt >= MAX_RETRIES) {
        throw error;
      }

      const backoff = INITIAL_BACKOFF_MS * 2 ** (attempt - 1);
      console.warn(
        `Gemini overloaded (attempt ${attempt} of ${MAX_RETRIES}). Retrying in ${backoff}ms...`
      );
      await new Promise((resolve) => setTimeout(resolve, backoff));
    }
  }

  throw new Error("Gemini retries exhausted");
}

export async function POST(req) {
  try {
    const { jobPosition, JobDescription, duration, type } = await req.json();

    const FINAL_PROMPT = QUESTIONS_PROMPT
      .replace("{{jobTitle}}", jobPosition)
      .replace("{{jobDescription}}", JobDescription)
      .replace("{{duration}}", duration)
      .replace("{{type}}", type);

    console.log("Generated Prompt:\n", FINAL_PROMPT);

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const rawText = await generateWithRetry(ai, FINAL_PROMPT);

    console.log("Gemini Raw Text:\n", rawText);

    return NextResponse.json({ raw: rawText });
  } catch (error) {
    console.error("Error in Gemini API:", error);

    const status = error?.status ?? error?.response?.status;
    const isOverloaded =
      status === 503 || error?.statusText === "UNAVAILABLE" || error?.message?.includes("overloaded");

    if (isOverloaded) {
      return new NextResponse(
        "Gemini is temporarily overloaded. Please try again in a moment.",
        { status: 503 }
      );
    }

    return new NextResponse("Failed to generate questions", { status: 500 });
  }
}
