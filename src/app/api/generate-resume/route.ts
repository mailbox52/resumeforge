// ============================================================
// POST /api/generate-resume
// Accepts raw professional history + job description.
// Returns a fully structured ResumeData JSON via Groq JSON Mode.
// runtime: nodejs  ← Groq SDK requires Node; never use edge here.
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";
import type {
  GenerateResumeRequest,
  GenerateResumeResponse,
  ResumeData,
} from "@/types/resume";

export const runtime = "nodejs";
export const maxDuration = 60; // Vercel Hobby: 60s; Pro: up to 300s

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// ──────────────────────────────────────────
// System prompt — strict JSON mode contract
// ──────────────────────────────────────────
const SYSTEM_PROMPT = `You are an expert technical recruiter and resume writer with 15+ years of experience in ATS optimization.

Your task is to analyze the user's raw professional history and a target Job Description (JD), then produce a single, strictly valid JSON object that conforms to the ResumeData schema below.

RULES:
1. Never invent, fabricate, or embellish facts. Rephrase and reorganize only what is provided.
2. Bullet points must emphasize quantifiable achievements, impact, and technical keywords from the JD.
3. Mirror the exact language and terminology used in the JD where truthful overlap exists (ATS optimization).
4. professionalSummary must be 2–3 sentences, written in third person, tailored to the JD.
5. For fields with no data available, use empty strings ("") or empty arrays ([]), never null or undefined.
6. endDate must be "Present" if currentRole is true.
7. Always return ONLY the JSON object — no preamble, no explanation, no markdown fences.

REQUIRED OUTPUT SCHEMA:
{
  "personalInfo": {
    "fullName": "string",
    "email": "string",
    "phone": "string",
    "location": "string",
    "website": "string (optional, omit if absent)",
    "linkedIn": "string (optional, omit if absent)"
  },
  "professionalSummary": "string",
  "experience": [
    {
      "company": "string",
      "position": "string",
      "location": "string",
      "startDate": "string (e.g. Jan 2020)",
      "endDate": "string (e.g. Mar 2023 or Present)",
      "currentRole": "boolean",
      "bulletPoints": ["string", "..."]
    }
  ],
  "education": [
    {
      "institution": "string",
      "degree": "string",
      "fieldOfStudy": "string",
      "location": "string",
      "graduationDate": "string"
    }
  ],
  "skills": {
    "technical": ["string"],
    "soft": ["string"],
    "toolsAndMethodologies": ["string"]
  },
  "certifications": [
    {
      "name": "string",
      "issuer": "string",
      "date": "string"
    }
  ]
}`;

// ──────────────────────────────────────────
// Normalize: guard against Groq omitting fields
// ──────────────────────────────────────────
function normalizeResumeData(raw: Partial<ResumeData>): ResumeData {
  return {
    personalInfo: {
      fullName: raw.personalInfo?.fullName ?? "",
      email: raw.personalInfo?.email ?? "",
      phone: raw.personalInfo?.phone ?? "",
      location: raw.personalInfo?.location ?? "",
      ...(raw.personalInfo?.website && { website: raw.personalInfo.website }),
      ...(raw.personalInfo?.linkedIn && { linkedIn: raw.personalInfo.linkedIn }),
    },
    professionalSummary: raw.professionalSummary ?? "",
    experience: (raw.experience ?? []).map((exp) => ({
      company: exp.company ?? "",
      position: exp.position ?? "",
      location: exp.location ?? "",
      startDate: exp.startDate ?? "",
      endDate: exp.currentRole ? "Present" : (exp.endDate ?? ""),
      currentRole: exp.currentRole ?? false,
      bulletPoints: Array.isArray(exp.bulletPoints) ? exp.bulletPoints : [],
    })),
    education: (raw.education ?? []).map((edu) => ({
      institution: edu.institution ?? "",
      degree: edu.degree ?? "",
      fieldOfStudy: edu.fieldOfStudy ?? "",
      location: edu.location ?? "",
      graduationDate: edu.graduationDate ?? "",
    })),
    skills: {
      technical: raw.skills?.technical ?? [],
      soft: raw.skills?.soft ?? [],
      toolsAndMethodologies: raw.skills?.toolsAndMethodologies ?? [],
    },
    ...(raw.certifications?.length && {
      certifications: raw.certifications.map((cert) => ({
        name: cert.name ?? "",
        issuer: cert.issuer ?? "",
        date: cert.date ?? "",
      })),
    }),
  };
}

// ──────────────────────────────────────────
// Route Handler
// ──────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as GenerateResumeRequest;
    const { rawProfile, jobDescription } = body;

    if (!rawProfile?.trim()) {
      return NextResponse.json(
        { error: "rawProfile is required." },
        { status: 400 }
      );
    }
    if (!jobDescription?.trim()) {
      return NextResponse.json(
        { error: "jobDescription is required." },
        { status: 400 }
      );
    }

    const userPrompt = `
RAW PROFESSIONAL HISTORY:
${rawProfile.trim()}

TARGET JOB DESCRIPTION:
${jobDescription.trim()}

Analyze the above and return the ResumeData JSON object.
`.trim();

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      temperature: 0.3, // lower temp = more deterministic, schema-compliant output
      max_tokens: 4096,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
    });

    const rawContent = completion.choices[0]?.message?.content;
    if (!rawContent) {
      return NextResponse.json(
        { error: "No content returned from Groq." },
        { status: 502 }
      );
    }

    // Strip any accidental markdown fences before parsing
    const cleaned = rawContent.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleaned) as Partial<ResumeData>;
    const resume = normalizeResumeData(parsed);

    const response: GenerateResumeResponse = {
      resume,
      tokensUsed: completion.usage?.total_tokens,
    };

    return NextResponse.json(response);
  } catch (err) {
    console.error("[/api/generate-resume]", err);

    if (err instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Groq returned malformed JSON. Please retry." },
        { status: 502 }
      );
    }

    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}
