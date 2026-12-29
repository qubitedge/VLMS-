import { CheckCircle2, Circle, Copy, RotateCcw } from "lucide-react";
import { use, useId, useState, type ReactNode } from "react";
import { toast } from "sonner";

export type Control = { key: string; label: string; hint?: string } & (
  | { type: "range"; min: number; max: number; step?: number; init: number; unit?: string }
  | { type: "select"; options: (string | [value: string, label: string])[]; init: string }
  | { type: "toggle"; init: boolean }
  | { type: "text"; init: string; max?: number; rows?: number }
);

// Each lab knows its own control keys, so their types are not worth spelling out
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Values = Record<string, any>;

export type Lab = {
  /** What this simulation lets the student do */
  intro: string;
  controls: Control[];
  goals: { text: string; done: (v: Values) => boolean }[];
  render: (v: Values) => {
    view: ReactNode;
    /** What the current picture shows */
    note: ReactNode;
    code?: string;
    table?: { head: string[]; rows: (string | number)[][] };
  };
};

export const defaults = (lab: Lab): Values =>
  Object.fromEntries(lab.controls.map((c) => [c.key, c.init]));

const groups: [prefix: string, load: () => Promise<Record<string, Lab>>][] = [
  ["llms-", () => import("./llm-labs").then((m) => m.llmLabs)],
  ["dv-pd-", () => import("./pandas-labs").then((m) => m.pandasLabs)],
  ["dv-mpl-", () => import("./matplotlib-labs").then((m) => m.matplotlibLabs)],
  ["dv-sp-", () => import("./seaborn-plotly-labs").then((m) => m.seabornPlotlyLabs)],
];
const loaded = new Map<string, Promise<Record<string, Lab>>>();

export default function LabPlayground({ id }: { id: string }) {
  const group = groups.find(([prefix]) => id.startsWith(prefix))!;
  if (!loaded.has(group[0])) loaded.set(group[0], group[1]());
  const lab = use(loaded.get(group[0])!)[id];
  return lab ? <Playground key={id} lab={lab} /> : null;
}

export function Playground({ lab }: { lab: Lab }) {
  const [values, setValues] = useState(() => defaults(lab));
  const [done, setDone] = useState(() => lab.goals.map(() => false));
  const { view, note, code, table } = lab.render(values);

  const set = (key: string, value: unknown) => {
    const next = { ...values, [key]: value };
    setValues(next);
    setDone(done.map((d, i) => d || lab.goals[i].done(next)));
  };

  return (
    <div className="h-full overflow-y-auto rounded-lg border border-border bg-card p-4 text-sm">
      <p className="mb-4 max-w-3xl text-muted-foreground">{lab.intro}</p>
      <div className="grid gap-5 lg:grid-cols-[250px_minmax(0,1fr)]">
        <div className="space-y-4">
          {lab.controls.map((c) => (
            <Field key={c.key} control={c} value={values[c.key]} onChange={(v) => set(c.key, v)} />
          ))}
          <button
            onClick={() => setValues(defaults(lab))}
            className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-secondary"
          >
            <RotateCcw className="size-3.5" /> Reset
          </button>
          <div className="border-t border-border pt-3">
            <h3 className="mb-2 font-semibold">Try this</h3>
            <ul className="space-y-2" aria-live="polite">
              {lab.goals.map((g, i) => (
                <li key={g.text} className="flex gap-2">
                  {done[i] ? (
                    <CheckCircle2
                      className="mt-0.5 size-4 shrink-0 text-emerald-600"
                      aria-label="Done"
                    />
                  ) : (
                    <Circle
                      className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                      aria-label="Not done yet"
                    />
                  )}
                  <span className={done[i] ? "text-muted-foreground" : ""}>{g.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="min-w-0 space-y-4">
          <div className="rounded-md border border-border bg-white p-3 text-[#191919]">{view}</div>
          <p className="rounded-md bg-secondary/60 px-3 py-2" aria-live="polite">
            {note}
          </p>
          {code && <Code code={code} />}
          {table && (
            <details>
              <summary className="cursor-pointer font-medium">Show the data as a table</summary>
              <div className="mt-2 max-h-72 overflow-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr>
                      {table.head.map((h) => (
                        <th key={h} className="border-b border-border px-2 py-1 font-semibold">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="font-mono">
                    {table.rows.map((r, i) => (
                      <tr key={i}>
                        {r.map((cell, j) => (
                          <td key={j} className="border-b border-border/50 px-2 py-1">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          )}
        </div>
      </div>
    </div>
  );
}

function Code({ code }: { code: string }) {
  const copy = () =>
    navigator.clipboard.writeText(code).then(
      () => toast.success("Code copied"),
      () => toast.error("Could not copy the code"),
    );
  return (
    <div className="overflow-hidden rounded-md bg-[#1e1e1e] text-gray-200">
      <div className="flex items-center justify-between px-3 py-1.5 text-xs text-gray-400">
        <span>Python for this picture (random numbers will differ)</span>
        <button
          onClick={copy}
          className="inline-flex items-center gap-1 rounded px-2 py-1 hover:bg-white/10"
        >
          <Copy className="size-3.5" /> Copy
        </button>
      </div>
      <pre className="overflow-x-auto px-3 pb-3 font-mono text-xs leading-relaxed">{code}</pre>
    </div>
  );
}

function Field({
  control: c,
  value,
  onChange,
}: {
  control: Control;
  value: Values[string];
  onChange: (v: unknown) => void;
}) {
  const id = useId();
  const box = "w-full rounded-md border border-border bg-background px-2 py-1.5";
  if (c.type === "toggle")
    return (
      <label className="flex cursor-pointer items-start gap-2">
        <input
          type="checkbox"
          checked={value}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-0.5 size-4 accent-[#0e7490]"
        />
        <span>
          {c.label}
          {c.hint && <span className="block text-xs text-muted-foreground">{c.hint}</span>}
        </span>
      </label>
    );
  return (
    <div>
      <div className="mb-1 flex justify-between gap-2">
        <label htmlFor={id} className="font-medium">
          {c.label}
        </label>
        {c.type === "range" && (
          <output htmlFor={id} className="font-mono text-xs text-muted-foreground">
            {value}
            {c.unit}
          </output>
        )}
      </div>
      {c.type === "range" && (
        <input
          id={id}
          type="range"
          min={c.min}
          max={c.max}
          step={c.step ?? 1}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full accent-[#0e7490]"
        />
      )}
      {c.type === "select" && (
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={box}>
          {c.options.map((o) => {
            const [v, label] = typeof o === "string" ? [o, o] : o;
            return (
              <option key={v} value={v}>
                {label}
              </option>
            );
          })}
        </select>
      )}
      {c.type === "text" && (
        <textarea
          id={id}
          rows={c.rows ?? 2}
          maxLength={c.max ?? 200}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`${box} font-mono text-xs`}
        />
      )}
      {c.hint && <p className="mt-1 text-xs text-muted-foreground">{c.hint}</p>}
    </div>
  );
}
