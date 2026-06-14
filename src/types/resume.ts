// ============================================================
// ResumeForge — Core Type Definitions
// Single source of truth shared by Groq, Zustand, and react-pdf
// ============================================================

export interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  website?: string;
  linkedIn?: string;
}

export interface ExperienceEntry {
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string; // "Present" or a date string
  currentRole: boolean;
  bulletPoints: string[];
}

export interface EducationEntry {
  institution: string;
  degree: string;
  fieldOfStudy: string;
  location: string;
  graduationDate: string;
}

export interface Skills {
  technical: string[];
  soft: string[];
  toolsAndMethodologies?: string[];
}

export interface Certification {
  name: string;
  issuer: string;
  date: string;
}

export interface ResumeData {
  personalInfo: PersonalInfo;
  professionalSummary: string;
  experience: ExperienceEntry[];
  education: EducationEntry[];
  skills: Skills;
  certifications?: Certification[];
}

// ──────────────────────────────────────────
// API request / response shapes
// ──────────────────────────────────────────

export interface GenerateResumeRequest {
  rawProfile: string;   // user's pasted professional history
  jobDescription: string;
}

export interface GenerateResumeResponse {
  resume: ResumeData;
  tokensUsed?: number;
}

export interface EditResumeRequest {
  currentResume: ResumeData;
  jobDescription: string;
  userCommand: string;
  targetSection?: string; // e.g. "experience[0].bulletPoints[2]"
}

export interface EditResumeResponse {
  resume: ResumeData;
  changesSummary: string; // human-readable diff fed to the "Changes Made" ticker
}

// ──────────────────────────────────────────
// ATS keyword map (Phase 4)
// ──────────────────────────────────────────

export interface KeywordMap {
  mustHaveTech: string[];
  methodologies: string[];
  softSkills: string[];
}

export interface ATSAnalysis {
  keywordMap: KeywordMap;
  matchedKeywords: string[];
  missingKeywords: string[];
  matchScore: number; // 0–100
}

// ──────────────────────────────────────────
// Chat message shape (Phase 3)
// ──────────────────────────────────────────

export type MessageRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number;
}
