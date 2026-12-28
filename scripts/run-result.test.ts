// Run with: node --test scripts/run-result.test.ts
import assert from "node:assert/strict";
import test from "node:test";
import { formatRunResult } from "../src/lib/run-result.ts";

test("a compiler warning does not hide the program output", () => {
  const r = formatRunResult({
    status: "0",
    program_output: "RESULT\n",
    compiler_error: "prog.c:2: warning: unused variable",
  });
  assert.equal(r.isError, false);
  assert.match(r.output, /^RESULT\n\n.*warning/);
});

test("compile errors, crashes and exceptions are errors", () => {
  const compile = formatRunResult({ status: "1", compiler_error: "prog.c:2: error: expected ';'" });
  assert.deepEqual(compile, { output: "prog.c:2: error: expected ';'", isError: true });

  const segfault = formatRunResult({ status: "139", program_output: "before\n" });
  assert.equal(segfault.isError, true);
  assert.match(segfault.output, /^before\n\nProgram crashed: Segmentation fault/);

  const java = formatRunResult({ status: "1", program_output: "a\n", program_error: "Exception" });
  assert.deepEqual(java, { output: "a\n\nException\n\nProgram exited with code 1", isError: true });
});

test("a non-zero exit code alone is reported but is not an error", () => {
  const r = formatRunResult({ status: "11", program_output: "Hello World\n" });
  assert.deepEqual(r, { output: "Hello World\n\nProgram exited with code 11", isError: false });
  assert.equal(formatRunResult({ status: "0" }).output, "Program exited with no output.");
});
