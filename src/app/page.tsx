// ============================================================
// app/page.tsx — ResumeForge Dashboard (Phase 1 MVP)
// Layout: left input panel | right PDF preview
// ============================================================

"use client";

import dynamic from "next/dynamic";
import { useResumeStore } from "@/store/resumeStore";
import type { GenerateResumeResponse } from "@/types/resume";

// PDFPreview must be client-only — never SSR
const PDFPreview = dynamic(
  () => import("@/components/PDFPreview").then((m) => m.PDFPreview),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-full text-zinc-500 text-sm">
        Loading PDF engine…
      </div>
    ),
  }
);

export default function HomePage() {
  const {
    rawProfile, setRawProfile,
    jobDescription, setJobDescription,
    resumeData, setResumeData,
    status, setStatus,
    errorMessage,
  } = useResumeStore();

  async function handleGenerate() {
    if (!rawProfile.trim() || !jobDescription.trim()) return;
    setStatus("loading");

    try {
      const res = await fetch("/api/generate-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawProfile, jobDescription }),
      });

      if (!res.ok) {
        const { error } = await res.json();
        setStatus("error", error ?? "Unknown error");
        return;
      }

      const data: GenerateResumeResponse = await res.json();
      setResumeData(data.resume);
    } catch (err) {
      setStatus("error", "Network error. Please try again.");
    }
  }

  const isLoading = status === "loading";

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">

      {/* ── Top Nav ── */}
      <header className="border-b border-zinc-800 px-6 py-4 flex items-center gap-3">
        <span className="text-xl font-bold tracking-tight text-white">
          Resume<span className="text-blue-500">Forge</span>
        </span>
        <span className="text-xs text-zinc-500 font-mono mt-0.5">AI · MVP</span>
      </header>

      {/* ── Main workspace ── */}
      <main className="flex flex-1 overflow-hidden">

        {/* Left: Input Panel */}
        <aside className="w-[420px] shrink-0 border-r border-zinc-800 flex flex-col overflow-y-auto">
          <div className="p-6 flex flex-col gap-6">

            {/* Raw Profile */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
                Your Professional History
              </label>
              <p className="text-xs text-zinc-500">
                Paste your full work history, skills, and education. The more detail, the better.
              </p>
              <textarea
                value={rawProfile}
                onChange={(e) => setRawProfile(e.target.value)}
                placeholder="e.g. Senior Software Engineer at Acme Corp (2020–2024). Built a distributed data pipeline in Python that reduced ETL latency by 40%..."
                rows={12}
                className="
                  w-full rounded-lg bg-zinc-900 border border-zinc-700
                  text-sm text-zinc-200 placeholder-zinc-600
                  px-4 py-3 resize-none
                  focus:outline-none focus:ring-2 focus:ring-blue-600
                  transition
                "
              />
            </div>

            {/* Job Description */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
                Target Job Description
              </label>
              <p className="text-xs text-zinc-500">
                Paste the full JD — the AI will mirror its keywords for ATS optimization.
              </p>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="e.g. We're looking for a Staff Engineer with 5+ years of Python, experience with Kafka, and strong leadership skills..."
                rows={10}
                className="
                  w-full rounded-lg bg-zinc-900 border border-zinc-700
                  text-sm text-zinc-200 placeholder-zinc-600
                  px-4 py-3 resize-none
                  focus:outline-none focus:ring-2 focus:ring-blue-600
                  transition
                "
              />
            </div>

            {/* Error */}
            {status === "error" && (
              <div className="rounded-lg bg-red-950 border border-red-700 px-4 py-3 text-sm text-red-300">
                {errorMessage}
              </div>
            )}

            {/* Generate Button */}
            <button
              onClick={handleGenerate}
              disabled={isLoading || !rawProfile.trim() || !jobDescription.trim()}
              className="
                w-full py-3 rounded-lg font-semibold text-sm
                bg-blue-600 hover:bg-blue-500
                disabled:opacity-40 disabled:cursor-not-allowed
                transition-colors duration-150
                flex items-center justify-center gap-2
              "
            >
              {isLoading ? (
                <>
                  <span className="animate-spin">⟳</span> Generating…
                </>
              ) : (
                "⚡ Forge Resume"
              )}
            </button>

            {/* Token count */}
            {status === "success" && (
              <p className="text-center text-xs text-zinc-600">
                Resume generated. Refine it with the chat panel coming in Phase 3.
              </p>
            )}
          </div>
        </aside>

        {/* Right: PDF Preview */}
        <section className="flex-1 flex flex-col p-6 overflow-hidden">
          {resumeData ? (
            <PDFPreview
              data={resumeData}
              fileName={`${resumeData.personalInfo.fullName.replace(/\s+/g, "_")}_Resume.pdf`}
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center">
              <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-3xl">
                📄
              </div>
              <div>
                <p className="text-zinc-300 font-medium">Your resume will appear here</p>
                <p className="text-zinc-600 text-sm mt-1">
                  Fill in your history and a job description, then click Forge Resume.
                </p>
              </div>
            </div>
          )}
        </section>

      </main>
    </div>
  );
}
