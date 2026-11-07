import { courses } from "../src/lib/course-data";
import { writeFileSync } from "fs";
import { resolve, join } from "path";
import { execSync } from "child_process";

export const SUBJECT_ORDER = [
  // Core Programming
  "c-programming",
  "python",
  "java",
  // Data Structures & Databases
  "data-structures-using-c-programming",
  "advanced-data-structures",
  "dbms",
  // Quantum & Foundational Sciences
  "foundations-of-quantum-computing",
  "quantum-computing-using-qiskit-lab",
  "mathematics-for-emerging-technologies",
  "classical-mechanics-and-electromagnetism",
  "computer-architecture-and-digital-logic",
  // AI & Advanced Computing
  "llms",
  "ai-tools",
  "machine-learning",
  "iot",
  // Data Visualization
  "data-visualization-foundations",
  "data-visualization-with-pandas",
  "data-visualization-with-matplotlib",
  "data-visualization-with-seaborn-plotly",
];

function escapeHtml(str: string = ""): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function generateMasterCoverHtml(): string {
  const css = `
    @page {
      size: A4 portrait;
      margin: 22mm 18mm 22mm 18mm;
    }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body {
      font-family: "Georgia", "Cambria", "Times New Roman", Times, serif;
      font-size: 9.5pt;
      line-height: 1.6;
      color: #111827;
      background: #ffffff;
      margin: 0;
      padding: 0;
    }
    .page-break { page-break-before: always; break-before: page; }
    .avoid-break { page-break-inside: avoid; break-inside: avoid; }

    /* ── MASTER TITLE PAGE (AUTHENTIC ACADEMIC FORMAT — NO BADGES) ─ */
    .master-cover {
      min-height: 250mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      border: 1px solid #1f2937;
      padding: 45px 50px;
      position: relative;
      background: #ffffff;
    }
    .master-cover::before {
      content: "";
      position: absolute;
      top: 5px;
      left: 5px;
      right: 5px;
      bottom: 5px;
      border: 0.5px solid #9ca3af;
      pointer-events: none;
    }
    .master-inst-block {
      text-align: center;
      border-bottom: 1.5px solid #111827;
      padding-bottom: 20px;
    }
    .master-inst-title {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif;
      font-size: 11pt;
      font-weight: 700;
      text-transform: uppercase;
      color: #111827;
    }
    .master-inst-sub {
      font-size: 9.5pt;
      font-style: italic;
      color: #4b5563;
      margin-top: 4px;
    }
    .master-hero {
      text-align: center;
      margin: 50px 0;
    }
    .master-title {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif;
      font-size: 28pt;
      font-weight: 800;
      color: #111827;
      line-height: 1.15;
      text-transform: uppercase;
      margin: 0 0 14px 0;
    }
    .master-subtitle {
      font-size: 13pt;
      font-style: italic;
      color: #374151;
      margin: 0 auto 20px auto;
      max-width: 85%;
      line-height: 1.45;
    }
    .master-rule {
      width: 70px;
      height: 1.5px;
      background: #111827;
      margin: 0 auto 22px auto;
    }
    .master-desc {
      font-size: 9.5pt;
      line-height: 1.6;
      color: #4b5563;
      max-width: 80%;
      margin: 0 auto;
      text-align: center;
    }
    .master-overview-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 25px;
      font-size: 8.5pt;
    }
    .master-overview-table td {
      padding: 6px 12px;
      border: 1px solid #e5e7eb;
    }
    .master-overview-table td.lbl {
      width: 38%;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-weight: 600;
      text-transform: uppercase;
      font-size: 8pt;
      color: #4b5563;
      background: #f9fafb;
    }
    .master-overview-table td.val {
      color: #111827;
      font-weight: 500;
    }
    .master-footer-bar {
      border-top: 1px solid #111827;
      padding-top: 12px;
      display: flex;
      justify-content: space-between;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 7.5pt;
      color: #6b7280;
      text-transform: uppercase;
    }

    /* ── MASTER TOC ─────────────────────────────────────────── */
    .master-toc-heading {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 16pt;
      font-weight: 700;
      color: #111827;
      text-transform: uppercase;
      border-bottom: 1.5px solid #111827;
      padding-bottom: 6px;
      margin-bottom: 6px;
    }
    .master-toc-sub {
      font-size: 9.5pt;
      font-style: italic;
      color: #4b5563;
      margin-bottom: 18px;
    }
    .compendium-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 8.5pt;
      margin-bottom: 15px;
    }
    .compendium-table th {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background: #f3f4f6;
      color: #111827;
      padding: 7px 10px;
      text-align: left;
      font-weight: 700;
      text-transform: uppercase;
      font-size: 7.5pt;
      border: 1px solid #d1d5db;
    }
    .compendium-table td {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif;
      padding: 6px 10px;
      border: 1px solid #e5e7eb;
      vertical-align: middle;
      line-height: 1.45;
    }
    .compendium-table tr:nth-child(even) {
      background: #f9fafb;
    }
    .vol-label {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-weight: 700;
      color: #111827;
      font-size: 8pt;
    }
    .vol-title {
      font-weight: 700;
      color: #111827;
      font-size: 9pt;
    }
    .vol-meta {
      font-size: 7.5pt;
      color: #4b5563;
    }
    .vol-units {
      font-size: 8pt;
      color: #374151;
    }
  `;

  let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>The Complete Laboratory Compendium</title>
  <style>${css}</style>
</head>
<body>

  <!-- MASTER COVER -->
  <div class="master-cover">
    <div class="master-inst-block">
      <div class="master-inst-title">Curriculum Development & Laboratory Working Group</div>
      <div class="master-inst-sub">Department of Computer Science & Engineering</div>
    </div>

    <div class="master-hero">
      <h1 class="master-title">The Complete Laboratory Manual & Handbook</h1>
      <div class="master-subtitle">Comprehensive Compendium of 19 Engineering Disciplines, Theoretical Guides & Experimental Exercises</div>
      <div class="master-rule"></div>
      <p class="master-desc">
        A single comprehensive reference volume compiling accredited laboratory syllabi, theoretical principles, algorithmic procedures, verified source code implementations, and review questions across all undergraduate computer science and allied engineering disciplines.
      </p>
    </div>

    <div>
      <table class="master-overview-table">
        <tr>
          <td class="lbl">Curricular Coverage</td>
          <td class="val">19 Specialized Academic Laboratory Disciplines</td>
        </tr>
        <tr>
          <td class="lbl">Total Verified Experiments</td>
          <td class="val">300+ Verified Programs, Procedures and Reviews</td>
        </tr>
        <tr>
          <td class="lbl">Target Qualifications</td>
          <td class="val">B.Tech / B.E. / M.Tech in CSE, IT, AI & Data Science</td>
        </tr>
        <tr>
          <td class="lbl">Curriculum Structure</td>
          <td class="val">Syllabus Alignment &bull; Handbook Theory &bull; Algorithmic Procedures &bull; Source Code &bull; Review Exercises</td>
        </tr>
        <tr>
          <td class="lbl">Laboratory Environment</td>
          <td class="val">GCC, Python 3.x, OpenJDK Java, SQL Sandbox, Qiskit</td>
        </tr>
        <tr>
          <td class="lbl">Academic Edition</td>
          <td class="val">Unified Master Reference Edition</td>
        </tr>
      </table>

      <div class="master-footer-bar" style="margin-top: 24px;">
        <span>Department of Computer Science & Engineering</span>
        <span>Unified Laboratory Coursebook</span>
        <span>Curricular Reference Edition</span>
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- MASTER TABLE OF CONTENTS -->
  <div>
    <h2 class="master-toc-heading">Table of Contents</h2>
    <div class="master-toc-sub">Directory of all 19 Volumes and Laboratory Curricula</div>

    <table class="compendium-table">
      <thead>
        <tr>
          <th style="width: 12%;">Volume</th>
          <th style="width: 50%;">Academic Discipline / Subject Title</th>
          <th style="width: 38%;">Curricular Scope & Experiments</th>
        </tr>
      </thead>
      <tbody>
`;

  let volIdx = 0;
  for (const id of SUBJECT_ORDER) {
    volIdx++;
    const c = courses[id];
    if (!c) continue;
    const allExps = c.weeks?.flatMap(w => w.experiments) || [];

    html += `
      <tr>
        <td><span class="vol-label">Volume ${volIdx}</span></td>
        <td>
          <div class="vol-title">${escapeHtml(c.title)}</div>
          <div class="vol-meta">${escapeHtml(c.alignment?.department || "Computer Science")} &bull; ${escapeHtml(c.alignment?.credits || "Laboratory Course")}</div>
        </td>
        <td>
          <div class="vol-units">${c.weeks?.length || 0} Modules / Units</div>
          <div class="vol-meta">${allExps.length} Laboratory Exercises with Theoretical Notes</div>
        </td>
      </tr>
    `;
  }

  html += `
      </tbody>
    </table>
  </div>

</body>
</html>
`;

  return html;
}

if (import.meta.main) {
  const outDir = resolve(process.cwd(), "generated_books");
  const htmlPath = join(outDir, "master_cover_and_toc.html");
  const rawPdfPath = join(outDir, "master_cover_and_toc_raw.pdf");

  const html = generateMasterCoverHtml();
  writeFileSync(htmlPath, html, "utf-8");
  console.log(`Saved master cover HTML to: ${htmlPath}`);

  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const cmd = `"${chromePath}" --headless=new --disable-gpu --no-pdf-header-footer --print-to-pdf="${rawPdfPath}" "file:///${htmlPath.replace(/\\/g, "/")}"`;
  execSync(cmd, { stdio: "inherit" });
  console.log(`Compiled master cover PDF to: ${rawPdfPath}`);
}
