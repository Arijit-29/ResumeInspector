import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

export const HTTP_STATUS_CODE = {
  BAD_REQUEST: 400,
  INTERNAL_SERVER_ERROR: 500,
  OK: 200,
  CREATED: 201,
  PAYLOAD_TOO_LARGE: 413,
  UNSUPPORTED_MEDIA_TYPE: 415,
  SERVICE_UNAVAILABLE: 503,
};

const AnalyzeResumeSchema = z.object({
  resumeText: z.string().describe("Resume"),
  jobDescription: z.optional(z.string().describe("Job Description")),
  apiKey: z.string().describe("Gemini API Key"),
});

type AnalyzeResumeInput = z.infer<typeof AnalyzeResumeSchema>;

// Standard JSON schema for the Gemini API
const responseSchema = {
  type: "OBJECT",
  properties: {
    is_valid_resume: {
      type: "BOOLEAN",
      description: "True if the document is a valid resume or CV. False if it is a random document, article, recipe, or nonsense."
    },
    overall_summary: { type: "STRING" },
    seniority_level: {
      type: "STRING",
      enum: ["junior", "mid", "senior", "lead", "unknown"],
    },
    key_skills: {
      type: "ARRAY",
      items: { type: "STRING" },
    },
    missing_skills: {
      type: "ARRAY",
      items: { type: "STRING" },
    },
    strengths: {
      type: "ARRAY",
      items: { type: "STRING" },
    },
    weaknesses: {
      type: "ARRAY",
      items: { type: "STRING" },
    },
    ats_score: {
      type: "INTEGER",
      description:
        "An integer score strictly between 0 and 100 representing the ATS compatibility match percentage.",
    },
    suggestions: {
      type: "ARRAY",
      items: { type: "STRING" },
    },
  },
  required: [
    "is_valid_resume",
    "overall_summary",
    "seniority_level",
    "key_skills",
    "missing_skills",
    "strengths",
    "weaknesses",
    "ats_score",
    "suggestions",
  ],
};

function buildResumePrompt(
  resumeText: string,
  jobDescription?: string,
): string {
  const systemTemplate = `
        You are an expert technical recruiter and ATS specialist.
        Analyze the resume and optional job description.

        STRICT RULES:
        - Output ONLY valid JSON
        - Do NOT include markdown, explanations, or comments
        - Do NOT include trailing commas
        - Keep overall_summary to MAX 2 sentences
        - Limit all array fields to MAX 6 items
        - The ats_score MUST be a valid integer strictly between 0 and 100. Calculate this based on keyword matches, impact metrics, and formatting.
    `;
  const humanTemplate = `Analyze the following resume and job description (optional) and produce ONLY the JSON output:
        RESUME:
        -----------------
        ${resumeText}

        JOB DESCRIPTION (optional):
        -----------------
        ${jobDescription}
    `;
  return systemTemplate + "\n" + humanTemplate;
}

export async function analyzeResume({
  resumeText,
  jobDescription,
  apiKey,
}: AnalyzeResumeInput): Promise<string | undefined> {
  const ai = new GoogleGenAI({
    apiKey,
  });

  const prompt = buildResumePrompt(resumeText, jobDescription);

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema, // FIXED: Correct property name and valid JSON Schema
      },
    });

    // FIXED: The new @google/genai SDK exposes `.text` directly
    const text = response.text || "";
    console.log("Gemini RAW response:\n", text);
    return text;
  } catch (error: any) {
    throw Error(error?.message || JSON.stringify(error));
  }
}
