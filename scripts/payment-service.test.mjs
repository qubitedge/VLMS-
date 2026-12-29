// Run: node scripts/payment-service.test.mjs
import assert from "node:assert/strict";
import { build } from "esbuild";

const store = new Map();
globalThis.localStorage = {
  getItem: (k) => store.get(k) ?? null,
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};
globalThis.window = new EventTarget();

// Bundle the real module with Supabase stubbed out, so the test never touches the network
const { outputFiles } = await build({
  entryPoints: ["src/lib/payment-service.ts"],
  bundle: true,
  write: false,
  format: "esm",
  plugins: [
    {
      name: "stub-supabase",
      setup(b) {
        b.onResolve({ filter: /\/supabase$/ }, () => ({ path: "supabase", namespace: "stub" }));
        b.onLoad({ filter: /.*/, namespace: "stub" }, () => ({
          contents: `const q = { insert: () => q, update: () => q, eq: () => q, then: () => {} };
                     export const supabase = { from: () => q };`,
        }));
      },
    },
  ],
});
const code = Buffer.from(outputFiles[0].contents).toString("base64");
const pay = await import(`data:text/javascript;base64,${code}`);

const submit = (userId) =>
  pay.submitPayment({
    userId,
    userName: "Test",
    courseId: "java",
    courseTitle: "Java",
    utrNumber: "123456789012",
    screenshotData: "x",
  });

const first = submit("a@x.in");
assert.equal(first.courseTitle, "Java");
assert.equal(pay.isCourseUnlocked("java", "a@x.in"), false, "pending payment must not unlock");

pay.approvePayment(first.id);
assert.equal(pay.isCourseUnlocked("java", "A@x.in"), true, "approval unlocks");

pay.rejectPayment(submit("a@x.in").id, "duplicate");
assert.equal(pay.isCourseUnlocked("java", "a@x.in"), true, "rejecting a duplicate keeps paid access");

pay.revokeAccess("a@x.in", "java");
assert.equal(pay.isCourseUnlocked("java", "a@x.in"), false, "revoke locks an approved course again");

console.log("payment-service: all checks passed");
