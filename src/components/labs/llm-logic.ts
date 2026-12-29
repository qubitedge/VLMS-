// The calculations behind the LLM simulations. No model is called: everything here is either the
// real algorithm (BPE, attention, cosine similarity...) or a simple rule the page describes as one.
import { range, sum } from "./stats";

// ── Byte-pair encoding ──
export type Vocab = { symbols: string[]; count: number }[];

export function parseCorpus(text: string): Vocab {
  return text
    .toLowerCase()
    .split(/[\s,]+/)
    .filter(Boolean)
    .slice(0, 12)
    .map((entry) => {
      const [word, n] = entry.split(":");
      return {
        symbols: [...word.slice(0, 16), "</w>"],
        count: Math.min(999, Math.max(1, parseInt(n) || 1)),
      };
    })
    .filter((w) => w.symbols.length > 1);
}

export function pairCounts(vocab: Vocab): [pair: string, count: number][] {
  const counts = new Map<string, number>();
  for (const { symbols, count } of vocab)
    for (let i = 0; i < symbols.length - 1; i++) {
      const pair = `${symbols[i]} ${symbols[i + 1]}`;
      counts.set(pair, (counts.get(pair) ?? 0) + count);
    }
  // Array sort is stable, so ties keep the pair seen first, like Python's max()
  return [...counts].sort((a, b) => b[1] - a[1]);
}

export function mergePair(symbols: string[], pair: string): string[] {
  const [a, b] = pair.split(" ");
  const out: string[] = [];
  for (let i = 0; i < symbols.length; i++) {
    if (symbols[i] === a && symbols[i + 1] === b) {
      out.push(a + b);
      i++;
    } else out.push(symbols[i]);
  }
  return out;
}

export function trainBpe(vocab: Vocab, merges: number) {
  const learned: string[] = [];
  let v = vocab;
  while (learned.length < merges) {
    const best = pairCounts(v)[0];
    if (!best) break;
    learned.push(best[0]);
    v = v.map((w) => ({ ...w, symbols: mergePair(w.symbols, best[0]) }));
  }
  return { vocab: v, learned };
}

// ── Transformer pieces ──
export const positional = (pos: number, i: number, d: number) => {
  const angle = pos / 10000 ** ((i - (i % 2)) / d);
  return i % 2 ? Math.cos(angle) : Math.sin(angle);
};

export function softmax(row: number[]) {
  const top = Math.max(...row);
  const e = row.map((v) => Math.exp(v - top));
  const total = sum(e);
  return e.map((v) => v / total);
}

export const dot = (a: number[], b: number[]) => sum(a.map((v, i) => v * b[i]));

/** Attention weights with Q = K = X. */
export function attention(x: number[][], scaled: boolean, causal: boolean) {
  const k = scaled ? Math.sqrt(x[0].length) : 1;
  return x.map((q, i) =>
    softmax(x.map((key, j) => (causal && j > i ? -Infinity : dot(q, key) / k))),
  );
}

export const cosine = (a: number[], b: number[]) =>
  dot(a, b) / (Math.hypot(...a) * Math.hypot(...b) || 1);

// ── Sentiment stand-in: counts words from two short lists ──
const GOOD =
  "good great robust excellent love loved masterpiece stunning phenomenal amazing fast perfect beautiful brilliant best enjoyed happy".split(
    " ",
  );
const BAD =
  "bad broken dies missing waste terrible slow worst awful poor average boring hate hated disappointing crashed late".split(
    " ",
  );

export function sentiment(text: string) {
  const words = text.toLowerCase().match(/[a-z]+/g) ?? [];
  return { good: words.filter((w) => GOOD.includes(w)), bad: words.filter((w) => BAD.includes(w)) };
}

// ── Keyword search used by the question-answering labs ──
const STOP = new Set(
  "a an and are as at be by can do does for from how i if in is it its long many me much my of on or take that the their there this to what when where which who will with you your".split(
    " ",
  ),
);

export function terms(text: string) {
  return (text.toLowerCase().match(/[a-z0-9.]+/g) ?? [])
    .map((w) => w.replace(/^\.+|\.+$/g, ""))
    .filter((w) => w && !STOP.has(w))
    .map((w) => (w.length > 3 ? w.replace(/(ies|ing|ed|es|s|e)$/, "") : w));
}

/** Cosine similarity of TF-IDF vectors, the classic search score. Best match first. */
export function search(query: string, docs: string[]) {
  const bags = docs.map(terms);
  const idf = (t: string) =>
    Math.log((1 + docs.length) / (1 + bags.filter((b) => b.includes(t)).length)) + 1;
  const all = [...new Set([...bags.flat(), ...terms(query)])];
  const vec = (bag: string[]) => all.map((t) => bag.filter((b) => b === t).length * idf(t));
  const q = vec(terms(query));
  return bags.map((b, i) => ({ i, score: cosine(q, vec(b)) })).sort((a, b) => b.score - a.score);
}

// ── Chunking and a toy embedding ──
export function chunkWords(text: string, size: number, overlap: number) {
  const words = text.split(/\s+/).filter(Boolean);
  const step = Math.max(1, size - overlap);
  const out: { start: number; words: string[] }[] = [];
  for (let start = 0; start < words.length; start += step) {
    out.push({ start, words: words.slice(start, start + size) });
    if (start + size >= words.length) break;
  }
  return out;
}

/** Hashes each term into one of `dims` buckets, then scales the vector to length 1. */
export function hashEmbedding(text: string, dims: number) {
  const v = new Array<number>(dims).fill(0);
  for (const t of terms(text)) {
    let h = 0;
    for (const c of t) h = (h * 31 + c.charCodeAt(0)) % 1000003;
    v[h % dims] += 1;
  }
  const len = Math.hypot(...v) || 1;
  return v.map((x) => x / len);
}

// ── Chain-of-thought voting ──
/** Chance that more than half of n independent answers are right (n odd). */
export function majority(p: number, n: number) {
  let total = 0;
  for (let k = Math.floor(n / 2) + 1; k <= n; k++) {
    let c = 1;
    for (let j = 0; j < k; j++) c = (c * (n - j)) / (j + 1);
    total += c * p ** k * (1 - p) ** (n - k);
  }
  return total;
}

// ── Summarization cost ──
export const PROMPT = 50;
export const SUMMARY = 200;

export function summarizePlan(method: string, doc: number, chunk: number, window: number) {
  const n = Math.ceil(doc / chunk);
  if (method === "stuff")
    return {
      calls: 1,
      rounds: 1,
      tokens: doc + PROMPT,
      largest: doc + PROMPT + SUMMARY,
      fits: doc + PROMPT + SUMMARY <= window,
      n,
    };
  if (method === "refine") {
    const tokens = doc + n * PROMPT + (n - 1) * SUMMARY;
    const largest = Math.min(chunk, doc) + PROMPT + SUMMARY * (n > 1 ? 2 : 1);
    return { calls: n, rounds: n, tokens, largest, fits: largest <= window, n };
  }
  let [calls, rounds, tokens] = [n, 1, doc + n * PROMPT];
  let largest = Math.min(chunk, doc) + PROMPT + SUMMARY;
  // Combine the summaries, in several rounds when they do not fit in one prompt
  const perCall = Math.max(2, Math.floor((window - PROMPT - SUMMARY) / SUMMARY));
  for (let left = n; left > 1; ) {
    const groups = Math.ceil(left / perCall);
    calls += groups;
    rounds++;
    tokens += left * SUMMARY + groups * PROMPT;
    largest = Math.max(largest, Math.min(left, perCall) * SUMMARY + PROMPT + SUMMARY);
    left = groups;
  }
  return { calls, rounds, tokens, largest, fits: largest <= window, n };
}

// ── Structured output ──
/** Checks a model reply against the UserProfile schema, the way pydantic does by default. */
export function checkProfile(raw: string, stripFences: boolean, positiveAge: boolean) {
  let text = raw.trim();
  if (stripFences) text = text.match(/```(?:json)?\s*([\s\S]*?)```/)?.[1].trim() ?? text;
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(text);
  } catch {
    return { parsed: false, fields: [], ok: false };
  }
  if (typeof data !== "object" || data === null || Array.isArray(data))
    return { parsed: false, fields: [], ok: false };
  const has = (k: string) => Object.hasOwn(data, k);
  const age =
    typeof data.age === "string" && /^\s*[+-]?\d+\s*$/.test(data.age) ? Number(data.age) : data.age;
  const fields = [
    {
      name: "name: str",
      ok: typeof data.name === "string",
      why: has("name") ? "must be text" : "missing",
    },
    {
      name: positiveAge ? "age: int > 0" : "age: int",
      ok: Number.isInteger(age) && (!positiveAge || (age as number) > 0),
      why: !has("age")
        ? "missing"
        : Number.isInteger(age)
          ? "must be greater than 0"
          : "must be a whole number",
    },
    {
      name: "skills: list[str]",
      ok: Array.isArray(data.skills) && data.skills.every((s) => typeof s === "string"),
      why: has("skills") ? "must be a list of text" : "missing",
    },
  ];
  return { parsed: true, fields, ok: fields.every((f) => f.ok) };
}

export const about = (text: string) => Math.ceil(text.length / 4);
export const upto = (n: number) => range(n).map((i) => i + 1);
