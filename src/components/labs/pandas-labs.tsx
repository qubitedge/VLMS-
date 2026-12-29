import type { Lab } from "./LabPlayground";
import {
  Bars,
  Boxes,
  ColorBar,
  Dots,
  Hist,
  Lines,
  linePath,
  money,
  Pie,
  Plot,
  SERIES,
} from "./charts";
import {
  boxStats,
  clamp,
  cmap,
  COLORMAPS,
  fmt,
  mean,
  normals,
  pearson,
  range,
  rng,
  sum,
  thousands,
} from "./stats";

const PY = (b: boolean) => (b ? "True" : "False");
const HEAD = "import numpy as np\nimport pandas as pd\nimport matplotlib.pyplot as plt\n\n";

const QUARTERS = ["Q1", "Q2", "Q3", "Q4"];
const REVENUE = [
  { name: "Hardware", values: [45000, 52000, 48000, 61000] },
  { name: "Software", values: [28000, 34000, 39000, 47000] },
  { name: "Services", values: [15000, 18000, 22000, 26000] },
];

const TICKETS: [string, number][] = [
  ["Billing Issue", 0.25],
  ["Login Failure", 0.2],
  ["Password Reset", 0.3],
  ["Feature Request", 0.1],
  ["Bug Report", 0.1],
  ["Account Cancellation", 0.05],
];

const SALARIES = [
  { name: "Engineering", base: normals(11, 100, 90000, 15000), extra: [160000, 175000, 20000] },
  { name: "HR", base: normals(12, 100, 60000, 15000), extra: [130000] },
  { name: "Marketing", base: normals(13, 100, 60000, 15000), extra: [130000] },
  { name: "Sales", base: normals(14, 100, 60000, 15000), extra: [130000] },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const TRAFFIC = [
  { name: "Organic", values: [12000, 15000, 18000, 22000, 25000, 29000] },
  { name: "Direct", values: [8000, 9500, 11000, 12500, 14000, 16000] },
  { name: "Referral", values: [4000, 5200, 6100, 7500, 8200, 9500] },
  { name: "Social", values: [3000, 4500, 7000, 9500, 12000, 15000] },
];

const MARKET = [35, 25, 20, 12, 8].map((value, i) => ({
  name: ["Company A", "Company B", "Company C", "Company D", "Others"][i],
  value,
}));

const poissonish = (seed: number, n: number, m: number) =>
  normals(seed, n, m, Math.sqrt(m)).map(Math.round);
const METRICS = [
  { name: "CPU_Usage", values: normals(21, 100, 60, 15).map((v) => clamp(v, 10, 100)) },
  { name: "Memory_GB", values: normals(22, 100, 12, 2).map((v) => clamp(v, 4, 16)) },
  {
    name: "Network_MBps",
    values: range(100).map(
      (
        (r) => () =>
          -50 * Math.log(1 - r())
      )(rng(23)),
    ),
  },
  { name: "Disk_IOPS", values: poissonish(24, 100, 300) },
];

const UNITS = [100, 120, 150, 170, 200, 220, 240, 260, 280, 300, 320, 350];
const RATE = [2.1, 2.3, 2.8, 3.1, 3.5, 3.9, 4.2, 4.0, 4.5, 4.8, 5.1, 5.5];

// 2025-01-01 to 2026-06-01, one price per day
const PRICE = (() => {
  let log = 0;
  return normals(42, 517, 0.0005, 0.015).map((r) => 100 * Math.exp((log += r)));
})();
const dayLabel = (i: number) => new Date(Date.UTC(2025, 0, 1 + i)).toISOString().slice(0, 10);
const rolling = (a: number[], n: number) =>
  a.map((_, i) => (i < n - 1 ? null : mean(a.slice(i - n + 1, i + 1))));

const AD = (() => {
  const x = normals(31, 5000, 100, 15);
  const noise = normals(32, 5000, 0, 10);
  const r = rng(33);
  return x.map((v, i) => ({ x: v, y: v * 0.8 + noise[i], roi: 10 + 90 * r() }));
})();

function hexbin(
  points: { x: number; y: number }[],
  sx: (v: number) => number,
  sy: (v: number) => number,
  size: number,
) {
  const [w, h] = [Math.sqrt(3) * size, 1.5 * size];
  const cells = new Map<string, { x: number; y: number; n: number }>();
  for (const p of points) {
    const [px, py] = [sx(p.x), sy(p.y)];
    // The nearest centre is in one of the two rows around the point
    const best = [Math.floor(py / h), Math.floor(py / h) + 1]
      .map((row) => {
        const shift = row & 1 ? w / 2 : 0;
        return { x: Math.round((px - shift) / w) * w + shift, y: row * h };
      })
      .sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py))[0];
    const key = `${best.x.toFixed(1)},${best.y.toFixed(1)}`;
    const cell = cells.get(key) ?? { ...best, n: 0 };
    cell.n++;
    cells.set(key, cell);
  }
  return [...cells.values()];
}

export const pandasLabs: Record<string, Lab> = {
  "dv-pd-e1": {
    intro:
      "The same quarterly revenue table drawn four ways. Change the kind of plot and see which question each one answers.",
    controls: [
      {
        key: "kind",
        label: "Plot kind",
        type: "select",
        init: "line",
        options: [
          ["line", "line"],
          ["bar", "bar (grouped)"],
          ["stacked", "bar (stacked)"],
          ["barh", "barh (stacked)"],
        ],
      },
      { key: "services", label: "Include Services", type: "toggle", init: true },
      { key: "labels", label: "Show values on the bars", type: "toggle", init: false },
    ],
    goals: [
      {
        text: "Find the plot that shows each quarter's total at a glance",
        done: (v) => v.kind === "stacked" || v.kind === "barh",
      },
      { text: "Put the values on a grouped bar chart", done: (v) => v.kind === "bar" && v.labels },
    ],
    render: (v) => {
      const series = v.services ? REVENUE : REVENUE.slice(0, 2);
      const total = QUARTERS.map((_, i) => sum(series.map((s) => s.values[i])));
      const stacked = v.kind === "stacked" || v.kind === "barh";
      const plot =
        v.kind === "line"
          ? `df.plot(kind="line", marker="o", linewidth=2, grid=True, title="Quarterly Revenue")`
          : `ax = df.plot(kind="${v.kind === "barh" ? "barh" : "bar"}", stacked=${PY(stacked)}, title="Quarterly Revenue")${v.labels ? `\nfor bars in ax.containers:\n    ax.bar_label(bars${stacked ? ', label_type="center"' : ""})` : ""}`;
      return {
        view:
          v.kind === "line" ? (
            <Lines
              title="Quarterly Revenue"
              labels={QUARTERS}
              series={series.map((s) => ({ ...s, marker: "o" }))}
              y={[0, 70000]}
              yLabel="Revenue ($)"
              digits={0}
            />
          ) : (
            <Bars
              title="Quarterly Revenue"
              cats={QUARTERS}
              series={series}
              stacked={stacked}
              horizontal={v.kind === "barh"}
              labels={v.labels}
              valueLabel="Revenue ($)"
            />
          ),
        note: stacked
          ? `Bar length is the quarter's total: ${total.map((t, i) => `${QUARTERS[i]} ${money(t)}`).join(", ")}. Only the bottom part starts at zero, so the upper parts are harder to compare.`
          : v.kind === "line"
            ? "Lines show change over time. Hardware dips in Q3 while the others keep rising."
            : "Grouped bars all start at zero, so any two departments can be compared directly. The total is not visible.",
        code: `${HEAD}df = pd.DataFrame({\n    "Quarter": ["Q1", "Q2", "Q3", "Q4"],\n${series.map((s) => `    "${s.name}": [${s.values.join(", ")}],`).join("\n")}\n}).set_index("Quarter")\n\n${plot}\nplt.show()`,
        table: {
          head: ["Quarter", ...series.map((s) => s.name), "Total"],
          rows: QUARTERS.map((q, i) => [q, ...series.map((s) => s.values[i]), total[i]]),
        },
      };
    },
  },

  "dv-pd-e2": {
    intro:
      "value_counts() turns a column of ticket categories into counts. Change how many tickets there are and how the bars are sorted.",
    controls: [
      { key: "n", label: "Tickets", type: "range", min: 20, max: 1000, step: 20, init: 500 },
      {
        key: "order",
        label: "Order",
        type: "select",
        init: "none",
        options: [
          ["none", "Unsorted"],
          ["asc", "ascending=True"],
          ["desc", "ascending=False"],
        ],
      },
      { key: "norm", label: "normalize=True (shares)", type: "toggle", init: false },
    ],
    goals: [
      { text: "Sort so the most common issue is the top bar", done: (v) => v.order === "asc" },
      {
        text: "Use 40 tickets or fewer and see the shares drift from their true values",
        done: (v) => v.n <= 40 && v.norm,
      },
    ],
    render: (v) => {
      const r = rng(42);
      const counts = TICKETS.map(() => 0);
      for (let i = 0; i < v.n; i++) {
        let u = r();
        const k = TICKETS.findIndex(([, p]) => (u -= p) < 0);
        counts[k < 0 ? 5 : k]++;
      }
      let rows = TICKETS.map(([name, p], i) => ({
        name,
        p,
        c: v.norm ? counts[i] / v.n : counts[i],
      }));
      if (v.order !== "none")
        rows = rows.sort((a, b) => (v.order === "asc" ? a.c - b.c : b.c - a.c));
      const top = [...rows].sort((a, b) => b.c - a.c)[0];
      return {
        view: (
          <Bars
            title="Support Tickets by Category"
            cats={rows.map((d) => d.name)}
            series={[{ name: v.norm ? "Share" : "Tickets", values: rows.map((d) => d.c) }]}
            horizontal
            labels
            digits={v.norm ? 3 : 0}
            valueLabel={v.norm ? "Share of tickets" : "Number of tickets"}
          />
        ),
        note: `${top.name} leads. barh draws the first row at the bottom, so ascending=True puts the biggest bar on top.${v.n <= 40 ? " With so few tickets the shares are far from the true 30%, 25%, 20%, 10%, 10% and 5%." : ""}`,
        code: `${HEAD}np.random.seed(42)\ncategories = [${TICKETS.map(([n]) => `"${n}"`).join(", ")}]\ndata = np.random.choice(categories, size=${v.n}, p=[${TICKETS.map(([, p]) => p).join(", ")}])\ndf = pd.DataFrame({"Category": data})\n\ncounts = df["Category"].value_counts(${[v.norm && "normalize=True", v.order === "none" ? "sort=False" : `ascending=${PY(v.order === "asc")}`].filter(Boolean).join(", ")})\ncounts.plot(kind="barh", title="Support Tickets by Category")\nplt.tight_layout()\nplt.show()`,
        table: {
          head: ["Category", v.norm ? "Share" : "Count", "True share"],
          rows: rows.map((d) => [d.name, v.norm ? fmt(d.c, 3) : d.c, d.p]),
        },
      };
    },
  },

  "dv-pd-e3": {
    intro:
      "Two groups of exam scores overlap. The bin count and the KDE bandwidth decide whether you can tell them apart.",
    controls: [
      {
        key: "show",
        label: "Draw",
        type: "select",
        init: "hist",
        options: [
          ["hist", "Histogram"],
          ["kde", "KDE"],
          ["both", "Both"],
        ],
      },
      { key: "bins", label: "bins", type: "range", min: 3, max: 80, init: 25 },
      { key: "bw", label: "KDE bandwidth ×", type: "range", min: 0.2, max: 3, step: 0.1, init: 1 },
      { key: "alpha", label: "alpha", type: "range", min: 0.1, max: 1, step: 0.1, init: 0.6 },
    ],
    goals: [
      {
        text: "Use too few bins (5 or fewer) and see the shape disappear",
        done: (v) => v.show !== "kde" && v.bins <= 5,
      },
      {
        text: "Under-smooth the KDE until it shows bumps that are only noise",
        done: (v) => v.show !== "hist" && v.bw <= 0.4,
      },
    ],
    render: (v) => {
      const sets = [
        { name: "Group_A", values: normals(1, 500, 50, 10) },
        { name: "Group_B", values: normals(2, 500, 80, 15) },
      ];
      const parts = [
        v.show !== "kde" &&
          `df.plot.hist(bins=${v.bins}, alpha=${v.alpha}, density=${PY(v.show === "both")}, ax=ax)`,
        v.show !== "hist" &&
          (v.bw === 1
            ? "df.plot.kde(linewidth=2.5, ax=ax)"
            : `scott = len(df) ** -0.2\ndf.plot.kde(bw_method=scott * ${v.bw}, linewidth=2.5, ax=ax)`),
      ].filter(Boolean);
      return {
        view: (
          <Hist
            title="Exam Scores"
            sets={sets}
            bins={v.bins}
            show={v.show}
            density={v.show !== "hist"}
            alpha={v.alpha}
            adjust={v.bw}
            xLabel="Exam score"
          />
        ),
        note:
          v.show === "kde"
            ? `A KDE puts a small bell curve on every score and adds them up. ${v.bw < 0.6 ? "This bandwidth is too narrow: the bumps are noise." : v.bw > 1.8 ? "This bandwidth is too wide: the curves are flatter than the data." : "Near 1 (Scott's rule) the curve is smooth but keeps its shape."}`
            : v.bins <= 5
              ? "With this few bins, both groups become blocks and the peaks are lost."
              : v.bins >= 60
                ? "With this many bins, the bars jump up and down because each holds only a few scores."
                : `Group A centres on ${fmt(mean(sets[0].values), 1)} and Group B on ${fmt(mean(sets[1].values), 1)}. Group B is wider.`,
        code: `${HEAD}np.random.seed(42)\ndf = pd.DataFrame({\n    "Group_A": np.random.normal(50, 10, 500),\n    "Group_B": np.random.normal(80, 15, 500),\n})\n\nfig, ax = plt.subplots(figsize=(8, 4))\n${parts.join("\n")}\nax.set_xlabel("Exam score")\nplt.show()`,
      };
    },
  },

  "dv-pd-e4": {
    intro:
      "A box plot marks a value as an outlier when it is more than whis × IQR beyond the box. Move that limit and add or remove the extreme salaries.",
    controls: [
      { key: "whis", label: "whis", type: "range", min: 0.5, max: 3, step: 0.1, init: 1.5 },
      { key: "extra", label: "Add the extreme salaries", type: "toggle", init: true },
      {
        key: "fliers",
        label: "showfliers",
        type: "toggle",
        init: true,
        hint: "Draw the outlier points",
      },
    ],
    goals: [
      {
        text: "Raise whis until only the added extreme salaries are marked",
        done: (v) =>
          v.extra &&
          SALARIES.every(
            (d) => boxStats([...d.base, ...d.extra], v.whis).out.length <= d.extra.length,
          ),
      },
      { text: "Remove the extremes and see how little the medians move", done: (v) => !v.extra },
    ],
    render: (v) => {
      const groups = SALARIES.map((d) => ({
        name: d.name,
        values: v.extra ? [...d.base, ...d.extra] : d.base,
      }));
      const stats = groups.map((g) => boxStats(g.values, v.whis));
      return {
        view: (
          <Boxes
            title="Salary by Department"
            groups={groups}
            whis={v.whis}
            fliers={v.fliers}
            yLabel="Annual salary ($)"
          />
        ),
        note: `${sum(stats.map((s) => s.out.length))} outliers with whis=${v.whis}. The extremes barely move the medians, because the median depends on order, not size.`,
        code: `${HEAD}np.random.seed(101)\nrows = []\nfor dept in ["Engineering", "Marketing", "Sales", "HR"]:\n    s = np.random.normal(90000 if dept == "Engineering" else 60000, 15000, 100)\n${v.extra ? '    s = np.append(s, [160000, 175000, 20000] if dept == "Engineering" else [130000])\n' : ""}    rows += [{"Department": dept, "Salary": x} for x in s]\ndf = pd.DataFrame(rows)\n\ndf.boxplot(column="Salary", by="Department", grid=False, whis=${v.whis}, showfliers=${PY(v.fliers)})\nplt.suptitle("")\nplt.title("Salary by Department")\nplt.show()`,
        table: {
          head: ["Department", "Q1", "Median", "Q3", "IQR", "Outliers"],
          rows: groups.map((g, i) => [
            g.name,
            thousands(stats[i].q1),
            thousands(stats[i].med),
            thousands(stats[i].q3),
            thousands(stats[i].iqr),
            stats[i].out.length,
          ]),
        },
      };
    },
  },

  "dv-pd-e5": {
    intro:
      "When points pile up, a scatter plot turns into a blob. Add points and compare it with hexagonal bins that count them.",
    controls: [
      {
        key: "kind",
        label: "Plot",
        type: "select",
        init: "scatter",
        options: [
          ["scatter", "plot.scatter"],
          ["hexbin", "plot.hexbin"],
        ],
      },
      { key: "n", label: "Points", type: "range", min: 100, max: 5000, step: 100, init: 1000 },
      {
        key: "alpha",
        label: "alpha (scatter)",
        type: "range",
        min: 0.05,
        max: 1,
        step: 0.05,
        init: 0.9,
      },
      { key: "grid", label: "gridsize (hexbin)", type: "range", min: 8, max: 45, init: 20 },
      {
        key: "map",
        label: "cmap",
        type: "select",
        init: "viridis",
        options: COLORMAPS.filter((c) => c !== "coolwarm"),
      },
    ],
    goals: [
      {
        text: "Draw 3000 points or more and lower alpha to 0.2 or less to see where they are dense",
        done: (v) => v.kind === "scatter" && v.n >= 3000 && v.alpha <= 0.2,
      },
      { text: "Show the same data as a hexbin", done: (v) => v.kind === "hexbin" && v.n >= 3000 },
    ],
    render: (v) => {
      const pts = AD.slice(0, v.n);
      const [x, y]: [number, number][] = [
        [35, 165],
        [10, 150],
      ];
      const r = pearson(
        pts.map((p) => p.x),
        pts.map((p) => p.y),
      );
      let most = 0;
      const chart =
        v.kind === "scatter" ? (
          <Dots
            title="Ad Spend vs Sales"
            x={x}
            y={y}
            xLabel="Ad_Spend"
            yLabel="Sales"
            alpha={v.alpha}
            points={pts.map((p) => ({
              x: p.x,
              y: p.y,
              r: 3.5,
              color: cmap(v.map, (p.roi - 10) / 90),
              tip: `Spend ${fmt(p.x, 1)}, sales ${fmt(p.y, 1)}, ROI ${fmt(p.roi, 0)}`,
            }))}
          />
        ) : (
          <Plot
            title="Ad Spend vs Sales, counted in hexagons"
            x={x}
            y={y}
            xLabel="Ad_Spend"
            yLabel="Sales"
            grid="none"
          >
            {(sx, sy) => {
              const size = (sx(155) - sx(45)) / v.grid / Math.sqrt(3);
              const cells = hexbin(pts, sx, sy, size);
              most = Math.max(...cells.map((c) => c.n));
              return cells.map((c) => (
                <path
                  key={`${c.x},${c.y}`}
                  fill={cmap(v.map, c.n / most)}
                  d={`${linePath(range(6).map((k) => [c.x + size * Math.sin((k * Math.PI) / 3), c.y - size * Math.cos((k * Math.PI) / 3)]))}Z`}
                >
                  <title>{`${c.n} points`}</title>
                </path>
              ));
            }}
          </Plot>
        );
      return {
        view: (
          <>
            {chart}
            <ColorBar
              map={v.map}
              lo={v.kind === "scatter" ? "10" : "few"}
              hi={v.kind === "scatter" ? "100" : "many"}
              label={v.kind === "scatter" ? "ROI" : "Points per hexagon"}
            />
          </>
        ),
        note: `Correlation is ${fmt(r)}. ${v.kind === "hexbin" ? "Colour now means count, so the dense centre is easy to see however many points there are." : v.n >= 2000 && v.alpha > 0.4 ? "The middle is a solid blob: you cannot tell 10 points from 100." : "Colour shows ROI, which is unrelated to position here."}`,
        code: `${HEAD}np.random.seed(42)\nn = ${v.n}\nx = np.random.normal(100, 15, n)\ndf = pd.DataFrame({\n    "Ad_Spend": x,\n    "Sales": x * 0.8 + np.random.normal(0, 10, n),\n    "ROI": np.random.uniform(10, 100, n),\n})\n\n${v.kind === "scatter" ? `df.plot.scatter(x="Ad_Spend", y="Sales", c="ROI", cmap="${v.map}", alpha=${v.alpha})` : `df.plot.hexbin(x="Ad_Spend", y="Sales", gridsize=${v.grid}, cmap="${v.map}")`}\nplt.show()`,
      };
    },
  },

  "dv-pd-e6": {
    intro:
      "Area charts of website visitors. Stacking adds the sources up; without stacking they hide each other.",
    controls: [
      {
        key: "mode",
        label: "Mode",
        type: "select",
        init: "stacked",
        options: [
          ["stacked", "stacked=True"],
          ["plain", "stacked=False"],
          ["share", "Share of total (100%)"],
        ],
      },
      { key: "alpha", label: "alpha", type: "range", min: 0.1, max: 1, step: 0.1, init: 0.7 },
    ],
    goals: [
      {
        text: "Turn stacking off and lower alpha to 0.4 or less so every area is visible",
        done: (v) => v.mode === "plain" && v.alpha <= 0.4,
      },
      {
        text: "Find out which source is gaining share of the traffic",
        done: (v) => v.mode === "share",
      },
    ],
    render: (v) => {
      const n = 6;
      const total = range(n).map((i) => sum(TRAFFIC.map((s) => s.values[i])));
      const val = (s: (typeof TRAFFIC)[number], i: number) =>
        v.mode === "share" ? (100 * s.values[i]) / total[i] : s.values[i];
      const stacked = v.mode !== "plain";
      const top = v.mode === "share" ? 100 : stacked ? Math.max(...total) * 1.05 : 31000;
      return {
        view: (
          <Plot
            title={
              v.mode === "share" ? "Share of Visitors by Source" : "Monthly Visitors by Source"
            }
            x={[0, 5]}
            y={[0, top]}
            xTicks={range(n).map((at) => ({ at, label: MONTHS[at] }))}
            yLabel={v.mode === "share" ? "Share (%)" : "Monthly visitors"}
            legend={TRAFFIC.map((s, i) => ({ name: s.name, color: SERIES[i] }))}
            hover={(x) => {
              const at = clamp(Math.round(x), 0, 5);
              return {
                at,
                text: `${MONTHS[at]}: ${TRAFFIC.map((s) => `${s.name} ${v.mode === "share" ? `${fmt(val(s, at), 1)}%` : thousands(val(s, at))}`).join(", ")}`,
              };
            }}
          >
            {(sx, sy) => {
              const base = new Array(n).fill(0);
              return TRAFFIC.map((s, k) => {
                const lo = [...base];
                const hi = lo.map((b, i) => b + val(s, i));
                if (stacked) hi.forEach((h, i) => (base[i] = h));
                const edge = linePath(hi.map((h, i) => [sx(i), sy(h)]));
                return (
                  <g key={s.name}>
                    <path
                      d={`${edge}${linePath(
                        range(n)
                          .reverse()
                          .map((i) => [sx(i), sy(lo[i])]),
                      ).replace("M", "L")}Z`}
                      fill={SERIES[k]}
                      fillOpacity={v.alpha}
                    />
                    <path
                      d={edge}
                      fill="none"
                      stroke={stacked ? "#fff" : SERIES[k]}
                      strokeWidth="2"
                    />
                  </g>
                );
              });
            }}
          </Plot>
        ),
        note:
          v.mode === "share"
            ? `Social grows from ${fmt(val(TRAFFIC[3], 0), 0)}% to ${fmt(val(TRAFFIC[3], 5), 0)}% of visitors while Organic falls from ${fmt(val(TRAFFIC[0], 0), 0)}% to ${fmt(val(TRAFFIC[0], 5), 0)}%, although Organic still grows in number.`
            : stacked
              ? `The top edge is the total: ${thousands(total[0])} in January, ${thousands(total[5])} in June. Read a source by its thickness, not its height.`
              : "Every area starts at zero, so the heights are true values, but areas in front cover the ones behind. That is why alpha matters here.",
        code: `${HEAD}df = pd.DataFrame({\n${TRAFFIC.map((s) => `    "${s.name}": [${s.values.join(", ")}],`).join("\n")}\n}, index=["Jan", "Feb", "Mar", "Apr", "May", "Jun"])\n${v.mode === "share" ? "df = df.div(df.sum(axis=1), axis=0) * 100\n" : ""}\ndf.plot.area(stacked=${PY(stacked)}, alpha=${v.alpha})\nplt.ylabel("${v.mode === "share" ? "Share (%)" : "Monthly visitors"}")\nplt.show()`,
        table: {
          head: ["Month", ...TRAFFIC.map((s) => s.name), "Total"],
          rows: range(n).map((i) => [MONTHS[i], ...TRAFFIC.map((s) => s.values[i]), total[i]]),
        },
      };
    },
  },

  "dv-pd-e7": {
    intro:
      "Rotate, explode and hollow out a market-share pie, then compare it with a bar chart of the same numbers.",
    controls: [
      {
        key: "kind",
        label: "Chart",
        type: "select",
        init: "pie",
        options: [
          ["pie", "Pie"],
          ["donut", "Donut"],
          ["bar", "Bars"],
        ],
      },
      {
        key: "start",
        label: "startangle",
        type: "range",
        min: 0,
        max: 350,
        step: 10,
        init: 140,
        unit: "°",
      },
      {
        key: "explode",
        label: "explode (Company A)",
        type: "range",
        min: 0,
        max: 0.3,
        step: 0.02,
        init: 0.08,
      },
      { key: "digits", label: "Decimals in autopct", type: "range", min: 0, max: 2, init: 1 },
    ],
    goals: [
      {
        text: "Start the first slice at 12 o'clock",
        done: (v) => v.kind !== "bar" && v.start === 90,
      },
      {
        text: "Switch to bars and compare B with C. Which chart makes it easier?",
        done: (v) => v.kind === "bar",
      },
    ],
    render: (v) => ({
      view:
        v.kind === "bar" ? (
          <Bars
            title="Smartphone Market Share"
            cats={MARKET.map((m) => m.name)}
            series={[{ name: "Share", values: MARKET.map((m) => m.value) }]}
            labels
            valueLabel="Share (%)"
            digits={v.digits}
          />
        ) : (
          <Pie
            title="Smartphone Market Share"
            parts={MARKET}
            start={v.start}
            explode={v.explode}
            hole={v.kind === "donut" ? 0.6 : 0}
            digits={v.digits}
          />
        ),
      note:
        v.kind === "bar"
          ? "Bars share one baseline, so 25% against 20% is obvious. Prefer bars when close values must be compared."
          : "Slices run counter-clockwise from startangle, measured from the right. A pie works for a few parts of one whole. The shares must add up to 100%.",
      code: `${HEAD}s = pd.Series([35, 25, 20, 12, 8],\n              index=["Company A", "Company B", "Company C", "Company D", "Others"])\n\n${
        v.kind === "bar"
          ? `ax = s.plot.bar(rot=0, ylabel="Share (%)")\nax.bar_label(ax.containers[0], fmt="%.${v.digits}f")`
          : `s.plot.pie(\n    autopct="%1.${v.digits}f%%",\n    startangle=${v.start},\n    explode=[${v.explode}, 0, 0, 0, 0],${v.kind === "donut" ? '\n    wedgeprops={"width": 0.4},\n    pctdistance=0.8,' : ""}\n)\nplt.ylabel("")`
      }\nplt.title("Smartphone Market Share")\nplt.show()`,
    }),
  },

  "dv-pd-e8": {
    intro:
      "Four server metrics with very different scales. Give each its own panel and choose how the panels are arranged.",
    controls: [
      { key: "sub", label: "subplots=True", type: "toggle", init: false },
      {
        key: "layout",
        label: "layout (rows, cols)",
        type: "select",
        init: "2,2",
        options: [
          ["2,2", "(2, 2)"],
          ["4,1", "(4, 1)"],
          ["1,4", "(1, 4)"],
        ],
      },
      { key: "sharey", label: "sharey=True", type: "toggle", init: false },
      { key: "days", label: "Days shown", type: "range", min: 20, max: 100, step: 10, init: 100 },
    ],
    goals: [
      {
        text: "Turn on subplots so memory usage becomes readable",
        done: (v) => v.sub && !v.sharey,
      },
      { text: "Share the y-axis and see why it hurts here", done: (v) => v.sub && v.sharey },
      {
        text: "Stack the panels in one column so the dates line up",
        done: (v) => v.sub && v.layout === "4,1",
      },
    ],
    render: (v) => {
      const [rows, cols] = v.layout.split(",").map(Number);
      const series = METRICS.map((m) => ({ ...m, values: m.values.slice(0, v.days) }));
      const labels = range(v.days).map((i) =>
        new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(5, 10),
      );
      const [w, h] = cols === 4 ? [260, 300] : cols === 1 ? [640, 150] : [340, 210];
      return {
        view: v.sub ? (
          <div
            className="grid gap-2"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
          >
            {series.map((s, i) => (
              <Lines
                key={s.name}
                title={s.name}
                labels={labels}
                series={[{ ...s, color: SERIES[i], width: 1.5 }]}
                y={v.sharey ? [0, 380] : undefined}
                w={w}
                h={h}
                maxTicks={cols === 1 ? 8 : 3}
                digits={1}
                noHover
              />
            ))}
          </div>
        ) : (
          <Lines
            title="All metrics on one axis"
            labels={labels}
            series={series.map((s) => ({ ...s, width: 1.5 }))}
            maxTicks={8}
            digits={1}
          />
        ),
        note: !v.sub
          ? "On one axis, Disk_IOPS near 300 squeezes everything else flat. Memory (4 to 16 GB) looks like a constant."
          : v.sharey
            ? "One shared scale brings the problem back: the small metrics are flat again. Share y only when the units match."
            : `Each panel has its own scale. ${rows === 4 ? "In one column the dates line up, so a spike can be traced across panels." : "Compare shapes between panels, not heights."}`,
        code: `${HEAD}np.random.seed(42)\ndates = pd.date_range("2026-01-01", periods=${v.days}, freq="D")\ndf = pd.DataFrame({\n    "CPU_Usage": np.random.normal(60, 15, ${v.days}).clip(10, 100),\n    "Memory_GB": np.random.normal(12, 2, ${v.days}).clip(4, 16),\n    "Network_MBps": np.random.exponential(50, ${v.days}),\n    "Disk_IOPS": np.random.poisson(300, ${v.days}),\n}, index=dates)\n\n${v.sub ? `df.plot(subplots=True, layout=(${rows}, ${cols}), sharex=True, sharey=${PY(v.sharey)}, figsize=(10, 6), grid=True)` : "df.plot(figsize=(10, 6), grid=True)"}\nplt.tight_layout()\nplt.show()`,
        table: {
          head: ["Metric", "Mean", "Min", "Max"],
          rows: series.map((s) => [
            s.name,
            fmt(mean(s.values), 1),
            fmt(Math.min(...s.values), 1),
            fmt(Math.max(...s.values), 1),
          ]),
        },
      };
    },
  },

  "dv-pd-e9": {
    intro:
      "Units sold (hundreds) and conversion rate (a few percent) do not fit one scale. Compare three ways to show them together.",
    controls: [
      {
        key: "mode",
        label: "Second measure",
        type: "select",
        init: "one",
        options: [
          ["one", "Same y-axis"],
          ["dual", "secondary_y=True"],
          ["index", "Both indexed to 100"],
        ],
      },
      {
        key: "zero",
        label: "Rate axis starts at",
        type: "range",
        min: 0,
        max: 2,
        step: 0.5,
        init: 0,
        unit: "%",
        hint: "Only used with secondary_y",
      },
    ],
    goals: [
      {
        text: "Make the conversion rate readable with a second axis",
        done: (v) => v.mode === "dual",
      },
      {
        text: "Move the start of the rate axis and see the same data tell a different story",
        done: (v) => v.mode === "dual" && v.zero >= 1.5,
      },
      { text: "Compare growth honestly by indexing both to 100", done: (v) => v.mode === "index" },
    ],
    render: (v) => {
      const units = "Ad_Campaign_Units";
      const rate = "Conversion_Rate_Pct";
      const data = `df = pd.DataFrame({\n    "${units}": [${UNITS.join(", ")}],\n    "${rate}": [${RATE.join(", ")}],\n}, index=[${MONTHS.map((m) => `"${m}"`).join(", ")}])`;
      if (v.mode === "index") {
        const a = UNITS.map((u) => (100 * u) / UNITS[0]);
        const b = RATE.map((u) => (100 * u) / RATE[0]);
        return {
          view: (
            <Lines
              title="Growth since January (January = 100)"
              labels={MONTHS}
              series={[
                { name: units, values: a, marker: "o" },
                { name: rate, values: b, marker: "s" },
              ]}
              y={[80, 370]}
              yLabel="Index"
              digits={0}
            />
          ),
          note: `One axis and one meaning: units grew to ${fmt(a[11], 0)} and the rate to ${fmt(b[11], 0)}. Nothing depends on how two axes were lined up.`,
          code: `${HEAD}${data}\n\n(df / df.iloc[0] * 100).plot(marker="o", title="January = 100")\nplt.show()`,
        };
      }
      const dual = v.mode === "dual";
      return {
        view: (
          <Plot
            title="Campaign Units and Conversion Rate"
            x={[-0.5, 11.5]}
            y={[0, 380]}
            xTicks={MONTHS.map((label, at) => ({ at, label }))}
            yLabel={dual ? "Units" : "Units and percent"}
            grid="y"
            right={dual ? { domain: [v.zero, 6], label: "Conversion rate (%)" } : undefined}
            legend={[
              { name: units, color: SERIES[0] },
              { name: `${rate}${dual ? " (right)" : ""}`, color: SERIES[1], shape: "line" },
            ]}
            hover={(x) => {
              const at = clamp(Math.round(x), 0, 11);
              return { at, text: `${MONTHS[at]}: ${UNITS[at]} units, ${RATE[at]}%` };
            }}
          >
            {(sx, sy, sr) => (
              <>
                {UNITS.map((u, i) => (
                  <rect
                    key={i}
                    x={sx(i - 0.3)}
                    width={sx(0.6) - sx(0)}
                    y={sy(u)}
                    height={sy(0) - sy(u)}
                    rx="2"
                    fill={SERIES[0]}
                  />
                ))}
                <path
                  d={linePath(RATE.map((r, i) => [sx(i), dual ? sr(r) : sy(r)]))}
                  fill="none"
                  stroke={SERIES[1]}
                  strokeWidth="3"
                />
              </>
            )}
          </Plot>
        ),
        note: dual
          ? `Both are readable now, but the crossing points mean nothing: they depend on where each axis starts and ends.${v.zero ? ` Starting the rate at ${v.zero}% makes the same growth look steeper.` : ""}`
          : "The rate is there, flat along the bottom. 5.5 cannot be seen on an axis that goes to 380.",
        code: `${HEAD}${data}\n\nax = df["${units}"].plot(kind="bar", color="${SERIES[0]}", legend=True)\nax2 = df["${rate}"].plot(color="${SERIES[1]}", marker="o", ${dual ? "secondary_y=True, " : ""}ax=ax, legend=True)${dual ? `\nax2.set_ylim(${v.zero}, 6)\nax2.set_ylabel("Conversion rate (%)")` : ""}\nax.set_ylabel("Units")\nplt.show()`,
      };
    },
  },

  "dv-pd-e10": {
    intro:
      "A noisy daily stock price. Rolling averages smooth it, and resampling groups the days into longer periods.",
    controls: [
      {
        key: "short",
        label: "Short window",
        type: "range",
        min: 2,
        max: 30,
        init: 7,
        unit: " days",
      },
      {
        key: "long",
        label: "Long window",
        type: "range",
        min: 10,
        max: 120,
        step: 5,
        init: 30,
        unit: " days",
      },
      {
        key: "freq",
        label: "Resample first",
        type: "select",
        init: "D",
        options: [
          ["D", "Daily (no resampling)"],
          ["W", "Weekly mean (W)"],
          ["ME", "Monthly mean (ME)"],
        ],
      },
      { key: "days", label: "Days shown", type: "range", min: 60, max: 517, init: 517 },
    ],
    goals: [
      {
        text: "Use a long window of 90 days or more and see the line lag behind the price",
        done: (v) => v.long >= 90 && v.freq === "D",
      },
      { text: "Replace the daily noise with monthly averages", done: (v) => v.freq === "ME" },
    ],
    render: (v) => {
      const from = 517 - v.days;
      const intro = `${HEAD}np.random.seed(42)\ndates = pd.date_range("2025-01-01", "2026-06-01", freq="D")\nprice = 100 * np.exp(np.cumsum(np.random.normal(0.0005, 0.015, len(dates))))\ndf = pd.DataFrame({"Close": price}, index=dates)\n\n`;
      if (v.freq !== "D") {
        const buckets = new Map<string, number[]>();
        range(517)
          .slice(from)
          .forEach((i) => {
            const d = new Date(Date.UTC(2025, 0, 1 + i));
            // Weeks end on Sunday, as pandas' "W" does
            const key =
              v.freq === "ME"
                ? d.toISOString().slice(0, 7)
                : dayLabel(i + ((7 - d.getUTCDay()) % 7));
            buckets.set(key, [...(buckets.get(key) ?? []), PRICE[i]]);
          });
        const labels = [...buckets.keys()];
        return {
          view: (
            <Lines
              title={`Average price per ${v.freq === "ME" ? "month" : "week"}`}
              labels={labels}
              series={[
                {
                  name: "Close",
                  values: [...buckets.values()].map(mean),
                  marker: labels.length < 40 ? "o" : undefined,
                },
              ]}
              yLabel="Price ($)"
              maxTicks={6}
            />
          ),
          note: `${v.days} daily prices became ${labels.length} averages. Resampling gives fewer rows; rolling keeps one value per day.`,
          code: `${intro}df["Close"].iloc[-${v.days}:].resample("${v.freq}").mean().plot(marker="o")\nplt.ylabel("Price ($)")\nplt.show()`,
        };
      }
      const cut = (a: (number | null)[]) => a.slice(from);
      return {
        view: (
          <Lines
            title="Daily Close and Moving Averages"
            labels={range(517).slice(from).map(dayLabel)}
            series={[
              { name: "Close", values: cut(PRICE), color: "#b5b5b5", width: 1.2 },
              {
                name: `MA_${v.short}`,
                values: cut(rolling(PRICE, v.short)),
                color: SERIES[1],
                width: 2,
              },
              {
                name: `MA_${v.long}`,
                values: cut(rolling(PRICE, v.long)),
                color: SERIES[0],
                width: 2.5,
              },
            ]}
            yLabel="Price ($)"
            maxTicks={6}
          />
        ),
        note: `Each average looks back over its window, so it needs ${v.long} days before MA_${v.long} has a first value, and it turns later than the price does. A longer window is smoother but later.`,
        code: `${intro}df["MA_${v.short}"] = df["Close"].rolling(window=${v.short}).mean()\ndf["MA_${v.long}"] = df["Close"].rolling(window=${v.long}).mean()\ndf.iloc[-${v.days}:].plot(figsize=(10, 5), color=["lightgray", "${SERIES[1]}", "${SERIES[0]}"])\nplt.ylabel("Price ($)")\nplt.show()`,
      };
    },
  },
};
