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
  SERIES,
} from "./charts";
import { IRIS, TIPS } from "./datasets";
import {
  cmap,
  COLORMAPS,
  fmt,
  histogram,
  kde,
  mean,
  normals,
  pearson,
  quantile,
  range,
  ranks,
  rng,
  sum,
  thousands,
} from "./stats";
import { COUNTRIES, OTHER_LAND } from "./world-map";

const PY = (b: boolean) => (b ? "True" : "False");
const SNS =
  "import numpy as np\nimport pandas as pd\nimport seaborn as sns\nimport matplotlib.pyplot as plt\n\n";
const PX = "import numpy as np\nimport pandas as pd\nimport plotly.express as px\n\n";

const SAMPLE = normals(5, 2000, 50, 10);

const REGION_SALES = [
  { name: "North", values: normals(61, 100, 60, 8) },
  { name: "South", values: normals(62, 100, 70, 8) },
  { name: "East", values: [...normals(63, 50, 48, 4), ...normals(64, 50, 76, 4)] },
  { name: "West", values: normals(65, 100, 62, 14) },
];

const REL = (() => {
  const r = rng(1);
  return range(100).map(() => {
    const cat = Math.floor(3 * r());
    const x = r();
    return {
      x,
      y: 0.15 + 0.22 * cat + 0.3 * x + 0.18 * (r() - 0.5),
      cat,
      group: r() < 0.5 ? 0 : 1,
      size: r(),
    };
  });
})();
const RAND = ((r) => range(4).map(() => range(500).map(() => r())))(rng(8));
const corrOf = (method: string, n: number) => {
  const cols = RAND.map((c) => (method === "spearman" ? ranks(c.slice(0, n)) : c.slice(0, n)));
  return cols.map((a) => cols.map((b) => pearson(a, b)));
};
const strongest = (m: number[][]) =>
  Math.max(...m.flatMap((r, i) => r.filter((_, j) => j < i).map(Math.abs)));

const IRIS_COLS = ["sepal_length", "sepal_width", "petal_length", "petal_width"];
const SPECIES = ["setosa", "versicolor", "virginica"];

const M5 = ["Jan", "Feb", "Mar", "Apr", "May"];
const REV = [1200, 1500, 1100, 1800, 2000];
const COST = [900, 1000, 1150, 1200, 1250];

const CLOUD = ((r) =>
  range(50).map(() => ({
    x: r() * 100,
    y: r() * 100,
    z: r() * 100,
    size: 10 + r() * 40,
    cat: r() < 0.5 ? 0 : 1,
  })))(rng(2));

const RAW: [string, number | null][] = [
  ["North", 200],
  ["South", 150],
  ["East", null],
  ["West", 300],
  ["North", 250],
  ["South", 180],
];
const REGIONS = ["North", "South", "East", "West"];
const SALES90 = ((r) =>
  range(90).map(() => ({
    region: REGIONS[Math.floor(4 * r())],
    sales: 100 + Math.floor(400 * r()),
  })))(rng(7));
const day = (i: number) => new Date(Date.UTC(2024, 0, 1 + i)).toISOString().slice(5, 10);

const median = (a: number[]) =>
  quantile(
    [...a].sort((x, y) => x - y),
    0.5,
  );

export const seabornPlotlyLabs: Record<string, Lab> = {
  "dv-sp-e1-1": {
    intro:
      "sns.histplot on normally distributed data. Watch how sample size and bin count change what you believe about the shape.",
    controls: [
      { key: "n", label: "Sample size", type: "range", min: 20, max: 2000, step: 20, init: 500 },
      { key: "bins", label: "bins", type: "range", min: 4, max: 60, init: 20 },
      { key: "kde", label: "kde=True", type: "toggle", init: false },
      { key: "bw", label: "bw_adjust", type: "range", min: 0.2, max: 3, step: 0.1, init: 1 },
      { key: "stat", label: "stat", type: "select", init: "count", options: ["count", "density"] },
    ],
    goals: [
      { text: "Take 40 samples or fewer: does it still look like a bell?", done: (v) => v.n <= 40 },
      {
        text: "Add the KDE and make it too wiggly with a small bw_adjust",
        done: (v) => v.kde && v.bw <= 0.4,
      },
    ],
    render: (v) => {
      const data = SAMPLE.slice(0, v.n);
      return {
        view: (
          <Hist
            title="Distribution of Sample Data"
            sets={[{ name: "Values", values: data }]}
            bins={v.bins}
            show={v.kde ? "both" : "hist"}
            density={v.stat === "density"}
            adjust={v.bw}
            xLabel="Value"
          />
        ),
        note: `Sample mean ${fmt(mean(data), 1)}; the true mean is 50. ${v.n <= 40 ? "Small samples from a perfect bell curve often look lopsided." : "With this many values the bell shape shows."}${v.kde && v.bw <= 0.4 ? " The bumps in the curve come from single points, not from the population." : ""}`,
        code: `${SNS}sns.set_theme(style="whitegrid")\nrng = np.random.default_rng(5)\ndata = rng.normal(loc=50, scale=10, size=${v.n})\n\nsns.histplot(data, bins=${v.bins}, stat="${v.stat}"${v.kde ? `, kde=True, kde_kws={"bw_adjust": ${v.bw}}` : ""}, color="teal")\nplt.xlabel("Value")\nplt.show()`,
      };
    },
  },

  "dv-sp-e1-2": {
    intro:
      "One of these four regions has two separate groups of customers. See which plot gives it away.",
    controls: [
      {
        key: "kind",
        label: "Plot",
        type: "select",
        init: "box",
        options: [
          ["box", "sns.boxplot"],
          ["violin", "sns.violinplot"],
        ],
      },
      {
        key: "inner",
        label: 'Mini box inside the violin (inner="box")',
        type: "toggle",
        init: true,
      },
      {
        key: "bw",
        label: "bw_adjust (violin)",
        type: "range",
        min: 0.3,
        max: 3,
        step: 0.1,
        init: 1,
      },
    ],
    goals: [
      { text: "Find the region with two groups", done: (v) => v.kind === "violin" && v.bw <= 1.5 },
      {
        text: "Smooth the violin so much that the two groups merge",
        done: (v) => v.kind === "violin" && v.bw >= 2.5,
      },
    ],
    render: (v) => ({
      view: (
        <Boxes
          title="Sales by Region"
          groups={REGION_SALES}
          violin={v.kind === "violin"}
          inner={v.inner}
          adjust={v.bw}
          yLabel="Sales"
        />
      ),
      note:
        v.kind === "box"
          ? "East just looks like a tall box. A box plot only knows five numbers, so it cannot show two groups."
          : v.bw >= 2.5
            ? "Too much smoothing hides the two groups again. Always try more than one bandwidth."
            : "East has two bulges with a gap at its median: hardly any customer there spends the 'typical' amount.",
      code: `${SNS}rng = np.random.default_rng(6)\ndf = pd.DataFrame({\n    "Region": np.repeat(["North", "South", "East", "West"], 100),\n    "Sales": np.concatenate([\n        rng.normal(60, 8, 100),\n        rng.normal(70, 8, 100),\n        rng.normal(48, 4, 50), rng.normal(76, 4, 50),  # two groups\n        rng.normal(62, 14, 100),\n    ]),\n})\n\n${v.kind === "box" ? 'sns.boxplot(data=df, x="Region", y="Sales")' : `sns.violinplot(data=df, x="Region", y="Sales", inner=${v.inner ? '"box"' : "None"}, bw_adjust=${v.bw})`}\nplt.show()`,
      table: {
        head: ["Region", "Mean", "Q1", "Median", "Q3"],
        rows: REGION_SALES.map((g) => {
          const s = [...g.values].sort((a, b) => a - b);
          return [g.name, fmt(mean(s), 1), ...[0.25, 0.5, 0.75].map((q) => fmt(quantile(s, q), 1))];
        }),
      },
    }),
  },

  "dv-sp-e1-3": {
    intro:
      "Without extra encodings this is one cloud. Add hue, style and size and see what each reveals.",
    controls: [
      { key: "hue", label: 'hue="category"', type: "toggle", init: false },
      { key: "style", label: 'style="group"', type: "toggle", init: false },
      { key: "size", label: 'size="value"', type: "toggle", init: false },
      {
        key: "double",
        label: "Encode category twice (hue and style)",
        type: "toggle",
        init: false,
        hint: "Safer for colour-blind readers and black-and-white print",
      },
    ],
    goals: [
      { text: "Find the encoding that reveals three parallel bands", done: (v) => v.hue },
      { text: "Make the categories readable without colour", done: (v) => v.hue && v.double },
      {
        text: "Switch on everything and decide if it is still readable",
        done: (v) => v.hue && v.style && v.size,
      },
    ],
    render: (v) => {
      const cats = ["A", "B", "C"];
      const shapes = ["o", "s", "^"];
      const byShape = v.double ? "category" : v.style ? "group" : null;
      return {
        view: (
          <Dots
            title="x against y"
            x={[-0.03, 1.03]}
            y={[0, 1.05]}
            xLabel="x"
            yLabel="y"
            points={REL.map((p) => ({
              x: p.x,
              y: p.y,
              color: v.hue ? SERIES[p.cat] : "#7a7a7a",
              shape: byShape === "category" ? shapes[p.cat] : byShape ? ["o", "s"][p.group] : "o",
              r: v.size ? 3 + 6 * p.size : 5,
              tip: `Category ${cats[p.cat]}, group G${p.group + 1}`,
            }))}
            legend={
              v.hue
                ? cats.map((c, i) => ({
                    name: `Category ${c}${v.double ? ` (${["circle", "square", "triangle"][i]})` : ""}`,
                    color: SERIES[i],
                    shape: "dot" as const,
                  }))
                : undefined
            }
          />
        ),
        note: `${v.hue ? "Hue splits the cloud into three rising bands. That pattern was invisible in one colour." : "One grey cloud with a weak trend."}${byShape === "group" ? " Style (circle for G1, square for G2) shows no pattern, because group is random." : ""}${v.hue && v.style && v.size ? " With hue, style and size together each point needs decoding. Two encodings are usually enough." : ""}`,
        code: `${SNS}rng = np.random.default_rng(1)\ncat = rng.integers(0, 3, 100)\nx = rng.random(100)\ndf = pd.DataFrame({\n    "x": x,\n    "y": 0.15 + 0.22 * cat + 0.3 * x + 0.18 * (rng.random(100) - 0.5),\n    "category": np.array(["A", "B", "C"])[cat],\n    "group": rng.choice(["G1", "G2"], 100),\n    "value": rng.random(100),\n})\n\nsns.scatterplot(data=df, x="x", y="y"${v.hue ? ', hue="category"' : ""}${byShape ? `, style="${byShape}"` : ""}${v.size ? ', size="value"' : ""})\nplt.show()`,
      };
    },
  },

  "dv-sp-e2-1": {
    intro:
      "These four columns are pure random numbers, so every true correlation is zero. See how large the heatmap makes them look when there are few rows.",
    controls: [
      { key: "n", label: "Rows of data", type: "range", min: 5, max: 500, step: 5, init: 50 },
      {
        key: "method",
        label: "Method",
        type: "select",
        init: "pearson",
        options: ["pearson", "spearman"],
      },
      {
        key: "map",
        label: "cmap",
        type: "select",
        init: "coolwarm",
        options: ["coolwarm", "Blues", "viridis", "jet"],
      },
      { key: "fixed", label: "vmin=-1, vmax=1", type: "toggle", init: true },
      { key: "mask", label: "Hide the repeated upper half", type: "toggle", init: false },
    ],
    goals: [
      {
        text: "Find a sample size where random columns show a correlation above 0.4",
        done: (v) => strongest(corrOf(v.method, v.n)) > 0.4,
      },
      { text: "Use 400 rows or more and watch them fade towards zero", done: (v) => v.n >= 400 },
      {
        text: "Remove the fixed range and see weak correlations look strong",
        done: (v) => !v.fixed,
      },
    ],
    render: (v) => {
      const m = corrOf(v.method, v.n);
      const off = m.flatMap((r, i) => r.filter((_, j) => j !== i));
      const [lo, hi] = v.fixed ? [-1, 1] : [Math.min(...off), v.mask ? Math.max(...off) : 1];
      return {
        view: (
          <Heat
            title={`Correlation of random columns, ${v.n} rows`}
            rows={["A", "B", "C", "D"]}
            cols={["A", "B", "C", "D"]}
            values={m}
            map={v.map}
            lo={lo}
            hi={hi}
            annot
            hide={v.mask ? (r, c) => c >= r : undefined}
          />
        ),
        note: `Strongest value: ${fmt(strongest(m))}, from data with no relationship at all. ${v.n <= 30 ? "Small samples produce large correlations by luck." : "More rows bring the values closer to zero."}${v.fixed ? "" : " Without a fixed range the colours stretch to fit, so weak values look dramatic."}`,
        code: `${SNS}rng = np.random.default_rng(8)\ndf = pd.DataFrame(rng.random((${v.n}, 4)), columns=list("ABCD"))\ncorr = df.corr(method="${v.method}")\n${v.mask ? "mask = np.triu(np.ones_like(corr, dtype=bool))\n" : ""}\nsns.heatmap(corr, annot=True, fmt=".2f", cmap="${v.map}"${v.fixed ? ", vmin=-1, vmax=1" : ""}${v.mask ? ", mask=mask" : ""})\nplt.show()`,
      };
    },
  },

  "dv-sp-e2-2": {
    intro:
      "A pair plot of the real iris data: every measurement against every other. Find the pair that separates the species best.",
    controls: [
      { key: "hue", label: 'hue="species"', type: "toggle", init: false },
      { key: "diag", label: "diag_kind", type: "select", init: "hist", options: ["hist", "kde"] },
      { key: "corner", label: "corner=True", type: "toggle", init: false },
      {
        key: "species",
        label: "Highlight",
        type: "select",
        init: "all",
        options: [["all", "All species"], ...SPECIES],
      },
    ],
    goals: [
      {
        text: "Colour by species, then find a panel where setosa stands completely apart",
        done: (v) => v.hue,
      },
      {
        text: "Highlight versicolor to see where it overlaps virginica",
        done: (v) => v.hue && v.species === "versicolor",
      },
      { text: "Drop the mirrored half", done: (v) => v.corner },
    ],
    render: (v) => {
      const S = 150;
      const ext = IRIS_COLS.map((_, k) => {
        const a = IRIS.map((d) => d.values[k]);
        return [Math.min(...a) - 0.25, Math.max(...a) + 0.25];
      });
      const pos = (k: number, val: number) =>
        8 + ((S - 16) * (val - ext[k][0])) / (ext[k][1] - ext[k][0]);
      const groups = v.hue ? SPECIES : ["all"];
      const faded = (s: string) => v.species !== "all" && s !== v.species;
      return {
        view: (
          <>
            <svg
              viewBox={`0 0 ${4 * S + 22} ${4 * S + 22}`}
              className="mx-auto block w-full max-w-2xl"
              role="img"
              aria-label="Pair plot of the iris data"
              fontSize="12"
            >
              {range(4).flatMap((row) =>
                range(4).map((col) => {
                  if (v.corner && col > row) return null;
                  const [ox, oy] = [20 + col * S, row * S];
                  return (
                    <g key={`${row}${col}`} transform={`translate(${ox} ${oy})`}>
                      <rect x="3" y="3" width={S - 6} height={S - 6} fill="none" stroke="#ddd" />
                      {row === col
                        ? groups.map((g, gi) => {
                            const vals = IRIS.filter((d) => g === "all" || d.species === g).map(
                              (d) => d.values[row],
                            );
                            const fill = v.hue ? SERIES[gi] : SERIES[0];
                            const op = faded(g) ? 0.08 : 0.5;
                            if (v.diag === "hist") {
                              const { counts, width } = histogram(
                                vals,
                                12,
                                ext[row][0],
                                ext[row][1],
                              );
                              return counts.map((c, i) => (
                                <rect
                                  key={g + i}
                                  x={pos(row, ext[row][0] + i * width)}
                                  width={(S - 16) / 12}
                                  y={S - 8 - c * (v.hue ? 3.6 : 3)}
                                  height={c * (v.hue ? 3.6 : 3)}
                                  fill={fill}
                                  fillOpacity={op}
                                />
                              ));
                            }
                            const f = kde(vals);
                            const xs = range(41).map(
                              (i) => ext[row][0] + ((ext[row][1] - ext[row][0]) * i) / 40,
                            );
                            const ys = xs.map(f);
                            const k = (S - 40) / Math.max(...ys);
                            return (
                              <path
                                key={g}
                                d={`${linePath(xs.map((x, i) => [pos(row, x), S - 8 - ys[i] * k]))}V${S - 8}H8Z`}
                                fill={fill}
                                fillOpacity={op * 0.6}
                                stroke={fill}
                                strokeOpacity={faded(g) ? 0.2 : 1}
                              />
                            );
                          })
                        : IRIS.map((d, i) => (
                            <circle
                              key={i}
                              cx={pos(col, d.values[col])}
                              cy={S - pos(row, d.values[row])}
                              r="2.6"
                              fill={v.hue ? SERIES[SPECIES.indexOf(d.species)] : SERIES[0]}
                              fillOpacity={faded(d.species) ? 0.08 : 0.75}
                            />
                          ))}
                    </g>
                  );
                }),
              )}
              {IRIS_COLS.map((c, k) => (
                <g key={c} fill={INK2}>
                  <text x={20 + (k + 0.5) * S} y={4 * S + 15} textAnchor="middle">
                    {c}
                  </text>
                  <text
                    transform={`translate(13 ${(k + 0.5) * S}) rotate(-90)`}
                    textAnchor="middle"
                  >
                    {c}
                  </text>
                </g>
              ))}
            </svg>
            {v.hue && (
              <div className="flex justify-center gap-4 text-xs">
                {SPECIES.map((s, i) => (
                  <span key={s} className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full" style={{ background: SERIES[i] }} />
                    {s}
                  </span>
                ))}
              </div>
            )}
          </>
        ),
        note: v.hue
          ? "petal_length against petal_width separates setosa completely and splits the other two almost cleanly. The sepal measurements overlap."
          : "You can already see two clumps in the petal panels, but not which species they are.",
        code: `${SNS}df = sns.load_dataset("iris")\nsns.pairplot(df${v.hue ? ', hue="species"' : ""}, diag_kind="${v.diag}", corner=${PY(v.corner)})\nplt.show()`,
      };
    },
  },

  "dv-sp-e2-3": {
    intro:
      "FacetGrid draws the same histogram for each subset of the real tips data. Choose what splits the rows and columns.",
    controls: [
      {
        key: "col",
        label: "col",
        type: "select",
        init: "time",
        options: ["time", "smoker", "sex"],
      },
      {
        key: "row",
        label: "row",
        type: "select",
        init: "none",
        options: [["none", "None"], "smoker", "sex", "time"],
      },
      { key: "bins", label: "bins", type: "range", min: 5, max: 30, init: 12 },
      { key: "share", label: "sharey=True", type: "toggle", init: true },
    ],
    goals: [
      {
        text: "Make a 2 × 2 grid of time and smoker",
        done: (v) => [v.col, v.row].sort().join() === "smoker,time",
      },
      {
        text: "Turn off sharey and see small groups look as big as large ones",
        done: (v) => !v.share,
      },
    ],
    render: (v) => {
      type Key = "time" | "smoker" | "sex";
      const level = (k: Key) =>
        [...new Set(TIPS.map((t) => t[k]))].sort((a, b) =>
          k === "time" ? b.localeCompare(a) : a.localeCompare(b),
        );
      const row = v.row === "none" || v.row === v.col ? null : (v.row as Key);
      const cells = (row ? level(row) : [null]).flatMap((r) =>
        level(v.col).map((c) => ({
          title: `${v.col} = ${c}${r ? ` | ${row} = ${r}` : ""}`,
          bills: TIPS.filter((t) => t[v.col as Key] === c && (!r || t[row!] === r)).map(
            (t) => t.bill,
          ),
        })),
      );
      const top = Math.max(...cells.flatMap((c) => histogram(c.bills, v.bins, 0, 52).counts));
      return {
        view: (
          <div className="grid grid-cols-2 gap-2">
            {cells.map((c) => (
              <Hist
                key={c.title}
                title={`${c.title} (n=${c.bills.length})`}
                sets={[{ name: "Bills", values: c.bills }]}
                bins={v.bins}
                domain={[0, 52]}
                yMax={v.share ? top * 1.08 : undefined}
                xLabel="total_bill"
                w={340}
                h={220}
              />
            ))}
          </div>
        ),
        note: `${v.row === v.col ? "col and row are the same variable, so only the columns are used. " : ""}${v.share ? "All panels share one y scale, so bar heights can be compared between panels." : "Each panel now has its own y scale. A tall bar here may hold fewer people than a short bar there."} Smallest panel: ${Math.min(...cells.map((c) => c.bills.length))} bills.`,
        code: `${SNS}df = sns.load_dataset("tips")\ng = sns.FacetGrid(df, col="${v.col}"${row ? `, row="${row}"` : ""}, sharey=${PY(v.share)})\ng.map(sns.histplot, "total_bill", bins=${v.bins})\nplt.show()`,
      };
    },
  },

  "dv-sp-e3-1": {
    intro:
      "Plotly charts answer to the reader: hover for values, click the legend to hide a line, drag to zoom. Move over the chart to try the hover.",
    controls: [
      {
        key: "kind",
        label: "Function",
        type: "select",
        init: "line",
        options: [
          ["line", "px.line"],
          ["bar", "px.bar"],
        ],
      },
      { key: "markers", label: "markers=True", type: "toggle", init: false },
      { key: "revenue", label: "Revenue visible (legend click)", type: "toggle", init: true },
      { key: "cost", label: "Cost visible (legend click)", type: "toggle", init: true },
      { key: "from", label: "Zoom: first month", type: "range", min: 1, max: 4, init: 1 },
    ],
    goals: [
      { text: "Zoom in to the last three months", done: (v) => v.from === 3 },
      { text: "Hide one line and see the y-axis rescale", done: (v) => v.revenue !== v.cost },
    ],
    render: (v) => {
      const cut = (a: number[]) => a.slice(v.from - 1);
      const series = [
        ...(v.revenue
          ? [{ name: "Revenue", values: cut(REV), color: SERIES[0], marker: v.markers ? "o" : "" }]
          : []),
        ...(v.cost
          ? [{ name: "Cost", values: cut(COST), color: SERIES[1], marker: v.markers ? "o" : "" }]
          : []),
      ];
      const loss = M5.filter((_, i) => COST[i] > REV[i]);
      return {
        view: !series.length ? (
          <p className="grid h-64 place-items-center text-[#666]">
            Both lines are hidden. Turn one back on.
          </p>
        ) : v.kind === "line" ? (
          <Lines
            title="Monthly Revenue and Cost"
            labels={M5.slice(v.from - 1)}
            series={series}
            yLabel="Amount"
            digits={0}
          />
        ) : (
          <Bars
            title="Monthly Revenue and Cost"
            cats={M5.slice(v.from - 1)}
            series={series}
            valueLabel="Amount"
          />
        ),
        note: `Cost was above revenue in ${loss.join(" and ")}. ${v.kind === "line" ? "Zooming and hiding change only the view. The data in fig stays the same." : "Bars start at zero, so their lengths can be compared; the line chart's axis does not."}`,
        code: `${PX}df = pd.DataFrame({\n    "Month": ["Jan", "Feb", "Mar", "Apr", "May"],\n    "Revenue": [${REV.join(", ")}],\n    "Cost": [${COST.join(", ")}],\n})\n\nfig = px.${v.kind}(df, x="Month", y=["Revenue", "Cost"], title="Monthly Revenue and Cost"${v.kind === "line" ? `, markers=${PY(v.markers)}` : ', barmode="group"'})\nfig.update_layout(hovermode="x unified", yaxis_title="Amount")${v.from > 1 ? `\nfig.update_xaxes(range=[${v.from - 1.2}, 4.2])` : ""}${v.revenue ? "" : '\nfig.update_traces(visible="legendonly", selector={"name": "Revenue"})'}${v.cost ? "" : '\nfig.update_traces(visible="legendonly", selector={"name": "Cost"})'}\nfig.show()`,
        table: {
          head: ["Month", "Revenue", "Cost", "Profit"],
          rows: M5.map((m, i) => [m, REV[i], COST[i], REV[i] - COST[i]]),
        },
      };
    },
  },

  "dv-sp-e3-2": {
    intro:
      "A choropleth colours countries by value. Two things go wrong often: the colour range, and country names Plotly does not recognise.",
    controls: [
      { key: "india", label: "India's value", type: "range", min: 0, max: 100, init: 80 },
      {
        key: "name",
        label: "Name used for the USA",
        type: "select",
        init: "United States",
        options: ["United States", "America"],
      },
      {
        key: "map",
        label: "color_continuous_scale",
        type: "select",
        init: "viridis",
        options: ["viridis", "Blues", "plasma", "jet"],
      },
      {
        key: "zero",
        label: "range_color=[0, 100]",
        type: "toggle",
        init: false,
        hint: "Off: the scale runs from the lowest to the highest value",
      },
    ],
    goals: [
      {
        text: "Use a name Plotly does not know and see the country go blank",
        done: (v) => v.name === "America",
      },
      { text: "Fix the colour range so a 60 does not look like nothing", done: (v) => v.zero },
    ],
    render: (v) => {
      const rows: [string, number][] = [
        ["India", v.india],
        [v.name, 95],
        ["Germany", 70],
        ["Brazil", 60],
      ];
      const shown = rows.filter(([n]) => n in COUNTRIES);
      const vals = shown.map(([, x]) => x);
      const [lo, hi] = v.zero ? [0, 100] : [Math.min(...vals), Math.max(...vals)];
      return {
        view: (
          <>
            <svg viewBox="0 8 720 288" className="block w-full" role="img" aria-label="World map">
              <path d={OTHER_LAND} fill="#e9e9e9" stroke="#fff" strokeWidth="0.6" />
              {Object.entries(COUNTRIES).map(([n, d]) => {
                const row = shown.find(([c]) => c === n);
                return (
                  <path
                    key={n}
                    d={d}
                    fill={row ? cmap(v.map, (row[1] - lo) / (hi - lo || 1)) : "#e9e9e9"}
                    stroke="#fff"
                    strokeWidth="0.6"
                  >
                    <title>{row ? `${n}: ${row[1]}` : `${n}: no data`}</title>
                  </path>
                );
              })}
            </svg>
            <ColorBar map={v.map} lo={String(lo)} hi={String(hi)} label="Value" />
          </>
        ),
        note:
          v.name === "America"
            ? "Plotly does not match 'America' to a country, so the USA is left blank. Check that every row was drawn, or use ISO codes with locationmode='ISO-3'."
            : v.zero
              ? "The scale now covers every possible value, so the colour shows how high a value really is."
              : `The lowest value (${lo}) gets the darkest or palest colour even if it is not low. Large countries also catch the eye more than small ones like Germany.`,
        code: `${PX}df = pd.DataFrame({\n    "country": [${rows.map(([n]) => `"${n}"`).join(", ")}],\n    "value": [${rows.map(([, x]) => x).join(", ")}],\n})\n\nfig = px.choropleth(df, locations="country", locationmode="country names", color="value",\n                    color_continuous_scale="${v.map}"${v.zero ? ", range_color=[0, 100]" : ""})\nfig.show()`,
        table: {
          head: ["Country", "Value", "Drawn"],
          rows: rows.map(([n, x]) => [n, x, n in COUNTRIES ? "Yes" : "No"]),
        },
      };
    },
  },

  "dv-sp-e3-3": {
    intro:
      "A 3D scatter plot shows depth only when you turn it. Rotate it and see how the same points change their apparent order.",
    controls: [
      {
        key: "yaw",
        label: "Turn left / right",
        type: "range",
        min: 0,
        max: 360,
        step: 5,
        init: 35,
        unit: "°",
      },
      { key: "pitch", label: "Tilt", type: "range", min: 0, max: 90, step: 5, init: 20, unit: "°" },
      { key: "size", label: "size_max", type: "range", min: 4, max: 40, step: 2, init: 16 },
      { key: "color", label: 'color="category"', type: "toggle", init: true },
      { key: "drop", label: "Lines down to the floor", type: "toggle", init: false },
    ],
    goals: [
      { text: "Look straight down so z disappears", done: (v) => v.pitch === 90 },
      { text: "Draw lines to the floor to place points in depth", done: (v) => v.drop },
      { text: "Make the bubbles so big that they hide each other", done: (v) => v.size >= 36 },
    ],
    render: (v) => {
      const [a, b] = [(v.yaw * Math.PI) / 180, (v.pitch * Math.PI) / 180];
      const proj = (x: number, y: number, z: number) => {
        const [X, Y, Z] = [x - 50, y - 50, z - 50];
        const u = X * Math.cos(a) - Y * Math.sin(a);
        const d = X * Math.sin(a) + Y * Math.cos(a);
        return {
          px: 320 + 1.95 * u,
          py: 187 - 1.95 * (Z * Math.cos(b) + d * Math.sin(b)),
          depth: d * Math.cos(b) - Z * Math.sin(b),
        };
      };
      const corner = (i: number) => proj(i & 1 ? 100 : 0, i & 2 ? 100 : 0, i & 4 ? 100 : 0);
      const edges = range(8).flatMap((i) =>
        [1, 2, 4].filter((bit) => !(i & bit)).map((bit) => [i, i | bit]),
      );
      const pts = CLOUD.map((p) => ({
        ...p,
        ...proj(p.x, p.y, p.z),
        floor: proj(p.x, p.y, 0),
      })).sort((m, n) => n.depth - m.depth);
      const axis = (x: number, y: number, z: number, t: string) => {
        const q = proj(x, y, z);
        return (
          <text key={t} x={q.px} y={q.py + 4} textAnchor="middle" fill={INK} fontWeight="600">
            {t}
          </text>
        );
      };
      return {
        view: (
          <svg
            viewBox="0 0 640 375"
            className="block w-full"
            role="img"
            aria-label="3D bubble chart"
            fontSize="13"
          >
            {edges.map(([i, j]) => {
              const [p, q] = [corner(i), corner(j)];
              return (
                <line
                  key={`${i}${j}`}
                  x1={p.px}
                  y1={p.py}
                  x2={q.px}
                  y2={q.py}
                  stroke={i & 4 && j & 4 ? "#e2e2e2" : "#bdbdbd"}
                />
              );
            })}
            {axis(50, -9, 0, "x")}
            {axis(-9, 50, 0, "y")}
            {axis(-6, -6, 50, "z")}
            {pts.map((p, i) => (
              <g key={i}>
                {v.drop && (
                  <line
                    x1={p.px}
                    y1={p.py}
                    x2={p.floor.px}
                    y2={p.floor.py}
                    stroke="#999"
                    strokeDasharray="2 3"
                  />
                )}
                <circle
                  cx={p.px}
                  cy={p.py}
                  r={(Math.sqrt(p.size / 50) * v.size) / 2}
                  fill={v.color ? SERIES[p.cat] : SERIES[0]}
                  fillOpacity="0.7"
                  stroke="#fff"
                >
                  <title>{`x ${fmt(p.x, 0)}, y ${fmt(p.y, 0)}, z ${fmt(p.z, 0)}, size ${fmt(p.size, 0)}, category ${"AB"[p.cat]}`}</title>
                </circle>
              </g>
            ))}
          </svg>
        ),
        note:
          v.pitch === 90
            ? "Seen from above this is an ordinary 2D scatter of x and y; z is gone. Every single view of a 3D plot loses one dimension like this."
            : `Two bubbles next to each other on screen can be far apart in depth. ${v.drop ? "The lines show where each point stands on the floor." : "Turn the plot or add floor lines to tell."} For a report on paper, two 2D plots are usually clearer.`,
        code: `${PX}rng = np.random.default_rng(2)\ndf = pd.DataFrame({\n    "x": rng.random(50) * 100, "y": rng.random(50) * 100, "z": rng.random(50) * 100,\n    "size": rng.random(50) * 40 + 10,\n    "category": rng.choice(["A", "B"], 50),\n})\n\nfig = px.scatter_3d(df, x="x", y="y", z="z", size="size", size_max=${v.size}${v.color ? ', color="category"' : ""})\nyaw, pitch = np.radians([${v.yaw}, ${v.pitch}])\nfig.update_layout(scene_camera_eye=dict(\n    x=-2 * np.sin(yaw) * np.cos(pitch), y=-2 * np.cos(yaw) * np.cos(pitch), z=2 * np.sin(pitch)))\nfig.show()`,
      };
    },
  },

  "dv-sp-e4-1": {
    intro:
      "make_subplots needs to know what goes in each cell. Get the pie cell wrong and Plotly refuses to draw it.",
    controls: [
      {
        key: "type",
        label: "Spec of the pie cell",
        type: "select",
        init: "xy",
        options: [
          ["xy", "{} (a normal x/y cell)"],
          ["domain", '{"type": "domain"}'],
        ],
      },
      {
        key: "layout",
        label: "Grid",
        type: "select",
        init: "2",
        options: [
          ["2", "2 rows × 2 columns"],
          ["1", "4 rows × 1 column"],
        ],
      },
      {
        key: "wide",
        label: "Wide first column",
        type: "toggle",
        init: false,
        hint: "column_widths, only with two columns",
      },
    ],
    goals: [
      { text: "Fix the error in the pie cell", done: (v) => v.type === "domain" },
      {
        text: "Give the first column more room",
        done: (v) => v.type === "domain" && v.wide && v.layout === "2",
      },
    ],
    render: (v) => {
      const two = v.layout === "2";
      const pie = v.type === "domain" ? '{"type": "domain"}' : "{}";
      const at = (i: number) =>
        two ? `row=${1 + (i >> 1)}, col=${1 + (i & 1)}` : `row=${i + 1}, col=1`;
      const size = { w: two ? 340 : 640, h: 220 };
      return {
        view: (
          <div
            className="grid items-center gap-3"
            style={{ gridTemplateColumns: two ? (v.wide ? "2fr 1fr" : "1fr 1fr") : "1fr" }}
          >
            <Bars
              title="Sales"
              cats={["A", "B", "C"]}
              series={[{ name: "Sales", values: [10, 20, 15] }]}
              {...size}
            />
            <Lines
              title="Trend"
              xs={[1, 2, 3, 4]}
              series={[{ name: "Trend", values: [3, 6, 2, 8], marker: "o" }]}
              {...size}
              noHover
            />
            {v.type === "domain" ? (
              <Pie
                title="Share"
                parts={[
                  { name: "X", value: 30 },
                  { name: "Y", value: 40 },
                  { name: "Z", value: 30 },
                ]}
                digits={0}
                size={420}
              />
            ) : (
              <div className="rounded border border-red-300 bg-red-50 p-3 font-mono text-xs text-red-800">
                ValueError: Trace type 'pie' is not compatible with subplot type 'xy' at grid
                position ({two ? "2, 1" : "3, 1"})
              </div>
            )}
            <Hist
              title="Distribution"
              sets={[{ name: "Values", values: [1, 2, 2, 3, 3, 3, 4, 4, 5] }]}
              bins={5}
              domain={[0.5, 5.5]}
              {...size}
            />
          </div>
        ),
        note:
          v.type === "domain"
            ? "A pie has no x or y axis, so its cell is a 'domain'. The other three charts use ordinary x/y cells."
            : "An error like this stops the whole figure, not just one panel. Read it from the end: it names the grid position to fix.",
        code: `import plotly.graph_objects as go\nfrom plotly.subplots import make_subplots\n\nfig = make_subplots(\n    rows=${two ? 2 : 4}, cols=${two ? 2 : 1},\n    specs=${two ? `[[{}, {}], [${pie}, {}]]` : `[[{}], [{}], [${pie}], [{}]]`},\n    subplot_titles=("Sales", "Trend", "Share", "Distribution"),${two && v.wide ? "\n    column_widths=[0.67, 0.33]," : ""}\n)\nfig.add_trace(go.Bar(x=["A", "B", "C"], y=[10, 20, 15]), ${at(0)})\nfig.add_trace(go.Scatter(x=[1, 2, 3, 4], y=[3, 6, 2, 8]), ${at(1)})\nfig.add_trace(go.Pie(labels=["X", "Y", "Z"], values=[30, 40, 30]), ${at(2)})\nfig.add_trace(go.Histogram(x=[1, 2, 2, 3, 3, 3, 4, 4, 5]), ${at(3)})\nfig.update_layout(height=600, showlegend=False)\nfig.show()`,
      };
    },
  },

  "dv-sp-e4-2": {
    intro:
      "One sales value is missing. The way you fill it changes the final chart, so follow the number from raw table to result.",
    controls: [
      {
        key: "fill",
        label: "Missing value",
        type: "select",
        init: "keep",
        options: [
          ["keep", "Leave as NaN"],
          ["mean", "Fill with the mean"],
          ["median", "Fill with the median"],
          ["zero", "Fill with 0"],
        ],
      },
      {
        key: "agg",
        label: "Combine rows by",
        type: "select",
        init: "sum",
        options: [
          ["sum", "sum"],
          ["mean", "mean"],
        ],
      },
      {
        key: "view",
        label: "Chart",
        type: "select",
        init: "bar",
        options: [
          ["bar", "Seaborn bar plot"],
          ["pie", "Plotly pie"],
        ],
      },
    ],
    goals: [
      {
        text: "Fill the gap so East appears on the chart",
        done: (v) => v.fill === "mean" || v.fill === "median",
      },
      {
        text: "Compare sum with mean: which regions change places?",
        done: (v) => v.agg === "mean",
      },
    ],
    render: (v) => {
      const known = RAW.flatMap(([, x]) => (x === null ? [] : [x]));
      const value = { keep: null, mean: mean(known), median: median(known), zero: 0 }[
        v.fill as "keep"
      ];
      const rows = RAW.map(([r, x]): [string, number | null] => [r, x ?? value]);
      const out = REGIONS.map((r) => {
        const xs = rows.filter(([q, x]) => q === r && x !== null).map(([, x]) => x!);
        return { name: r, value: xs.length ? (v.agg === "sum" ? sum(xs) : mean(xs)) : 0 };
      });
      return {
        view:
          v.view === "bar" ? (
            <Bars
              title={`${v.agg === "sum" ? "Total" : "Average"} Sales by Region`}
              cats={REGIONS}
              series={[{ name: "Sales", values: out.map((o) => o.value) }]}
              labels
              valueLabel="Sales"
            />
          ) : (
            <Pie title="Sales by Region" parts={out.filter((o) => o.value)} />
          ),
        note: `${v.fill === "keep" ? "pandas skips NaN, so East counts as 0 and seems to have sold nothing. It is unknown, not zero." : v.fill === "zero" ? "Filling with 0 claims East sold nothing. Only do that if it is true." : `East is now ${fmt(value!, 0)}, the ${v.fill} of the others. It is a guess, so say so next to the chart.`} ${v.agg === "sum" ? "North and South have two rows each, which helps their totals." : "With the mean, regions with two rows no longer have an advantage: West leads."}${v.view === "pie" && v.agg === "mean" ? " A pie of averages is not a share of anything; use bars." : ""}`,
        code: `${SNS.trimEnd()}\nimport plotly.express as px\n\n# 1. Prepare with pandas\ndf = pd.DataFrame({\n    "Region": ["North", "South", "East", "West", "North", "South"],\n    "Sales": [200, 150, None, 300, 250, 180],\n})\n${{ keep: "", mean: 'df["Sales"] = df["Sales"].fillna(df["Sales"].mean())\n', median: 'df["Sales"] = df["Sales"].fillna(df["Sales"].median())\n', zero: 'df["Sales"] = df["Sales"].fillna(0)\n' }[v.fill as "keep"]}summary = df.groupby("Region", as_index=False)["Sales"].${v.agg}()\n\n# 2. Draw\n${v.view === "bar" ? 'sns.barplot(data=summary, x="Region", y="Sales")\nplt.show()' : 'px.pie(summary, names="Region", values="Sales").show()'}`,
        table: {
          head: ["Region", "Sales"],
          rows: rows.map(([r, x]) => [r, x === null ? "NaN" : fmt(x, 0)]),
        },
      };
    },
  },

  "dv-sp-e4-3": {
    intro:
      "90 days of simulated sales. Use four views and a region filter to answer a manager's questions.",
    controls: [
      {
        key: "view",
        label: "View",
        type: "select",
        init: "trend",
        options: [
          ["trend", "Trend"],
          ["compare", "Comparison"],
          ["dist", "Distribution"],
          ["share", "Composition"],
        ],
      },
      {
        key: "region",
        label: "Region filter",
        type: "select",
        init: "All",
        options: ["All", ...REGIONS],
      },
      {
        key: "window",
        label: "Rolling mean (trend)",
        type: "range",
        min: 1,
        max: 21,
        init: 1,
        unit: " days",
      },
      { key: "bins", label: "bins (distribution)", type: "range", min: 4, max: 24, init: 10 },
    ],
    goals: [
      {
        text: "Is there a trend? Smooth with 14 days or more to check",
        done: (v) => v.view === "trend" && v.window >= 14,
      },
      { text: "Which region sold the most in total?", done: (v) => v.view === "compare" },
      {
        text: "Look at the spread of one region's sales",
        done: (v) => v.view === "dist" && v.region !== "All",
      },
    ],
    render: (v) => {
      const rows = SALES90.map((s, i) => ({ ...s, i })).filter(
        (s) => v.region === "All" || s.region === v.region,
      );
      const vals = rows.map((r) => r.sales);
      const totals = REGIONS.map((r) => ({
        name: r,
        value: sum(SALES90.filter((s) => s.region === r).map((s) => s.sales)),
        n: SALES90.filter((s) => s.region === r).length,
      }));
      const best = [...totals].sort((a, b) => b.value - a.value)[0];
      const roll = vals.map((_, i) =>
        i < v.window - 1 ? null : mean(vals.slice(i - v.window + 1, i + 1)),
      );
      const draw = {
        trend: `s = df.set_index("date")["sales"]\ns.plot(color="lightgray")\n${v.window > 1 ? `s.rolling(${v.window}).mean().plot(linewidth=2.5)\n` : ""}`,
        compare: `sns.barplot(data=df_all, x="region", y="sales", estimator="sum", errorbar=None)\n`,
        dist: `sns.histplot(df["sales"], bins=${v.bins}, kde=True)\n`,
        share: `totals = df_all.groupby("region")["sales"].sum()\nplt.pie(totals, labels=totals.index, autopct="%1.1f%%")\n`,
      }[v.view as "trend"];
      return {
        view: {
          trend: (
            <Lines
              title={`Daily Sales, ${v.region === "All" ? "all regions" : v.region}`}
              labels={rows.map((r) => day(r.i))}
              series={[
                {
                  name: "Daily",
                  values: vals,
                  color: v.window > 1 ? "#b5b5b5" : SERIES[0],
                  width: 1.5,
                },
                ...(v.window > 1
                  ? [{ name: `${v.window}-day mean`, values: roll, color: SERIES[1], width: 3 }]
                  : []),
              ]}
              yLabel="Sales"
              maxTicks={7}
              digits={0}
            />
          ),
          compare: (
            <Bars
              title="Total Sales by Region"
              cats={REGIONS}
              series={[{ name: "Sales", values: totals.map((t) => t.value) }]}
              labels
              valueLabel="Sales"
              highlight={v.region === "All" ? undefined : REGIONS.indexOf(v.region)}
            />
          ),
          dist: (
            <Hist
              title={`Sales per Day, ${v.region === "All" ? "all regions" : v.region}`}
              sets={[{ name: "Sales", values: vals }]}
              bins={v.bins}
              show="both"
              domain={[100, 500]}
              xLabel="Sales"
            />
          ),
          share: <Pie title="Share of Sales" parts={totals} />,
        }[v.view as "trend"],
        note: {
          trend:
            v.window >= 14
              ? "Smoothed, the line wanders around the average with no lasting trend. That is right: the data is random."
              : "Daily values jump between 100 and 500. It is tempting to see trends in this noise, so smooth before you decide.",
          compare: `${best.name} leads with ${thousands(best.value)}, partly because it appears on ${best.n} of the 90 days. A total mixes how often with how much.`,
          dist: `${rows.length} days, average ${fmt(mean(vals), 0)}. Values are spread evenly from 100 to 500, without a peak in the middle.`,
          share:
            "The shares are close, so the ranking is hard to see here. The comparison view shows it better.",
        }[v.view as "trend"],
        code: `${SNS}rng = np.random.default_rng(7)\ndf_all = pd.DataFrame({\n    "date": pd.date_range("2024-01-01", periods=90),\n    "region": rng.choice(["North", "South", "East", "West"], 90),\n    "sales": rng.integers(100, 500, 90),\n})\ndf = df_all${v.region === "All" ? "" : `[df_all["region"] == "${v.region}"]`}\n\n${draw}plt.show()`,
        table: {
          head: ["Region", "Days", "Total", "Average"],
          rows: totals.map((t) => [t.name, t.n, t.value, fmt(t.value / t.n, 0)]),
        },
      };
    },
  },
};
