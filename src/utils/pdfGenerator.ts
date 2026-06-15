import jsPDF from "jspdf";
import type { AIResumeSection, AnalysisResult, ExperienceItem, EducationItem, SkillsItem, ProjectItem, CertificationItem, HeaderItem, SkillCategory } from "../store/useStore";

// ── Colour helpers ──────────────────────────────────────────
const COLORS = {
  primary: [99, 102, 241] as [number, number, number],   // indigo-500
  accent: [34, 197, 94] as [number, number, number],     // green-500
  warning: [245, 158, 11] as [number, number, number],   // amber-500
  danger: [239, 68, 68] as [number, number, number],     // red-500
  bg: [15, 23, 42] as [number, number, number],           // slate-950
  card: [30, 41, 59] as [number, number, number],         // slate-800
  border: [51, 65, 85] as [number, number, number],       // slate-700
  text: [226, 232, 240] as [number, number, number],      // slate-200
  textMuted: [148, 163, 184] as [number, number, number], // slate-400
  textDim: [100, 116, 139] as [number, number, number],   // slate-500
};

function scoreColor(s: number): [number, number, number] {
  if (s >= 80) return COLORS.accent;
  if (s >= 60) return COLORS.warning;
  return COLORS.danger;
}

// ── Draw helpers ────────────────────────────────────────────
function roundedRect(
  doc: jsPDF,
  x: number, y: number, w: number, h: number, r: number,
  fill?: [number, number, number],
  stroke?: [number, number, number],
) {
  doc.setLineWidth(0.5);
  if (fill) {
    doc.setFillColor(fill[0], fill[1], fill[2]);
    doc.roundedRect(x, y, w, h, r, r, "F");
  }
  if (stroke) {
    doc.setDrawColor(stroke[0], stroke[1], stroke[2]);
    doc.roundedRect(x, y, w, h, r, r, "S");
  }
}

function drawProgressBar(
  doc: jsPDF,
  x: number, y: number, w: number, h: number,
  pct: number,
  color: [number, number, number],
) {
  // track
  doc.setFillColor(COLORS.border[0], COLORS.border[1], COLORS.border[2]);
  doc.roundedRect(x, y, w, h, h / 2, h / 2, "F");
  // fill
  if (pct > 0) {
    const fillW = Math.max(h, (pct / 100) * w);
    doc.setFillColor(color[0], color[1], color[2]);
    doc.roundedRect(x, y, fillW, h, h / 2, h / 2, "F");
  }
}

// ── Export: Analysis Report PDF ─────────────────────────────
export const generateAnalysisPDF = (analysis: AnalysisResult) => {
  const doc = new jsPDF({ format: "a4", unit: "mm" });
  const pw = doc.internal.pageSize.getWidth();  // ≈210
  const ph = doc.internal.pageSize.getHeight(); // ≈297
  const lm = 15, rm = 15;
  const cw = pw - lm - rm; // content width
  let y = 20;

  const checkPage = (needed = 20) => {
    if (y + needed > ph - 20) {
      doc.addPage();
      y = 20;
    }
  };

  // ── Helper: section header ────────────────────────────────
  const sectionTitle = (text: string) => {
    checkPage(16);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(COLORS.primary[0], COLORS.primary[1], COLORS.primary[2]);
    doc.text(text, lm, y);
    y += 2;
    doc.setDrawColor(COLORS.border[0], COLORS.border[1], COLORS.border[2]);
    doc.setLineWidth(0.3);
    doc.line(lm, y, pw - rm, y);
    y += 7;
  };

  // ══════════════════════════════════════════════════════════
  //  PAGE 1 — HEADER + SCORE
  // ══════════════════════════════════════════════════════════

  // Top accent bar
  roundedRect(doc, 0, 0, pw, 4, 0, COLORS.primary);

  // Logo / Brand
  y = 16;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(COLORS.primary[0], COLORS.primary[1], COLORS.primary[2]);
  doc.text("ResumeAI", lm, y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(COLORS.textDim[0], COLORS.textDim[1], COLORS.textDim[2]);
  doc.text("ATS Analysis Report", lm + 28, y - 1);

  // Date right-aligned
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(COLORS.textDim[0], COLORS.textDim[1], COLORS.textDim[2]);
  const dateStr = new Date(analysis.date || analysis.createdAt || Date.now()).toLocaleDateString("en-IN", {
    day: "numeric", month: "long", year: "numeric",
  });
  doc.text(`Generated: ${dateStr}`, pw - rm, y, { align: "right" });

  y += 12;
  doc.setDrawColor(COLORS.border[0], COLORS.border[1], COLORS.border[2]);
  doc.setLineWidth(0.3);
  doc.line(lm, y, pw - rm, y);
  y += 10;

  // ── Job Info Card ─────────────────────────────────────────
  checkPage(30);
  roundedRect(doc, lm, y, cw, 22, 4, COLORS.card, COLORS.border);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(COLORS.text[0], COLORS.text[1], COLORS.text[2]);
  doc.text(analysis.jobTitle, lm + 5, y + 7);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(COLORS.textMuted[0], COLORS.textMuted[1], COLORS.textMuted[2]);
  doc.text(analysis.company, lm + 5, y + 15);

  y += 28;

  // ── Score Card ────────────────────────────────────────────
  checkPage(40);
  const sc = scoreColor(analysis.atsScore);
  roundedRect(doc, lm, y, cw, 38, 6, COLORS.card, COLORS.border);

  // Score circle representation (just a large number)
  doc.setFont("helvetica", "bold");
  doc.setFontSize(36);
  doc.setTextColor(sc[0], sc[1], sc[2]);
  doc.text(String(analysis.atsScore), lm + 10, y + 25);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(COLORS.textDim[0], COLORS.textDim[1], COLORS.textDim[2]);
  doc.text("/100", lm + 20, y + 19);

  // Score bar
  drawProgressBar(doc, lm + 32, y + 16, cw - 47, 8, analysis.atsScore, sc);

  // Label
  const label = analysis.atsScore >= 80 ? "Excellent"
    : analysis.atsScore >= 60 ? "Good"
    : "Needs Work";
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(sc[0], sc[1], sc[2]);
  doc.text(label, lm + 32, y + 12);

  // Feedback text
  doc.setFont("helvetica", "italic");
  doc.setFontSize(8);
  doc.setTextColor(COLORS.textMuted[0], COLORS.textMuted[1], COLORS.textMuted[2]);
  const fbLines = doc.splitTextToSize(analysis.overallFeedback, cw - 52);
  doc.text(fbLines, lm + 32, y + 30);

  y += 44;

  // ══════════════════════════════════════════════════════════
  //  SECTION SCORES
  // ══════════════════════════════════════════════════════════
  checkPage(20);
  sectionTitle("Section Scores");

  analysis.sectionScores.forEach((s) => {
    checkPage(14);
    const sc2 = scoreColor(s.score);
    // Label
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(COLORS.text[0], COLORS.text[1], COLORS.text[2]);
    doc.text(s.section, lm + 1, y + 2);
    // Score value
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(sc2[0], sc2[1], sc2[2]);
    const scoreStr = String(s.score);
    doc.text(scoreStr, pw - rm - doc.getTextWidth(scoreStr), y + 2);
    // Progress bar
    drawProgressBar(doc, lm + 1, y + 5, cw - 2, 5, s.score, sc2);
    y += 12;
  });

  y += 4;

  // ══════════════════════════════════════════════════════════
  //  KEYWORDS
  // ══════════════════════════════════════════════════════════
  checkPage(16);
  sectionTitle("Keyword Match");

  // Match rate summary
  const totalKw = analysis.matchedKeywords.length + analysis.missingKeywords.length;
  const matchRate = totalKw > 0
    ? Math.round((analysis.matchedKeywords.length / totalKw) * 100)
    : 0;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(COLORS.textMuted[0], COLORS.textMuted[1], COLORS.textMuted[2]);
  doc.text(`Match rate: ${matchRate}%  ·  ${analysis.matchedKeywords.length} matched  ·  ${analysis.missingKeywords.length} missing`, lm + 1, y);
  y += 8;

  if (analysis.matchedKeywords.length > 0) {
    checkPage(10);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(COLORS.accent[0], COLORS.accent[1], COLORS.accent[2]);
    doc.text("✓ Matched:", lm + 1, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(COLORS.textMuted[0], COLORS.textMuted[1], COLORS.textMuted[2]);
    // Chunk keywords into rows
    const kwStr = analysis.matchedKeywords.join(", ");
    const kwLines = doc.splitTextToSize(kwStr, cw - 4);
    kwLines.forEach((l: string) => {
      checkPage(5);
      doc.text(String(l), lm + 4, y);
      y += 4;
    });
    y += 2;
  }

  if (analysis.missingKeywords.length > 0) {
    checkPage(10);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(COLORS.danger[0], COLORS.danger[1], COLORS.danger[2]);
    doc.text("✗ Missing:", lm + 1, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(COLORS.textMuted[0], COLORS.textMuted[1], COLORS.textMuted[2]);
    const kwStr2 = analysis.missingKeywords.join(", ");
    const kwLines2 = doc.splitTextToSize(kwStr2, cw - 4);
    kwLines2.forEach((l: string) => {
      checkPage(5);
      doc.text(String(l), lm + 4, y);
      y += 4;
    });
    y += 4;
  }

  // ══════════════════════════════════════════════════════════
  //  SUGGESTIONS
  // ══════════════════════════════════════════════════════════
  if (analysis.suggestions.length > 0) {
    checkPage(16);
    sectionTitle("Suggestions");

    analysis.suggestions.slice(0, 8).forEach((s) => {
      checkPage(18);
      const priColor = s.priority === "high" ? COLORS.danger
        : s.priority === "medium" ? COLORS.warning
        : COLORS.accent;
      const badge = s.priority.toUpperCase();

      // Priority badge
      roundedRect(doc, lm + 1, y, doc.getTextWidth(badge) + 4, 5, 2, priColor);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7);
      doc.setTextColor(255, 255, 255);
      doc.text(badge, lm + 3, y + 3.8);

      // Section name
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(COLORS.primary[0], COLORS.primary[1], COLORS.primary[2]);
      const secX = lm + doc.getTextWidth(badge) + 10;
      doc.text(s.section, secX, y + 3.8);

      y += 8;

      // Suggestion text
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(COLORS.textMuted[0], COLORS.textMuted[1], COLORS.textMuted[2]);
      const sLines = doc.splitTextToSize(s.text, cw - 6);
      sLines.forEach((l: string) => {
        checkPage(5);
        doc.text(String(l), lm + 4, y);
        y += 4;
      });
      y += 3;
    });
  }

  // ══════════════════════════════════════════════════════════
  //  SKILLS GAP
  // ══════════════════════════════════════════════════════════
  if (analysis.skillsGap.have.length > 0 || analysis.skillsGap.partial.length > 0 || analysis.skillsGap.missing.length > 0) {
    checkPage(20);
    sectionTitle("Skills Gap");
    y -= 2;

    const colW = (cw - 20) / 3;
    const colData = [
      { label: "✓ Have", color: COLORS.accent, items: analysis.skillsGap.have },
      { label: "◐ Partial", color: COLORS.warning, items: analysis.skillsGap.partial },
      { label: "✗ Missing", color: COLORS.danger, items: analysis.skillsGap.missing },
    ];

    let maxItems = Math.max(
      analysis.skillsGap.have.length,
      analysis.skillsGap.partial.length,
      analysis.skillsGap.missing.length,
      1,
    );

    // Column headers
    colData.forEach((col, i) => {
      const cx = lm + i * (colW + 10);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(col.color[0], col.color[1], col.color[2]);
      doc.text(`${col.label} (${col.items.length})`, cx + 2, y);
    });
    y += 6;

    // Items
    for (let row = 0; row < maxItems && row < 15; row++) {
      checkPage(6);
      colData.forEach((col, i) => {
        const item = col.items[row];
        if (item) {
          const cx = lm + i * (colW + 10);
          roundedRect(doc, cx, y, doc.getTextWidth(item) + 6, 5, 2.5, COLORS.card, COLORS.border);
          doc.setFont("helvetica", "normal");
          doc.setFontSize(7);
          doc.setTextColor(COLORS.textMuted[0], COLORS.textMuted[1], COLORS.textMuted[2]);
          doc.text(item, cx + 3, y + 3.8);
        }
      });
      y += 7;
    }
  }

  // ══════════════════════════════════════════════════════════
  //  REWRITE SUGGESTIONS
  // ══════════════════════════════════════════════════════════
  if (analysis.rewriteSuggestions.length > 0) {
    checkPage(16);
    sectionTitle("AI Rewrite Suggestions");

    analysis.rewriteSuggestions.slice(0, 6).forEach((rw) => {
      checkPage(24);
      // Section label
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(COLORS.primary[0], COLORS.primary[1], COLORS.primary[2]);
      doc.text(rw.section, lm + 2, y);
      y += 5;

      // "Before" block
      roundedRect(doc, lm + 2, y, cw - 4, 10, 2.5, COLORS.card, COLORS.border);
      doc.setFont("helvetica", "italic");
      doc.setFontSize(7);
      doc.setTextColor(COLORS.danger[0], COLORS.danger[1], COLORS.danger[2]);
      doc.text("BEFORE", lm + 5, y + 3.5);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.setTextColor(COLORS.textDim[0], COLORS.textDim[1], COLORS.textDim[2]);
      const oLines = doc.splitTextToSize(rw.original, cw - 16);
      doc.text(oLines, lm + 12, y + 3.5);
      y += 12;

      // "After" block
      roundedRect(doc, lm + 2, y, cw - 4, 10, 2.5, COLORS.card, COLORS.border);
      doc.setFont("helvetica", "italic");
      doc.setFontSize(7);
      doc.setTextColor(COLORS.accent[0], COLORS.accent[1], COLORS.accent[2]);
      doc.text("AFTER", lm + 5, y + 3.5);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.setTextColor(COLORS.text[0], COLORS.text[1], COLORS.text[2]);
      const rLines = doc.splitTextToSize(rw.rewritten, cw - 16);
      doc.text(rLines, lm + 12, y + 3.5);
      y += 12;

      // Improvement note
      doc.setFont("helvetica", "italic");
      doc.setFontSize(7);
      doc.setTextColor(COLORS.accent[0], COLORS.accent[1], COLORS.accent[2]);
      doc.text(`💡 ${rw.improvement}`, lm + 5, y);
      y += 7;
    });
  }

  // ── Footer ────────────────────────────────────────────────
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(COLORS.textDim[0], COLORS.textDim[1], COLORS.textDim[2]);
    doc.text(
      `ResumeAI · Page ${i} of ${totalPages}`,
      pw / 2, ph - 10,
      { align: "center" },
    );
  }

  // Save
  const safeTitle = (analysis.jobTitle || "report").replace(/[^a-z0-9]/gi, "-").toLowerCase().slice(0, 30) || "report";
  const filename = `resume-analysis-${safeTitle}.pdf`;
  doc.save(filename);
};


// ── Professional Resume Colours (black text, blue only for links) ──
const RESUME = {
  black: [0, 0, 0] as [number, number, number],
  dark: [30, 30, 30] as [number, number, number],
  mid: [80, 80, 80] as [number, number, number],
  light: [140, 140, 140] as [number, number, number],
  link: [0, 102, 204] as [number, number, number],        // blue — links only
  divider: [180, 180, 180] as [number, number, number],
};

// ── Export: Resume PDF (from parsed sections) ───────────────
// Professional black-only styling: blue only for links
export const generateResumePDF = (sections: AIResumeSection[]) => {
  const doc = new jsPDF({ format: "a4", unit: "mm" });
  const pw = doc.internal.pageSize.getWidth();  // ≈210
  const ph = doc.internal.pageSize.getHeight(); // ≈297
  const lm = 15;  // left margin
  const rm = 15;  // right margin
  const cw = pw - lm - rm; // content width ≈180
  let y = 0;

  const checkPageBreak = (needed = 20) => {
    if (y + needed > ph - 15) {
      doc.addPage();
      y = 15;
    }
  };

  // ── Section divider line ──────────────────────────────
  const sectionDivider = () => {
    doc.setDrawColor(RESUME.divider[0], RESUME.divider[1], RESUME.divider[2]);
    doc.setLineWidth(0.3);
    doc.line(lm, y, pw - rm, y);
    y += 3;
  };

  // ── Section heading (bold, black, uppercase, underlined) ──
  const sectionHeading = (title: string) => {
    checkPageBreak(12);
    y += 2;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(RESUME.black[0], RESUME.black[1], RESUME.black[2]);
    doc.text(title.toUpperCase(), lm, y);
    y += 1.5;
    sectionDivider();
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(RESUME.dark[0], RESUME.dark[1], RESUME.dark[2]);
  };

  // ── Draw a clickable link in blue ─────────────────────
  const drawLink = (text: string, x: number, yPos: number, url: string) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(RESUME.link[0], RESUME.link[1], RESUME.link[2]);
    doc.text(text, x, yPos);
    const textW = doc.getTextWidth(text);
    doc.link(x, yPos - 3, textW, 4, { url });
    y += 3.5;
  };

  const header = sections.find((s) => s.type === "header");

  // ══════════════════════════════════════════════════════════
  //  HEADER — Name + Contact (compact)
  // ══════════════════════════════════════════════════════════
  if (header) {
    y = 15;

    // Name — large, bold, black, centered
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(RESUME.black[0], RESUME.black[1], RESUME.black[2]);
    doc.text(header.title.replace(/\s+/g, " "), pw / 2, y, { align: "center" });
    y += 6;

    // Contact line — prefer structured items, fall back to content string
    const contactParts: string[] = [];
    if (Array.isArray(header.items) && header.items.length > 0) {
      const c = header.items[0] as HeaderItem;
      if (c.email) contactParts.push(c.email);
      if (c.phone) contactParts.push(c.phone);
      if (c.linkedin) contactParts.push(c.linkedin);
      if (c.github) contactParts.push(c.github);
      if (c.portfolio) contactParts.push(c.portfolio);
    }
    if (contactParts.length === 0 && header.content) {
      contactParts.push(header.content.replace(/\s+/g, " ").trim());
    }
    const contactLine = contactParts.join("  |  ");
    if (contactLine) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(RESUME.mid[0], RESUME.mid[1], RESUME.mid[2]);
      const contactLines = doc.splitTextToSize(contactLine, cw);
      contactLines.forEach((line: string) => {
        doc.text(line, pw / 2, y, { align: "center" });
        y += 3.5;
      });
    }

    y += 2;
    // Thin black divider under header
    doc.setDrawColor(RESUME.black[0], RESUME.black[1], RESUME.black[2]);
    doc.setLineWidth(0.4);
    doc.line(lm, y, pw - rm, y);
    y += 4;
  } else {
    y = 15;
  }

  // ══════════════════════════════════════════════════════════
  //  SECTIONS
  // ══════════════════════════════════════════════════════════
  sections
    .filter((s) => s.type !== "header")
    .forEach((section) => {
      checkPageBreak(14);
      sectionHeading(section.title);

      if (section.type === "skills") {
        // ── Skills: compact category: items format ─────
        const items = (section.items || []) as SkillsItem[];
        if (items.length > 0 && items[0]?.categories) {
          items[0].categories!.forEach((cat: SkillCategory) => {
            checkPageBreak(6);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(8);
            doc.setTextColor(RESUME.black[0], RESUME.black[1], RESUME.black[2]);
            const label = cat.name + ": ";
            doc.text(label, lm, y);
            doc.setFont("helvetica", "normal");
            doc.setFontSize(8);
            doc.setTextColor(RESUME.dark[0], RESUME.dark[1], RESUME.dark[2]);
            const skillsText = (cat.skills || []).join(", ");
            const labelW = doc.getTextWidth(label);
            const skillLines = doc.splitTextToSize(skillsText, cw - labelW - 2);
            doc.text(skillLines, lm + labelW, y);
            y += Math.max(3.5, skillLines.length * 3.5);
          });
        } else {
          const cleaned = (section.content || "").replace(/\*\*/g, "").trim();
          const lines = doc.splitTextToSize(cleaned, cw);
          lines.forEach((line: string) => {
            checkPageBreak(5);
            doc.setFont("helvetica", "normal");
            doc.setFontSize(8);
            doc.setTextColor(RESUME.dark[0], RESUME.dark[1], RESUME.dark[2]);
            doc.text(String(line), lm, y);
            y += 3.5;
          });
        }
        y += 2;

      } else if (section.type === "experience" && section.items?.length) {
        // ── Experience: compact entries ─────────────────
        (section.items as ExperienceItem[]).forEach((item, idx) => {
          if (idx > 0) y += 1.5;
          checkPageBreak(12);

          // Job title (left) + duration (right)
          if (item.title) {
            doc.setFont("helvetica", "bold");
            doc.setFontSize(8.5);
            doc.setTextColor(RESUME.black[0], RESUME.black[1], RESUME.black[2]);
            doc.text(item.title, lm, y);
          }
          if (item.duration) {
            doc.setFont("helvetica", "normal");
            doc.setFontSize(7.5);
            doc.setTextColor(RESUME.mid[0], RESUME.mid[1], RESUME.mid[2]);
            doc.text(item.duration, pw - rm, y, { align: "right" });
          }
          y += 3.5;

          // Company
          if (item.company) {
            doc.setFont("helvetica", "italic");
            doc.setFontSize(8);
            doc.setTextColor(RESUME.dark[0], RESUME.dark[1], RESUME.dark[2]);
            doc.text(item.company, lm, y);
            y += 3.5;
          }

          // Bullets
          doc.setFont("helvetica", "normal");
          doc.setFontSize(8);
          doc.setTextColor(RESUME.dark[0], RESUME.dark[1], RESUME.dark[2]);
          item.bullets?.forEach((bullet: string) => {
            const bulletLines = doc.splitTextToSize(bullet, cw - 6);
            bulletLines.forEach((line: string, li: number) => {
              checkPageBreak(4);
              doc.text(li === 0 ? "• " + line : "  " + line, lm + 2, y);
              y += 3.5;
            });
          });
          y += 1;
        });
        y += 1;

      } else if (section.type === "projects" && section.items?.length) {
        // ── Projects: compact entries ───────────────────
        (section.items as ProjectItem[]).forEach((p, idx) => {
          if (idx > 0) y += 1.5;
          checkPageBreak(12);

          // Project title
          if (p.title) {
            doc.setFont("helvetica", "bold");
            doc.setFontSize(8.5);
            doc.setTextColor(RESUME.black[0], RESUME.black[1], RESUME.black[2]);
            doc.text(p.title, lm, y);
            y += 3.5;
          }

          // Description
          if (p.description) {
            doc.setFont("helvetica", "normal");
            doc.setFontSize(8);
            doc.setTextColor(RESUME.dark[0], RESUME.dark[1], RESUME.dark[2]);
            const descLines = doc.splitTextToSize(p.description, cw);
            descLines.forEach((line: string) => {
              checkPageBreak(4);
              doc.text(String(line), lm, y);
              y += 3.5;
            });
          }

          // Links — blue and clickable
          if (p.url) drawLink("Live: " + p.url, lm, y, p.url);
          if (p.github) drawLink("GitHub: " + p.github, lm + (p.url ? doc.getTextWidth("Live: " + p.url) + 8 : 0), y - 3.5, p.github);

          // Bullets
          doc.setFont("helvetica", "normal");
            doc.setFontSize(8);
            doc.setTextColor(RESUME.dark[0], RESUME.dark[1], RESUME.dark[2]);
          p.bullets?.forEach((bullet: string) => {
            const bulletLines = doc.splitTextToSize(bullet, cw - 6);
            bulletLines.forEach((line: string, li: number) => {
              checkPageBreak(4);
              doc.text(li === 0 ? "• " + line : "  " + line, lm + 2, y);
              y += 3.5;
            });
          });

          // Technologies
          if (p.technologies?.length) {
            doc.setFont("helvetica", "italic");
            doc.setFontSize(7.5);
            doc.setTextColor(RESUME.mid[0], RESUME.mid[1], RESUME.mid[2]);
            doc.text("Tech: " + p.technologies.join(", "), lm, y);
            y += 3.5;
          }
          y += 1;
        });
        y += 1;

      } else if (section.type === "education" && section.items?.length) {
        // ── Education: compact entries ──────────────────
        (section.items as EducationItem[]).forEach((item, idx) => {
          if (idx > 0) y += 1.5;
          checkPageBreak(10);

          // Degree (left) + year (right)
          if (item.degree) {
            doc.setFont("helvetica", "bold");
            doc.setFontSize(8.5);
            doc.setTextColor(RESUME.black[0], RESUME.black[1], RESUME.black[2]);
            doc.text(item.degree, lm, y);
          }
          if (item.year) {
            doc.setFont("helvetica", "normal");
            doc.setFontSize(7.5);
            doc.setTextColor(RESUME.mid[0], RESUME.mid[1], RESUME.mid[2]);
            doc.text(item.year, pw - rm, y, { align: "right" });
          }
          y += 3.5;

          // Institution
          if (item.name) {
            doc.setFont("helvetica", "italic");
            doc.setFontSize(8);
            doc.setTextColor(RESUME.dark[0], RESUME.dark[1], RESUME.dark[2]);
            doc.text(item.name, lm, y);
            y += 3.5;
          }

          // CGPA / Percentage
          if (item.cgpa) {
            doc.setFont("helvetica", "normal");
            doc.setFontSize(7.5);
            doc.setTextColor(RESUME.mid[0], RESUME.mid[1], RESUME.mid[2]);
            doc.text(item.cgpa, lm, y);
            y += 3.5;
          }
        });
        y += 1;

      } else if (section.type === "certifications" && section.items?.length) {
        // ── Certifications: compact list ────────────────
        (section.items as CertificationItem[]).forEach((c) => {
          checkPageBreak(5);
          doc.setFont("helvetica", "normal");
          doc.setFontSize(8);
          doc.setTextColor(RESUME.dark[0], RESUME.dark[1], RESUME.dark[2]);
          const certText = c.name + (c.issuer ? " — " + c.issuer : "");
          doc.text("• " + certText, lm + 2, y);
          y += 3.5;
        });
        y += 1;

      } else {
        // ── Generic: plain text content ─────────────────
        const content = (section.content || "")
          .replace(/\*\*/g, "")
          .replace(/\*/g, "")
          .replace(/\s+/g, " ")
          .trim();
        if (content) {
          const lines = doc.splitTextToSize(content, cw);
          (lines as string[]).forEach((line) => {
            checkPageBreak(4);
            doc.setFont("helvetica", "normal");
            doc.setFontSize(8);
            doc.setTextColor(RESUME.dark[0], RESUME.dark[1], RESUME.dark[2]);
            doc.text(String(line), lm, y);
            y += 3.5;
          });
          y += 1;
        }
      }
    });

  // Footer
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6);
    doc.setTextColor(RESUME.light[0], RESUME.light[1], RESUME.light[2]);
    doc.text(
      `Generated by ResumeAI  ·  Page ${i} of ${totalPages}`,
      pw / 2, ph - 8,
      { align: "center" },
    );
  }

  doc.save("ATS_Resume.pdf");
};
