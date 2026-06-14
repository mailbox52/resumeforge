// ============================================================
// PDFPreview.tsx
// Client-only PDF viewer wrapper.
// PDFViewer from @react-pdf/renderer is browser-only (iframe).
// This component is always imported via next/dynamic with ssr: false.
// ============================================================

"use client";

import { PDFViewer, PDFDownloadLink } from "@react-pdf/renderer";
import { ResumeDocument } from "./ResumeDocument";
import type { ResumeData } from "@/types/resume";

interface PDFPreviewProps {
  data: ResumeData;
  fileName?: string;
}

export function PDFPreview({ data, fileName = "resume.pdf" }: PDFPreviewProps) {
  return (
    <div className="flex flex-col h-full gap-3">
      {/* Download button */}
      <PDFDownloadLink
        document={<ResumeDocument data={data} />}
        fileName={fileName}
        className="
          flex items-center justify-center gap-2
          px-4 py-2 rounded-lg text-sm font-semibold
          bg-blue-600 text-white hover:bg-blue-700
          transition-colors duration-150 w-full
        "
      >
        {({ loading }) => (loading ? "Preparing PDF…" : "⬇ Download Resume")}
      </PDFDownloadLink>

      {/* Live preview iframe */}
      <PDFViewer
        showToolbar={false}
        style={{ width: "100%", flex: 1, border: "none", borderRadius: "8px" }}
      >
        <ResumeDocument data={data} />
      </PDFViewer>
    </div>
  );
}
