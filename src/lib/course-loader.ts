import type { Course } from "./course-data";
import { courseIndex } from "./course-index";

// One chunk per course, so opening a lab downloads only its own course
const loaders: Record<string, () => Promise<Course>> = {
  "data-visualization-foundations": () =>
    import("./dataviz-foundations-data").then((m) => m.datavizFoundationsCourse),
  "foundations-of-quantum-computing": () => import("./quantum-data").then((m) => m.quantumCourse),
  "quantum-computing-using-qiskit-lab": () => import("./qiskit-data").then((m) => m.qiskitCourse),
  "ai-tools": () => import("./ai-data").then((m) => m.aiCourse),
  "data-structures-using-c-programming": () => import("./ds-data").then((m) => m.dsCourse),
  java: () => import("./java-data").then((m) => m.javaCourse),
  iot: () => import("./iot-data").then((m) => m.iotCourse),
  llms: () => import("./llms-data").then((m) => m.llmsCourse),
  "c-programming": () => import("./c-data").then((m) => m.cCourse),
  python: () => import("./python-data").then((m) => m.pythonCourse),
  dbms: () => import("./dbms-data").then((m) => m.dbmsCourse),
  "advanced-data-structures": () => import("./ads-data").then((m) => m.adsCourse),
  "mathematics-for-emerging-technologies": () =>
    import("./math-c1-data").then((m) => m.mathFoundationsCourse),
  "classical-mechanics-and-electromagnetism": () =>
    import("./math-c2-data").then((m) => m.classicalMechCourse),
  "computer-architecture-and-digital-logic": () =>
    import("./math-c3-data").then((m) => m.compArchCourse),
  "data-visualization-with-seaborn-plotly": () =>
    import("./dataviz-seaborn-plotly-data").then((m) => m.datavizSeabornPlotlyCourse),
  "data-visualization-with-pandas": () =>
    import("./dataviz-pandas-data").then((m) => m.datavizPandasCourse),
  "data-visualization-with-matplotlib": () =>
    import("./dataviz-matplotlib-data").then((m) => m.datavizMatplotlibCourse),
  "machine-learning": () => import("./ml-data").then((m) => m.mlCourse),
};

const cache = new Map<string, Promise<Course | undefined>>();
const notFound = Promise.resolve(undefined);

/** Returns the same promise for the same id, so components can pass it to React's `use`. */
export function loadCourse(id?: string): Promise<Course | undefined> {
  if (!id || !Object.hasOwn(loaders, id)) return notFound;
  let course = cache.get(id);
  if (!course) {
    course = loaders[id]();
    cache.set(id, course);
    // Forget a failed download so the next visit tries again
    course.catch(() => cache.delete(id));
  }
  return course;
}

export function courseIdOfExperiment(expId?: string) {
  if (!expId) return undefined;
  return Object.keys(courseIndex).find((id) => courseIndex[id].experiments.includes(expId));
}
