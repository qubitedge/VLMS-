import type { ReactNode } from "react";

import type { Lab, Values } from "./LabPlayground";
import { Bars, Heat, INK, INK2, Lines, Plot, SERIES } from "./charts";
import {
  about,
  attention,
  checkProfile,
  chunkWords,
  cosine,
  hashEmbedding,
  majority,
  pairCounts,
  parseCorpus,
  positional,
  mergePair,
  search,
  sentiment,
  SUMMARY,
  summarizePlan,
  trainBpe,
  upto,
  PROMPT,
  dot,
} from "./llm-logic";
import { fmt, range, thousands } from "./stats";

/** A Python string literal; JSON escapes are valid in Python too. */
const str = (s: string) => JSON.stringify(s);

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="min-w-0">
      <h4 className="mb-1 text-xs font-semibold text-[#555]">{title}</h4>
      {children}
    </section>
  );
}

const Text = ({ children }: { children: ReactNode }) => (
  <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded border border-[#ddd] bg-[#f7f7f7] p-2.5 font-mono text-xs leading-relaxed">
    {children}
  </pre>
);

function Verdict({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <p
      className={`rounded border px-2.5 py-2 text-xs ${ok ? "border-emerald-300 bg-emerald-50 text-emerald-900" : "border-red-300 bg-red-50 text-red-900"}`}
    >
      <strong>{ok ? "✓ Works: " : "✗ Problem: "}</strong>
      {children}
    </p>
  );
}

const Stack = ({ children }: { children: ReactNode }) => (
  <div className="space-y-3">{children}</div>
);

const Token = ({ children, tone = 0 }: { children: ReactNode; tone?: number }) => (
  <span
    className="inline-block rounded border px-1.5 py-0.5 font-mono text-xs"
    style={{
      background: ["#eef5fe", "#fdeee5", "#e3f7f2"][tone % 3],
      borderColor: ["#9dc8f7", "#f4b895", "#8fdcca"][tone % 3],
    }}
  >
    {children}
  </span>
);

// Hand-made vectors: [animal or thing it is, place, state, action]
const SENTENCES: Record<string, { words: string[]; x: number[][] }> = {
  "The animal was tired so it slept": {
    words: ["The", "animal", "was", "tired", "so", "it", "slept"],
    x: [
      [0.3, 0.2, 0.1, 0],
      [2.2, 0, 0.3, 0.2],
      [0.1, 0.1, 0.9, 0.3],
      [0.7, 0, 2, 0.3],
      [0, 0.1, 0.4, 0.4],
      [1.9, 0.1, 0.4, 0.1],
      [0.6, 0.1, 1.1, 1.8],
    ],
  },
  "The street was wide so it flooded": {
    words: ["The", "street", "was", "wide", "so", "it", "flooded"],
    x: [
      [0.3, 0.2, 0.1, 0],
      [0.1, 2.2, 0.2, 0.1],
      [0.1, 0.1, 0.9, 0.3],
      [0, 0.8, 1.9, 0.1],
      [0, 0.1, 0.4, 0.4],
      [0.2, 1.8, 0.4, 0.1],
      [0, 0.9, 1, 1.8],
    ],
  },
};

const EXAMPLES = [
  { text: "The movie was a cinematic masterpiece.", label: "Highly Positive", good: 1, bad: 0 },
  { text: "Total waste of time and money.", label: "Highly Negative", good: 0, bad: 1 },
  { text: "Visually stunning but the plot was average.", label: "Mixed", good: 1, bad: 1 },
];

const REPLIES: Record<string, string> = {
  valid: '{"name": "Asha Rao", "age": 25, "skills": ["Python", "React"]}',
  fenced:
    'Sure! Here is the profile:\n```json\n{"name": "Asha Rao", "age": 25, "skills": ["Python", "React"]}\n```',
  missing: '{"name": "Asha Rao", "skills": ["Python"]}',
  type: '{"name": "Asha Rao", "age": "twenty-five", "skills": "Python"}',
  coerced: '{"name": "Asha Rao", "age": "25", "skills": []}',
  negative: '{"name": "Asha Rao", "age": -5, "skills": ["Python"]}',
  broken: '{"name": "Asha Rao", "age": 25, "skills": ["Python",',
};

const CHAT = [
  ["My name is Asha and I use Windows.", "Nice to meet you, Asha."],
  ["How do I make a virtual environment?", "Run python -m venv .venv in the project folder."],
  ["And how do I turn it on?", "On Windows, run .venv\\Scripts\\activate."],
  [
    "Which folder layout should I use?",
    "Put code in src and tests in tests, with a README beside them.",
  ],
  ["How do I pin package versions?", "Run pip freeze and save the result in requirements.txt."],
  ["Should I commit .venv to git?", "No. Add it to .gitignore and commit requirements.txt."],
  ["How do I run the tests?", "Install pytest and run pytest in the project folder."],
];

const POLICY = [
  "Account setup requires a verified email address.",
  "The standard refund window is 14 days from the purchase.",
  "Subscription cancellations take effect at the end of the billing cycle.",
  "Support answers email within two working days.",
];
const RELEASE = [
  "Version 4.2 stops supporting the old encryption keys. Rotate them before updating.",
  "Session cookies expire after 30 minutes without activity.",
  "Version 4.1 added dark mode and faster search.",
  "Backups run every night at 2 am and are kept for 30 days.",
];

const VECTORS = [
  { name: "Reset your password", v: [0.95, 0.4] },
  { name: "Change login email", v: [1.7, 1.05] },
  { name: "Track an order", v: [0.35, 0.9] },
  { name: "Refund policy", v: [0.5, 1.9] },
  { name: "Holiday recipes", v: [-0.8, 0.5] },
];

function Retrieved({
  docs,
  hits,
  used,
}: {
  docs: string[];
  hits: { i: number; score: number }[];
  used: number[];
}) {
  return (
    <ul className="space-y-1.5 text-xs">
      {hits.map(({ i, score }) => (
        <li
          key={i}
          className={`rounded border p-2 ${used.includes(i) ? "border-[#257de0] bg-[#eef5fe]" : "border-[#ddd]"}`}
        >
          <div className="flex justify-between gap-3">
            <span>{docs[i]}</span>
            <span className="shrink-0 font-mono">
              {fmt(score)} {used.includes(i) ? "used" : ""}
            </span>
          </div>
          <div className="mt-1 h-1 rounded bg-[#eee]">
            <div className="h-1 rounded bg-[#257de0]" style={{ width: `${score * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export const llmLabs: Record<string, Lab> = {
  "llms-w1-2": {
    intro:
      "Train a byte-pair encoder one merge at a time. Each step joins the most frequent pair of neighbouring symbols. This is the real algorithm.",
    controls: [
      {
        key: "corpus",
        label: "Corpus (word:count)",
        type: "text",
        init: "low:5 lower:2 newest:6 widest:3",
        max: 160,
      },
      { key: "merges", label: "Merges", type: "range", min: 0, max: 15, init: 0 },
      {
        key: "word",
        label: "Word to encode",
        type: "text",
        init: "lowest",
        max: 20,
        rows: 1,
        hint: "It does not have to be in the corpus",
      },
    ],
    goals: [
      {
        text: "Merge until 'est</w>' is one token",
        done: (v) =>
          trainBpe(parseCorpus(v.corpus), v.merges).learned.some(
            (p) => p.replace(" ", "") === "est</w>",
          ),
      },
      {
        text: "Encode the unseen word 'lowest' with 2 tokens",
        done: (v) =>
          v.word.trim().toLowerCase() === "lowest" &&
          trainBpe(parseCorpus(v.corpus), v.merges).learned.reduce(mergePair, [..."lowest", "</w>"])
            .length <= 2,
      },
    ],
    render: (v) => {
      const start = parseCorpus(v.corpus);
      const { vocab, learned } = trainBpe(start, v.merges);
      const next = pairCounts(vocab).slice(0, 8);
      const bars = [...next].reverse(); // the first bar is drawn at the bottom
      const word = (v.word as string).trim().toLowerCase().replace(/\s/g, "").slice(0, 20);
      const encoded = learned.reduce(mergePair, [...word, "</w>"]);
      return {
        view: (
          <Stack>
            <Panel title="Corpus as tokens">
              <div className="space-y-1">
                {vocab.map((w, i) => (
                  <div key={i} className="flex flex-wrap items-center gap-1">
                    <span className="w-8 text-right font-mono text-xs text-[#666]">{w.count}×</span>
                    {w.symbols.map((s, j) => (
                      <Token key={j} tone={j}>
                        {s}
                      </Token>
                    ))}
                  </div>
                ))}
                {!vocab.length && (
                  <p className="text-xs">Type some words, for example low:5 lower:2</p>
                )}
              </div>
            </Panel>
            <div className="grid gap-3 sm:grid-cols-2">
              <Panel title="Most frequent pairs now">
                {next.length ? (
                  <Bars
                    cats={bars.map(([p]) => p.replace(" ", " + "))}
                    series={[{ name: "Count", values: bars.map(([, c]) => c) }]}
                    horizontal
                    labels
                    w={340}
                    h={230}
                  />
                ) : (
                  <p className="text-xs">Every word is one token. Nothing is left to merge.</p>
                )}
              </Panel>
              <Panel title={`Merges learned (${learned.length})`}>
                <ol className="list-decimal space-y-0.5 pl-6 font-mono text-xs">
                  {learned.map((p, i) => (
                    <li key={i}>{`${p.replace(" ", " + ")} → ${p.replace(" ", "")}`}</li>
                  ))}
                </ol>
              </Panel>
            </div>
            <Panel title={`"${word}" becomes ${encoded.length} tokens`}>
              <div className="flex flex-wrap gap-1">
                {encoded.map((s, i) => (
                  <Token key={i} tone={i}>
                    {s}
                  </Token>
                ))}
              </div>
            </Panel>
          </Stack>
        ),
        note: next.length
          ? `Next merge: "${next[0][0].replace(" ", '" + "')}", which appears ${next[0][1]} times. A word the encoder has never seen still works, because it falls back to smaller pieces.`
          : "Fully merged: each corpus word is a single token, but new words still split into pieces.",
        code: `from collections import Counter\n\nvocab = {${start.map((w) => `${str(w.symbols.join(" "))}: ${w.count}`).join(", ")}}\nmerges = []\nfor _ in range(${v.merges}):\n    pairs = Counter()\n    for word, freq in vocab.items():\n        s = word.split()\n        for pair in zip(s, s[1:]):\n            pairs[pair] += freq\n    if not pairs:\n        break\n    best = max(pairs, key=pairs.get)\n    merges.append(best)\n    merged = {}\n    for word, freq in vocab.items():\n        s, out, i = word.split(), [], 0\n        while i < len(s):\n            if tuple(s[i:i + 2]) == best:\n                out.append("".join(best)); i += 2\n            else:\n                out.append(s[i]); i += 1\n        merged[" ".join(out)] = freq\n    vocab = merged\nprint(merges)\nprint(vocab)`,
      };
    },
  },

  "llms-w1-4": {
    intro:
      "A transformer reads all tokens at once, so it adds a pattern of sines and cosines to tell positions apart. Each row below is one position's fingerprint.",
    controls: [
      { key: "len", label: "Sequence length", type: "range", min: 4, max: 40, init: 16 },
      { key: "d", label: "d_model", type: "range", min: 8, max: 64, step: 8, init: 32 },
      { key: "pos", label: "Compare position", type: "range", min: 0, max: 39, init: 0 },
    ],
    goals: [
      {
        text: "Compare a position in the middle: similarity falls off on both sides",
        done: (v) => v.pos >= 5 && v.pos < v.len - 4,
      },
      {
        text: "Use 64 dimensions and see the right-hand columns barely change",
        done: (v) => v.d === 64,
      },
    ],
    render: (v) => {
      const pos = Math.min(v.pos, v.len - 1);
      const pe = range(v.len).map((p) => range(v.d).map((i) => positional(p, i, v.d)));
      return {
        view: (
          <Stack>
            <Heat
              title="Positional encoding"
              rows={range(v.len).map((p) => (v.len <= 20 || p % 5 === 0 ? `pos ${p}` : ""))}
              cols={range(v.d).map(String)}
              values={pe}
              map="coolwarm"
              lo={-1}
              hi={1}
              focusRow={pos}
              barLabel="value from -1 to 1. Columns are dimensions"
            />
            <Lines
              title={`Similarity (dot product) with position ${pos}`}
              xs={range(v.len)}
              series={[{ name: "Similarity", values: pe.map((r) => dot(r, pe[pos])), marker: "o" }]}
              xLabel="Position"
              yLabel="Dot product"
              h={230}
            />
          </Stack>
        ),
        note: `Left columns change quickly from row to row, right columns slowly, like the seconds and hours of a clock. Position ${pos} is most similar to itself (${fmt(v.d / 2, 0)} = d_model / 2) and to its neighbours.`,
        code: `import numpy as np\nimport matplotlib.pyplot as plt\n\ndef positional_encoding(seq_len, d_model):\n    pos = np.arange(seq_len)[:, None]\n    div = np.exp(np.arange(0, d_model, 2) * -(np.log(10000.0) / d_model))\n    pe = np.zeros((seq_len, d_model))\n    pe[:, 0::2] = np.sin(pos * div)\n    pe[:, 1::2] = np.cos(pos * div)\n    return pe\n\npe = positional_encoding(${v.len}, ${v.d})\nprint(np.round(pe @ pe[${pos}], 2))   # similarity with position ${pos}\nplt.imshow(pe, cmap="coolwarm", vmin=-1, vmax=1, aspect="auto")\nplt.show()`,
      };
    },
  },

  "llms-w1-5": {
    intro:
      "Compute self-attention for a short sentence. What does the word 'it' look at? The word vectors are made by hand so the result is easy to follow; a real model learns them.",
    controls: [
      {
        key: "s",
        label: "Sentence",
        type: "select",
        init: Object.keys(SENTENCES)[0],
        options: Object.keys(SENTENCES),
      },
      { key: "i", label: "Focus on word number", type: "range", min: 1, max: 7, init: 1 },
      { key: "scale", label: "Divide by √d_k", type: "toggle", init: true },
      {
        key: "causal",
        label: "Causal mask",
        type: "toggle",
        init: false,
        hint: "Hides later words, as GPT-style models do",
      },
    ],
    goals: [
      { text: "Focus on 'it' and see which noun it attends to", done: (v) => v.i === 6 },
      { text: "Turn off the scaling and see the weights sharpen", done: (v) => !v.scale },
      {
        text: "Apply the causal mask: which words can the first word still see?",
        done: (v) => v.causal,
      },
    ],
    render: (v) => {
      const { words, x } = SENTENCES[v.s];
      const w = attention(x, v.scale, v.causal);
      const row = w[v.i - 1];
      const others = row
        .map((p, j) => ({ p, j }))
        .filter((o) => o.j !== v.i - 1 && o.p > 0)
        .sort((a, b) => b.p - a.p);
      return {
        view: (
          <Stack>
            <Panel title={`How much "${words[v.i - 1]}" attends to each word`}>
              <div className="flex flex-wrap gap-1.5">
                {words.map((word, j) => (
                  <span
                    key={j}
                    className="rounded border border-[#9dc8f7] px-2 py-1 text-center"
                    style={{
                      background: `rgba(37,125,224,${Math.min(0.6, row[j])})`,
                      outline: j === v.i - 1 ? `2px solid ${INK}` : undefined,
                    }}
                  >
                    {word}
                    <span className="block font-mono text-[11px]">{fmt(row[j] * 100, 0)}%</span>
                  </span>
                ))}
              </div>
            </Panel>
            <Heat
              title="Attention weights (each row adds up to 1)"
              rows={words}
              cols={words}
              values={w}
              map="Blues"
              lo={0}
              hi={Math.max(...w.flat())}
              annot
              focusRow={v.i - 1}
              hide={v.causal ? (r, c) => c > r : undefined}
            />
          </Stack>
        ),
        note: `${others.length ? `Besides itself, "${words[v.i - 1]}" attends most to "${words[others[0].j]}" (${fmt(others[0].p * 100, 0)}%).` : `With the mask, "${words[v.i - 1]}" can only see itself.`} ${v.scale ? "Dividing by √d_k keeps the softmax from picking a single winner too early." : "Without scaling the largest score dominates, and gradients through the softmax get very small."}`,
        code: `import numpy as np\n\nwords = ${JSON.stringify(words)}\nX = np.array([\n${x.map((r) => `    [${r.join(", ")}],`).join("\n")}\n])\nQ = K = V = X   # a real model multiplies X by learned matrices first\n\nscores = Q @ K.T${v.scale ? " / np.sqrt(K.shape[-1])" : ""}\n${v.causal ? "scores[np.triu_indices(len(words), k=1)] = -np.inf\n" : ""}weights = np.exp(scores - scores.max(axis=-1, keepdims=True))\nweights /= weights.sum(axis=-1, keepdims=True)\noutput = weights @ V\nprint(dict(zip(words, np.round(weights[${v.i - 1}], 2))))`,
      };
    },
  },

  "llms-w2-1": {
    intro:
      "Write a zero-shot prompt that a program can rely on. No model is called here: a simple word-counting rule plays the model, so you can study the prompt.",
    controls: [
      {
        key: "review",
        label: "Review",
        type: "text",
        init: "The device build quality is robust, but the charging cable was missing from the box.",
        rows: 4,
      },
      { key: "task", label: "State the allowed labels", type: "toggle", init: false },
      { key: "one", label: "Ask for exactly one word", type: "toggle", init: false },
      { key: "mixed", label: "Allow the label MIXED", type: "toggle", init: false },
    ],
    goals: [
      { text: "Get a reply the program accepts", done: (v) => v.task && v.one },
      { text: "Give a two-sided review a fair label", done: (v) => v.task && v.one && v.mixed },
    ],
    render: (v) => {
      const { good, bad } = sentiment(v.review);
      const labels = ["POSITIVE", "NEGATIVE", ...(v.mixed ? ["MIXED"] : [])];
      const label =
        v.mixed && good.length === bad.length
          ? "MIXED"
          : good.length > bad.length
            ? "POSITIVE"
            : "NEGATIVE";
      const word = v.task ? label : label[0] + label.slice(1).toLowerCase();
      const reply = v.one
        ? word
        : `The overall sentiment of this review seems ${word}${good.length && bad.length ? `, although it mentions both good (${good[0]}) and bad (${bad[0]}) points` : ""}.`;
      const ok = labels.includes(reply);
      const system = [
        "You classify the sentiment of product reviews.",
        v.task && `Allowed labels: ${labels.join(", ")}.`,
        v.one && "Reply with exactly one word.",
      ]
        .filter(Boolean)
        .join(" ");
      return {
        view: (
          <Stack>
            <Panel title="Prompt sent">
              <Text>{`System: ${system}\nUser: ${v.review}`}</Text>
            </Panel>
            <Panel title="Simulated reply">
              <Text>{reply}</Text>
            </Panel>
            <Verdict ok={ok}>
              {ok
                ? `the program found the label ${reply}.`
                : `the program looks for ${labels.join(" or ")} and got ${v.one ? `"${reply}"` : "a sentence"}.`}
            </Verdict>
          </Stack>
        ),
        note: `Words found: ${good.length ? good.join(", ") : "none"} (good); ${bad.length ? bad.join(", ") : "none"} (bad). ${v.mixed ? "" : "With only two labels, a two-sided review is forced into one of them. "}Zero-shot means the prompt holds instructions but no examples.`,
        code: `LABELS = ${JSON.stringify(labels)}\n\ndef build_messages(review):\n    return [\n        {"role": "system", "content": ${str(system)}},\n        {"role": "user", "content": review},\n    ]\n\ndef parse(reply):\n    if reply.strip() not in LABELS:\n        raise ValueError(f"Unexpected reply: {reply!r}")\n    return reply.strip()\n\nprint(build_messages(${str(v.review)}))`,
      };
    },
  },

  "llms-w2-2": {
    intro:
      "Add examples to the prompt one by one. No model is called: a rule copies the label of the example most like your text, which is roughly what few-shot prompts encourage.",
    controls: [
      { key: "k", label: "Examples", type: "range", min: 0, max: 3, init: 0 },
      {
        key: "text",
        label: "Text to classify",
        type: "text",
        init: "The acting was phenomenal but the sound was terrible.",
        rows: 3,
      },
      { key: "sep", label: "Separate examples with ###", type: "toggle", init: true },
    ],
    goals: [
      {
        text: "Add examples until the label becomes 'Mixed'",
        done: (v) =>
          v.k === 3 && sentiment(v.text).good.length > 0 && sentiment(v.text).bad.length > 0,
      },
      {
        text: "Type a review of your own that is only negative",
        done: (v) => v.k >= 2 && !sentiment(v.text).good.length && sentiment(v.text).bad.length > 0,
      },
    ],
    render: (v) => {
      const s = sentiment(v.text);
      const [g, b] = [Math.min(1, s.good.length), Math.min(1, s.bad.length)];
      const shots = EXAMPLES.slice(0, v.k);
      const best = [...shots].sort(
        (p, q) =>
          Math.abs(p.good - g) + Math.abs(p.bad - b) - Math.abs(q.good - g) - Math.abs(q.bad - b),
      )[0];
      const reply = best
        ? best.label
        : g && !b
          ? "It sounds positive overall."
          : b && !g
            ? "This is a negative review."
            : "The reviewer has mixed feelings, I would say.";
      const prompt = `${shots.map((e) => `Text: ${e.text}\nSentiment: ${e.label}\n${v.sep ? "###\n" : ""}`).join("")}Text: ${v.text}\nSentiment:`;
      return {
        view: (
          <Stack>
            <Panel title={`Prompt (about ${about(prompt)} tokens)`}>
              <Text>{prompt}</Text>
            </Panel>
            <Panel title="Simulated reply">
              <Text>{reply}</Text>
            </Panel>
            <Verdict ok={!!best}>
              {best
                ? `the reply copies the format of the examples. Closest example: "${best.text}"`
                : "without examples the model invents its own wording, so labels differ from call to call."}
            </Verdict>
          </Stack>
        ),
        note:
          v.k === 0
            ? "Zero examples: the model must guess your label names."
            : v.k < 3
              ? "The labels now have your format, but 'Mixed' was never shown, so a two-sided review gets the wrong label. Examples should cover every label."
              : "One example per label is a good start. Every example costs tokens in every call.",
        code: `examples = [\n${shots.map((e) => `    (${str(e.text)}, ${str(e.label)}),`).join("\n")}\n]\n\nprompt = ""\nfor text, label in examples:\n    prompt += f"Text: {text}\\nSentiment: {label}\\n${v.sep ? "###\\n" : ""}"\nprompt += "Text: " + ${str(v.text)} + "\\nSentiment:"\nprint(prompt)`,
      };
    },
  },

  "llms-w2-3": {
    intro:
      "Solve the apple puzzle with and without reasoning steps. Then see why asking several times and taking the majority answer helps. The success rates are ones you choose, not measurements.",
    controls: [
      { key: "cot", label: "Let's think step by step", type: "toggle", init: false },
      { key: "step", label: "Reasoning steps shown", type: "range", min: 1, max: 3, init: 1 },
      { key: "boxes", label: "Boxes", type: "range", min: 2, max: 9, init: 3 },
      { key: "each", label: "Apples per box", type: "range", min: 2, max: 9, init: 4 },
      {
        key: "p",
        label: "Chance one answer is right",
        type: "range",
        min: 0.3,
        max: 0.95,
        step: 0.05,
        init: 0.7,
      },
      { key: "n", label: "Answers to vote", type: "range", min: 1, max: 15, step: 2, init: 1 },
    ],
    goals: [
      { text: "Turn on reasoning and show every step", done: (v) => v.cot && v.step === 3 },
      {
        text: "Reach 90% with voting when one answer is right 70% of the time",
        done: (v) => Math.abs(v.p - 0.7) < 0.01 && majority(v.p, v.n) >= 0.9,
      },
      { text: "Find out when voting makes things worse", done: (v) => v.p < 0.5 && v.n > 1 },
    ],
    render: (v) => {
      const total = v.boxes * v.each;
      const problem = `John has ${v.boxes} boxes with ${v.each} apples each. He gives 2 apples to his sister. How many are left?`;
      const steps = [
        `1. ${v.boxes} boxes × ${v.each} apples = ${total} apples.`,
        `2. He gives 2 away: ${total} − 2 = ${total - 2}.`,
        `Answer: ${total - 2}`,
      ];
      const ns = range(8).map((i) => 2 * i + 1);
      return {
        view: (
          <Stack>
            <Panel title="Prompt">
              <Text>{`${problem}\n${v.cot ? "Let's think step by step." : "Answer with a number only."}`}</Text>
            </Panel>
            <Panel title="Simulated reply">
              <Text>{v.cot ? steps.slice(0, v.step).join("\n") : `${total + 2}`}</Text>
            </Panel>
            <Verdict ok={v.cot}>
              {v.cot
                ? "each step is small, and a person can check it."
                : `the right answer is ${total - 2}. The quick guess added instead of subtracting, and nothing shows where it went wrong.`}
            </Verdict>
            <Lines
              title="Chance that the majority is right"
              xs={ns}
              series={[
                { name: "Majority", values: ns.map((n) => 100 * majority(v.p, n)), marker: "o" },
              ]}
              y={[0, 100]}
              xLabel="Number of answers"
              yLabel="Correct (%)"
              h={230}
              digits={0}
            />
          </Stack>
        ),
        note: `One answer is right ${fmt(v.p * 100, 0)}% of the time; the majority of ${v.n} is right ${fmt(100 * majority(v.p, v.n), 0)}% of the time. ${v.p < 0.5 ? "Below 50%, voting makes a wrong answer more certain." : v.p === 0.5 ? "At exactly 50%, voting changes nothing." : "This is called self-consistency. It assumes the answers are independent, and it costs one call per answer."}`,
        code: `from math import comb\n\ndef majority_correct(p, n):\n    return sum(comb(n, k) * p**k * (1 - p)**(n - k) for k in range(n // 2 + 1, n + 1))\n\nprint(round(majority_correct(${v.p}, ${v.n}), 3))\n\nprompt = ${str(problem)} + "\\n${v.cot ? "Let's think step by step." : "Answer with a number only."}"`,
      };
    },
  },

  "llms-w2-4": {
    intro:
      "Models often return almost-valid JSON. Try typical replies, or edit the JSON yourself, and see what the parser and the schema say.",
    controls: [
      {
        key: "preset",
        label: "Model reply",
        type: "select",
        init: "fenced",
        options: [
          ["valid", "Valid JSON"],
          ["fenced", "Wrapped in ```json and chat"],
          ["missing", "Missing a field"],
          ["type", "Wrong types"],
          ["coerced", 'Age as the text "25"'],
          ["negative", "Negative age"],
          ["broken", "Cut off"],
          ["own", "My own (edit below)"],
        ],
      },
      {
        key: "own",
        label: "My own reply",
        type: "text",
        init: '{"name": "Ravi", "age": 30, "skills": ["SQL"]}',
        rows: 4,
        max: 400,
      },
      { key: "strip", label: "Strip ``` fences before parsing", type: "toggle", init: false },
      {
        key: "gt",
        label: "Schema: age must be above 0",
        type: "toggle",
        init: false,
        hint: "Field(gt=0)",
      },
    ],
    goals: [
      { text: "Make the fenced reply parse", done: (v) => v.preset === "fenced" && v.strip },
      { text: "Reject the negative age", done: (v) => v.preset === "negative" && v.gt },
      {
        text: "Write a reply of your own that fails the check",
        done: (v) => v.preset === "own" && !checkProfile(v.own, v.strip, v.gt).ok,
      },
    ],
    render: (v) => {
      const raw = v.preset === "own" ? v.own : REPLIES[v.preset];
      const r = checkProfile(raw, v.strip, v.gt);
      return {
        view: (
          <Stack>
            <Panel title="Model reply">
              <Text>{raw}</Text>
            </Panel>
            <div className="grid gap-3 sm:grid-cols-2">
              <Panel title="1. Parse the JSON">
                <Verdict ok={r.parsed}>
                  {r.parsed
                    ? "valid JSON object."
                    : "json.loads fails, so the program never sees the data."}
                </Verdict>
              </Panel>
              <Panel title="2. Check the schema">
                {r.parsed ? (
                  <ul className="space-y-1 font-mono text-xs">
                    {r.fields.map((f) => (
                      <li key={f.name}>{f.ok ? `✓ ${f.name}` : `✗ ${f.name} (${f.why})`}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-[#666]">Not reached</p>
                )}
              </Panel>
            </div>
          </Stack>
        ),
        note: r.ok
          ? v.preset === "negative"
            ? "This passes, although an age of -5 makes no sense. A description such as 'must be positive' is not checked; Field(gt=0) is."
            : v.preset === "coerced"
              ? 'pydantic turns the text "25" into the number 25 by default. Use strict mode if you do not want that.'
              : "The reply is safe to use. Many APIs also offer a JSON or schema mode that prevents most of these errors."
          : r.parsed
            ? "The JSON is fine but the content is not. A common fix is to send the error message back to the model and ask again."
            : "Ask for JSON only, strip code fences, and allow enough output tokens so the reply is not cut off.",
        code: `import json\nimport re\nfrom pydantic import BaseModel, Field, ValidationError\n\nclass UserProfile(BaseModel):\n    name: str\n    age: int${v.gt ? " = Field(gt=0)" : ""}\n    skills: list[str]\n\nraw = ${str(raw)}\n${v.strip ? 'match = re.search(r"```(?:json)?\\s*(.*?)```", raw, re.S)\nif match:\n    raw = match.group(1)\n' : ""}try:\n    print(UserProfile(**json.loads(raw)))\nexcept (json.JSONDecodeError, ValidationError) as e:\n    print("Rejected:", e)`,
      };
    },
  },

  "llms-w3-1": {
    intro:
      "A chatbot has no memory: the whole conversation is sent again every turn. Limit how many turns you send and see what the bot forgets.",
    controls: [
      { key: "turn", label: "Current turn", type: "range", min: 1, max: 8, init: 1 },
      { key: "keep", label: "Earlier turns sent", type: "range", min: 0, max: 7, init: 7 },
      {
        key: "pin",
        label: "Keep a note of key facts",
        type: "toggle",
        init: false,
        hint: "Adds 'User: Asha, uses Windows' to the system message",
      },
    ],
    goals: [
      { text: "Go to turn 8, where the user asks for their name", done: (v) => v.turn === 8 },
      {
        text: "Send fewer turns until the bot forgets the name",
        done: (v) => v.turn === 8 && v.keep < 7 && !v.pin,
      },
      {
        text: "Send at most 2 turns and still get the name right",
        done: (v) => v.turn === 8 && v.keep <= 2 && v.pin,
      },
    ],
    render: (v) => {
      const system = `You are a helpful programming assistant.${v.pin ? " Known facts: the user is called Asha and uses Windows." : ""}`;
      const users = [...CHAT.map(([u]) => u), "By the way, what is my name?"];
      const cost = (turn: number, keep: number) =>
        about(system) +
        about(users[turn - 1]) +
        CHAT.slice(Math.max(0, turn - 1 - keep), turn - 1).reduce(
          (s, [u, a]) => s + about(u) + about(a),
          0,
        );
      const first = Math.max(0, v.turn - 1 - v.keep);
      const knows = v.pin || first === 0;
      return {
        view: (
          <Stack>
            <Panel title={`Messages sent on turn ${v.turn} (faded ones are left out)`}>
              <div className="max-h-72 space-y-1 overflow-y-auto text-xs">
                <p className="rounded bg-[#eee] px-2 py-1">System: {system}</p>
                {CHAT.slice(0, v.turn - 1).map(([u, a], i) => (
                  <div key={i} className={i < first ? "opacity-35" : ""}>
                    <p className="rounded bg-[#eef5fe] px-2 py-1">User: {u}</p>
                    <p className="mt-0.5 rounded bg-[#f7f7f7] px-2 py-1">Bot: {a}</p>
                  </div>
                ))}
                <p className="rounded border border-[#257de0] bg-[#eef5fe] px-2 py-1 font-semibold">
                  User: {users[v.turn - 1]}
                </p>
              </div>
            </Panel>
            {v.turn === 8 && (
              <Verdict ok={knows}>
                {knows
                  ? "“Your name is Asha.”"
                  : "“I'm sorry, you haven't told me your name.” The message with the name was not sent."}
              </Verdict>
            )}
            <Lines
              title="Tokens sent per turn"
              xs={upto(8)}
              series={[
                { name: "Whole history", values: upto(8).map((t) => cost(t, 7)), color: "#b5b5b5" },
                {
                  name: `Last ${v.keep} turns`,
                  values: upto(8).map((t) => cost(t, v.keep)),
                  color: SERIES[0],
                  marker: "o",
                },
              ]}
              xLabel="Turn"
              yLabel="Tokens (approx.)"
              h={230}
              digits={0}
            />
          </Stack>
        ),
        note: `This turn sends about ${cost(v.turn, v.keep)} tokens. With the whole history the cost grows every turn, until the context window is full. Common fixes: a sliding window, a running summary, or a note of key facts.`,
        code: `SYSTEM = ${str(system)}\nKEEP_TURNS = ${v.keep}\nhistory = []   # user and assistant messages\n\ndef build_messages(user_message):\n    recent = history[-2 * KEEP_TURNS:] if KEEP_TURNS else []\n    return [{"role": "system", "content": SYSTEM}, *recent, {"role": "user", "content": user_message}]\n\ndef save_turn(user_message, reply):\n    history.append({"role": "user", "content": user_message})\n    history.append({"role": "assistant", "content": reply})`,
      };
    },
  },

  "llms-w3-2": {
    intro:
      "Three ways to summarize a document. Make it too long for the model's context window and compare how many calls and tokens each method needs.",
    controls: [
      {
        key: "method",
        label: "Method",
        type: "select",
        init: "stuff",
        options: [
          ["stuff", "Stuffing"],
          ["map", "Map-reduce"],
          ["refine", "Refine"],
        ],
      },
      {
        key: "doc",
        label: "Document tokens",
        type: "range",
        min: 1000,
        max: 60000,
        step: 1000,
        init: 6000,
      },
      {
        key: "chunk",
        label: "Chunk size",
        type: "range",
        min: 500,
        max: 6000,
        step: 500,
        init: 2000,
      },
      {
        key: "window",
        label: "Context window",
        type: "select",
        init: "8000",
        options: [
          ["4000", "4,000 tokens"],
          ["8000", "8,000 tokens"],
          ["32000", "32,000 tokens"],
        ],
      },
    ],
    goals: [
      {
        text: "Make the document too long for stuffing",
        done: (v) =>
          v.method === "stuff" && !summarizePlan("stuff", v.doc, v.chunk, +v.window).fits,
      },
      {
        text: "Summarize a document of 40,000 tokens or more within an 8,000-token window",
        done: (v) =>
          v.window === "8000" &&
          v.doc >= 40000 &&
          summarizePlan(v.method, v.doc, v.chunk, 8000).fits,
      },
      { text: "Find the method that cannot run in parallel", done: (v) => v.method === "refine" },
    ],
    render: (v) => {
      const names: Record<string, string> = {
        stuff: "Stuffing",
        map: "Map-reduce",
        refine: "Refine",
      };
      const plans = Object.fromEntries(
        Object.keys(names).map((m) => [m, summarizePlan(m, v.doc, v.chunk, +v.window)]),
      );
      const p = plans[v.method];
      const boxes = Math.min(p.n, 8);
      const more = p.n > boxes ? ` + ${p.n - boxes} more` : "";
      const arrow = <span className="text-[#888]">→</span>;
      return {
        view: (
          <Stack>
            <Panel title="How the calls run">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {v.method === "stuff" && (
                  <>
                    <Token>whole document, {thousands(v.doc)} tokens</Token>
                    {arrow}
                    <Token tone={2}>summary</Token>
                  </>
                )}
                {v.method === "map" && (
                  <>
                    <span className="flex max-w-[60%] flex-wrap gap-1">
                      {range(boxes).map((i) => (
                        <Token key={i}>chunk {i + 1}</Token>
                      ))}
                      {more}
                    </span>
                    {arrow}
                    <Token tone={1}>{p.n} short summaries, all at once</Token>
                    {arrow}
                    <Token tone={2}>combined summary</Token>
                  </>
                )}
                {v.method === "refine" && (
                  <>
                    {range(boxes).map((i) => (
                      <span key={i} className="flex items-center gap-2">
                        <Token>chunk {i + 1}</Token>
                        {arrow}
                      </span>
                    ))}
                    {more}
                    <Token tone={2}>summary, rewritten {p.n - 1} times</Token>
                  </>
                )}
              </div>
            </Panel>
            <Verdict ok={p.fits}>
              {p.fits
                ? `the largest call uses ${thousands(p.largest)} of ${thousands(+v.window)} tokens.`
                : `one call needs ${thousands(p.largest)} tokens, more than the window of ${thousands(+v.window)}.`}
            </Verdict>
            <Panel title="Comparison">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#ddd]">
                    <th className="py-1">Method</th>
                    <th>Calls</th>
                    <th>Rounds, one after another</th>
                    <th>Input tokens</th>
                    <th>Fits</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.keys(names).map((m) => (
                    <tr
                      key={m}
                      className={`border-b border-[#eee] ${m === v.method ? "bg-[#eef5fe] font-semibold" : ""}`}
                    >
                      <td className="py-1">{names[m]}</td>
                      <td>{plans[m].calls}</td>
                      <td>{plans[m].rounds}</td>
                      <td>{thousands(plans[m].tokens)}</td>
                      <td>{plans[m].fits ? "Yes" : "No"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Panel>
          </Stack>
        ),
        note: {
          stuff:
            "Stuffing is the simplest and cheapest, and the model sees everything at once. Use it whenever the document fits.",
          map: "The chunk calls run at the same time, so long documents stay fast. Links between chunks can get lost.",
          refine:
            "Each call rewrites the summary with the next chunk. It keeps the story together but takes as many rounds as there are chunks.",
        }[v.method as "stuff"],
        code: `import math\n\nDOC, CHUNK, WINDOW = ${v.doc}, ${v.chunk}, ${v.window}\nPROMPT, SUMMARY = ${PROMPT}, ${SUMMARY}   # tokens assumed for instructions and each summary\n\nn = math.ceil(DOC / CHUNK)\nprint("chunks:", n)\nprint("stuffing fits:", DOC + PROMPT + SUMMARY <= WINDOW)\nprint("refine: calls", n, "input tokens", DOC + n * PROMPT + (n - 1) * SUMMARY)`,
      };
    },
  },

  "llms-w3-3": {
    intro:
      "Answer questions from a document only. The search is a real TF-IDF search; the answer is simply the best passage, standing in for a model.",
    controls: [
      {
        key: "q",
        label: "Question",
        type: "text",
        init: "What is the time limit for a refund?",
        rows: 2,
      },
      { key: "k", label: "Passages in the prompt", type: "range", min: 1, max: 4, init: 1 },
      { key: "ground", label: "Tell the model to say 'Not Found'", type: "toggle", init: false },
    ],
    goals: [
      {
        text: "Ask something the document does not cover, such as the CEO's name",
        done: (v) => v.q.trim().length > 5 && search(v.q, POLICY)[0].score === 0,
      },
      {
        text: "Make the system admit that it does not know",
        done: (v) => v.ground && v.q.trim().length > 5 && search(v.q, POLICY)[0].score === 0,
      },
    ],
    render: (v) => {
      const hits = search(v.q, POLICY);
      const used = hits
        .slice(0, v.k)
        .filter((h) => h.score > 0)
        .map((h) => h.i);
      const rule = v.ground
        ? "Use only the context. If the answer is not there, say 'Not Found'."
        : "Answer the question.";
      const prompt = `${rule}\n\nContext:\n${used.map((i) => `- ${POLICY[i]}`).join("\n") || "(nothing found)"}\n\nQuestion: ${v.q}`;
      const answer = used.length
        ? POLICY[used[0]]
        : v.ground
          ? "Not Found"
          : "(a confident, made-up answer)";
      return {
        view: (
          <Stack>
            <Panel title="Document, best match first (similarity 0 to 1)">
              <Retrieved docs={POLICY} hits={hits} used={used} />
            </Panel>
            <Panel title="Prompt">
              <Text>{prompt}</Text>
            </Panel>
            <Panel title="Simulated answer">
              <Verdict ok={used.length > 0 || v.ground}>{answer}</Verdict>
            </Panel>
          </Stack>
        ),
        note: used.length
          ? "The answer can be checked against the passage it came from. That is the point of grounding."
          : v.ground
            ? "No passage shares a word with the question, and the instruction gives the model a way out."
            : "Nothing relevant was found, but the prompt still demands an answer. This is how hallucinations get into products.",
        code: `from sklearn.feature_extraction.text import TfidfVectorizer\n\ndocs = [\n${POLICY.map((d) => `    ${str(d)},`).join("\n")}\n]\nquestion = ${str(v.q)}\n\nvec = TfidfVectorizer(stop_words="english")\nscores = (vec.fit_transform(docs) @ vec.transform([question]).T).toarray().ravel()\nbest = [i for i in scores.argsort()[::-1][:${v.k}] if scores[i] > 0]\ncontext = "\\n".join("- " + docs[i] for i in best)\nprint(${str(rule)} + f"\\n\\nContext:\\n{context}\\n\\nQuestion: {question}")`,
      };
    },
  },

  "llms-w4-1": {
    intro:
      "Before text can be searched it is cut into chunks and each chunk becomes a vector. This toy embedding counts words in buckets; real models learn the meaning, but the steps are the same.",
    controls: [
      {
        key: "text",
        label: "Text",
        type: "text",
        rows: 6,
        max: 600,
        init: "Refunds are paid within 14 days. Send the item back in its original box. Shipping costs are not refunded. Gift cards cannot be returned. For broken items, contact support and attach a photo.",
      },
      {
        key: "size",
        label: "Chunk size",
        type: "range",
        min: 4,
        max: 30,
        init: 12,
        unit: " words",
      },
      { key: "overlap", label: "Overlap", type: "range", min: 0, max: 10, init: 0, unit: " words" },
      { key: "dims", label: "Dimensions", type: "range", min: 4, max: 32, step: 4, init: 8 },
    ],
    goals: [
      {
        text: "Add an overlap of 3 words or more so sentences are not cut without context",
        done: (v) => v.overlap >= 3 && v.overlap < v.size,
      },
      {
        text: "Raise the dimensions to 24 or more so different words rarely share a bucket",
        done: (v) => v.dims >= 24,
      },
    ],
    render: (v) => {
      const overlap = Math.min(v.overlap, v.size - 1);
      const chunks = chunkWords(v.text, v.size, overlap);
      const vecs = chunks.map((c) => hashEmbedding(c.words.join(" "), v.dims));
      const words = chunks.reduce((s, c) => s + c.words.length, 0);
      const total = v.text.split(/\s+/).filter(Boolean).length;
      return {
        view: chunks.length ? (
          <Stack>
            <Panel title={`${chunks.length} chunks (repeated words are orange)`}>
              <ol className="space-y-1.5 text-xs">
                {chunks.map((c, i) => (
                  <li key={i} className="rounded border border-[#ddd] p-2">
                    <strong>{i + 1}.</strong>{" "}
                    {i > 0 && overlap > 0 && (
                      <span className="rounded bg-[#fdeee5] px-0.5">
                        {c.words.slice(0, overlap).join(" ")}
                      </span>
                    )}{" "}
                    {c.words.slice(i > 0 ? overlap : 0).join(" ")}
                  </li>
                ))}
              </ol>
            </Panel>
            <Heat
              title="One vector per chunk (length 1)"
              rows={chunks.map((_, i) => `chunk ${i + 1}`)}
              cols={range(v.dims).map(String)}
              values={vecs}
              map="Blues"
              lo={0}
              hi={1}
              barLabel="value. Columns are dimensions"
            />
          </Stack>
        ) : (
          <p>Type some text.</p>
        ),
        note: `${total} words became ${words} stored words. ${overlap ? "Overlap repeats words so a sentence on the border is whole in at least one chunk, at the price of more storage." : "Without overlap, a sentence cut in two may match no search well."} Real embeddings have several hundred dimensions or more.`,
        code: `import numpy as np\n\ntext = ${str(v.text)}\nSIZE, OVERLAP, DIMS = ${v.size}, ${overlap}, ${v.dims}\n\nwords = text.split()\nchunks = []\nfor start in range(0, len(words), SIZE - OVERLAP):\n    chunks.append(" ".join(words[start:start + SIZE]))\n    if start + SIZE >= len(words):\n        break\n\ndef embed(chunk):   # toy version: count words in hashed buckets\n    v = np.zeros(DIMS)\n    for w in chunk.lower().split():\n        v[sum(ord(c) * 31**i for i, c in enumerate(w)) % DIMS] += 1\n    return v / np.linalg.norm(v)\n\nfor c in chunks:\n    print(np.round(embed(c), 2), c)`,
      };
    },
  },

  "llms-w4-2": {
    intro:
      "Texts as arrows in two dimensions. Turn the query and see which documents rank first under different measures.",
    controls: [
      {
        key: "angle",
        label: "Query direction",
        type: "range",
        min: 0,
        max: 180,
        step: 5,
        init: 25,
        unit: "°",
      },
      {
        key: "metric",
        label: "Similarity",
        type: "select",
        init: "cosine",
        options: [
          ["cosine", "Cosine (direction only)"],
          ["dot", "Dot product (direction and length)"],
          ["euclid", "Euclidean distance"],
        ],
      },
      { key: "k", label: "top_k", type: "range", min: 1, max: 5, init: 2 },
    ],
    goals: [
      {
        text: "Turn the query so 'Refund policy' ranks first with cosine",
        done: (v) => v.metric === "cosine" && rank(v)[0].name === "Refund policy",
      },
      {
        text: "Find an angle where dot product and cosine disagree about the best match",
        done: (v) =>
          v.metric === "dot" && rank(v)[0].name !== rank({ ...v, metric: "cosine" })[0].name,
      },
    ],
    render: (v) => {
      const q = queryAt(v.angle);
      const order = rank(v);
      const top = order.slice(0, v.k).map((d) => d.name);
      const name = { cosine: "Cosine", dot: "Dot product", euclid: "Distance" }[v.metric as "dot"];
      return {
        view: (
          <Stack>
            <Plot
              x={[-1.35, 2.75]}
              y={[-0.1, 2.15]}
              xLabel="Dimension 1"
              yLabel="Dimension 2"
              h={360}
            >
              {(sx, sy) => (
                <>
                  {VECTORS.map((d) => {
                    const on = top.includes(d.name);
                    return (
                      <g key={d.name}>
                        <line
                          x1={sx(0)}
                          y1={sy(0)}
                          x2={sx(d.v[0])}
                          y2={sy(d.v[1])}
                          stroke={on ? SERIES[0] : "#bbb"}
                          strokeWidth={on ? 3 : 2}
                        />
                        <circle
                          cx={sx(d.v[0])}
                          cy={sy(d.v[1])}
                          r="5"
                          fill={on ? SERIES[0] : "#bbb"}
                        />
                        <text
                          x={sx(d.v[0]) + 9}
                          y={sy(d.v[1]) + 4}
                          fill={on ? INK : INK2}
                          fontWeight={on ? 600 : 400}
                        >
                          {d.name}
                        </text>
                      </g>
                    );
                  })}
                  <line
                    x1={sx(0)}
                    y1={sy(0)}
                    x2={sx(q[0])}
                    y2={sy(q[1])}
                    stroke={SERIES[1]}
                    strokeWidth="3.5"
                    strokeDasharray="7 4"
                  />
                  <circle cx={sx(q[0])} cy={sy(q[1])} r="6" fill={SERIES[1]} />
                  <text
                    x={sx(q[0])}
                    y={sy(q[1]) - 10}
                    textAnchor="middle"
                    fill={INK}
                    fontWeight="700"
                  >
                    query
                  </text>
                </>
              )}
            </Plot>
            <ol className="space-y-1 text-xs">
              {order.map((d, i) => (
                <li
                  key={d.name}
                  className={`flex justify-between rounded border px-2 py-1 ${i < v.k ? "border-[#257de0] bg-[#eef5fe]" : "border-[#ddd] text-[#666]"}`}
                >
                  <span>
                    {i + 1}. {d.name}
                  </span>
                  <span className="font-mono">
                    {name} {fmt(d.score, 3)}
                  </span>
                </li>
              ))}
            </ol>
          </Stack>
        ),
        note: {
          cosine:
            "Cosine ignores length, so a long document gets no bonus. It is the usual choice for text.",
          dot: "Longer arrows score higher even when they point slightly away. If all vectors have length 1, dot product and cosine give the same ranking.",
          euclid:
            "Distance between the tips: smaller is better. A long arrow in the right direction can still be far away.",
        }[v.metric as "dot"],
        code: `import numpy as np\n\nnames = ${JSON.stringify(VECTORS.map((d) => d.name))}\ndocs = np.array(${JSON.stringify(VECTORS.map((d) => d.v))})\nangle = np.radians(${v.angle})\nq = np.array([np.cos(angle), np.sin(angle)])\n\nscores = ${{ cosine: "docs @ q / (np.linalg.norm(docs, axis=1) * np.linalg.norm(q))", dot: "docs @ q", euclid: "np.linalg.norm(docs - q, axis=1)" }[v.metric as "dot"]}\norder = np.argsort(scores)${v.metric === "euclid" ? "" : "[::-1]"}[:${v.k}]\nfor i in order:\n    print(names[i], round(float(scores[i]), 3))`,
      };
    },
  },

  "llms-w4-3": {
    intro:
      "Walk through retrieval-augmented generation: search the notes, put the best ones in the prompt, then answer. The search is real TF-IDF; the answer is the best passage, standing in for a model.",
    controls: [
      { key: "step", label: "Pipeline step", type: "range", min: 1, max: 4, init: 1 },
      {
        key: "q",
        label: "Question",
        type: "text",
        init: "What happens to encryption keys in version 4.2?",
        rows: 2,
      },
      { key: "k", label: "top_k", type: "range", min: 1, max: 4, init: 1 },
      {
        key: "min",
        label: "Minimum score",
        type: "range",
        min: 0,
        max: 0.6,
        step: 0.05,
        init: 0.1,
      },
    ],
    goals: [
      { text: "Run the pipeline to the answer", done: (v) => v.step === 4 },
      {
        text: "Set the minimum score so high that a good passage is lost",
        done: (v) => search(v.q, RELEASE)[0].score > 0 && search(v.q, RELEASE)[0].score < v.min,
      },
      {
        text: "Let an irrelevant passage into the prompt",
        done: (v) =>
          v.min <= 0.1 &&
          v.k >= 2 &&
          search(v.q, RELEASE)
            .slice(0, v.k)
            .filter((h) => h.score > v.min).length >= 2,
      },
    ],
    render: (v) => {
      const hits = search(v.q, RELEASE);
      const used = hits
        .slice(0, v.k)
        .filter((h) => h.score > 0 && h.score >= v.min)
        .map((h) => h.i);
      const prompt = `Answer using only the context. If it is not there, say 'Not Found'.\n\nContext:\n${used.map((i) => `[${i + 1}] ${RELEASE[i]}`).join("\n") || "(empty)"}\n\nQuestion: ${v.q}\nAnswer:`;
      return {
        view: (
          <Stack>
            <ol className="flex flex-wrap gap-1.5 text-xs">
              {["Question", "Retrieve", "Augment", "Generate"].map((s, i) => (
                <li
                  key={s}
                  className={`rounded-full border px-3 py-1 ${i < v.step ? "border-[#257de0] bg-[#eef5fe] font-semibold" : "border-[#ddd] text-[#666]"}`}
                >
                  {i + 1}. {s}
                </li>
              ))}
            </ol>
            <Panel title="1. Question">
              <Text>{v.q}</Text>
            </Panel>
            {v.step >= 2 && (
              <Panel title="2. Retrieve: notes by similarity">
                <Retrieved docs={RELEASE} hits={hits} used={used} />
              </Panel>
            )}
            {v.step >= 3 && (
              <Panel title={`3. Augment: the prompt (about ${about(prompt)} tokens)`}>
                <Text>{prompt}</Text>
              </Panel>
            )}
            {v.step >= 4 && (
              <Panel title="4. Generate: simulated answer">
                <Verdict ok={used.length > 0}>
                  {used.length
                    ? `${RELEASE[used[0]]} [${used[0] + 1}]`
                    : "Not Found. No note passed the minimum score."}
                </Verdict>
              </Panel>
            )}
          </Stack>
        ),
        note: [
          "A model alone knows nothing about your private release notes.",
          `Best score ${fmt(hits[0].score)}. Only notes in the top ${v.k} with a score of at least ${v.min} go on.`,
          used.length > 1
            ? "Extra passages cost tokens and can distract the model. More context is not always better."
            : "The model now sees the facts next to the question.",
          "The number in brackets lets the reader check the source. If retrieval fails, no model can repair it, so test the search first.",
        ][v.step - 1],
        code: `from sklearn.feature_extraction.text import TfidfVectorizer\n\nnotes = [\n${RELEASE.map((d) => `    ${str(d)},`).join("\n")}\n]\nquestion = ${str(v.q)}\n\n# Retrieve\nvec = TfidfVectorizer(stop_words="english")\nscores = (vec.fit_transform(notes) @ vec.transform([question]).T).toarray().ravel()\nhits = [i for i in scores.argsort()[::-1][:${v.k}] if scores[i] > 0 and scores[i] >= ${v.min}]\n\n# Augment\ncontext = "\\n".join(f"[{i + 1}] {notes[i]}" for i in hits)\nprompt = f"Answer using only the context. If it is not there, say 'Not Found'.\\n\\nContext:\\n{context}\\n\\nQuestion: {question}\\nAnswer:"\n\n# Generate: send the prompt to your model here\nprint(prompt)`,
      };
    },
  },

  "llms-w4-4": {
    intro:
      "Should you improve the prompt, add retrieval, or fine-tune? Place your project on the map. The borders are the rule of thumb from this lab's code, not a law.",
    controls: [
      {
        key: "fresh",
        label: "Facts change often",
        type: "range",
        min: 0,
        max: 1,
        step: 0.05,
        init: 0.5,
      },
      {
        key: "custom",
        label: "Needs a special style or format",
        type: "range",
        min: 0,
        max: 1,
        step: 0.05,
        init: 0.5,
      },
      {
        key: "preset",
        label: "Example project",
        type: "select",
        init: "none",
        options: [
          ["none", "Use the sliders"],
          ["news", "News questions"],
          ["legal", "Contract clauses in house style"],
          ["support", "Support bot with brand voice and live prices"],
        ],
      },
    ],
    goals: [
      {
        text: "Find a project that should use prompts and RAG",
        done: (v) => choose(v).name === "Prompting + RAG",
      },
      {
        text: "Find a project that is worth fine-tuning",
        done: (v) => choose(v).name === "Fine-tuning",
      },
    ],
    render: (v) => {
      const { x, y, name } = choose(v);
      const why: Record<string, string> = {
        "Prompting + RAG":
          "Fresh facts belong in a search index you can update at any time. Training them into the weights would be out of date tomorrow.",
        "Fine-tuning":
          "Stable knowledge with a demanding style or format: hundreds of good examples can teach that, for example with LoRA.",
        Hybrid:
          "Both matter, or neither clearly does. Start with prompting, since it is the cheapest to change, and add the other parts when tests show a need.",
      };
      const area = (
        sx: (n: number) => number,
        sy: (n: number) => number,
        x0: number,
        x1: number,
        y0: number,
        y1: number,
        fill: string,
      ) => (
        <rect x={sx(x0)} y={sy(y1)} width={sx(x1) - sx(x0)} height={sy(y0) - sy(y1)} fill={fill} />
      );
      return {
        view: (
          <Plot
            title={`Recommendation: ${name}`}
            x={[0, 1]}
            y={[0, 1]}
            xLabel="How often the facts change"
            yLabel="Need for a special style or format"
            h={360}
            grid="none"
          >
            {(sx, sy) => (
              <>
                {area(sx, sy, 0, 1, 0, 1, "#f1f1f1")}
                {area(sx, sy, 0.7, 1, 0, 0.5, "#cce3fd")}
                {area(sx, sy, 0, 0.4, 0.7, 1, "#fbd9c5")}
                <text x={sx(0.85)} y={sy(0.25)} textAnchor="middle" fill={INK}>
                  Prompting + RAG
                </text>
                <text x={sx(0.2)} y={sy(0.85) + 4} textAnchor="middle" fill={INK}>
                  Fine-tuning
                </text>
                <text x={sx(0.35)} y={sy(0.25)} textAnchor="middle" fill={INK2}>
                  Hybrid
                </text>
                <circle cx={sx(x)} cy={sy(y)} r="9" fill={INK} stroke="#fff" strokeWidth="2.5" />
              </>
            )}
          </Plot>
        ),
        note: why[name],
        code: `def choose(recency, customization):\n    if recency > 0.7 and customization <= 0.5:\n        return "Prompting + RAG"\n    if customization > 0.7 and recency <= 0.4:\n        return "Fine-tuning"\n    return "Hybrid"\n\nprint(choose(${x}, ${y}))`,
      };
    },
  },
};

const PROJECTS: Record<string, [number, number]> = {
  news: [0.95, 0.2],
  legal: [0.15, 0.9],
  support: [0.85, 0.8],
};

function choose(v: Values) {
  const [x, y] = PROJECTS[v.preset] ?? [v.fresh, v.custom];
  const name =
    x > 0.7 && y <= 0.5 ? "Prompting + RAG" : y > 0.7 && x <= 0.4 ? "Fine-tuning" : "Hybrid";
  return { x, y, name };
}

const queryAt = (deg: number) => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];

function rank(v: Values) {
  const q = queryAt(v.angle);
  const score = (d: number[]) =>
    v.metric === "dot"
      ? dot(q, d)
      : v.metric === "euclid"
        ? Math.hypot(q[0] - d[0], q[1] - d[1])
        : cosine(q, d);
  return VECTORS.map((d) => ({ name: d.name, score: score(d.v) })).sort((a, b) =>
    v.metric === "euclid" ? a.score - b.score : b.score - a.score,
  );
}
