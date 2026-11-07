import { courses, type Course } from "../src/lib/course-data";
import { writeFileSync, existsSync, mkdirSync } from "fs";
import { resolve, join } from "path";
import { execSync } from "child_process";

// ─────────────────────────────────────────────────────────────────────────────
// HTML & Text Utilities (Clean Textbook Formatting)
// ─────────────────────────────────────────────────────────────────────────────

function escapeHtml(str: string = ""): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function renderMarkdownText(text: string): string {
  let html = text
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');
  return html;
}

function parseHandbookNotes(notes: string): string {
  if (!notes) return "<p><em>No supplementary theory notes required for this module.</em></p>";

  const lines = notes.split(/\r?\n/);
  const output: string[] = [];
  let inCodeBlock = false;
  let codeSnippetLines: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const line = rawLine.trim();

    if (!line) {
      if (!inCodeBlock) output.push('<div class="spacer-sm"></div>');
      continue;
    }

    if (line === "[START_CODE_SNIPPET]" || line === "[START_SQL_CODE]") {
      inCodeBlock = true;
      codeSnippetLines = [];
      continue;
    }

    if (line === "[END_CODE_SNIPPET]" || line === "[END_SQL_CODE]") {
      inCodeBlock = false;
      const codeHtml = escapeHtml(codeSnippetLines.join("\n"));
      output.push(`
        <div class="code-box avoid-break">
          <div class="code-caption">Illustrative Code Example</div>
          <pre><code>${codeHtml}</code></pre>
        </div>
      `);
      continue;
    }

    if (inCodeBlock) {
      codeSnippetLines.push(rawLine);
      continue;
    }

    if (line.startsWith("[TABLE]:")) {
      const tableHtml = line.replace("[TABLE]:", "");
      output.push(`<div class="table-container avoid-break">${tableHtml}</div>`);
      continue;
    }

    if (line.startsWith("UNIT ") || line.startsWith("MODULE ")) {
      output.push(`<h3 class="unit-heading">${escapeHtml(line)}</h3>`);
      continue;
    }

    if (line === line.toUpperCase() && line.length > 4 && !line.includes("—") && !line.includes("<")) {
      output.push(`<h4 class="section-heading">${escapeHtml(line)}</h4>`);
      continue;
    }

    if (line.endsWith(":") && line.length < 65) {
      output.push(`<h5 class="sub-heading">${escapeHtml(line)}</h5>`);
      continue;
    }

    if (line.includes("—") && line.split("—")[0].length < 35) {
      const parts = line.split("—");
      const title = renderMarkdownText(parts[0].trim());
      const desc = renderMarkdownText(parts.slice(1).join("—").trim());
      output.push(`
        <p class="handbook-p">
          <strong>${title}</strong> — ${desc}
        </p>
      `);
      continue;
    }

    if (line.startsWith("- ") || line.startsWith("* ")) {
      output.push(`
        <div class="bullet-item">
          <span class="bullet-dot">•</span>
          <span class="bullet-text">${renderMarkdownText(line.slice(2).trim())}</span>
        </div>
      `);
      continue;
    }

    if (/^\d+\.\s/.test(line)) {
      const numMatch = line.match(/^(\d+\.)\s*(.*)$/);
      if (numMatch) {
        output.push(`
          <div class="numbered-item">
            <span class="num-prefix">${numMatch[1]}</span>
            <span class="num-text">${renderMarkdownText(numMatch[2])}</span>
          </div>
        `);
        continue;
      }
    }

    output.push(`<p class="handbook-p">${renderMarkdownText(line)}</p>`);
  }

  return output.join("\n");
}

// ─────────────────────────────────────────────────────────────────────────────
// HTML Book Builder (Clean Academic Author Style — Zero AI Badges)
// ─────────────────────────────────────────────────────────────────────────────

export function generateCourseBookHtml(course: Course): string {
  const allExperiments = course.weeks?.flatMap(w => w.experiments) || [];

  const objectivesList = Array.isArray(course.objectives)
    ? course.objectives
    : typeof course.objectives === "string"
    ? [course.objectives]
    : [];

  const introParagraphs = course.introduction || [
    `The ${course.title} Laboratory provides structured, hands-on programming and experimental verification to reinforce foundational theoretical principles. Through disciplined problem-solving and systematic testing, students build rigorous analytical habits and professional competency.`
  ];

  const alignment = course.alignment || {
    university: "University Laboratory Program",
    department: "Department of Computer Science & Engineering",
    course: `${course.title} Laboratory`,
    credits: "L:0 T:0 P:3 C:1.5",
    yearSem: "Undergraduate Curriculum",
    branches: "Computer Science, Information Technology & Allied Engineering Branches",
    totalExperiments: `${allExperiments.length} Laboratory Exercises`,
    compiler: "Standard GCC / Python / Java Environment",
    units: course.weeks?.map((w, idx) => ({
      unit: `Unit ${idx + 1}`,
      topics: w.title,
      weeks: `Week ${idx + 1}`
    })) || []
  };

  const targetAudience = course.targetAudience || {
    primary: "Undergraduate engineering students, computational science majors, and academic scholars.",
    prerequisites: ["Familiarity with basic mathematical reasoning", "Standard computer operation skills"],
    usefulFor: [
      "Fulfilling university degree laboratory requirements",
      "Preparation for technical interviews and competitive examinations",
      "Building a solid practical foundation for advanced coursework"
    ]
  };

  const css = `
    @page {
      size: A4 portrait;
      margin: 22mm 18mm 22mm 18mm;
    }

    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    body {
      font-family: "Georgia", "Cambria", "Times New Roman", Times, serif;
      font-size: 10pt;
      line-height: 1.6;
      color: #111827;
      background-color: #ffffff;
      margin: 0;
      padding: 0;
      text-rendering: optimizeLegibility;
    }

    a {
      text-decoration: none;
      color: inherit;
    }

    a:hover {
      text-decoration: underline;
    }

    .page-break {
      page-break-before: always;
      break-before: page;
    }

    .avoid-break {
      page-break-inside: avoid;
      break-inside: avoid;
    }

    /* ── TITLE PAGE (CLEAN ACADEMIC BOOK COVER — NO BADGES) ──── */
    .book-cover {
      min-height: 250mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      border: 1px solid #1f2937;
      padding: 45px 50px;
      position: relative;
      background-color: #ffffff;
    }

    .book-cover::before {
      content: "";
      position: absolute;
      top: 5px;
      left: 5px;
      right: 5px;
      bottom: 5px;
      border: 0.5px solid #9ca3af;
      pointer-events: none;
    }

    .cover-top-section {
      text-align: center;
      padding-bottom: 22px;
      border-bottom: 1.5px solid #111827;
    }

    .cover-univ-title {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif;
      font-size: 11pt;
      font-weight: 700;
      text-transform: uppercase;
      color: #111827;
    }

    .cover-dept-subtitle {
      font-size: 9.5pt;
      font-style: italic;
      color: #4b5563;
      margin-top: 4px;
    }

    .cover-main-section {
      text-align: center;
      margin: 50px 0;
    }

    .cover-book-title {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif;
      font-size: 26pt;
      font-weight: 800;
      line-height: 1.2;
      color: #111827;
      margin: 0 0 14px 0;
      text-transform: uppercase;
    }

    .cover-book-subtitle {
      font-size: 13pt;
      font-style: italic;
      color: #374151;
      margin: 0 auto 20px auto;
      max-width: 85%;
      line-height: 1.45;
    }

    .cover-divider-rule {
      width: 70px;
      height: 1.5px;
      background: #111827;
      margin: 0 auto 22px auto;
    }

    .cover-description {
      font-size: 9.5pt;
      line-height: 1.6;
      color: #4b5563;
      max-width: 80%;
      margin: 0 auto;
      text-align: center;
    }

    .cover-meta-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 30px;
      font-size: 9pt;
    }

    .cover-meta-table td {
      padding: 7px 12px;
      border: 1px solid #e5e7eb;
    }

    .cover-meta-table td.label-col {
      width: 35%;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-weight: 600;
      text-transform: uppercase;
      font-size: 8pt;
      color: #4b5563;
      background: #f9fafb;
    }

    .cover-meta-table td.val-col {
      color: #111827;
      font-weight: 500;
    }

    .cover-footer-bar {
      border-top: 1px solid #111827;
      padding-top: 12px;
      display: flex;
      justify-content: space-between;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 7.5pt;
      color: #6b7280;
      text-transform: uppercase;
    }

    /* ── PREFACE & FRONT MATTER ─────────────────────────────── */
    .preface-box {
      margin-bottom: 25px;
    }

    .preface-title {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 15pt;
      font-weight: 700;
      color: #111827;
      text-transform: uppercase;
      border-bottom: 1.5px solid #111827;
      padding-bottom: 6px;
      margin-bottom: 18px;
    }

    .preface-salutation {
      font-weight: bold;
      font-size: 10pt;
      color: #111827;
      margin-bottom: 8px;
    }

    .author-signoff {
      margin-top: 25px;
      padding-top: 12px;
      border-top: 1px solid #e5e7eb;
      display: flex;
      justify-content: space-between;
      font-size: 8.5pt;
      color: #4b5563;
      font-style: italic;
    }

    /* ── TABLE OF CONTENTS ─────────────────────────────────── */
    .toc-title {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 16pt;
      font-weight: 700;
      color: #111827;
      text-transform: uppercase;
      border-bottom: 1.5px solid #111827;
      padding-bottom: 6px;
      margin-bottom: 20px;
    }

    .toc-part-header {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 9.5pt;
      font-weight: 700;
      color: #111827;
      background: #f3f4f6;
      padding: 6px 10px;
      border-left: 3px solid #111827;
      margin-top: 16px;
      margin-bottom: 8px;
      text-transform: uppercase;
    }

    .toc-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 9pt;
      margin-bottom: 15px;
    }

    .toc-table td {
      padding: 5px 8px;
      border-bottom: 1px dotted #d1d5db;
      vertical-align: middle;
    }

    .toc-col-num {
      width: 80px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-weight: 600;
      color: #1f2937;
    }

    .toc-col-title {
      color: #111827;
    }

    .toc-col-module {
      width: 110px;
      text-align: right;
      color: #6b7280;
      font-size: 8pt;
      font-style: italic;
    }

    /* ── CHAPTER / PART DIVIDERS ────────────────────────────── */
    .part-banner {
      border-top: 1.5px solid #111827;
      border-bottom: 1px solid #111827;
      padding: 14px 0;
      margin-bottom: 22px;
      text-align: center;
    }

    .part-label {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 8pt;
      font-weight: 700;
      color: #4b5563;
      text-transform: uppercase;
      margin-bottom: 4px;
    }

    .part-title {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif;
      font-size: 16pt;
      font-weight: 700;
      color: #111827;
      text-transform: uppercase;
      margin: 0;
    }

    .section-title {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 11.5pt;
      font-weight: 700;
      color: #111827;
      border-bottom: 1px solid #d1d5db;
      padding-bottom: 4px;
      margin-top: 20px;
      margin-bottom: 10px;
    }

    /* ── ACADEMIC TABLES & LISTS ────────────────────────────── */
    .academic-table {
      width: 100%;
      border-collapse: collapse;
      margin: 14px 0;
      font-size: 9pt;
    }

    .academic-table th {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background: #f3f4f6;
      color: #111827;
      padding: 7px 10px;
      text-align: left;
      font-weight: 700;
      font-size: 8pt;
      text-transform: uppercase;
      border: 1px solid #d1d5db;
    }

    .academic-table td {
      padding: 7px 10px;
      border: 1px solid #e5e7eb;
      vertical-align: top;
      line-height: 1.5;
    }

    .academic-table tr:nth-child(even) {
      background: #f9fafb;
    }

    .clo-list {
      margin: 10px 0;
      padding: 0;
      list-style: none;
    }

    .clo-row {
      display: flex;
      align-items: flex-start;
      margin-bottom: 7px;
      font-size: 9.5pt;
      line-height: 1.55;
    }

    .clo-num {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-weight: 700;
      font-size: 8.5pt;
      color: #111827;
      min-width: 65px;
    }

    /* ── HANDBOOK TYPOGRAPHY ────────────────────────────────── */
    .unit-heading {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 12.5pt;
      font-weight: 700;
      color: #111827;
      background: #f3f4f6;
      padding: 7px 12px;
      border-left: 3px solid #111827;
      margin-top: 24px;
      margin-bottom: 12px;
    }

    .section-heading {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 10.5pt;
      font-weight: 700;
      color: #111827;
      margin-top: 18px;
      margin-bottom: 6px;
      text-transform: uppercase;
    }

    .sub-heading {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 9.5pt;
      font-weight: 700;
      color: #374151;
      margin-top: 12px;
      margin-bottom: 4px;
    }

    .handbook-p {
      margin-bottom: 9pt;
      text-align: justify;
      text-justify: inter-word;
      line-height: 1.6;
    }

    .bullet-item, .numbered-item {
      display: flex;
      align-items: flex-start;
      margin-bottom: 5px;
      font-size: 9.5pt;
      line-height: 1.5;
    }

    .bullet-dot {
      color: #374151;
      font-weight: bold;
      min-width: 14px;
      font-size: 11pt;
      line-height: 1;
    }

    .num-prefix {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-weight: 600;
      color: #111827;
      min-width: 25px;
      font-size: 9pt;
    }

    .bullet-text, .num-text {
      flex: 1;
      text-align: justify;
    }

    .inline-code {
      font-family: "Consolas", "Courier New", monospace;
      font-size: 8.5pt;
      background: #f3f4f6;
      padding: 1px 4px;
      border-radius: 2px;
      color: #111827;
    }

    .table-container {
      margin: 14px 0;
      overflow-x: auto;
    }

    .table-container table {
      width: 100%;
      border-collapse: collapse;
      font-size: 8.5pt;
    }

    .table-container th {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background: #f3f4f6;
      color: #111827;
      padding: 6px 10px;
      font-weight: 700;
      border: 1px solid #d1d5db;
      text-align: left;
      font-size: 8pt;
      text-transform: uppercase;
    }

    .table-container td {
      padding: 6px 10px;
      border: 1px solid #e5e7eb;
      vertical-align: top;
      line-height: 1.45;
    }

    .table-container tr:nth-child(even) {
      background: #f9fafb;
    }

    /* ── EXPERIMENT LAYOUT (CLEAN TEXTBOOK FORMAT — NO BADGES) ─ */
    .experiment-container {
      margin-bottom: 30px;
      padding-bottom: 20px;
      border-bottom: 1px solid #e5e7eb;
    }

    .experiment-container:last-child {
      border-bottom: none;
    }

    .exp-title-block {
      border-bottom: 1.5px solid #111827;
      padding-bottom: 6px;
      margin-bottom: 14px;
      margin-top: 10px;
    }

    .exp-number-tag {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 8pt;
      font-weight: 700;
      color: #4b5563;
      text-transform: uppercase;
      margin-bottom: 2px;
    }

    .exp-name {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif;
      font-size: 13pt;
      font-weight: 700;
      color: #111827;
      margin: 0;
    }

    .exp-section-head {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 9.5pt;
      font-weight: 700;
      color: #111827;
      text-transform: uppercase;
      margin-top: 14px;
      margin-bottom: 4px;
    }

    .exp-aim-content {
      font-size: 9.5pt;
      line-height: 1.55;
      margin-bottom: 10px;
    }

    .exp-aim-content p {
      margin: 0 0 4px 0;
    }

    .exp-aim-bullets {
      margin: 4px 0 0 16px;
      padding: 0;
      font-size: 9pt;
      color: #374151;
    }

    .exp-aim-bullets li {
      margin-bottom: 2px;
    }

    .exp-theory-item {
      margin-bottom: 10px;
    }

    .exp-theory-subtitle {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 9pt;
      font-weight: 700;
      color: #111827;
      margin-bottom: 3px;
    }

    .exp-theory-para {
      font-size: 9.5pt;
      color: #111827;
      line-height: 1.6;
      text-align: justify;
      margin: 0 0 6px 0;
    }

    .exp-procedure-ol {
      margin: 4px 0 12px 18px;
      padding: 0;
      font-size: 9pt;
      color: #111827;
      line-height: 1.5;
    }

    .exp-procedure-ol li {
      margin-bottom: 3px;
      text-align: justify;
    }

    .code-box {
      background: #f9fafb;
      border: 1px solid #d1d5db;
      border-radius: 2px;
      margin: 10px 0;
      overflow: hidden;
    }

    .code-caption {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background: #f3f4f6;
      color: #374151;
      font-size: 7.5pt;
      font-weight: 600;
      padding: 4px 8px;
      border-bottom: 1px solid #d1d5db;
      text-transform: uppercase;
    }

    .code-box pre {
      margin: 0;
      padding: 8px 12px;
      overflow-x: auto;
    }

    .code-box code {
      font-family: "Consolas", "Courier New", monospace;
      font-size: 8pt;
      line-height: 1.4;
      color: #111827;
    }

    /* ── REVIEW / EXERCISE QUESTIONS ────────────────────────── */
    .review-section {
      margin-top: 14px;
    }

    .review-header {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 8.5pt;
      font-weight: 700;
      text-transform: uppercase;
      color: #111827;
      border-bottom: 1px solid #d1d5db;
      padding-bottom: 3px;
      margin-bottom: 8px;
    }

    .review-q-item {
      margin-bottom: 8px;
      font-size: 8.5pt;
      line-height: 1.45;
    }

    .review-q-item:last-child {
      margin-bottom: 0;
    }

    .review-q-text {
      font-weight: 600;
      color: #111827;
      margin-bottom: 2px;
    }

    .review-options-ol {
      margin: 2px 0 3px 16px;
      padding: 0;
      color: #374151;
    }

    .review-options-ol li {
      margin-bottom: 2px;
    }

    .review-answer-key {
      font-style: italic;
      color: #4b5563;
      font-size: 7.5pt;
    }

    .ref-list {
      margin: 4px 0 0 16px;
      padding: 0;
      font-size: 8.5pt;
      color: #4b5563;
    }

    .ref-list li {
      margin-bottom: 2px;
    }

    .spacer-sm { height: 6px; }
  `;

  let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${escapeHtml(course.title)} — Laboratory Manual</title>
  <style>${css}</style>
</head>
<body>

  <!-- ======================================================== -->
  <!-- TITLE PAGE (AUTHORED TEXTBOOK TITLE PAGE)                -->
  <!-- ======================================================== -->
  <div class="book-cover" id="cover-page">
    <div class="cover-top-section">
      <div class="cover-univ-title">${escapeHtml(alignment.university)}</div>
      <div class="cover-dept-subtitle">${escapeHtml(alignment.department)}</div>
    </div>

    <div class="cover-main-section">
      <h1 class="cover-book-title">${escapeHtml(course.title)}</h1>
      <div class="cover-book-subtitle">Laboratory Manual and Theoretical Handbook</div>
      <div class="cover-divider-rule"></div>
      <p class="cover-description">
        A practical academic coursebook containing syllabus alignment, theoretical principles, step-by-step algorithms, source code listings, and review questions.
      </p>
    </div>

    <div>
      <table class="cover-meta-table">
        <tr>
          <td class="label-col">Course & Credits</td>
          <td class="val-col">${escapeHtml(alignment.course)} (${escapeHtml(alignment.credits)})</td>
        </tr>
        <tr>
          <td class="label-col">Curricular Level</td>
          <td class="val-col">${escapeHtml(alignment.yearSem)}</td>
        </tr>
        <tr>
          <td class="label-col">Target Disciplines</td>
          <td class="val-col">${escapeHtml(alignment.branches)}</td>
        </tr>
        <tr>
          <td class="label-col">Total Exercises</td>
          <td class="val-col">${escapeHtml(alignment.totalExperiments)}</td>
        </tr>
        <tr>
          <td class="label-col">Laboratory Environment</td>
          <td class="val-col">${escapeHtml(alignment.compiler)}</td>
        </tr>
      </table>

      <div class="cover-footer-bar" style="margin-top: 24px;">
        <span>Department of Computer Science & Engineering</span>
        <span>Laboratory Coursebook</span>
        <span>Academic Curriculum</span>
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- ======================================================== -->
  <!-- PREFACE & LABORATORY GUIDELINES                          -->
  <!-- ======================================================== -->
  <div class="preface-box">
    <h2 class="preface-title">Preface and Laboratory Instructions</h2>

    <p class="preface-salutation">To the Student:</p>
    
    <p class="handbook-p">
      This laboratory manual has been prepared to guide you through experimental programming exercises that complement classroom lectures. The laboratory offers an environment to test theoretical concepts empirically, analyze algorithmic behavior, and develop systematic debugging techniques.
    </p>

    <p class="handbook-p">
      Every experiment in this manual is structured into standard pedagogical components:
    </p>

    <div class="clo-list">
      <div class="clo-row">
        <span class="clo-num">1. Aim:</span>
        <span>Defines the specific learning goal and computational task to be accomplished.</span>
      </div>
      <div class="clo-row">
        <span class="clo-num">2. Theory:</span>
        <span>Outlines the underlying principles, syntax, data representations, or mathematical foundations.</span>
      </div>
      <div class="clo-row">
        <span class="clo-num">3. Procedure:</span>
        <span>Provides the step-by-step logic required before implementing and running code.</span>
      </div>
      <div class="clo-row">
        <span class="clo-num">4. Program:</span>
        <span>Presents verified, standards-compliant source code listings.</span>
      </div>
      <div class="clo-row">
        <span class="clo-num">5. Review:</span>
        <span>Tests conceptual understanding and analysis of results through review questions.</span>
      </div>
    </div>

    <p class="handbook-p">
      You are expected to study the relevant theory and prepare the algorithm before attending each laboratory session. Maintain your laboratory records cleanly with program listings and verified outputs.
    </p>

    <div class="author-signoff">
      <span>Laboratory Faculty & Curriculum Committee</span>
      <span>Department of Computer Science & Engineering</span>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- ======================================================== -->
  <!-- TABLE OF CONTENTS                                        -->
  <!-- ======================================================== -->
  <div id="toc">
    <h2 class="toc-title">Table of Contents</h2>

    <div class="toc-part-header"><a href="#part-1">Part I: Curricular Syllabus & Academic Framework</a></div>
    <table class="toc-table">
      <tr>
        <td class="toc-col-num">1.1</td>
        <td class="toc-col-title"><a href="#sec-1-1">Course Introduction & Educational Context</a></td>
        <td class="toc-col-module">Overview</td>
      </tr>
      <tr>
        <td class="toc-col-num">1.2</td>
        <td class="toc-col-title"><a href="#sec-1-2">Course Learning Objectives (CLOs)</a></td>
        <td class="toc-col-module">Objectives</td>
      </tr>
      <tr>
        <td class="toc-col-num">1.3</td>
        <td class="toc-col-title"><a href="#sec-1-3">Target Audience & Prerequisites</a></td>
        <td class="toc-col-module">Prerequisites</td>
      </tr>
      <tr>
        <td class="toc-col-num">1.4</td>
        <td class="toc-col-title"><a href="#sec-1-4">Curricular Alignment & Unit-wise Distribution</a></td>
        <td class="toc-col-module">Syllabus</td>
      </tr>
    </table>

    <div class="toc-part-header"><a href="#part-2">Part II: Laboratory Handbook & Theory Guide</a></div>
    <table class="toc-table">
      <tr>
        <td class="toc-col-num">Handbook</td>
        <td class="toc-col-title"><a href="#part-2">Theoretical Foundations & Reference Guide</a></td>
        <td class="toc-col-module">Reference</td>
      </tr>
    </table>

    <div class="toc-part-header"><a href="#part-3">Part III: Detailed Laboratory Exercises (${allExperiments.length} Total)</a></div>
    <table class="toc-table">
`;

  let expCount = 0;
  for (const week of course.weeks || []) {
    for (const exp of week.experiments || []) {
      expCount++;
      html += `
        <tr>
          <td class="toc-col-num"><a href="#exp-${expCount}">Exp ${expCount}</a></td>
          <td class="toc-col-title"><a href="#exp-${expCount}">${escapeHtml(exp.title)}</a></td>
          <td class="toc-col-module">${escapeHtml(week.title)}</td>
        </tr>
      `;
    }
  }

  html += `
    </table>
  </div>

  <div class="page-break"></div>

  <!-- ======================================================== -->
  <!-- PART I: SYLLABUS & OBJECTIVES                            -->
  <!-- ======================================================== -->
  <div class="part-banner" id="part-1">
    <div class="part-label">PART I</div>
    <h2 class="part-title">Curricular Syllabus & Academic Framework</h2>
  </div>

  <h3 class="section-title" id="sec-1-1">1.1 Course Introduction & Educational Context</h3>
  ${introParagraphs.map(p => `<p class="handbook-p">${escapeHtml(p)}</p>`).join("")}

  <h3 class="section-title" id="sec-1-2">1.2 Course Learning Objectives</h3>
  <div class="clo-list">
    ${objectivesList.map((obj, i) => `
      <div class="clo-row">
        <span class="clo-num">CLO ${i + 1}:</span>
        <span>${escapeHtml(obj)}</span>
      </div>
    `).join("")}
  </div>

  <h3 class="section-title" id="sec-1-3">1.3 Target Audience & Prerequisites</h3>
  <table class="academic-table">
    <tr>
      <td style="width: 25%; font-weight: bold; background: #f9fafb;">Target Audience</td>
      <td>${escapeHtml(targetAudience.primary)}</td>
    </tr>
    <tr>
      <td style="font-weight: bold; background: #f9fafb;">Prerequisites</td>
      <td>
        <ul style="margin: 0; padding-left: 16px;">
          ${(targetAudience.prerequisites || []).map(p => `<li>${escapeHtml(p)}</li>`).join("")}
        </ul>
      </td>
    </tr>
    <tr>
      <td style="font-weight: bold; background: #f9fafb;">Applicability</td>
      <td>
        <ul style="margin: 0; padding-left: 16px;">
          ${(targetAudience.usefulFor || []).map(u => `<li>${escapeHtml(u)}</li>`).join("")}
        </ul>
      </td>
    </tr>
  </table>

  <h3 class="section-title" id="sec-1-4">1.4 Curricular Alignment & Unit-wise Distribution Scheme</h3>
  <table class="academic-table">
    <thead>
      <tr>
        <th style="width: 20%;">Unit / Module</th>
        <th style="width: 58%;">Syllabus Content & Key Topics</th>
        <th style="width: 22%;">Scheduled Timeline</th>
      </tr>
    </thead>
    <tbody>
      ${(alignment.units || []).map(u => `
        <tr>
          <td><strong>${escapeHtml(u.unit)}</strong></td>
          <td>${escapeHtml(u.topics)}</td>
          <td>${escapeHtml(u.weeks)}</td>
        </tr>
      `).join("")}
    </tbody>
  </table>

  <div class="page-break"></div>

  <!-- ======================================================== -->
  <!-- PART II: HANDBOOK & THEORY NOTES                         -->
  <!-- ======================================================== -->
  <div class="part-banner" id="part-2">
    <div class="part-label">PART II</div>
    <h2 class="part-title">Laboratory Handbook & Theoretical Guide</h2>
  </div>

  <div class="handbook-content">
    ${parseHandbookNotes(course.shortNotes || "")}
  </div>

  <div class="page-break"></div>

  <!-- ======================================================== -->
  <!-- PART III: DETAILED LABORATORY EXPERIMENTS                -->
  <!-- ======================================================== -->
  <div class="part-banner" id="part-3">
    <div class="part-label">PART III</div>
    <h2 class="part-title">Detailed Laboratory Exercises</h2>
  </div>
`;

  let globalExpIndex = 0;

  for (let wIdx = 0; wIdx < (course.weeks || []).length; wIdx++) {
    const week = course.weeks[wIdx];
    
    html += `
      <div style="margin-top: 24px; margin-bottom: 16px; padding-bottom: 4px; border-bottom: 1.5px solid #111827;">
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; font-size: 13pt; font-weight: 700; color: #111827;">${escapeHtml(week.title)}: ${escapeHtml(week.objective)}</div>
        ${week.tutorial ? `<div style="font-size: 8.5pt; color: #4b5563; font-style: italic; margin-top: 2px;">Topic: ${escapeHtml(week.tutorial)}</div>` : ""}
      </div>
    `;

    for (const exp of week.experiments || []) {
      globalExpIndex++;
      const content = exp.content || {};
      const aim = content.aim;
      const theory = content.theory || [];
      const procedure = content.procedure || [];
      const pretest = content.pretest || [];
      const posttest = content.posttest || [];
      const references = content.references || [];
      const code = exp.code || (typeof content.simulation === "object" ? content.simulation.code : "");

      html += `
        <div class="experiment-container" id="exp-${globalExpIndex}">
          <div class="exp-title-block avoid-break">
            <div class="exp-number-tag">Experiment ${globalExpIndex} • ${escapeHtml(week.title)}</div>
            <h3 class="exp-name">${escapeHtml(exp.title)}</h3>
          </div>

          <!-- AIM -->
          <div class="exp-aim-content avoid-break">
            <div class="exp-section-head">Aim</div>
            <p>${escapeHtml(aim?.text || exp.desc || "To implement and verify the designated program.")}</p>
            ${aim?.bullets && aim.bullets.length > 0 ? `
              <ul class="exp-aim-bullets">
                ${aim.bullets.map(b => `<li>${escapeHtml(b)}</li>`).join("")}
              </ul>
            ` : ""}
          </div>

          <!-- THEORY -->
          ${theory.length > 0 ? `
            <div class="exp-section-head">Theory and Principles</div>
            ${theory.map(t => `
              <div class="exp-theory-item avoid-break">
                <div class="exp-theory-subtitle">${escapeHtml(t.title)}</div>
                ${t.body.map(b => `<p class="exp-theory-para">${escapeHtml(b)}</p>`).join("")}
              </div>
            `).join("")}
          ` : ""}

          <!-- PROCEDURE -->
          ${procedure.length > 0 ? `
            <div class="avoid-break">
              <div class="exp-section-head">Procedure</div>
              <ol class="exp-procedure-ol">
                ${procedure.map(step => `<li>${escapeHtml(step)}</li>`).join("")}
              </ol>
            </div>
          ` : ""}

          <!-- CODE -->
          ${code ? `
            <div class="avoid-break">
              <div class="exp-section-head">Program Listing</div>
              <div class="code-box">
                <div class="code-caption">
                  <span>Program ${globalExpIndex}.1: Implementation</span>
                </div>
                <pre><code>${escapeHtml(code)}</code></pre>
              </div>
            </div>
          ` : ""}

          <!-- PRE-LAB / REVIEW QUESTIONS -->
          ${pretest.length > 0 ? `
            <div class="review-section avoid-break">
              <div class="review-header">Preparatory Questions</div>
              ${pretest.slice(0, 4).map((q, qIdx) => `
                <div class="review-q-item">
                  <div class="review-q-text">${qIdx + 1}. ${escapeHtml(q.question)}</div>
                  <ol class="review-options-ol" type="a">
                    ${q.options.map(opt => `<li>${escapeHtml(opt)}</li>`).join("")}
                  </ol>
                  <div class="review-answer-key">Answer: (${String.fromCharCode(97 + q.answerIndex)}) ${q.hint ? `— ${escapeHtml(q.hint)}` : ""}</div>
                </div>
              `).join("")}
            </div>
          ` : ""}

          <!-- POST-LAB / REVIEW QUESTIONS -->
          ${posttest.length > 0 ? `
            <div class="review-section avoid-break">
              <div class="review-header">Review Questions</div>
              ${posttest.slice(0, 4).map((q, qIdx) => `
                <div class="review-q-item">
                  <div class="review-q-text">${qIdx + 1}. ${escapeHtml(q.question)}</div>
                  <ol class="review-options-ol" type="a">
                    ${q.options.map(opt => `<li>${escapeHtml(opt)}</li>`).join("")}
                  </ol>
                  <div class="review-answer-key">Answer: (${String.fromCharCode(97 + q.answerIndex)}) ${q.hint ? `— ${escapeHtml(q.hint)}` : ""}</div>
                </div>
              `).join("")}
            </div>
          ` : ""}

          <!-- REFERENCES -->
          ${references.length > 0 ? `
            <div class="avoid-break" style="margin-top: 10px;">
              <div class="exp-section-head">References</div>
              <ul class="ref-list">
                ${references.map(r => `<li>${escapeHtml(r)}</li>`).join("")}
              </ul>
            </div>
          ` : ""}

        </div>
      `;
    }
  }

  html += `
</body>
</html>
`;

  return html;
}

// ─────────────────────────────────────────────────────────────────────────────
// CLI Runner
// ─────────────────────────────────────────────────────────────────────────────

export async function generateBookForCourse(targetCourseId: string): Promise<string> {
  const course = courses[targetCourseId];
  if (!course) {
    throw new Error(`Course not found: "${targetCourseId}". Available courses: ${Object.keys(courses).join(", ")}`);
  }

  const outDir = resolve(process.cwd(), "generated_books");
  if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });

  const safeTitle = course.title.replace(/[^a-zA-Z0-9_-]/g, "_");
  const htmlPath = join(outDir, `${targetCourseId}.html`);
  const rawPdfPath = join(outDir, `${targetCourseId}_raw.pdf`);
  const finalPdfPath = join(outDir, `${safeTitle}_Laboratory_Manual_and_Handbook.pdf`);

  console.log(`Generating Book HTML for: "${course.title}" (${targetCourseId})...`);
  const html = generateCourseBookHtml(course);
  writeFileSync(htmlPath, html, "utf-8");
  console.log(`Saved HTML to: ${htmlPath}`);

  // Compile HTML to PDF using Chrome Headless
  console.log("Compiling HTML to PDF via Chrome Headless...");
  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const chromeCmd = `"${chromePath}" --headless=new --disable-gpu --no-pdf-header-footer --print-to-pdf="${rawPdfPath}" "file:///${htmlPath.replace(/\\/g, "/")}"`;

  try {
    execSync(chromeCmd, { stdio: "inherit" });
  } catch (err) {
    console.warn("Chrome failed, trying Edge...");
    const edgePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
    const edgeCmd = `"${edgePath}" --headless=new --disable-gpu --no-pdf-header-footer --print-to-pdf="${rawPdfPath}" "file:///${htmlPath.replace(/\\/g, "/")}"`;
    execSync(edgeCmd, { stdio: "inherit" });
  }

  // Postprocess with PyMuPDF
  console.log("Adding running headers, footers with page numbers, and bookmarks...");
  const pythonScript = resolve(process.cwd(), "scripts", "postprocess_pdf.py");
  const pyCmd = `python "${pythonScript}" "${rawPdfPath}" "${finalPdfPath}" "${course.title}"`;
  execSync(pyCmd, { stdio: "inherit" });

  console.log(`\n======================================================`);
  console.log(`SUCCESS! Book PDF created: ${finalPdfPath}`);
  console.log(`======================================================\n`);

  return finalPdfPath;
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const targetCourseId = args[0] || "c-programming";
  generateBookForCourse(targetCourseId).catch(err => {
    console.error("Error generating book PDF:", err);
    process.exit(1);
  });
}
