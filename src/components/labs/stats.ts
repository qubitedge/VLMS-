// Small numeric helpers for the lab playgrounds. All random data is seeded, so a lab always
// starts from the same picture.

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function normals(seed: number, n: number, mu = 0, sd = 1): number[] {
  const r = rng(seed);
  return range(n).map(
    () => mu + sd * Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()),
  );
}

export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export const sum = (a: number[]) => a.reduce((s, v) => s + v, 0);
export const mean = (a: number[]) => sum(a) / a.length;
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const fmt = (v: number, d = 2) => (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d);
export const thousands = (v: number) => Math.round(v).toLocaleString("en-US");

/** Standard deviation; ddof 0 like NumPy, 1 like pandas. */
export function std(a: number[], ddof = 0) {
  const m = mean(a);
  return Math.sqrt(sum(a.map((v) => (v - m) ** 2)) / (a.length - ddof));
}

/** Linear-interpolated quantile, the default in NumPy and pandas. */
export function quantile(sorted: number[], q: number) {
  const p = (sorted.length - 1) * q;
  const i = Math.floor(p);
  return sorted[i] + (p - i) * ((sorted[i + 1] ?? sorted[i]) - sorted[i]);
}

export function boxStats(values: number[], whis: number) {
  const s = [...values].sort((a, b) => a - b);
  const [q1, med, q3] = [0.25, 0.5, 0.75].map((q) => quantile(s, q));
  const iqr = q3 - q1;
  const inside = s.filter((v) => v >= q1 - whis * iqr && v <= q3 + whis * iqr);
  return {
    q1,
    med,
    q3,
    iqr,
    lo: inside[0],
    hi: inside[inside.length - 1],
    out: s.filter((v) => v < inside[0] || v > inside[inside.length - 1]),
  };
}

export function histogram(values: number[], bins: number, lo: number, hi: number) {
  const counts = new Array<number>(bins).fill(0);
  const w = (hi - lo) / bins;
  for (const v of values)
    if (v >= lo && v <= hi) counts[Math.min(bins - 1, Math.floor((v - lo) / w))]++;
  return { counts, width: w };
}

/** Gaussian KDE. `adjust` multiplies Scott's rule, as bw_adjust does in seaborn. */
export function kde(values: number[], adjust = 1) {
  const h = std(values, 1) * values.length ** -0.2 * adjust;
  return (x: number) =>
    sum(values.map((v) => Math.exp(-0.5 * ((x - v) / h) ** 2))) /
    (values.length * h * Math.sqrt(2 * Math.PI));
}

export function pearson(a: number[], b: number[]) {
  const [ma, mb] = [mean(a), mean(b)];
  return (
    sum(a.map((v, i) => (v - ma) * (b[i] - mb))) /
    Math.sqrt(sum(a.map((v) => (v - ma) ** 2)) * sum(b.map((v) => (v - mb) ** 2)))
  );
}

export function ranks(a: number[]) {
  const order = range(a.length).sort((i, j) => a[i] - a[j]);
  const out = new Array<number>(a.length);
  order.forEach((idx, r) => (out[idx] = r + 1));
  return out;
}

/** Round tick positions covering [lo, hi]. */
export function ticks(lo: number, hi: number, n = 5): number[] {
  const raw = (hi - lo) / n || 1;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw * 0.999)!;
  const first = Math.ceil(lo / step - 1e-9);
  const out: number[] = [];
  for (let i = first; i * step <= hi + step * 1e-6; i++) out.push(Number((i * step).toFixed(10)));
  return out;
}

const STOPS: Record<string, string[]> = {
  Blues: ["#eef5fe", "#b6d5f8", "#6aabf1", "#257de0", "#0e3d7e"],
  viridis: ["#440154", "#414487", "#2a788e", "#22a884", "#7ad151", "#fde725"],
  plasma: ["#0d0887", "#6a00a8", "#b12a90", "#e16462", "#fca636", "#f0f921"],
  magma: ["#000004", "#3b0f70", "#8c2981", "#de4968", "#fe9f6d", "#fcfdbf"],
  coolwarm: ["#3b4cc0", "#8db0fe", "#dddddd", "#f4987a", "#b40426"],
  jet: ["#000080", "#0060ff", "#00ffff", "#7dff7a", "#ffff00", "#ff6000", "#800000"],
};
export const COLORMAPS = Object.keys(STOPS);

/** Colour at t in [0, 1] of a named Matplotlib colormap (linear between a few of its stops). */
export function cmap(name: string, t: number): string {
  const s = STOPS[name];
  const p = clamp(t, 0, 1) * (s.length - 1);
  const i = Math.min(s.length - 2, Math.floor(p));
  const ch = (hex: string, k: number) => parseInt(hex.slice(1 + 2 * k, 3 + 2 * k), 16);
  const rgb = [0, 1, 2].map((k) =>
    Math.round(ch(s[i], k) + (p - i) * (ch(s[i + 1], k) - ch(s[i], k))),
  );
  return `#${rgb.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

/** Black or white, whichever reads better on the given fill. */
export function inkOn(hex: string) {
  const [r, g, b] = [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? "#191919" : "#ffffff";
}
