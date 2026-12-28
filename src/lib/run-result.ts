/** The fields we use from Wandbox's compile.json response. */
export interface WandboxResult {
  status?: string;
  compiler_error?: string;
  program_output?: string;
  program_error?: string;
}

// Exit code = 128 + signal number
const CRASHES: Record<string, string> = {
  "134": "Aborted",
  "136": "Floating point exception (for example, division by zero)",
  "137": "Killed (time or memory limit exceeded)",
  "139": "Segmentation fault (invalid memory access)",
};

/** Turns a Wandbox response into terminal text. Warnings never hide program output. */
export function formatRunResult(r: WandboxResult): { output: string; isError: boolean } {
  const { status = "0", compiler_error = "", program_output = "", program_error = "" } = r;
  const failed = status !== "0";

  if (failed && !program_output && !program_error && /\berror\b/i.test(compiler_error)) {
    return { output: compiler_error, isError: true };
  }

  const crash = CRASHES[status];
  const parts = [program_output, program_error, compiler_error];
  // Not an error by itself: `void main()` and `return 1` exit non-zero legitimately
  if (failed) {
    parts.push(crash ? `Program crashed: ${crash}` : `Program exited with code ${status}`);
  }

  return {
    output:
      parts
        .map((p) => p.trimEnd())
        .filter(Boolean)
        .join("\n\n") || "Program exited with no output.",
    isError: !!crash || (failed && !!program_error),
  };
}
