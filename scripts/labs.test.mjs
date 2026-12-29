// Renders every lab playground with many control settings and checks that nothing breaks,
// that each goal starts open and can be reached, and that every lab has a simulation.
// `node scripts/labs.test.mjs --dump file.json` also writes the generated Python for checking.
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { build } from "esbuild";

import { importBundle } from "./import-bundle.mjs";

const { outputFiles } = await build({
  stdin: {
    contents: `
      export { courses } from "./src/lib/course-data";
      export { defaults, Playground } from "./src/components/labs/LabPlayground";
      export { renderToStaticMarkup } from "react-dom/server";
      export { createElement } from "react";
      export * as logic from "./src/components/labs/llm-logic";
      export * as stats from "./src/components/labs/stats";
      import { llmLabs } from "./src/components/labs/llm-labs";
      import { pandasLabs } from "./src/components/labs/pandas-labs";
      import { matplotlibLabs } from "./src/components/labs/matplotlib-labs";
      import { seabornPlotlyLabs } from "./src/components/labs/seaborn-plotly-labs";
      export const labs = { ...llmLabs, ...pandasLabs, ...matplotlibLabs, ...seabornPlotlyLabs };`,
    resolveDir: process.cwd(),
    loader: "tsx",
  },
  bundle: true,
  write: false,
  format: "esm",
  platform: "node",
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  banner: { js: "const require = globalThis.__require;" },
});
globalThis.__require = createRequire(import.meta.url);
const { courses, labs, defaults, Playground, renderToStaticMarkup, createElement, logic, stats } =
  await importBundle(outputFiles[0].contents);

// Every lab in these courses either has its own simulation or a playground
const need = [
  "llms",
  "data-visualization-with-pandas",
  "data-visualization-with-matplotlib",
  "data-visualization-with-seaborn-plotly",
]
  .flatMap((c) => courses[c].weeks.flatMap((w) => w.experiments))
  .filter((e) => !e.content?.simulation)
  .map((e) => e.id);
assert.deepEqual(Object.keys(labs).sort(), need.sort());

const TEXTS = {
  corpus: ["", "a", "low:5 lower:2 newest:6 widest:3", "x:abc :5 aa:3,aaa"],
  word: ["", "lowest", "zzz"],
  review: ["", "Great but slow"],
  text: ["", "It was terrible and slow", "One two three four five six seven eight nine ten."],
  own: ["", "{}", "[]", "null", '{"name": 1}'],
  q: ["", "Who is the CEO?", "refund window", "Version 4.2 encryption keys"],
};
const options = (c) =>
  c.type === "toggle"
    ? [true, false]
    : c.type === "select"
      ? c.options.map((o) => (Array.isArray(o) ? o[0] : o))
      : c.type === "text"
        ? [c.init, ...TEXTS[c.key]]
        : null;

const dump = [];
let renders = 0;
for (const [id, lab] of Object.entries(labs)) {
  const rand = stats.rng(id.length * 7919);
  const pick = (c) => {
    const o = options(c);
    if (o) return o[Math.floor(rand() * o.length)];
    const steps = Math.round((c.max - c.min) / (c.step ?? 1));
    return Number((c.min + Math.floor(rand() * (steps + 1)) * (c.step ?? 1)).toFixed(4));
  };
  const base = defaults(lab);
  for (const c of lab.controls) {
    if (c.type === "range") assert.ok(c.init >= c.min && c.init <= c.max, `${id}.${c.key} init`);
    else assert.ok(options(c).includes(c.init), `${id}.${c.key} init`);
  }
  const cases = [base];
  for (const c of lab.controls)
    for (const x of options(c) ?? [c.min, c.max]) cases.push({ ...base, [c.key]: x });
  const tries = [...cases];
  while (tries.length < 6000)
    tries.push(Object.fromEntries(lab.controls.map((c) => [c.key, pick(c)])));

  lab.goals.forEach((g, i) => {
    assert.equal(
      Boolean(g.done(base)),
      false,
      `${id}: goal ${i + 1} is done before the student starts`,
    );
    assert.ok(
      tries.some((v) => g.done(v)),
      `${id}: goal ${i + 1} cannot be reached`,
    );
  });

  cases.push(...tries.slice(cases.length, cases.length + 25));
  for (const v of cases) {
    const where = `${id} ${JSON.stringify(v)}`;
    // Playground shows the lab's defaults, so give it a copy whose defaults are this case
    const html = renderToStaticMarkup(
      createElement(Playground, {
        lab: { ...lab, controls: lab.controls.map((c) => ({ ...c, init: v[c.key] })) },
      }),
    );
    const { code, note } = lab.render(v);
    const bad = html.match(/="[^"]*(NaN|undefined|Infinity)[^"]*"|\[object |undefined/);
    assert.equal(bad?.[0], undefined, where);
    assert.doesNotMatch(`${code} ${note}`, /undefined|\[object|\bNaN\b(?!,)/, where);
    const negative = html.match(/(?:width|height|r)="-[^"]*"/);
    assert.equal(negative?.[0], undefined, where);
    renders++;
  }
  dump.push(...cases.slice(0, 14).map((v) => ({ id, v, code: lab.render(v).code })));
}

// The calculations, against known answers
const vocab = logic.parseCorpus("low:5 lower:2 newest:6 widest:3");
assert.deepEqual(logic.pairCounts(vocab)[0], ["e s", 9]);
assert.deepEqual(logic.trainBpe(vocab, 3).learned, ["e s", "es t", "est </w>"]);
for (const row of logic.attention(
  [
    [1, 2],
    [0, 1],
    [3, 1],
  ],
  true,
  true,
))
  assert.ok(Math.abs(stats.sum(row) - 1) < 1e-9);
assert.ok(Math.abs(logic.majority(0.7, 3) - 0.784) < 1e-9);
assert.ok(Math.abs(logic.positional(1, 0, 8) - Math.sin(1)) < 1e-12);
assert.deepEqual(stats.boxStats([1, 2, 3, 4, 100], 1.5).out, [100]);
assert.equal(stats.quantile([1, 2, 3, 4], 0.25), 1.75);
assert.equal(logic.checkProfile('{"name":"A","age":"25","skills":[]}', false, false).ok, true);
assert.equal(logic.checkProfile('{"name":"A","age":2.5,"skills":[]}', false, false).ok, false);

if (process.argv[2] === "--dump") writeFileSync(process.argv[3], JSON.stringify(dump));
console.log(`labs: ${Object.keys(labs).length} playgrounds, ${renders} renders, all checks passed`);
