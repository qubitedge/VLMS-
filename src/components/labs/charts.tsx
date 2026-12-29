import { useState, type PointerEvent, type ReactNode } from "react";

import {
  boxStats,
  cmap,
  fmt,
  histogram,
  inkOn,
  kde,
  range,
  sum,
  thousands,
  ticks,
  std,
} from "./stats";

// Figures are drawn on white, as Matplotlib draws them. Order checked for colour-blind safety.
export const SERIES = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17"];
export const RED = "#dc3c3d";
export const INK = "#191919";
export const INK2 = "#666666";
const GRID = "#e6e6e6";

type Tick = { at: number; label: string };
export type Scale = (v: number) => number;
export type LegendItem = { name: string; color: string; dash?: string; shape?: "dot" | "line" };

export function Legend({ items }: { items: LegendItem[] }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 px-2 text-xs text-[#444]">
      {items.map((i) => (
        <span key={i.name} className="inline-flex items-center gap-1.5">
          <svg width="16" height="10" aria-hidden>
            {i.dash !== undefined || i.shape === "line" ? (
              <line
                x1="0"
                x2="16"
                y1="5"
                y2="5"
                stroke={i.color}
                strokeWidth="2.5"
                strokeDasharray={i.dash}
              />
            ) : (
              <rect x="3" width="10" height="10" rx={i.shape === "dot" ? 5 : 2} fill={i.color} />
            )}
          </svg>
          {i.name}
        </span>
      ))}
    </div>
  );
}

export function Plot(p: {
  title?: string;
  x: [number, number];
  y: [number, number];
  xLabel?: string;
  yLabel?: string;
  xTicks?: Tick[];
  yTicks?: Tick[];
  w?: number;
  h?: number;
  left?: number;
  grid?: "x" | "y" | "both" | "none";
  legend?: LegendItem[];
  /** Second y axis on the right */
  right?: { domain: [number, number]; label: string };
  /** Given the data x under the pointer, returns the snapped x and the text to show */
  hover?: (x: number) => { at: number; text: string };
  children: (sx: Scale, sy: Scale, sr: Scale) => ReactNode;
}) {
  const [tip, setTip] = useState<{ at: number; text: string } | null>(null);
  const { w = 640, h = 330, grid = "both" } = p;
  const m = {
    l: p.left ?? (p.yLabel ? 58 : 42),
    r: p.right ? 56 : 16,
    t: p.title ? 30 : 12,
    b: p.xLabel ? 46 : 28,
  };
  const make = (d: [number, number], a: number, b: number): Scale => {
    const k = (b - a) / (d[1] - d[0] || 1);
    return (v) => a + (v - d[0]) * k;
  };
  const sx = make(p.x, m.l, w - m.r);
  const sy = make(p.y, h - m.b, m.t);
  const sr = make(p.right?.domain ?? p.y, h - m.b, m.t);
  const auto = (d: [number, number], n: number): Tick[] =>
    ticks(Math.min(...d), Math.max(...d), n).map((at) => ({ at, label: tickText(at) }));
  const xt = p.xTicks ?? auto(p.x, Math.max(3, Math.round(w / 95)));
  const yt = p.yTicks ?? auto(p.y, Math.max(3, Math.round(h / 60)));
  const move = (e: PointerEvent<SVGSVGElement>) => {
    if (!p.hover) return;
    const box = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * w;
    const f = (px - m.l) / (w - m.r - m.l);
    setTip(f < -0.02 || f > 1.02 ? null : p.hover(p.x[0] + f * (p.x[1] - p.x[0])));
  };
  return (
    <figure className="m-0 min-w-0">
      {p.legend && <Legend items={p.legend} />}
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="block w-full"
        role="img"
        aria-label={p.title ?? "Chart"}
        onPointerMove={move}
        onPointerLeave={() => setTip(null)}
        fontSize="12"
      >
        {p.title && (
          <text x={w / 2} y="17" textAnchor="middle" fontWeight="600" fontSize="14" fill={INK}>
            {p.title}
          </text>
        )}
        {(grid === "both" || grid === "y") &&
          yt.map((t) => (
            <line key={t.at} x1={m.l} x2={w - m.r} y1={sy(t.at)} y2={sy(t.at)} stroke={GRID} />
          ))}
        {(grid === "both" || grid === "x") &&
          xt.map((t) => (
            <line key={t.at} y1={m.t} y2={h - m.b} x1={sx(t.at)} x2={sx(t.at)} stroke={GRID} />
          ))}
        {xt.map((t) => (
          <text
            key={`${t.at}${t.label}`}
            x={sx(t.at)}
            y={h - m.b + 16}
            textAnchor="middle"
            fill={INK2}
          >
            {t.label}
          </text>
        ))}
        {yt.map((t) => (
          <text key={`${t.at}${t.label}`} x={m.l - 7} y={sy(t.at) + 4} textAnchor="end" fill={INK2}>
            {t.label}
          </text>
        ))}
        {p.right &&
          ticks(p.right.domain[0], p.right.domain[1], 5).map((t) => (
            <text key={t} x={w - m.r + 7} y={sr(t) + 4} fill={INK2}>
              {tickText(t)}
            </text>
          ))}
        <path
          d={`M${m.l} ${m.t}V${h - m.b}H${w - m.r}${p.right ? `V${m.t}` : ""}`}
          fill="none"
          stroke="#a3a3a3"
        />
        {p.children(sx, sy, sr)}
        {tip && (
          <line
            x1={sx(tip.at)}
            x2={sx(tip.at)}
            y1={m.t}
            y2={h - m.b}
            stroke={INK2}
            strokeDasharray="3 3"
          />
        )}
        {p.xLabel && (
          <text x={(m.l + w - m.r) / 2} y={h - 8} textAnchor="middle" fill={INK}>
            {p.xLabel}
          </text>
        )}
        {p.yLabel && (
          <text
            transform={`translate(14 ${(m.t + h - m.b) / 2}) rotate(-90)`}
            textAnchor="middle"
            fill={INK}
          >
            {p.yLabel}
          </text>
        )}
        {p.right && (
          <text
            transform={`translate(${w - 8} ${(m.t + h - m.b) / 2}) rotate(-90)`}
            textAnchor="middle"
            fill={INK}
          >
            {p.right.label}
          </text>
        )}
      </svg>
      {p.hover && (
        <figcaption className="min-h-5 px-2 text-center font-mono text-xs text-[#444]">
          {tip?.text ?? "Move over the chart to read values"}
        </figcaption>
      )}
    </figure>
  );
}

const tickText = (v: number) =>
  Math.abs(v) >= 10000 ? `${fmt(v / 1000, v % 1000 ? 1 : 0)}k` : String(v);

export const linePath = (pts: [number, number][]) =>
  pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");

export function Marker({
  x,
  y,
  shape = "o",
  color,
  r = 4.5,
}: {
  x: number;
  y: number;
  shape?: string;
  color: string;
  r?: number;
}) {
  const common = { fill: color, stroke: "#fff", strokeWidth: 1.2 };
  if (shape === "s") return <rect x={x - r} y={y - r} width={2 * r} height={2 * r} {...common} />;
  if (shape === "^")
    return <path d={`M${x} ${y - r * 1.2}l${r * 1.2} ${r * 2.2}h${-r * 2.4}z`} {...common} />;
  if (shape === "X")
    return (
      <path
        d={`M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`}
        stroke={color}
        strokeWidth="2.6"
      />
    );
  return <circle cx={x} cy={y} r={r} {...common} />;
}

export type Series = {
  name: string;
  values: (number | null)[];
  color?: string;
  dash?: string;
  width?: number;
  marker?: string;
};

/** Lines over a shared x. Give `labels` for categories, `xs` for numbers. */
export function Lines(p: {
  title?: string;
  labels?: string[];
  xs?: number[];
  series: Series[];
  y?: [number, number];
  xLabel?: string;
  yLabel?: string;
  markEvery?: number;
  maxTicks?: number;
  digits?: number;
  w?: number;
  h?: number;
  noHover?: boolean;
}) {
  const xs = p.xs ?? range(p.labels!.length);
  const all = p.series.flatMap((s) => s.values).filter((v): v is number => v !== null);
  const [lo, hi] = [Math.min(...all), Math.max(...all)];
  const pad = (hi - lo) * 0.08 || 1;
  const every = Math.ceil(xs.length / (p.maxTicks ?? 12));
  const color = (i: number) => p.series[i].color ?? SERIES[i];
  return (
    <Plot
      {...p}
      x={[xs[0], xs[xs.length - 1]]}
      y={p.y ?? [lo - pad, hi + pad]}
      xTicks={
        p.labels &&
        xs
          .filter((_, i) => i % every === 0)
          .map((x) => ({ at: x, label: p.labels![xs.indexOf(x)] }))
      }
      legend={
        p.series.length > 1
          ? p.series.map((s, i) => ({ name: s.name, color: color(i), dash: s.dash ?? "" }))
          : undefined
      }
      hover={
        p.noHover
          ? undefined
          : (x) => {
              const i = xs.reduce(
                (best, v, k) => (Math.abs(v - x) < Math.abs(xs[best] - x) ? k : best),
                0,
              );
              const vals = p.series.map((s) => {
                const v = s.values[i];
                return `${s.name} ${v === null ? "NaN" : fmt(v, p.digits ?? 2)}`;
              });
              return { at: xs[i], text: `${p.labels?.[i] ?? fmt(xs[i])}: ${vals.join(", ")}` };
            }
      }
    >
      {(sx, sy) =>
        p.series.map((s, i) => {
          const pts = s.values.flatMap((v, k): [number, number][] =>
            v === null ? [] : [[sx(xs[k]), sy(v)]],
          );
          return (
            <g key={s.name}>
              <path
                d={linePath(pts)}
                fill="none"
                stroke={color(i)}
                strokeWidth={s.width ?? 2}
                strokeDasharray={s.dash}
                strokeLinejoin="round"
              />
              {s.marker &&
                pts
                  .filter((_, k) => k % (p.markEvery ?? 1) === 0)
                  .map(([x, y], k) => (
                    <Marker key={k} x={x} y={y} shape={s.marker} color={color(i)} />
                  ))}
            </g>
          );
        })
      }
    </Plot>
  );
}

/** Grouped or stacked bars, vertical or horizontal. */
export function Bars(p: {
  title?: string;
  cats: string[];
  series: { name: string; values: number[]; color?: string }[];
  stacked?: boolean;
  horizontal?: boolean;
  width?: number;
  labels?: boolean;
  valueLabel?: string;
  catLabel?: string;
  digits?: number;
  max?: number;
  highlight?: number;
  w?: number;
  h?: number;
}) {
  const totals = p.cats.map((_, c) =>
    p.stacked
      ? sum(p.series.map((s) => s.values[c]))
      : Math.max(...p.series.map((s) => s.values[c])),
  );
  const max = p.max ?? Math.max(...totals) * 1.12;
  const width = p.width ?? 0.7;
  const catTicks = p.cats.map((label, at) => ({ at, label }));
  const catDomain: [number, number] = [-0.5, p.cats.length - 0.5];
  const color = (i: number) => p.series[i].color ?? SERIES[i];
  return (
    <Plot
      title={p.title}
      w={p.w}
      h={p.h}
      x={p.horizontal ? [0, max] : catDomain}
      y={p.horizontal ? catDomain : [0, max]}
      xTicks={p.horizontal ? undefined : catTicks}
      yTicks={p.horizontal ? catTicks : undefined}
      xLabel={p.horizontal ? p.valueLabel : p.catLabel}
      yLabel={p.horizontal ? undefined : p.valueLabel}
      left={p.horizontal ? 12 + 6.6 * Math.max(...p.cats.map((c) => c.length)) : undefined}
      grid={p.horizontal ? "x" : "y"}
      legend={
        p.series.length > 1
          ? p.series.map((s, i) => ({ name: s.name, color: color(i) }))
          : undefined
      }
    >
      {(sx, sy) =>
        p.cats.map((cat, c) => {
          let base = 0;
          return p.series.map((s, i) => {
            const v = s.values[c];
            const bw = p.stacked ? width : width / p.series.length;
            const at = p.stacked ? c - width / 2 : c - width / 2 + i * bw;
            const from = p.stacked ? base : 0;
            base += v;
            const [x, y, bwPx, bhPx] = p.horizontal
              ? [
                  sx(from),
                  Math.min(sy(at), sy(at + bw)),
                  sx(from + v) - sx(from),
                  Math.abs(sy(at + bw) - sy(at)),
                ]
              : [sx(at), sy(from + v), sx(at + bw) - sx(at), sy(from) - sy(from + v)];
            const text = fmt(v, p.digits ?? 0);
            return (
              <g key={s.name}>
                <rect
                  x={x}
                  y={y}
                  width={Math.max(0, bwPx)}
                  height={Math.max(0, bhPx)}
                  rx="2"
                  fill={color(i)}
                  stroke="#fff"
                  opacity={p.highlight !== undefined && p.highlight !== c ? 0.35 : 1}
                >
                  <title>{`${cat}, ${s.name}: ${text}`}</title>
                </rect>
                {p.labels &&
                  (p.horizontal ? (
                    <text
                      x={p.stacked ? x + bwPx / 2 : x + bwPx + 5}
                      y={y + bhPx / 2 + 4}
                      textAnchor={p.stacked ? "middle" : "start"}
                      fill={p.stacked ? inkOn(color(i)) : INK}
                    >
                      {text}
                    </text>
                  ) : (
                    <text
                      x={x + bwPx / 2}
                      y={p.stacked ? y + bhPx / 2 + 4 : y - 5}
                      textAnchor="middle"
                      fill={p.stacked ? inkOn(color(i)) : INK}
                    >
                      {text}
                    </text>
                  ))}
              </g>
            );
          });
        })
      }
    </Plot>
  );
}

/** Overlaid histograms and/or KDE curves. */
export function Hist(p: {
  title?: string;
  sets: { name: string; values: number[]; color?: string }[];
  bins: number;
  show?: "hist" | "kde" | "both";
  density?: boolean;
  alpha?: number;
  adjust?: number;
  xLabel?: string;
  yLabel?: string;
  domain?: [number, number];
  yMax?: number;
  curve?: { name: string; f: (x: number) => number };
  w?: number;
  h?: number;
}) {
  const show = p.show ?? "hist";
  const all = p.sets.flatMap((s) => s.values);
  const [lo, hi] = p.domain ?? [Math.min(...all), Math.max(...all)];
  const pad = show === "hist" ? 0 : (hi - lo) * 0.08;
  const grid = range(121).map((i) => lo - pad + ((hi - lo + 2 * pad) * i) / 120);
  const density = p.density || show === "kde";
  const drawn = p.sets.map((s) => {
    const { counts, width } = histogram(s.values, p.bins, lo, hi);
    const k = density ? 1 / (s.values.length * width) : 1;
    const f = kde(s.values, p.adjust ?? 1);
    return {
      bars: counts.map((c) => c * k),
      curve: grid.map((x) => f(x) * (density ? 1 : s.values.length * width)),
      width,
    };
  });
  const top =
    p.yMax ??
    1.08 *
      Math.max(
        ...drawn.flatMap((d) => [
          ...(show !== "kde" ? d.bars : []),
          ...(show !== "hist" ? d.curve : []),
        ]),
        ...(p.curve ? grid.map(p.curve.f) : []),
      );
  const color = (i: number) => p.sets[i].color ?? SERIES[i];
  const legend: LegendItem[] = p.sets.map((s, i) => ({ name: s.name, color: color(i) }));
  if (p.curve) legend.push({ name: p.curve.name, color: RED, shape: "line" });
  return (
    <Plot
      title={p.title}
      w={p.w}
      h={p.h}
      x={[lo - pad, hi + pad]}
      y={[0, top]}
      xLabel={p.xLabel}
      yLabel={p.yLabel ?? (density ? "Density" : "Count")}
      grid="y"
      legend={legend.length > 1 ? legend : undefined}
    >
      {(sx, sy) => (
        <>
          {drawn.map((d, i) => (
            <g key={p.sets[i].name}>
              {show !== "kde" &&
                d.bars.map((b, k) => (
                  <rect
                    key={k}
                    x={sx(lo + k * d.width)}
                    y={sy(b)}
                    width={sx(lo + d.width) - sx(lo)}
                    height={sy(0) - sy(b)}
                    fill={color(i)}
                    fillOpacity={p.alpha ?? 0.75}
                    stroke="#fff"
                    strokeWidth="0.8"
                  >
                    <title>{`${fmt(lo + k * d.width, 1)} to ${fmt(lo + (k + 1) * d.width, 1)}: ${fmt(b, density ? 4 : 0)}`}</title>
                  </rect>
                ))}
              {show !== "hist" && (
                <path
                  d={linePath(grid.map((x, k) => [sx(x), sy(d.curve[k])]))}
                  fill="none"
                  stroke={color(i)}
                  strokeWidth="2.5"
                />
              )}
            </g>
          ))}
          {p.curve && (
            <path
              d={linePath(grid.map((x) => [sx(x), sy(p.curve!.f(x))]))}
              fill="none"
              stroke={RED}
              strokeWidth="2.5"
            />
          )}
        </>
      )}
    </Plot>
  );
}

/** Box plots, or violins when `violin` is set. */
export function Boxes(p: {
  title?: string;
  groups: { name: string; values: number[] }[];
  whis?: number;
  notch?: boolean;
  fliers?: boolean;
  violin?: boolean;
  inner?: boolean;
  adjust?: number;
  yLabel?: string;
  w?: number;
  h?: number;
}) {
  const all = p.groups.flatMap((g) => g.values);
  const pad =
    (Math.max(...all) - Math.min(...all)) * (p.violin ? 0.1 + 0.16 * (p.adjust ?? 1) : 0.06);
  const y: [number, number] = [Math.min(...all) - pad, Math.max(...all) + pad];
  return (
    <Plot
      title={p.title}
      w={p.w}
      h={p.h}
      x={[-0.5, p.groups.length - 0.5]}
      y={y}
      xTicks={p.groups.map((g, at) => ({ at, label: g.name }))}
      yLabel={p.yLabel}
      grid="y"
    >
      {(sx, sy) =>
        p.groups.map((g, i) => {
          const b = boxStats(g.values, p.whis ?? 1.5);
          const half = (sx(1) - sx(0)) * (p.violin ? 0.05 : 0.24);
          const [c, l, r] = [sx(i), sx(i) - half, sx(i) + half];
          const tip = `${g.name}: median ${fmt(b.med, 1)}, Q1 ${fmt(b.q1, 1)}, Q3 ${fmt(b.q3, 1)}, ${b.out.length} outliers`;
          const f = kde(g.values, p.adjust ?? 1);
          // Stop two bandwidths past the data, as seaborn does (cut=2)
          const cut = 2 * std(g.values, 1) * g.values.length ** -0.2 * (p.adjust ?? 1);
          const [v0, v1] = [Math.min(...g.values) - cut, Math.max(...g.values) + cut];
          const grid = range(61).map((k) => v0 + ((v1 - v0) * k) / 60);
          const dens = grid.map(f);
          const k = ((sx(1) - sx(0)) * 0.4) / Math.max(...dens);
          const ci = (1.57 * b.iqr) / Math.sqrt(g.values.length);
          const n = half * 0.55;
          const box = p.notch
            ? `M${l} ${sy(b.q1)}V${sy(b.med - ci)}L${c - n} ${sy(b.med)}L${l} ${sy(b.med + ci)}V${sy(b.q3)}H${r}V${sy(b.med + ci)}L${c + n} ${sy(b.med)}L${r} ${sy(b.med - ci)}V${sy(b.q1)}Z`
            : `M${l} ${sy(b.q1)}V${sy(b.q3)}H${r}V${sy(b.q1)}Z`;
          const mw = p.notch ? n : half;
          return (
            <g key={g.name}>
              <title>{tip}</title>
              {p.violin && (
                <path
                  d={`${linePath([...grid.map((v, j): [number, number] => [c - dens[j] * k, sy(v)]), ...grid.map((v, j): [number, number] => [c + dens[j] * k, sy(v)]).reverse()])}Z`}
                  fill="#cce3fd"
                  stroke={SERIES[0]}
                  strokeWidth="1.5"
                />
              )}
              {(!p.violin || p.inner) && (
                <>
                  <path
                    d={`M${c} ${sy(b.q3)}V${sy(b.hi)}M${c} ${sy(b.q1)}V${sy(b.lo)}`}
                    stroke={SERIES[0]}
                    strokeWidth="1.5"
                  />
                  {!p.violin && (
                    <path
                      d={`M${c - half / 2} ${sy(b.hi)}h${half}M${c - half / 2} ${sy(b.lo)}h${half}`}
                      stroke={SERIES[0]}
                      strokeWidth="1.5"
                    />
                  )}
                  <path
                    d={box}
                    fill={p.violin ? SERIES[0] : "#cce3fd"}
                    stroke={SERIES[0]}
                    strokeWidth="1.5"
                  />
                  <line
                    x1={c - mw}
                    x2={c + mw}
                    y1={sy(b.med)}
                    y2={sy(b.med)}
                    stroke={p.violin ? "#fff" : RED}
                    strokeWidth="2.5"
                  />
                </>
              )}
              {!p.violin &&
                p.fliers !== false &&
                b.out.map((v, j) => (
                  <circle
                    key={j}
                    cx={c}
                    cy={sy(v)}
                    r="4"
                    fill="#fff"
                    stroke={SERIES[1]}
                    strokeWidth="2"
                  />
                ))}
            </g>
          );
        })
      }
    </Plot>
  );
}

/** Pie or donut. Angles follow Matplotlib: degrees, counter-clockwise from the right. */
export function Pie(p: {
  title?: string;
  parts: { name: string; value: number }[];
  start?: number;
  hole?: number;
  explode?: number;
  digits?: number;
  size?: number;
}) {
  const total = sum(p.parts.map((d) => d.value));
  const [cx, cy, r] = [240, 150, 100];
  let a = ((p.start ?? 0) * Math.PI) / 180;
  const at = (ang: number, rad: number) =>
    `${(cx + rad * Math.cos(ang)).toFixed(2)} ${(cy - rad * Math.sin(ang)).toFixed(2)}`;
  return (
    <figure className="m-0 min-w-0">
      <svg
        viewBox="0 0 480 290"
        className="mx-auto block w-full"
        style={{ maxWidth: p.size ?? 560 }}
        role="img"
        aria-label={p.title ?? "Pie chart"}
        fontSize="12"
      >
        {p.title && (
          <text x={cx} y="17" textAnchor="middle" fontWeight="600" fontSize="14" fill={INK}>
            {p.title}
          </text>
        )}
        {p.parts.map((d, i) => {
          const f = d.value / total;
          const [a0, a1] = [a, a + f * 2 * Math.PI];
          a = a1;
          const mid = (a0 + a1) / 2;
          const off = i === 0 ? (p.explode ?? 0) * r : 0;
          const ri = r * (p.hole ?? 0);
          const big = f > 0.5 ? 1 : 0;
          const label = `${fmt(f * 100, p.digits ?? 1)}%`;
          const right = Math.cos(mid) >= 0;
          return (
            <g key={d.name} transform={`translate(${off * Math.cos(mid)} ${-off * Math.sin(mid)})`}>
              <path
                d={`M${at(a0, ri)}L${at(a0, r)}A${r} ${r} 0 ${big} 0 ${at(a1, r)}L${at(a1, ri)}${ri ? `A${ri} ${ri} 0 ${big} 1 ${at(a0, ri)}` : ""}Z`}
                fill={SERIES[i]}
                stroke="#fff"
                strokeWidth="2"
              >
                <title>{`${d.name}: ${label}`}</title>
              </path>
              <text
                x={cx + 112 * Math.cos(mid)}
                y={cy - 112 * Math.sin(mid) + 4}
                textAnchor={right ? "start" : "end"}
                fill={INK}
              >
                {d.name} {label}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

/** Annotated matrix with a colour bar. */
export function Heat(p: {
  title?: string;
  rows: string[];
  cols: string[];
  values: number[][];
  map: string;
  lo: number;
  hi: number;
  annot?: boolean;
  hide?: (r: number, c: number) => boolean;
  digits?: number;
  barLabel?: string;
  /** Marks a row and column, for example the selected token */
  focusRow?: number;
}) {
  const left = 14 + 7 * Math.max(...p.rows.map((r) => r.length));
  const cw = Math.min(74, (560 - left) / p.cols.length);
  const ch = Math.min(46, 300 / p.rows.length);
  const top = p.title ? 30 : 8;
  const [w, h] = [left + cw * p.cols.length + 90, top + ch * p.rows.length + 26];
  const bar = left + cw * p.cols.length + 18;
  const every = Math.ceil(26 / cw);
  return (
    <figure className="m-0 min-w-0">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="mx-auto block w-full"
        style={{ maxWidth: Math.max(420, w * 1.1) }}
        role="img"
        aria-label={p.title ?? "Heatmap"}
        fontSize="12"
      >
        {p.title && (
          <text
            x={left + (cw * p.cols.length) / 2}
            y="17"
            textAnchor="middle"
            fontWeight="600"
            fontSize="14"
            fill={INK}
          >
            {p.title}
          </text>
        )}
        {p.rows.map((row, r) => (
          <g key={r}>
            <text
              x={left - 7}
              y={top + ch * (r + 0.5) + 4}
              textAnchor="end"
              fill={r === p.focusRow ? INK : INK2}
              fontWeight={r === p.focusRow ? 700 : 400}
            >
              {row}
            </text>
            {p.cols.map((col, c) => {
              if (p.hide?.(r, c)) return null;
              const v = p.values[r][c];
              const fill = cmap(p.map, (v - p.lo) / (p.hi - p.lo || 1));
              return (
                <g key={c}>
                  <rect
                    x={left + cw * c}
                    y={top + ch * r}
                    width={cw}
                    height={ch}
                    fill={fill}
                    stroke="#fff"
                    strokeWidth={cw > 14 ? 1.5 : 0}
                  >
                    <title>{`${row}, ${col}: ${fmt(v, 3)}`}</title>
                  </rect>
                  {p.annot && (
                    <text
                      x={left + cw * (c + 0.5)}
                      y={top + ch * (r + 0.5) + 4}
                      textAnchor="middle"
                      fill={inkOn(fill)}
                      pointerEvents="none"
                    >
                      {fmt(v, p.digits ?? 2)}
                    </text>
                  )}
                </g>
              );
            })}
            {r === p.focusRow && (
              <rect
                x={left}
                y={top + ch * r}
                width={cw * p.cols.length}
                height={ch}
                fill="none"
                stroke={INK}
                strokeWidth="2"
              />
            )}
          </g>
        ))}
        {p.cols.map((col, c) =>
          c % every ? null : (
            <text key={c} x={left + cw * (c + 0.5)} y={h - 9} textAnchor="middle" fill={INK2}>
              {col}
            </text>
          ),
        )}
        {range(20).map((i) => (
          <rect
            key={i}
            x={bar}
            y={top + ((h - 26 - top) * i) / 20}
            width="12"
            height={(h - 26 - top) / 20 + 0.6}
            fill={cmap(p.map, 1 - i / 19)}
          />
        ))}
        <text x={bar + 17} y={top + 10} fill={INK2}>
          {tickText(Number(fmt(p.hi)))}
        </text>
        <text x={bar + 17} y={h - 27} fill={INK2}>
          {tickText(Number(fmt(p.lo)))}
        </text>
      </svg>
      {p.barLabel && (
        <figcaption className="text-center text-xs text-[#666]">Colour: {p.barLabel}</figcaption>
      )}
    </figure>
  );
}

/** Scatter points; pass `r`, `color` and `shape` per point. */
export function Dots(p: {
  title?: string;
  points: { x: number; y: number; r?: number; color?: string; shape?: string; tip?: string }[];
  x: [number, number];
  y: [number, number];
  xLabel?: string;
  yLabel?: string;
  alpha?: number;
  legend?: LegendItem[];
  w?: number;
  h?: number;
  extra?: (sx: Scale, sy: Scale) => ReactNode;
}) {
  return (
    <Plot
      title={p.title}
      x={p.x}
      y={p.y}
      xLabel={p.xLabel}
      yLabel={p.yLabel}
      legend={p.legend}
      w={p.w}
      h={p.h}
    >
      {(sx, sy) => (
        <>
          {p.points.map((d, i) => (
            <g key={i} opacity={p.alpha ?? 0.8}>
              <title>{d.tip ?? `${fmt(d.x)}, ${fmt(d.y)}`}</title>
              <Marker
                x={sx(d.x)}
                y={sy(d.y)}
                r={d.r}
                color={d.color ?? SERIES[0]}
                shape={d.shape}
              />
            </g>
          ))}
          {p.extra?.(sx, sy)}
        </>
      )}
    </Plot>
  );
}

/** A labelled colour bar for charts that map a value to colour. */
export function ColorBar({
  map,
  lo,
  hi,
  label,
}: {
  map: string;
  lo: string;
  hi: string;
  label: string;
}) {
  return (
    <div className="flex items-center justify-center gap-2 text-xs text-[#444]">
      <span>
        {label}: {lo}
      </span>
      <span
        className="h-2.5 w-40 rounded-sm"
        style={{
          background: `linear-gradient(to right, ${range(9)
            .map((i) => cmap(map, i / 8))
            .join(",")})`,
        }}
      />
      <span>{hi}</span>
    </div>
  );
}

export const money = (v: number) => `$${thousands(v)}`;
