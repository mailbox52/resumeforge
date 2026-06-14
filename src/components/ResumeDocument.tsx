// ============================================================
// ResumeDocument.tsx
// @react-pdf/renderer component — renders ResumeData as a PDF.
// IMPORTANT: This file uses react-pdf primitives only.
// Never import regular HTML elements here — they are unsupported.
// ============================================================

import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Link,
  Font,
} from "@react-pdf/renderer";
import type { ResumeData } from "@/types/resume";

// ──────────────────────────────────────────
// Optional: register a clean sans-serif font
// Comment out if you don't host the font files
// ──────────────────────────────────────────
// Font.register({
//   family: "Inter",
//   fonts: [
//     { src: "/fonts/Inter-Regular.ttf" },
//     { src: "/fonts/Inter-Bold.ttf", fontWeight: "bold" },
//     { src: "/fonts/Inter-SemiBold.ttf", fontWeight: "semibold" },
//   ],
// });

// ──────────────────────────────────────────
// Design tokens — edit here to restyle
// ──────────────────────────────────────────
const COLORS = {
  ink: "#1a1a2e",         // near-black for headings
  body: "#2d2d2d",        // dark gray for body text
  muted: "#6b7280",       // dates, locations
  accent: "#2563eb",      // blue — links and section rules
  border: "#e5e7eb",      // hairline dividers
  background: "#ffffff",
};

const FONT_FAMILY = "Helvetica"; // safe system font; swap with "Inter" if registered

const styles = StyleSheet.create({
  page: {
    fontFamily: FONT_FAMILY,
    backgroundColor: COLORS.background,
    paddingTop: 40,
    paddingBottom: 40,
    paddingHorizontal: 48,
    color: COLORS.body,
    fontSize: 10,
    lineHeight: 1.5,
  },

  // ── Header ──
  header: {
    marginBottom: 16,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.accent,
    paddingBottom: 12,
  },
  fullName: {
    fontSize: 24,
    fontWeight: "bold",
    color: COLORS.ink,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  contactRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 4,
  },
  contactItem: {
    fontSize: 9,
    color: COLORS.muted,
  },
  contactLink: {
    fontSize: 9,
    color: COLORS.accent,
    textDecoration: "none",
  },

  // ── Sections ──
  section: {
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "bold",
    color: COLORS.ink,
    textTransform: "uppercase",
    letterSpacing: 1,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: 3,
    marginBottom: 8,
  },

  // ── Summary ──
  summaryText: {
    fontSize: 10,
    color: COLORS.body,
    lineHeight: 1.6,
  },

  // ── Experience ──
  experienceEntry: {
    marginBottom: 10,
  },
  entryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 1,
  },
  jobTitle: {
    fontSize: 10.5,
    fontWeight: "bold",
    color: COLORS.ink,
  },
  dateRange: {
    fontSize: 9,
    color: COLORS.muted,
    textAlign: "right",
  },
  companyRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  companyName: {
    fontSize: 10,
    color: COLORS.muted,
    fontStyle: "italic",
  },
  companyLocation: {
    fontSize: 9,
    color: COLORS.muted,
  },
  bullet: {
    flexDirection: "row",
    marginBottom: 2,
    paddingLeft: 4,
  },
  bulletDot: {
    width: 10,
    fontSize: 10,
    color: COLORS.accent,
  },
  bulletText: {
    flex: 1,
    fontSize: 9.5,
    color: COLORS.body,
    lineHeight: 1.5,
  },

  // ── Education ──
  educationEntry: {
    marginBottom: 8,
  },
  degreeText: {
    fontSize: 10.5,
    fontWeight: "bold",
    color: COLORS.ink,
  },
  institutionText: {
    fontSize: 10,
    color: COLORS.muted,
    fontStyle: "italic",
  },

  // ── Skills ──
  skillsGrid: {
    flexDirection: "row",
    gap: 16,
  },
  skillsColumn: {
    flex: 1,
  },
  skillsLabel: {
    fontSize: 9,
    fontWeight: "bold",
    color: COLORS.muted,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  skillPills: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
  },
  skillPill: {
    fontSize: 8.5,
    color: COLORS.body,
    backgroundColor: "#f3f4f6",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
  },

  // ── Certifications ──
  certEntry: {
    marginBottom: 4,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  certName: {
    fontSize: 10,
    fontWeight: "bold",
    color: COLORS.ink,
  },
  certMeta: {
    fontSize: 9,
    color: COLORS.muted,
  },
});

// ──────────────────────────────────────────
// Sub-components
// ──────────────────────────────────────────

function ContactSeparator() {
  return <Text style={styles.contactItem}>·</Text>;
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}

function BulletPoint({ text }: { text: string }) {
  return (
    <View style={styles.bullet}>
      <Text style={styles.bulletDot}>•</Text>
      <Text style={styles.bulletText}>{text}</Text>
    </View>
  );
}

// ──────────────────────────────────────────
// Main Component
// ──────────────────────────────────────────

interface ResumeDocumentProps {
  data: ResumeData;
}

export function ResumeDocument({ data }: ResumeDocumentProps) {
  const { personalInfo, professionalSummary, experience, education, skills, certifications } = data;

  const contactItems: { label: string; href?: string }[] = [
    ...(personalInfo.email ? [{ label: personalInfo.email, href: `mailto:${personalInfo.email}` }] : []),
    ...(personalInfo.phone ? [{ label: personalInfo.phone }] : []),
    ...(personalInfo.location ? [{ label: personalInfo.location }] : []),
    ...(personalInfo.website ? [{ label: personalInfo.website, href: personalInfo.website }] : []),
    ...(personalInfo.linkedIn ? [{ label: "LinkedIn", href: personalInfo.linkedIn }] : []),
  ];

  return (
    <Document
      title={`${personalInfo.fullName} — Resume`}
      author={personalInfo.fullName}
      creator="ResumeForge AI"
    >
      <Page size="LETTER" style={styles.page}>

        {/* ── Header ── */}
        <View style={styles.header}>
          <Text style={styles.fullName}>{personalInfo.fullName || "Your Name"}</Text>
          <View style={styles.contactRow}>
            {contactItems.map((item, i) => (
              <React.Fragment key={i}>
                {i > 0 && <ContactSeparator />}
                {item.href ? (
                  <Link src={item.href} style={styles.contactLink}>
                    {item.label}
                  </Link>
                ) : (
                  <Text style={styles.contactItem}>{item.label}</Text>
                )}
              </React.Fragment>
            ))}
          </View>
        </View>

        {/* ── Professional Summary ── */}
        {professionalSummary && (
          <View style={styles.section}>
            <SectionTitle>Professional Summary</SectionTitle>
            <Text style={styles.summaryText}>{professionalSummary}</Text>
          </View>
        )}

        {/* ── Experience ── */}
        {experience.length > 0 && (
          <View style={styles.section}>
            <SectionTitle>Experience</SectionTitle>
            {experience.map((exp, i) => (
              <View key={i} style={styles.experienceEntry}>
                <View style={styles.entryHeader}>
                  <Text style={styles.jobTitle}>{exp.position}</Text>
                  <Text style={styles.dateRange}>
                    {exp.startDate} – {exp.endDate}
                  </Text>
                </View>
                <View style={styles.companyRow}>
                  <Text style={styles.companyName}>{exp.company}</Text>
                  <Text style={styles.companyLocation}>{exp.location}</Text>
                </View>
                {exp.bulletPoints.map((bp, j) => (
                  <BulletPoint key={j} text={bp} />
                ))}
              </View>
            ))}
          </View>
        )}

        {/* ── Education ── */}
        {education.length > 0 && (
          <View style={styles.section}>
            <SectionTitle>Education</SectionTitle>
            {education.map((edu, i) => (
              <View key={i} style={styles.educationEntry}>
                <View style={styles.entryHeader}>
                  <Text style={styles.degreeText}>
                    {edu.degree}{edu.fieldOfStudy ? `, ${edu.fieldOfStudy}` : ""}
                  </Text>
                  <Text style={styles.dateRange}>{edu.graduationDate}</Text>
                </View>
                <View style={styles.companyRow}>
                  <Text style={styles.institutionText}>{edu.institution}</Text>
                  <Text style={styles.companyLocation}>{edu.location}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* ── Skills ── */}
        {(skills.technical.length > 0 || skills.soft.length > 0 || (skills.toolsAndMethodologies?.length ?? 0) > 0) && (
          <View style={styles.section}>
            <SectionTitle>Skills</SectionTitle>
            <View style={styles.skillsGrid}>
              {skills.technical.length > 0 && (
                <View style={styles.skillsColumn}>
                  <Text style={styles.skillsLabel}>Technical</Text>
                  <View style={styles.skillPills}>
                    {skills.technical.map((s, i) => (
                      <Text key={i} style={styles.skillPill}>{s}</Text>
                    ))}
                  </View>
                </View>
              )}
              {skills.soft.length > 0 && (
                <View style={styles.skillsColumn}>
                  <Text style={styles.skillsLabel}>Soft Skills</Text>
                  <View style={styles.skillPills}>
                    {skills.soft.map((s, i) => (
                      <Text key={i} style={styles.skillPill}>{s}</Text>
                    ))}
                  </View>
                </View>
              )}
              {(skills.toolsAndMethodologies?.length ?? 0) > 0 && (
                <View style={styles.skillsColumn}>
                  <Text style={styles.skillsLabel}>Tools & Methods</Text>
                  <View style={styles.skillPills}>
                    {skills.toolsAndMethodologies!.map((s, i) => (
                      <Text key={i} style={styles.skillPill}>{s}</Text>
                    ))}
                  </View>
                </View>
              )}
            </View>
          </View>
        )}

        {/* ── Certifications ── */}
        {certifications && certifications.length > 0 && (
          <View style={styles.section}>
            <SectionTitle>Certifications</SectionTitle>
            {certifications.map((cert, i) => (
              <View key={i} style={styles.certEntry}>
                <Text style={styles.certName}>{cert.name}</Text>
                <Text style={styles.certMeta}>{cert.issuer} · {cert.date}</Text>
              </View>
            ))}
          </View>
        )}

      </Page>
    </Document>
  );
}
