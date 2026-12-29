import type { Lab } from "./LabPlayground";
import {
  Bars,
  Boxes,
  ColorBar,
  Dots,
  Heat,
  Hist,
  INK,
  INK2,
  Lines,
  linePath,
  Pie,
  Plot,
  RED,
  SERIES,
} from "./charts";
import { cmap, COLORMAPS, fmt, mean, normals, pearson, range, rng, std } from "./stats";

const PY = (b: boolean) => (b ? "True" : "False");
const HEAD = "import numpy as np\nimport matplotlib.pyplot as plt\n\n";
const DASH: Record<string, string | undefined> = {
  "-": undefined,
  "--": "9 5",
  ":": "2 4",
  "-.": "9 4 2 4",
};

const CATS = ["Electronics", "Clothing", "Home", "Books", "Toys"];
const Q1 = [45, 28, 35, 18, 22];
const Q2 = [52, 34, 40, 25, 30];

const BROWSERS = [62.5, 19.2, 6.1, 5.4, 6.8].map((value, i) => ({
  name: ["Chrome", "Safari", "Firefox", "Edge", "Others"][i],
  value,
}));
const SCORES = normals(42, 500, 72, 12);

const STUDENTS = (() => {
  const r = rng(101);
  const noise = normals(102, 120);
  return range(120).map((i) => ({
    hours: 2 + 18 * r(),
    noise: noise[i],
    attendance: 50 + 50 * r(),
    assignments: 2 + Math.floor(10 * r()),
  }));
})();

const scoresAt = (noise: number) => STUDENTS.map((s) => 40 + 2.8 * s.hours + noise * s.noise);
const hoursR = (noise: number) =>
  pearson(
    STUDENTS.map((s) => s.hours),
    scoresAt(noise),
  );

const ALGOS = [
  { name: "Algorithm A", values: normals(41, 100, 45, 8) },
  { name: "Algorithm B", values: normals(47, 100, 52, 12) },
  { name: "Algorithm C", values: normals(43, 100, 38, 5) },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
const SPEND = [12, 15, 18, 22, 28, 35];
const CONV = [320, 410, 520, 680, 890, 1150];

const FEATURES = ["Age", "Income", "Education", "Spending", "CreditScore"];
const CORR = [
  [1.0, 0.65, 0.42, 0.28, 0.55],
  [0.65, 1.0, 0.71, 0.82, 0.68],
  [0.42, 0.71, 1.0, 0.49, 0.51],
  [0.28, 0.82, 0.49, 1.0, 0.45],
  [0.55, 0.68, 0.51, 0.45, 1.0],
];

const ACC_A = [65, 72, 78, 83, 86, 88, 90, 91, 92, 93];
const ACC_B = [58, 64, 71, 75, 80, 84, 85, 87, 88, 89];
const STYLES: Record<
  string,
  { bg: string; axes: string; grid: string; ink: string; colors: [string, string] }
> = {
  default: {
    bg: "#ffffff",
    axes: "#ffffff",
    grid: "none",
    ink: "#191919",
    colors: ["#1f77b4", "#ff7f0e"],
  },
  ggplot: {
    bg: "#ffffff",
    axes: "#e5e5e5",
    grid: "#ffffff",
    ink: "#555555",
    colors: ["#e24a33", "#348abd"],
  },
  dark_background: {
    bg: "#000000",
    axes: "#000000",
    grid: "none",
    ink: "#ffffff",
    colors: ["#8dd3c7", "#feffb3"],
  },
  "seaborn-v0_8-whitegrid": {
    bg: "#ffffff",
    axes: "#ffffff",
    grid: "#cccccc",
    ink: "#262626",
    colors: ["#1f77b4", "#ff7f0e"],
  },
};

export const matplotlibLabs: Record<string, Lab> = {
  "dv-mpl-e1": {
    intro:
      "Style two waves and switch between the pyplot and object-oriented ways of writing the same plot.",
    controls: [
      {
        key: "api",
        label: "Coding style",
        type: "select",
        init: "pyplot",
        options: [
          ["pyplot", "pyplot (plt.plot)"],
          ["oo", "Object-oriented (ax.plot)"],
        ],
      },
      { key: "freq", label: "Frequency", type: "range", min: 0.5, max: 4, step: 0.5, init: 1 },
      {
        key: "ls",
        label: "cos linestyle",
        type: "select",
        init: "-",
        options: [
          ["-", "'-' solid"],
          ["--", "'--' dashed"],
          [":", "':' dotted"],
          ["-.", "'-.' dash-dot"],
        ],
      },
      { key: "lw", label: "linewidth", type: "range", min: 0.5, max: 6, step: 0.5, init: 2 },
      {
        key: "marker",
        label: "Marker",
        type: "select",
        init: "",
        options: [
          ["", "None"],
          ["o", "'o' circle"],
          ["s", "'s' square"],
          ["^", "'^' triangle"],
        ],
      },
      { key: "points", label: "Points in x", type: "range", min: 6, max: 100, step: 2, init: 100 },
    ],
    goals: [
      { text: "Rewrite the plot with fig, ax = plt.subplots()", done: (v) => v.api === "oo" },
      { text: "Make the lines tell apart without colour", done: (v) => v.ls !== "-" },
      {
        text: "Use too few points and watch the wave turn jagged",
        done: (v) => v.points <= 12 && v.freq >= 2,
      },
    ],
    render: (v) => {
      const xs = range(v.points).map((i) => (10 * i) / (v.points - 1));
      const w = v.freq === 1 ? "x" : `${v.freq} * x`;
      const every = Math.max(1, Math.round(v.points / 12));
      const m = v.marker ? `, marker="${v.marker}", markevery=${every}` : "";
      const oo = v.api === "oo";
      const t = oo ? "ax" : "plt";
      const s = oo ? "set_" : "";
      return {
        view: (
          <Lines
            title="Harmonic Waves"
            xs={xs}
            series={[
              {
                name: "sin",
                values: xs.map((x) => Math.sin(v.freq * x)),
                width: v.lw,
                marker: v.marker,
              },
              {
                name: "cos",
                values: xs.map((x) => Math.cos(v.freq * x)),
                width: v.lw,
                marker: v.marker,
                dash: DASH[v.ls],
              },
            ]}
            y={[-1.2, 1.2]}
            markEvery={every}
            xLabel="Time (x)"
            yLabel="Amplitude (y)"
          />
        ),
        note:
          v.points <= 12
            ? "Matplotlib joins points with straight lines. With this few points it cannot draw the curve, so the picture is wrong even though the code is right."
            : oo
              ? "ax names the exact axes being drawn on. That is what you need as soon as a figure has two panels."
              : "plt.* draws on whichever axes was used last. That is fine for one quick plot.",
        code: `${HEAD}x = np.linspace(0, 10, ${v.points})\n${oo ? "fig, ax = plt.subplots(figsize=(8, 4.5))" : "plt.figure(figsize=(8, 4.5))"}\n${t}.plot(x, np.sin(${w}), linewidth=${v.lw}${m}, label="sin")\n${t}.plot(x, np.cos(${w}), linestyle="${v.ls}", linewidth=${v.lw}${m}, label="cos")\n${t}.${s}title("Harmonic Waves")\n${t}.${s}xlabel("Time (x)")\n${t}.${s}ylabel("Amplitude (y)")\n${t}.grid(True, linestyle=":")\n${t}.legend()\nplt.show()`,
      };
    },
  },

  "dv-mpl-e2": {
    intro:
      "Grouped bars need offsets, stacked bars need a starting position. Change the layout and watch the code that places them.",
    controls: [
      {
        key: "mode",
        label: "Layout",
        type: "select",
        init: "grouped",
        options: [
          ["grouped", "Grouped"],
          ["stacked", "Stacked"],
        ],
      },
      { key: "horizontal", label: "Horizontal (barh)", type: "toggle", init: false },
      {
        key: "width",
        label: "Total width per category",
        type: "range",
        min: 0.2,
        max: 1,
        step: 0.05,
        init: 0.7,
      },
      { key: "labels", label: "bar_label", type: "toggle", init: false },
    ],
    goals: [
      {
        text: "Compare Q1 with Q2 inside each category, with values shown",
        done: (v) => v.mode === "grouped" && v.labels,
      },
      {
        text: "Show combined sales as horizontal stacked bars",
        done: (v) => v.mode === "stacked" && v.horizontal,
      },
      {
        text: "Set the width to 1 and see the categories run together",
        done: (v) => v.width === 1,
      },
    ],
    render: (v) => {
      const st = v.mode === "stacked";
      const f = v.horizontal ? "barh" : "bar";
      const size = v.horizontal ? "height" : "width";
      const w = st ? v.width : Number((v.width / 2).toFixed(3));
      const tot = CATS.map((_, i) => Q1[i] + Q2[i]);
      return {
        view: (
          <Bars
            title="Sales by Category ($k)"
            cats={CATS}
            series={[
              { name: "Q1", values: Q1 },
              { name: "Q2", values: Q2 },
            ]}
            stacked={st}
            horizontal={v.horizontal}
            width={v.width}
            labels={v.labels}
            valueLabel="Revenue ($k)"
          />
        ),
        note: st
          ? `Q2 starts where Q1 ends (${v.horizontal ? "left" : "bottom"}=q1). Electronics totals ${tot[0]}k, but comparing Q2 between categories is harder now.`
          : `Each bar is moved half a bar from the tick (x ± ${fmt(w / 2, 3)}). Every category sold more in Q2.${v.width === 1 ? " At full width there is no gap left between categories." : ""}`,
        code: `${HEAD}cats = [${CATS.map((c) => `"${c}"`).join(", ")}]\nq1 = np.array([${Q1.join(", ")}])\nq2 = np.array([${Q2.join(", ")}])\nx = np.arange(len(cats))\nw = ${w}\n\nfig, ax = plt.subplots(figsize=(8, 4.5))\n${
          st
            ? `b1 = ax.${f}(x, q1, ${size}=w, label="Q1")\nb2 = ax.${f}(x, q2, ${size}=w, ${v.horizontal ? "left" : "bottom"}=q1, label="Q2")`
            : `b1 = ax.${f}(x - w/2, q1, ${size}=w, label="Q1")\nb2 = ax.${f}(x + w/2, q2, ${size}=w, label="Q2")`
        }\nax.set_${v.horizontal ? "y" : "x"}ticks(x, cats)${v.labels ? `\nax.bar_label(b1${st ? ', label_type="center"' : ""})\nax.bar_label(b2${st ? ', label_type="center"' : ""})` : ""}\nax.legend()\nplt.show()`,
        table: {
          head: ["Category", "Q1", "Q2", "Total"],
          rows: CATS.map((c, i) => [c, Q1[i], Q2[i], tot[i]]),
        },
      };
    },
  },

  "dv-mpl-e3": {
    intro:
      "Two ways to show a composition: a pie or donut for parts of a whole, and a histogram for how values are spread.",
    controls: [
      {
        key: "kind",
        label: "Chart",
        type: "select",
        init: "pie",
        options: [
          ["pie", "ax.pie"],
          ["hist", "ax.hist"],
        ],
      },
      {
        key: "ring",
        label: "Ring width (pie)",
        type: "range",
        min: 0.2,
        max: 1,
        step: 0.1,
        init: 1,
        hint: "1 is a full pie, less is a donut",
      },
      {
        key: "start",
        label: "startangle (pie)",
        type: "range",
        min: 0,
        max: 350,
        step: 10,
        init: 140,
        unit: "°",
      },
      { key: "bins", label: "bins (hist)", type: "range", min: 4, max: 60, init: 20 },
      {
        key: "density",
        label: "density=True and normal curve (hist)",
        type: "toggle",
        init: false,
      },
    ],
    goals: [
      { text: "Turn the pie into a donut", done: (v) => v.kind === "pie" && v.ring <= 0.5 },
      {
        text: "Lay the normal curve over the histogram",
        done: (v) => v.kind === "hist" && v.density,
      },
    ],
    render: (v) => {
      const pdf = (x: number) =>
        Math.exp(-0.5 * ((x - 72) / 12) ** 2) / (12 * Math.sqrt(2 * Math.PI));
      const lo = Math.floor(Math.min(...SCORES));
      const hi = Math.ceil(Math.max(...SCORES));
      return v.kind === "pie"
        ? {
            view: (
              <Pie
                title="Browser Market Share"
                parts={BROWSERS}
                start={v.start}
                hole={1 - v.ring}
                explode={0.05}
              />
            ),
            note:
              v.ring < 1
                ? "A donut is a pie with wedgeprops width below 1. You read arc length instead of area, and the hole can hold a total."
                : "Chrome is plainly over half. Firefox, Edge and Others are close enough that you need the numbers to rank them.",
            code: `${HEAD}labels = ["Chrome", "Safari", "Firefox", "Edge", "Others"]\nshare = [62.5, 19.2, 6.1, 5.4, 6.8]\n\nfig, ax = plt.subplots()\nax.pie(share, labels=labels, autopct="%1.1f%%", startangle=${v.start},\n       explode=(0.05, 0, 0, 0, 0), pctdistance=${fmt(1 - v.ring / 2, 2)},\n       wedgeprops=dict(width=${v.ring}, edgecolor="white", linewidth=2))\nax.set_title("Browser Market Share")\nplt.show()`,
          }
        : {
            view: (
              <Hist
                title="Exam Scores (500 simulated students)"
                sets={[{ name: "Scores", values: SCORES }]}
                bins={v.bins}
                density={v.density}
                domain={[lo, hi]}
                xLabel="Exam score"
                curve={v.density ? { name: "Normal curve, mean 72, sd 12", f: pdf } : undefined}
              />
            ),
            note: v.density
              ? "With density=True the bar areas add up to 1, so the bars share a scale with the curve. With counts, the curve would sit flat at the bottom."
              : `Each bar counts the scores in a range ${fmt((hi - lo) / v.bins, 1)} wide. ${v.bins > 45 ? "Too many bins: the gaps are chance, not a pattern." : v.bins < 8 ? "Too few bins: the bell shape is lost." : "The bell shape is clear at this width."}`,
            code: `${HEAD}np.random.seed(42)\nscores = np.random.normal(72, 12, 500)\n\nfig, ax = plt.subplots()\ncounts, bins, _ = ax.hist(scores, bins=${v.bins}, density=${PY(v.density)}, edgecolor="white")${v.density ? '\nx = np.linspace(bins[0], bins[-1], 200)\nax.plot(x, np.exp(-0.5 * ((x - 72) / 12) ** 2) / (12 * np.sqrt(2 * np.pi)), color="crimson")' : ""}\nax.set_xlabel("Exam score")\nplt.show()`,
          };
    },
  },

  "dv-mpl-e4": {
    intro:
      "One scatter plot can carry four variables: x, y, colour and size. Add them one at a time and judge how many you can still read.",
    controls: [
      { key: "color", label: "Colour shows attendance", type: "toggle", init: false },
      { key: "size", label: "Size shows assignments", type: "toggle", init: false },
      { key: "noise", label: "Noise in the scores", type: "range", min: 0, max: 30, init: 6 },
      { key: "alpha", label: "alpha", type: "range", min: 0.1, max: 1, step: 0.05, init: 0.75 },
      { key: "map", label: "cmap", type: "select", init: "viridis", options: COLORMAPS },
    ],
    goals: [
      { text: "Show all four variables at once", done: (v) => v.color && v.size },
      {
        text: "Raise the noise until the correlation is below 0.5",
        done: (v) => hoursR(v.noise) < 0.5,
      },
    ],
    render: (v) => {
      const scores = scoresAt(v.noise);
      const pts = STUDENTS.map((s, i) => ({ ...s, score: scores[i] }));
      return {
        view: (
          <>
            <Dots
              title="Study Hours and Exam Scores"
              x={[0, 22]}
              y={[
                Math.min(35, ...pts.map((p) => p.score - 5)),
                Math.max(105, ...pts.map((p) => p.score + 5)),
              ]}
              xLabel="Study hours per week"
              yLabel="Exam score"
              alpha={v.alpha}
              points={pts.map((p) => ({
                x: p.hours,
                y: p.score,
                // s is an area in Matplotlib, so the radius grows with its square root
                r: v.size ? Math.sqrt(p.assignments * 25) / 1.9 : 5,
                color: v.color ? cmap(v.map, (p.attendance - 50) / 50) : SERIES[0],
                tip: `${fmt(p.hours, 1)} h, score ${fmt(p.score, 0)}, attendance ${fmt(p.attendance, 0)}%, ${p.assignments} assignments`,
              }))}
            />
            {v.color && <ColorBar map={v.map} lo="50%" hi="100%" label="Attendance" />}
          </>
        ),
        note: `Correlation between hours and score is ${fmt(hoursR(v.noise))}. ${v.color || v.size ? "Colour and size look random because attendance and assignments were not used to make the scores. An encoding only helps if it shows something." : "The trend is visible from position alone."}${v.map === "jet" && v.color ? " jet has bright bands that look like groups but are not; viridis changes evenly." : ""}`,
        code: `${HEAD}np.random.seed(101)\nn = 120\nhours = np.random.uniform(2, 20, n)\nscore = 40 + 2.8 * hours + np.random.normal(0, ${v.noise}, n)\nattendance = np.random.uniform(50, 100, n)\nassignments = np.random.randint(2, 12, n)\n\nfig, ax = plt.subplots(figsize=(9, 5))\nsc = ax.scatter(hours, score, ${v.color ? `c=attendance, cmap="${v.map}", ` : ""}${v.size ? "s=assignments * 25, " : ""}alpha=${v.alpha}, edgecolors="white")${v.color ? '\nfig.colorbar(sc, ax=ax, label="Attendance (%)")' : ""}\nax.set_xlabel("Study hours per week")\nax.set_ylabel("Exam score")\nplt.show()`,
      };
    },
  },

  "dv-mpl-e5": {
    intro:
      "Response times of three algorithms. A box plot shows the spread; error bars can mean three different things.",
    controls: [
      {
        key: "kind",
        label: "Chart",
        type: "select",
        init: "box",
        options: [
          ["box", "ax.boxplot"],
          ["err", "ax.errorbar"],
        ],
      },
      { key: "notch", label: "notch=True (box)", type: "toggle", init: false },
      { key: "whis", label: "whis (box)", type: "range", min: 0.5, max: 3, step: 0.25, init: 1.5 },
      {
        key: "err",
        label: "Error bars show",
        type: "select",
        init: "sd",
        options: [
          ["sd", "Standard deviation"],
          ["sem", "Standard error"],
          ["ci", "95% confidence interval"],
        ],
      },
      { key: "capsize", label: "capsize", type: "range", min: 0, max: 14, init: 6 },
    ],
    goals: [
      {
        text: "Turn on notches and check whether A and C overlap",
        done: (v) => v.kind === "box" && v.notch,
      },
      {
        text: "Switch the error bars from spread to 95% confidence",
        done: (v) => v.kind === "err" && v.err === "ci",
      },
    ],
    render: (v) => {
      const data = `${HEAD}np.random.seed(42)\ngroups = [np.random.normal(45, 8, 100), np.random.normal(52, 12, 100), np.random.normal(38, 5, 100)]\nlabels = ["Algorithm A", "Algorithm B", "Algorithm C"]\n\nfig, ax = plt.subplots()\n`;
      const rows = ALGOS.map((a) => [
        a.name,
        fmt(mean(a.values), 1),
        fmt(std(a.values), 1),
        fmt(std(a.values) / 10, 2),
      ]);
      const table = { head: ["Algorithm", "Mean (ms)", "Std dev", "Std error"], rows };
      if (v.kind === "box")
        return {
          view: (
            <Boxes
              title="Execution Time"
              groups={ALGOS}
              whis={v.whis}
              notch={v.notch}
              yLabel="Time (ms)"
            />
          ),
          note: v.notch
            ? "A notch is a rough 95% interval for the median. If two notches do not overlap, the medians very likely differ."
            : "The box holds the middle half of the runs. B is slowest and also the least predictable; C is the fastest and steadiest.",
          code: `${data}ax.boxplot(groups, tick_labels=labels, notch=${PY(v.notch)}, whis=${v.whis})\nax.set_ylabel("Time (ms)")\nplt.show()`,
          table,
        };
      const mult = { sd: 1, sem: 0.1, ci: 0.196 }[v.err as "sd"];
      return {
        view: (
          <Plot
            title="Mean Execution Time"
            x={[-0.5, 2.5]}
            y={[20, 70]}
            xTicks={ALGOS.map((a, at) => ({ at, label: a.name }))}
            yLabel="Time (ms)"
            grid="y"
          >
            {(sx, sy) => (
              <>
                {ALGOS.map((a, i) => {
                  const [m, e] = [mean(a.values), std(a.values) * mult];
                  return (
                    <g key={a.name}>
                      <title>{`${a.name}: ${fmt(m, 1)} ± ${fmt(e, 1)}`}</title>
                      <path
                        d={`M${sx(i)} ${sy(m - e)}V${sy(m + e)}M${sx(i) - v.capsize} ${sy(m + e)}h${2 * v.capsize}M${sx(i) - v.capsize} ${sy(m - e)}h${2 * v.capsize}`}
                        stroke={RED}
                        strokeWidth="2"
                      />
                      <circle cx={sx(i)} cy={sy(m)} r="6" fill={SERIES[0]} stroke="#fff" />
                      <text
                        x={sx(i) + 16}
                        y={sy(m) + 4}
                        fill={INK}
                      >{`${fmt(m, 1)} ± ${fmt(e, 1)}`}</text>
                    </g>
                  );
                })}
              </>
            )}
          </Plot>
        ),
        note: {
          sd: "Standard deviation: how much single runs vary. It does not shrink when you measure more.",
          sem: "Standard error (sd / √100): how precisely the mean is known. Ten times smaller here, from the same data.",
          ci: "95% confidence interval (1.96 × standard error): the usual choice for comparing means. Always say in the caption which one you used.",
        }[v.err as "sd"],
        code: `${data}means = [g.mean() for g in groups]\nerr = [${{ sd: "g.std()", sem: "g.std() / np.sqrt(len(g))", ci: "1.96 * g.std() / np.sqrt(len(g))" }[v.err as "sd"]} for g in groups]\nax.errorbar(range(3), means, yerr=err, fmt="o", ecolor="crimson", capsize=${v.capsize}, markersize=8)\nax.set_xticks(range(3), labels)\nax.set_ylabel("Time (ms)")\nplt.show()`,
        table,
      };
    },
  },

  "dv-mpl-e6": {
    intro: "One fading signal, four special plots. Each suits a different kind of data.",
    controls: [
      {
        key: "kind",
        label: "Plot",
        type: "select",
        init: "stem",
        options: [
          ["stem", "stem (separate samples)"],
          ["step", "step (held values)"],
          ["fill", "fill_between (a range)"],
          ["polar", "polar (angle and radius)"],
        ],
      },
      { key: "damp", label: "Damping", type: "range", min: 0, max: 0.8, step: 0.05, init: 0.2 },
      { key: "n", label: "Samples", type: "range", min: 8, max: 60, init: 30 },
      {
        key: "where",
        label: "where (step)",
        type: "select",
        init: "mid",
        options: ["pre", "mid", "post"],
      },
      {
        key: "band",
        label: "Band half-width (fill)",
        type: "range",
        min: 0.05,
        max: 0.5,
        step: 0.05,
        init: 0.2,
      },
    ],
    goals: [
      {
        text: "Compare where='pre' with where='post' on a step plot of 15 samples or fewer",
        done: (v) => v.kind === "step" && v.where !== "mid" && v.n <= 15,
      },
      {
        text: "Draw the signal in polar coordinates with no damping",
        done: (v) => v.kind === "polar" && v.damp === 0,
      },
    ],
    render: (v) => {
      const t = range(v.n).map((i) => (2 * Math.PI * i) / (v.n - 1));
      const f = (x: number) => Math.sin(x) * Math.exp(-v.damp * x);
      const y = t.map(f);
      const data = `${HEAD}t = np.linspace(0, 2 * np.pi, ${v.n})\ny = np.sin(t) * np.exp(-${v.damp} * t)\n\n`;
      if (v.kind === "polar") {
        const [cx, cy, R] = [200, 165, 135];
        const th = range(241).map((i) => (4 * Math.PI * i) / 240);
        const rad = (a: number) => Math.exp((-v.damp * a) / 3) * Math.abs(Math.cos(2 * a));
        return {
          view: (
            <svg
              viewBox="0 0 400 330"
              className="mx-auto block w-full max-w-md"
              role="img"
              aria-label="Polar plot"
              fontSize="12"
            >
              {[0.25, 0.5, 0.75, 1].map((r) => (
                <circle key={r} cx={cx} cy={cy} r={R * r} fill="none" stroke="#ddd" />
              ))}
              {range(8).map((k) => {
                const a = (k * Math.PI) / 4;
                return (
                  <g key={k}>
                    <line
                      x1={cx}
                      y1={cy}
                      x2={cx + R * Math.cos(a)}
                      y2={cy - R * Math.sin(a)}
                      stroke="#ddd"
                    />
                    <text
                      x={cx + (R + 17) * Math.cos(a)}
                      y={cy - (R + 14) * Math.sin(a) + 4}
                      textAnchor="middle"
                      fill={INK2}
                    >
                      {k * 45}°
                    </text>
                  </g>
                );
              })}
              <path
                d={linePath(
                  th.map((a) => [cx + R * rad(a) * Math.cos(a), cy - R * rad(a) * Math.sin(a)]),
                )}
                fill="none"
                stroke={SERIES[0]}
                strokeWidth="2.5"
              />
            </svg>
          ),
          note: `x is an angle and y a distance from the centre. |cos 2θ| makes four petals${v.damp ? ", and damping shrinks them on the second turn" : "; with no damping the second turn repeats the first"}. Polar plots suit directions and cycles.`,
          code: `${HEAD}theta = np.linspace(0, 4 * np.pi, 400)\nr = np.exp(-${v.damp} * theta / 3) * np.abs(np.cos(2 * theta))\n\nfig, ax = plt.subplots(subplot_kw={"projection": "polar"})\nax.plot(theta, r)\nplt.show()`,
        };
      }
      return {
        view: (
          <Plot
            title={
              { stem: "Stem", step: `Step, where="${v.where}"`, fill: "Fill between" }[
                v.kind as "stem"
              ]
            }
            x={[-0.2, 6.5]}
            y={[-1.4, 1.4]}
            xLabel="t"
            legend={
              v.kind === "fill"
                ? [
                    { name: "Signal", color: SERIES[0], dash: "" },
                    { name: "Range", color: "#b6d5f8" },
                  ]
                : undefined
            }
          >
            {(sx, sy) => {
              if (v.kind === "stem")
                return (
                  <>
                    <line
                      x1={sx(0)}
                      x2={sx(6.28)}
                      y1={sy(0)}
                      y2={sy(0)}
                      stroke={RED}
                      strokeWidth="1.5"
                    />
                    {t.map((x, i) => (
                      <g key={i}>
                        <title>{`t=${fmt(x)}, y=${fmt(y[i])}`}</title>
                        <line
                          x1={sx(x)}
                          x2={sx(x)}
                          y1={sy(0)}
                          y2={sy(y[i])}
                          stroke={SERIES[0]}
                          strokeWidth="2"
                        />
                        <circle cx={sx(x)} cy={sy(y[i])} r="4.5" fill={SERIES[0]} />
                      </g>
                    ))}
                  </>
                );
              if (v.kind === "step") {
                const d = t.slice(1).map((x, k) => {
                  const [px, nx] = [sx(t[k]), sx(x)];
                  const turn = v.where === "pre" ? px : v.where === "post" ? nx : (px + nx) / 2;
                  return `H${turn}V${sy(y[k + 1])}H${nx}`;
                });
                return (
                  <>
                    <path
                      d={`M${sx(0)} ${sy(y[0])}${d.join("")}`}
                      fill="none"
                      stroke={SERIES[0]}
                      strokeWidth="2"
                    />
                    {t.map((x, i) => (
                      <circle key={i} cx={sx(x)} cy={sy(y[i])} r="3.5" fill={SERIES[1]} />
                    ))}
                  </>
                );
              }
              const up = t.map((x, i): [number, number] => [sx(x), sy(y[i] + v.band)]);
              const down = t.map((x, i): [number, number] => [sx(x), sy(y[i] - v.band)]).reverse();
              return (
                <>
                  <path d={`${linePath([...up, ...down])}Z`} fill={SERIES[0]} fillOpacity="0.25" />
                  <path
                    d={linePath(t.map((x, i) => [sx(x), sy(y[i])]))}
                    fill="none"
                    stroke={SERIES[0]}
                    strokeWidth="2.5"
                  />
                </>
              );
            }}
          </Plot>
        ),
        note: {
          stem: "Each sample stands alone, with nothing drawn between them. Use it when the values in between do not exist, as in digital signals.",
          step: `The value is held, then jumps. "${v.where}" puts the jump ${v.where === "pre" ? "at the previous sample" : v.where === "post" ? "at the next sample" : "halfway between samples"}; the orange dots are the samples.`,
          fill: `The band runs from y − ${v.band} to y + ${v.band}. Use it for uncertainty, or for the lowest and highest value.`,
        }[v.kind as "stem"],
        code: `${data}fig, ax = plt.subplots()\n${{ stem: 'ax.stem(t, y, basefmt="r-")', step: `ax.step(t, y, where="${v.where}")\nax.plot(t, y, "o", markersize=4)`, fill: `ax.plot(t, y, label="Signal")\nax.fill_between(t, y - ${v.band}, y + ${v.band}, alpha=0.25, label="Range")\nax.legend()` }[v.kind as "stem"]}\nplt.show()`,
      };
    },
  },

  "dv-mpl-e7": {
    intro:
      "Build a dashboard with GridSpec. Decide how many columns the top panel covers and how tall it is.",
    controls: [
      {
        key: "span",
        label: "Top panel",
        type: "select",
        init: "one",
        options: [
          ["one", "gs[0, 0] (one cell)"],
          ["all", "gs[0, :] (whole row)"],
        ],
      },
      {
        key: "ratio",
        label: "Top row height ratio",
        type: "range",
        min: 0.6,
        max: 2.4,
        step: 0.2,
        init: 1,
      },
      { key: "twin", label: "twinx() for conversions", type: "toggle", init: false },
    ],
    goals: [
      { text: "Make the main panel cover the whole top row", done: (v) => v.span === "all" },
      {
        text: "Give the top row more height and add the second axis",
        done: (v) => v.ratio > 1.2 && v.twin,
      },
    ],
    render: (v) => {
      const roi = CONV.map((c, i) => c / SPEND[i]);
      const all = v.span === "all";
      const main = (
        <Plot
          title={v.twin ? "Ad Spend and Conversions" : "Ad Spend ($k)"}
          x={[-0.5, 5.5]}
          y={[0, 40]}
          w={all ? 700 : 340}
          h={150 * v.ratio + 50}
          xTicks={MONTHS.map((label, at) => ({ at, label }))}
          right={v.twin ? { domain: [0, 1300], label: "Conversions" } : undefined}
          grid="y"
          legend={
            v.twin
              ? [
                  { name: "Ad spend ($k)", color: SERIES[0] },
                  { name: "Conversions (right)", color: SERIES[1], shape: "line" },
                ]
              : undefined
          }
        >
          {(sx, sy, sr) => (
            <>
              {SPEND.map((s, i) => (
                <rect
                  key={i}
                  x={sx(i - 0.25)}
                  width={sx(0.5) - sx(0)}
                  y={sy(s)}
                  height={sy(0) - sy(s)}
                  rx="2"
                  fill={SERIES[0]}
                >
                  <title>{`${MONTHS[i]}: $${s}k`}</title>
                </rect>
              ))}
              {v.twin && (
                <path
                  d={linePath(CONV.map((c, i) => [sx(i), sr(c)]))}
                  fill="none"
                  stroke={SERIES[1]}
                  strokeWidth="2.5"
                />
              )}
            </>
          )}
        </Plot>
      );
      const spend = (
        <Pie
          title="Share of 6-month spend"
          parts={[
            { name: "Apr-Jun", value: 85 },
            { name: "Jan-Mar", value: 45 },
          ]}
          start={90}
          digits={0}
        />
      );
      const ratio = (
        <Lines
          title="Conversions per $k"
          labels={MONTHS}
          series={[{ name: "ROI", values: roi, marker: "s", color: SERIES[2] }]}
          w={340}
          h={230}
          noHover
        />
      );
      return {
        view: (
          <div className="grid grid-cols-2 items-center gap-2">
            <div className={all ? "col-span-2" : ""}>{main}</div>
            {!all && (
              <div className="grid h-full place-items-center rounded border border-dashed border-[#bbb] text-xs text-[#666]">
                gs[0, 1] is empty
              </div>
            )}
            {spend}
            {ratio}
          </div>
        ),
        note: `${all ? "gs[0, :] takes every column of row 0, like merging cells in a spreadsheet." : "The top panel sits in one cell, so its neighbour is wasted space."} ${v.twin ? "The two axes have different units, so do not read meaning into where line and bars cross." : ""}`,
        code: `import matplotlib.gridspec as gridspec\n${HEAD}months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]\nspend = np.array([${SPEND.join(", ")}])\nconv = np.array([${CONV.join(", ")}])\n\nfig = plt.figure(figsize=(10, 7))\ngs = gridspec.GridSpec(2, 2, figure=fig, height_ratios=[${v.ratio}, 1])\n\nax = fig.add_subplot(gs[0, ${all ? ":" : "0"}])\nax.bar(months, spend, width=0.5)\nax.set_ylabel("Ad spend ($k)")\n${v.twin ? 'ax2 = ax.twinx()\nax2.plot(months, conv, color="tab:orange", marker="o")\nax2.set_ylabel("Conversions")\n' : ""}\nleft = fig.add_subplot(gs[1, 0])\nleft.pie([spend[3:].sum(), spend[:3].sum()], labels=["Apr-Jun", "Jan-Mar"], autopct="%1.0f%%", startangle=90)\n\nright = fig.add_subplot(gs[1, 1])\nright.plot(months, conv / spend, marker="s")\nright.set_title("Conversions per $k")\nplt.tight_layout()\nplt.show()`,
      };
    },
  },

  "dv-mpl-e8": {
    intro:
      "Clean up a plot: remove the frame lines you do not need, move the axis to zero, and point at the peak.",
    controls: [
      { key: "top", label: "Show top and right spines", type: "toggle", init: true },
      { key: "zero", label: "Bottom spine at y = 0", type: "toggle", init: false },
      { key: "annot", label: "Annotate the peak", type: "toggle", init: false },
      { key: "dx", label: "Label offset", type: "range", min: 0.5, max: 5, step: 0.25, init: 1.5 },
      {
        key: "legend",
        label: "Legend loc",
        type: "select",
        init: "upper left",
        options: ["upper left", "upper right", "lower right"],
        hint: "Which corner does not cover the line?",
      },
    ],
    goals: [
      {
        text: "Remove the top and right spines and put the bottom one at zero",
        done: (v) => !v.top && v.zero,
      },
      {
        text: "Point an arrow at the peak and move the legend off the line",
        done: (v) => v.annot && v.legend !== "upper left",
      },
    ],
    render: (v) => {
      const f = (x: number) => Math.exp(-0.3 * x) * Math.sin(Math.PI * x);
      // Where the derivative is zero: tan(pi x) = pi / 0.3
      const px = Math.atan(Math.PI / 0.3) / Math.PI;
      const py = f(px);
      const [W, H, L, R, T, B] = [640, 330, 46, 620, 16, 300];
      const sx = (x: number) => L + ((R - L) * x) / 10;
      const sy = (y: number) => B - ((B - T) * (y + 0.8)) / 2;
      const base = v.zero ? sy(0) : B;
      const [lx, ly] =
        v.legend === "upper left"
          ? [L + 8, T + 8]
          : v.legend === "upper right"
            ? [R - 168, T + 8]
            : [R - 168, B - 40];
      return {
        view: (
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="block w-full"
            role="img"
            aria-label="Damped wave"
            fontSize="12"
          >
            <path d={`M${L} ${T}V${B}`} stroke={INK} />
            <path d={`M${L} ${base}H${R}`} stroke={INK} />
            {v.top && <path d={`M${L} ${T}H${R}V${B}`} fill="none" stroke={INK} />}
            {[0, 2, 4, 6, 8, 10].map((x) => (
              <text key={x} x={sx(x)} y={base + 16} textAnchor="middle" fill={INK2}>
                {x}
              </text>
            ))}
            {[-0.5, 0, 0.5, 1].map((y) => (
              <text key={y} x={L - 7} y={sy(y) + 4} textAnchor="end" fill={INK2}>
                {y}
              </text>
            ))}
            <path
              d={linePath(range(201).map((i) => [sx(i / 20), sy(f(i / 20))]))}
              fill="none"
              stroke={SERIES[0]}
              strokeWidth="2.5"
            />
            {v.annot && (
              <>
                <path
                  d={`M${sx(px + v.dx) - 4} ${sy(py + 0.15)}Q${sx(px + v.dx / 2)} ${sy(py + 0.18)} ${sx(px) + 7} ${sy(py) - 3}`}
                  fill="none"
                  stroke={RED}
                  strokeWidth="1.8"
                />
                <circle cx={sx(px)} cy={sy(py)} r="4.5" fill={RED} />
                <text
                  x={sx(px + v.dx)}
                  y={sy(py + 0.15) + 4}
                  fill={INK}
                  fontWeight="600"
                >{`Peak (${fmt(px)}, ${fmt(py)})`}</text>
              </>
            )}
            <rect x={lx} y={ly} width="160" height="26" rx="3" fill="#fff" stroke="#ccc" />
            <line
              x1={lx + 8}
              x2={lx + 32}
              y1={ly + 13}
              y2={ly + 13}
              stroke={SERIES[0]}
              strokeWidth="2.5"
            />
            <text x={lx + 40} y={ly + 17} fill={INK}>
              exp(−0.3x) sin(πx)
            </text>
          </svg>
        ),
        note: `The peak is at x = ${fmt(px, 3)}, y = ${fmt(py, 3)}: just before 0.5, because the fading pulls it left. ${v.zero ? "With the axis at zero you can see where the wave changes sign." : ""}${v.legend === "upper left" ? " The legend covers the first peak." : ""}`,
        code: `${HEAD}x = np.linspace(0, 10, 400)\ny = np.exp(-0.3 * x) * np.sin(np.pi * x)\n\nfig, ax = plt.subplots(figsize=(8, 5))\nax.plot(x, y, linewidth=2.5, label=r"$e^{-0.3x}\\sin(\\pi x)$")\n${v.top ? "" : 'ax.spines[["top", "right"]].set_visible(False)\n'}${v.zero ? 'ax.spines["bottom"].set_position("zero")\n' : ""}ax.set_ylim(-0.8, 1.2)\n${v.annot ? `\ni = y.argmax()\nax.annotate(f"Peak ({x[i]:.2f}, {y[i]:.2f})", xy=(x[i], y[i]),\n            xytext=(x[i] + ${v.dx}, y[i] + 0.15),\n            arrowprops=dict(arrowstyle="->", color="crimson"))\n` : ""}ax.legend(loc="${v.legend}")\nplt.show()`,
      };
    },
  },

  "dv-mpl-e9": {
    intro:
      "imshow turns a matrix into colours. The colour range decides what stands out, sometimes more than the data does.",
    controls: [
      { key: "map", label: "cmap", type: "select", init: "Blues", options: COLORMAPS },
      { key: "lo", label: "vmin", type: "range", min: -1, max: 0.5, step: 0.1, init: 0 },
      { key: "hi", label: "vmax", type: "range", min: 0.6, max: 1, step: 0.1, init: 1 },
      { key: "annot", label: "Write the values in the cells", type: "toggle", init: false },
    ],
    goals: [
      {
        text: "Use a diverging map with vmin = -1 and vmax = 1, the right range for correlations",
        done: (v) => v.map === "coolwarm" && v.lo === -1 && v.hi === 1,
      },
      { text: "Write the values so nobody has to guess from colour", done: (v) => v.annot },
    ],
    render: (v) => ({
      view: (
        <Heat
          title="Feature Correlation"
          rows={FEATURES}
          cols={FEATURES}
          values={CORR}
          map={v.map}
          lo={v.lo}
          hi={v.hi}
          annot={v.annot}
          barLabel="Pearson correlation"
        />
      ),
      note:
        v.map === "jet"
          ? "jet jumps between hues, so 0.49 and 0.55 look unrelated while the change in value is tiny."
          : v.lo > 0.2 || v.hi < 1
            ? "A narrow range exaggerates small differences, and values outside it all get the same colour."
            : v.map === "coolwarm"
              ? v.lo === -1
                ? "Grey now means no correlation and everything here is red, so all features rise together."
                : "A diverging map needs a middle that means something. With this range, grey is not zero."
              : "One hue from light to dark suits values that go from low to high. The strongest pair is Income and Spending (0.82).",
      code: `${HEAD}names = [${FEATURES.map((f) => `"${f}"`).join(", ")}]\ncorr = np.array([\n${CORR.map((r) => `    [${r.join(", ")}],`).join("\n")}\n])\n\nfig, ax = plt.subplots(figsize=(7, 6))\nim = ax.imshow(corr, cmap="${v.map}", vmin=${v.lo}, vmax=${v.hi})\nax.set_xticks(range(5), names, rotation=30, ha="right")\nax.set_yticks(range(5), names)${v.annot ? `\nfor i in range(5):\n    for j in range(5):\n        r, g, b, _ = im.cmap(im.norm(corr[i, j]))\n        dark = 0.299 * r + 0.587 * g + 0.114 * b < 0.59\n        ax.text(j, i, f"{corr[i, j]:.2f}", ha="center", va="center", color="white" if dark else "black")` : ""}\nfig.colorbar(im, ax=ax, label="Pearson correlation")\nplt.tight_layout()\nplt.show()`,
    }),
  },

  "dv-mpl-e10": {
    intro:
      "Pick a style sheet and export settings. The file size in pixels is figsize × dpi, and vector formats ignore dpi.",
    controls: [
      {
        key: "style",
        label: "plt.style.use",
        type: "select",
        init: "default",
        options: Object.keys(STYLES),
      },
      { key: "width", label: "Figure width", type: "range", min: 4, max: 12, init: 8, unit: " in" },
      { key: "dpi", label: "dpi", type: "range", min: 50, max: 600, step: 50, init: 100 },
      {
        key: "format",
        label: "Format",
        type: "select",
        init: "png",
        options: [
          ["png", "PNG (pixels)"],
          ["jpg", "JPG (pixels, lossy)"],
          ["svg", "SVG (vector)"],
          ["pdf", "PDF (vector)"],
        ],
      },
      { key: "tight", label: 'bbox_inches="tight"', type: "toggle", init: false },
    ],
    goals: [
      {
        text: "Set up a PNG at 300 dpi, the usual minimum for print",
        done: (v) => v.format === "png" && v.dpi >= 300,
      },
      {
        text: "Choose a format that stays sharp at any zoom",
        done: (v) => v.format === "svg" || v.format === "pdf",
      },
      { text: "Try a dark style", done: (v) => v.style === "dark_background" },
    ],
    render: (v) => {
      const s = STYLES[v.style];
      const h = v.width / 2;
      const vector = v.format === "svg" || v.format === "pdf";
      const px = `${v.width * v.dpi} × ${h * v.dpi} pixels`;
      const [sx, sy] = [
        (i: number) => 60 + (i * 540) / 9,
        (y: number) => 260 - ((y - 55) * 225) / 45,
      ];
      const line = (a: number[]) => linePath(a.map((y, i) => [sx(i), sy(y)]));
      return {
        view: (
          <div className="mx-auto" style={{ width: `${(v.width / 12) * 100}%` }}>
            <svg
              viewBox="0 0 640 310"
              className="block w-full"
              role="img"
              aria-label="Accuracy per epoch"
              fontSize="13"
              style={{ background: s.bg }}
            >
              <rect x="50" y="26" width="560" height="244" fill={s.axes} />
              {[60, 70, 80, 90].map((y) => (
                <g key={y}>
                  {s.grid !== "none" && (
                    <line x1="50" x2="610" y1={sy(y)} y2={sy(y)} stroke={s.grid} />
                  )}
                  <text x="42" y={sy(y) + 4} textAnchor="end" fill={s.ink}>
                    {y}
                  </text>
                </g>
              ))}
              {v.style !== "ggplot" && (
                <rect
                  x="50"
                  y="26"
                  width="560"
                  height="244"
                  fill="none"
                  stroke={s.ink}
                  strokeOpacity="0.7"
                />
              )}
              {range(10).map((i) => (
                <text key={i} x={sx(i)} y="286" textAnchor="middle" fill={s.ink}>
                  {i + 1}
                </text>
              ))}
              <path d={line(ACC_A)} fill="none" stroke={s.colors[0]} strokeWidth="3" />
              <path d={line(ACC_B)} fill="none" stroke={s.colors[1]} strokeWidth="3" />
              <text x="606" y={sy(93) - 9} textAnchor="end" fill={s.ink}>
                ResNet
              </text>
              <text x="606" y={sy(89) + 20} textAnchor="end" fill={s.ink}>
                EfficientNet
              </text>
              <text x="330" y="18" textAnchor="middle" fill={s.ink} fontWeight="600">
                Training accuracy (%)
              </text>
              <text x="330" y="305" textAnchor="middle" fill={s.ink}>
                Epoch
              </text>
            </svg>
          </div>
        ),
        note: `${vector ? `${v.format.toUpperCase()} stores shapes, not pixels, so it stays sharp at any size and dpi only affects embedded images.` : `${v.width} × ${h} in at ${v.dpi} dpi gives ${px}. ${v.dpi < 150 ? "Fine on screen, blurry in print." : v.dpi >= 300 ? "Sharp enough for print." : "Good for slides."}`}${v.format === "jpg" ? " JPG blurs sharp edges and text; use PNG for charts." : ""}${v.tight ? " tight trims the empty border, so the final size will differ a little." : ""}`,
        code: `${HEAD}plt.style.use("${v.style}")\nepochs = np.arange(1, 11)\n\nfig, ax = plt.subplots(figsize=(${v.width}, ${h}))\nax.plot(epochs, [${ACC_A.join(", ")}], label="ResNet")\nax.plot(epochs, [${ACC_B.join(", ")}], label="EfficientNet")\nax.set_title("Training accuracy (%)")\nax.set_xlabel("Epoch")\nax.legend()\nfig.savefig("accuracy.${v.format}"${vector ? "" : `, dpi=${v.dpi}`}${v.tight ? ', bbox_inches="tight"' : ""})`,
      };
    },
  },
};
