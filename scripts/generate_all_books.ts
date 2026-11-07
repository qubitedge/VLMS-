import { courses } from "../src/lib/course-data";
import { generateBookForCourse } from "./generate_book_pdf";
import { copyFileSync, existsSync, mkdirSync } from "fs";
import { join } from "path";

async function generateAll() {
  const courseIds = Object.keys(courses);
  console.log(`Starting book PDF generation for ${courseIds.length} courses...`);

  const publicBooksDir = join(process.cwd(), "public", "books");
  if (!existsSync(publicBooksDir)) mkdirSync(publicBooksDir, { recursive: true });

  const results: { id: string; title: string; success: boolean; path?: string; error?: string }[] = [];

  for (const id of courseIds) {
    console.log(`\n---------------------------------------------------------`);
    console.log(`Processing [${results.length + 1}/${courseIds.length}]: ${id}`);
    try {
      const pdfPath = await generateBookForCourse(id);
      const fileName = pdfPath.split(/[\\/]/).pop()!;
      const destPath = join(publicBooksDir, fileName);
      copyFileSync(pdfPath, destPath);

      results.push({ id, title: courses[id].title, success: true, path: pdfPath });
    } catch (err: any) {
      console.error(`Failed to generate book for ${id}:`, err?.message || err);
      results.push({ id, title: courses[id]?.title || id, success: false, error: err?.message || String(err) });
    }
  }

  console.log("\n=========================================================");
  console.log("SUMMARY OF BOOK PDF GENERATION:");
  for (const r of results) {
    console.log(`- ${r.title} (${r.id}): ${r.success ? "✅ SUCCESS" : "❌ FAILED: " + r.error}`);
  }
  console.log("=========================================================\n");
}

if (import.meta.main) {
  generateAll().catch(console.error);
}

