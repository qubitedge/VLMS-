import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

/** Imports bundled code from a temporary file, so an error shows a line and not the whole bundle. */
export async function importBundle(contents) {
  const dir = mkdtempSync(join(tmpdir(), "vlms-"));
  try {
    const file = join(dir, "bundle.mjs");
    writeFileSync(file, contents);
    return await import(pathToFileURL(file).href);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
