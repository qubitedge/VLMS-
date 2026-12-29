import { dbmsCourse } from './dbms-data';
import { adsCourse } from './ads-data';
import { dsCourse } from './ds-data';
import { aiCourse } from './ai-data';
import { pythonCourse } from './python-data';
import { javaCourse } from './java-data';
import { iotCourse } from './iot-data';
import { cCourse } from './c-data';
import { mlCourse } from './ml-data';
import { llmsCourse } from './llms-data';
import { quantumCourse } from './quantum-data';
import { qiskitCourse } from './qiskit-data';
import { mathFoundationsCourse } from './math-c1-data'
import { classicalMechCourse } from './math-c2-data';
import { compArchCourse } from './math-c3-data';
import { datavizSeabornPlotlyCourse } from "./dataviz-seaborn-plotly-data";
import { datavizPandasCourse } from "./dataviz-pandas-data";
import { datavizMatplotlibCourse } from "./dataviz-matplotlib-data";
import { datavizFoundationsCourse } from "./dataviz-foundations-data";
export type MCQ = {
  question: string;
  options: string[];
  answerIndex: number; // 0-indexed
  hint?: string;
};

export type SimulationStep = {
  line: number;
  annotation: string;
  memory: { variable: string; type: string; value: string; address?: string }[];
  output: string;
};

export type SimulationData = {
  code: string;
  steps: SimulationStep[];
};

export type ExperimentContent = {
  aim?: { text: string; bullets?: string[] };
  theory?: { title: string; body: string[] }[];
  pretest?: MCQ[];
  procedure?: string[];
  simulation?: SimulationData | string;
  posttest?: MCQ[];
  references?: string[];
};

export type Experiment = {
  id: string;
  title: string;
  desc: string;
  expected?: string;
  code?: string;
  content?: ExperimentContent;
};


export type Week = {
  title: string;
  objective: string;
  tutorial: string;
  labTitle: string;
  experiments: Experiment[];
};

export type Course = {
  id: string;
  title: string;
  objectives: string | string[];
  introduction?: string[];
  shortNotes?: string;
  targetAudience?: {
    primary: string;
    prerequisites: string[];
    usefulFor: string[];
  };
  alignment?: {
    university: string;
    department: string;
    course: string;
    credits: string;
    yearSem: string;
    branches: string;
    totalExperiments: string;
    compiler: string;
    units: { unit: string; topics: string; weeks: string }[];
  };
  weeks: Week[];
};

export const courses: Record<string, Course> = {
  "data-visualization-foundations": datavizFoundationsCourse,
  "foundations-of-quantum-computing": quantumCourse,
  "quantum-computing-using-qiskit-lab": qiskitCourse,
  "ai-tools": aiCourse,
  "data-structures-using-c-programming": dsCourse,
  "java": javaCourse,
  "iot": iotCourse,
  "llms": llmsCourse,
  "c-programming": cCourse,
  "python": pythonCourse,
  "dbms": dbmsCourse,
  "advanced-data-structures": adsCourse,
  "mathematics-for-emerging-technologies": mathFoundationsCourse,
  "classical-mechanics-and-electromagnetism" : classicalMechCourse,
  "computer-architecture-and-digital-logic" : compArchCourse,
  "data-visualization-with-seaborn-plotly": datavizSeabornPlotlyCourse,
  "data-visualization-with-pandas": datavizPandasCourse,
  "data-visualization-with-matplotlib": datavizMatplotlibCourse,
  "machine-learning": mlCourse,
};





// Trigger HMR