// ============================================================
// resumeStore.ts
// Zustand store — single source of truth for the live resume
// state shared between the input form, PDF viewer, and chat.
// ============================================================

import { create } from "zustand";
import type { ResumeData, ChatMessage, ATSAnalysis } from "@/types/resume";

type GenerationStatus = "idle" | "loading" | "success" | "error";

interface ResumeStore {
  // ── Core resume state ──
  resumeData: ResumeData | null;
  setResumeData: (data: ResumeData) => void;
  clearResume: () => void;

  // ── Input fields ──
  rawProfile: string;
  jobDescription: string;
  setRawProfile: (val: string) => void;
  setJobDescription: (val: string) => void;

  // ── Generation status ──
  status: GenerationStatus;
  errorMessage: string | null;
  setStatus: (status: GenerationStatus, error?: string) => void;

  // ── Chat history (Phase 3) ──
  chatMessages: ChatMessage[];
  addChatMessage: (msg: ChatMessage) => void;
  clearChat: () => void;

  // ── ATS analysis (Phase 4) ──
  atsAnalysis: ATSAnalysis | null;
  setATSAnalysis: (analysis: ATSAnalysis) => void;

  // ── Change ticker (Phase 3) ──
  changeLog: string[];
  pushChangeLog: (entry: string) => void;
  clearChangeLog: () => void;
}

export const useResumeStore = create<ResumeStore>((set) => ({
  // ── Core resume state ──
  resumeData: null,
  setResumeData: (data) => set({ resumeData: data, status: "success" }),
  clearResume: () =>
    set({ resumeData: null, status: "idle", errorMessage: null }),

  // ── Input fields ──
  rawProfile: "",
  jobDescription: "",
  setRawProfile: (val) => set({ rawProfile: val }),
  setJobDescription: (val) => set({ jobDescription: val }),

  // ── Generation status ──
  status: "idle",
  errorMessage: null,
  setStatus: (status, error) =>
    set({ status, errorMessage: error ?? null }),

  // ── Chat history ──
  chatMessages: [],
  addChatMessage: (msg) =>
    set((s) => ({ chatMessages: [...s.chatMessages, msg] })),
  clearChat: () => set({ chatMessages: [] }),

  // ── ATS analysis ──
  atsAnalysis: null,
  setATSAnalysis: (analysis) => set({ atsAnalysis: analysis }),

  // ── Change ticker ──
  changeLog: [],
  pushChangeLog: (entry) =>
    set((s) => ({ changeLog: [entry, ...s.changeLog].slice(0, 20) })), // keep last 20
  clearChangeLog: () => set({ changeLog: [] }),
}));
