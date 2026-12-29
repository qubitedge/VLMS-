import { use, useState, useEffect, useRef, useMemo, lazy, Suspense } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Play, Save, RotateCcw, CheckCircle2, Terminal, ArrowLeft, Lightbulb, Beaker, HelpCircle, Database, Book, Volume2, Square, Sparkles, ExternalLink, Cpu, PanelLeftClose, PanelLeftOpen, Download, Code2, ChevronLeft, ChevronRight, Check, Lock } from "lucide-react";
import type { Course } from "@/lib/course-data";
import { courseIdOfExperiment, loadCourse } from "@/lib/course-loader";
import { isCourseUnlocked, subscribeToPaymentUpdates } from "@/lib/payment-service";
import Editor from "@monaco-editor/react";
import { toast } from "sonner";
import { supabase, awardBadge, markExperimentComplete, migrateGuestProgress, getQuestionsForExperiment} from "@/lib/supabase";
import { PostSolveAuthModal } from '@/components/PostSolveAuthModal';
import { markGuestSolved } from '@/lib/guestProgress';
import { formatRunResult } from '@/lib/run-result';

// Each simulation is its own chunk: students only download the one they open
const MemoryManagerSim = lazy(() => import("@/components/simulations/MemoryManagerSim").then((m) => ({ default: m.MemoryManagerSim })));
const MirrorPortalSim = lazy(() => import("@/components/simulations/MirrorPortalSim").then((m) => ({ default: m.MirrorPortalSim })));
const LinearSearchSim = lazy(() => import("@/components/simulations/LinearSearchSim").then((m) => ({ default: m.LinearSearchSim })));
const BinarySearchSim = lazy(() => import("@/components/simulations/BinarySearchSim").then((m) => ({ default: m.BinarySearchSim })));
const BubbleSortSim = lazy(() => import("@/components/simulations/BubbleSortSim").then((m) => ({ default: m.BubbleSortSim })));
const SelectionSortSim = lazy(() => import("@/components/simulations/SelectionSortSim").then((m) => ({ default: m.SelectionSortSim })));
const InsertionSortSim = lazy(() => import("@/components/simulations/InsertionSortSim").then((m) => ({ default: m.InsertionSortSim })));
const LinkedCityCampaign = lazy(() => import("@/components/simulations/LinkedCityCampaign").then((m) => ({ default: m.LinkedCityCampaign })));
const StackTowerCampaign = lazy(() => import("@/components/simulations/StackTowerCampaign").then((m) => ({ default: m.StackTowerCampaign })));
const TransitDistrictCampaign = lazy(() => import("@/components/simulations/TransitDistrictCampaign").then((m) => ({ default: m.TransitDistrictCampaign })));
const IntelligenceCenterCampaign = lazy(() => import("@/components/simulations/IntelligenceCenterCampaign").then((m) => ({ default: m.IntelligenceCenterCampaign })));
const CommandTreeCampaign = lazy(() => import("@/components/simulations/CommandTreeCampaign").then((m) => ({ default: m.CommandTreeCampaign })));
const DataVaultCampaign = lazy(() => import("@/components/simulations/DataVaultCampaign").then((m) => ({ default: m.DataVaultCampaign })));
const GenesisTerminalCampaign = lazy(() => import("@/components/simulations/GenesisTerminalCampaign").then((m) => ({ default: m.GenesisTerminalCampaign })));
const AlgorithmForestCampaign = lazy(() => import("@/components/simulations/AlgorithmForestCampaign").then((m) => ({ default: m.AlgorithmForestCampaign })));
const ExpressionLaboratoryCampaign = lazy(() => import("@/components/simulations/ExpressionLaboratoryCampaign").then((m) => ({ default: m.ExpressionLaboratoryCampaign })));
const DecisionKingdomCampaign = lazy(() => import("@/components/simulations/DecisionKingdomCampaign").then((m) => ({ default: m.DecisionKingdomCampaign })));
const TimeLoopValleyCampaign = lazy(() => import("@/components/simulations/TimeLoopValleyCampaign").then((m) => ({ default: m.TimeLoopValleyCampaign })));
const ArrayWarehouseDistrictCampaign = lazy(() => import("@/components/simulations/ArrayWarehouseDistrictCampaign").then((m) => ({ default: m.ArrayWarehouseDistrictCampaign })));
const MatrixCitadelCampaign = lazy(() => import("@/components/simulations/MatrixCitadelCampaign").then((m) => ({ default: m.MatrixCitadelCampaign })));
const MemoryNexusCampaign = lazy(() => import("@/components/simulations/MemoryNexusCampaign").then((m) => ({ default: m.MemoryNexusCampaign })));
const DataArchitectDistrictCampaign = lazy(() => import("@/components/simulations/DataArchitectDistrictCampaign").then((m) => ({ default: m.DataArchitectDistrictCampaign })));
const FunctionTempleCampaign = lazy(() => import("@/components/simulations/FunctionTempleCampaign").then((m) => ({ default: m.FunctionTempleCampaign })));
const RecursiveCavernsCampaign = lazy(() => import("@/components/simulations/RecursiveCavernsCampaign").then((m) => ({ default: m.RecursiveCavernsCampaign })));
const PointerDimensionCampaign = lazy(() => import("@/components/simulations/PointerDimensionCampaign").then((m) => ({ default: m.PointerDimensionCampaign })));
const ArchiveKingdomCampaign = lazy(() => import("@/components/simulations/ArchiveKingdomCampaign").then((m) => ({ default: m.ArchiveKingdomCampaign })));
const DataDetectiveLabCampaign = lazy(() => import("@/components/simulations/DataDetectiveLabCampaign").then((m) => ({ default: m.DataDetectiveLabCampaign })));
const DataCleaningLabCampaign = lazy(() => import("@/components/simulations/DataCleaningLabCampaign").then((m) => ({ default: m.DataCleaningLabCampaign })));
const SimilarityLabCampaign = lazy(() => import("@/components/simulations/SimilarityLabCampaign").then((m) => ({ default: m.SimilarityLabCampaign })));
const DecisionLabCampaign = lazy(() => import("@/components/simulations/DecisionLabCampaign").then((m) => ({ default: m.DecisionLabCampaign })));
const PredictionLabCampaign = lazy(() => import("@/components/simulations/PredictionLabCampaign").then((m) => ({ default: m.PredictionLabCampaign })));
const EnsembleIntelligenceLabCampaign = lazy(() => import("@/components/simulations/EnsembleIntelligenceLabCampaign").then((m) => ({ default: m.EnsembleIntelligenceLabCampaign })));
const ProbabilityLabCampaign = lazy(() => import("@/components/simulations/ProbabilityLabCampaign").then((m) => ({ default: m.ProbabilityLabCampaign })));
const BoundaryLabCampaign = lazy(() => import("@/components/simulations/BoundaryLabCampaign").then((m) => ({ default: m.BoundaryLabCampaign })));
const SimpleRegressionLabCampaign = lazy(() => import("@/components/simulations/SimpleRegressionLabCampaign").then((m) => ({ default: m.SimpleRegressionLabCampaign })));
const ClassificationLabCampaign = lazy(() => import("@/components/simulations/ClassificationLabCampaign").then((m) => ({ default: m.ClassificationLabCampaign })));
const NeuralNetworkLabCampaign = lazy(() => import("@/components/simulations/NeuralNetworkLabCampaign").then((m) => ({ default: m.NeuralNetworkLabCampaign })));
const CustomerSegmentationLabCampaign = lazy(() => import("@/components/simulations/CustomerSegmentationLabCampaign").then((m) => ({ default: m.CustomerSegmentationLabCampaign })));
const MembershipIntelligenceLabCampaign = lazy(() => import("@/components/simulations/MembershipIntelligenceLabCampaign").then((m) => ({ default: m.MembershipIntelligenceLabCampaign })));
const HiddenPatternLabCampaign = lazy(() => import("@/components/simulations/HiddenPatternLabCampaign").then((m) => ({ default: m.HiddenPatternLabCampaign })));
const DBMSConstraintsSim = lazy(() => import("@/components/simulations/DBMSConstraintsSim").then((m) => ({ default: m.DBMSConstraintsSim })));
const DBMSSubqueriesSim = lazy(() => import("@/components/simulations/DBMSSubqueriesSim").then((m) => ({ default: m.DBMSSubqueriesSim })));
const DBMSQueryquestSim = lazy(() => import("@/components/simulations/DBMSQueryquestSim").then((m) => ({ default: m.DBMSQueryquestSim })));
const DBMSDatacitySim = lazy(() => import("@/components/simulations/DBMSDatacitySim").then((m) => ({ default: m.DBMSDatacitySim })));
const PLSQLQuestSim = lazy(() => import("@/components/simulations/PLSQLQuestSim").then((m) => ({ default: m.PLSQLQuestSim })));
const LogicKingdomSim = lazy(() => import("@/components/simulations/LogicKingdomSim").then((m) => ({ default: m.LogicKingdomSim })));
const LoopVerseSim = lazy(() => import("@/components/simulations/LoopVerseSim").then((m) => ({ default: m.LoopVerseSim })));
const PLSQLCommandCenterSim = lazy(() => import("@/components/simulations/PLSQLCommandCenterSim").then((m) => ({ default: m.PLSQLCommandCenterSim })));
const SQLKingdomSim = lazy(() => import("@/components/simulations/SQLKingdomSim").then((m) => ({ default: m.SQLKingdomSim })));
const CursorQuestSim = lazy(() => import("@/components/simulations/CursorQuestSim").then((m) => ({ default: m.CursorQuestSim })));
const TriggerCitySim = lazy(() => import("@/components/simulations/TriggerCitySim").then((m) => ({ default: m.TriggerCitySim })));
const DataKingdomSim = lazy(() => import("@/components/simulations/DataKingdomSim").then((m) => ({ default: m.DataKingdomSim })));
const JDBCOdysseySim = lazy(() => import("@/components/simulations/JDBCOdysseySim").then((m) => ({ default: m.JDBCOdysseySim })));
const SQLDefenseAcademySim = lazy(() => import("@/components/simulations/SQLDefenseAcademySim").then((m) => ({ default: m.SQLDefenseAcademySim })));
const DatabaseAssassinSim = lazy(() => import("@/components/simulations/DatabaseAssassinSim").then((m) => ({ default: m.DatabaseAssassinSim })));
const AVLTreeSim = lazy(() => import("@/components/simulations/AVLTreeSim").then((m) => ({ default: m.AVLTreeSim })));
const AVLDeletionSim = lazy(() => import("@/components/simulations/AVLDeletionSim").then((m) => ({ default: m.AVLDeletionSim })));
const RedBlackSim = lazy(() => import("@/components/simulations/RedBlackSim").then((m) => ({ default: m.RedBlackSim })));
const BTreeSim = lazy(() => import("@/components/simulations/BTreeSim").then((m) => ({ default: m.BTreeSim })));
const PythonInterpreterCampaign = lazy(() => import("@/components/simulations/PythonInterpreterCampaign").then((m) => ({ default: m.PythonInterpreterCampaign })));
const PythonDataTypesPlayground = lazy(() => import("@/components/simulations/PythonDataTypesPlayground").then((m) => ({ default: m.PythonDataTypesPlayground })));
const PythonInputOutputPlayground = lazy(() => import("@/components/simulations/PythonInputOutputPlayground").then((m) => ({ default: m.PythonInputOutputPlayground })));
const PythonConditionalsPlayground = lazy(() => import("@/components/simulations/PythonConditionalsPlayground").then((m) => ({ default: m.PythonConditionalsPlayground })));
const PythonLoopsPlayground = lazy(() => import("@/components/simulations/PythonLoopsPlayground").then((m) => ({ default: m.PythonLoopsPlayground })));
const PythonFunctionsPlayground = lazy(() => import("@/components/simulations/PythonFunctionsPlayground").then((m) => ({ default: m.PythonFunctionsPlayground })));
const PythonStringsPlayground = lazy(() => import("@/components/simulations/PythonStringsPlayground").then((m) => ({ default: m.PythonStringsPlayground })));
const PythonCollectionsPlayground = lazy(() => import("@/components/simulations/PythonCollectionsPlayground").then((m) => ({ default: m.PythonCollectionsPlayground })));
const PythonFileHandlingPlayground = lazy(() => import("@/components/simulations/PythonFileHandlingPlayground").then((m) => ({ default: m.PythonFileHandlingPlayground })));
const PythonExceptionHandlingPlayground = lazy(() => import("@/components/simulations/PythonExceptionHandlingPlayground").then((m) => ({ default: m.PythonExceptionHandlingPlayground })));
const PythonModulesPlayground = lazy(() => import("@/components/simulations/PythonModulesPlayground").then((m) => ({ default: m.PythonModulesPlayground })));
const PythonOOPPlayground = lazy(() => import("@/components/simulations/PythonOOPPlayground").then((m) => ({ default: m.PythonOOPPlayground })));
const PythonInheritancePlayground = lazy(() => import("@/components/simulations/PythonInheritancePlayground").then((m) => ({ default: m.PythonInheritancePlayground })));
const PythonDataAnalysisPlayground = lazy(() => import("@/components/simulations/PythonDataAnalysisPlayground").then((m) => ({ default: m.PythonDataAnalysisPlayground })));
const PythonGradeManagementPlayground = lazy(() => import("@/components/simulations/PythonGradeManagementPlayground").then((m) => ({ default: m.PythonGradeManagementPlayground })));
const BurgerOrderCampaign = lazy(() => import("@/components/simulations/BurgerOrderCampaign").then((m) => ({ default: m.BurgerOrderCampaign })));
const TrafficSignalCampaign = lazy(() => import("@/components/simulations/TrafficSignalCampaign").then((m) => ({ default: m.TrafficSignalCampaign })));
const BPlusTreeSim = lazy(() => import("@/components/simulations/BPlusTreeSim").then((m) => ({ default: m.BPlusTreeSim })));
const SegmentTreeSim = lazy(() => import("@/components/simulations/SegmentTreeSim").then((m) => ({ default: m.SegmentTreeSim })));
const FenwickCitySim = lazy(() => import("@/components/simulations/FenwickCitySim").then((m) => ({ default: m.FenwickCitySim })));
const HeapCitySim = lazy(() => import("@/components/simulations/HeapCitySim").then((m) => ({ default: m.HeapCitySim })));
const UnionVerseSim = lazy(() => import("@/components/simulations/UnionVerseSim").then((m) => ({ default: m.UnionVerseSim })));
const HashCitySim = lazy(() => import("@/components/simulations/HashCitySim").then((m) => ({ default: m.HashCitySim })));
const CuckooKingdomSim = lazy(() => import("@/components/simulations/CuckooKingdomSim").then((m) => ({ default: m.CuckooKingdomSim })));
const TrieSim = lazy(() => import("@/components/simulations/TrieSim").then((m) => ({ default: m.TrieSim })));
const PathfinderSim = lazy(() => import("@/components/simulations/PathfinderSim").then((m) => ({ default: m.PathfinderSim })));
const BellmanFordSim = lazy(() => import("@/components/simulations/BellmanFordSim").then((m) => ({ default: m.BellmanFordSim })));
const KruskalSim = lazy(() => import("@/components/simulations/KruskalSim").then((m) => ({ default: m.KruskalSim })));
const PrimAlgorithmSim = lazy(() => import("@/components/simulations/PrimSim").then((m) => ({ default: m.PrimAlgorithmSim })));
const GraphRaidersSim = lazy(() => import("@/components/simulations/GraphRaidersSim").then((m) => ({ default: m.GraphRaidersSim })));
const JavaMemoryInspectorSim = lazy(() => import("@/components/simulations/JavaMemoryInspectorSim").then((m) => ({ default: m.JavaMemoryInspectorSim })));
const JavaParabolaPlotterSim = lazy(() => import("@/components/simulations/JavaParabolaPlotterSim").then((m) => ({ default: m.JavaParabolaPlotterSim })));
const JavaBinarySearchSim = lazy(() => import("@/components/simulations/JavaBinarySearchSim").then((m) => ({ default: m.JavaBinarySearchSim })));
const JavaBubbleSortSim = lazy(() => import("@/components/simulations/JavaBubbleSortSim").then((m) => ({ default: m.JavaBubbleSortSim })));
const JavaStringBufferSim = lazy(() => import("@/components/simulations/JavaStringBufferSim").then((m) => ({ default: m.JavaStringBufferSim })));
const JavaBlueprintFactorySim = lazy(() => import("@/components/simulations/JavaBlueprintFactorySim").then((m) => ({ default: m.JavaBlueprintFactorySim })));
const JavaMethodDispatcherSim = lazy(() => import("@/components/simulations/JavaMethodDispatcherSim").then((m) => ({ default: m.JavaMethodDispatcherSim })));
const JavaObjectAssemblySim = lazy(() => import("@/components/simulations/JavaObjectAssemblySim").then((m) => ({ default: m.JavaObjectAssemblySim })));
const JavaConstructorSelectorSim = lazy(() => import("@/components/simulations/JavaConstructorSelectorSim").then((m) => ({ default: m.JavaConstructorSelectorSim })));
const JavaFamilyTreeSim = lazy(() => import("@/components/simulations/JavaFamilyTreeSim").then((m) => ({ default: m.JavaFamilyTreeSim })));
const JavaInheritanceChainSim = lazy(() => import("@/components/simulations/JavaInheritanceChainSim").then((m) => ({ default: m.JavaInheritanceChainSim })));
const JavaShapeFactorySim = lazy(() => import("@/components/simulations/JavaShapeFactorySim").then((m) => ({ default: m.JavaShapeFactorySim })));
const JavaTryCatchSim = lazy(() => import("@/components/simulations/JavaTryCatchSim").then((m) => ({ default: m.JavaTryCatchSim })));
const JavaMultipleCatchSim = lazy(() => import("@/components/simulations/JavaMultipleCatchSim").then((m) => ({ default: m.JavaMultipleCatchSim })));
const JavaThrowsSim = lazy(() => import("@/components/simulations/JavaThrowsSim").then((m) => ({ default: m.JavaThrowsSim })));
const JavaThreadLifecycleSim = lazy(() => import("@/components/simulations/JavaThreadLifecycleSim").then((m) => ({ default: m.JavaThreadLifecycleSim })));
const JavaRunnableSim = lazy(() => import("@/components/simulations/JavaRunnableSim").then((m) => ({ default: m.JavaRunnableSim })));
const JavaThreadPrioritySim = lazy(() => import("@/components/simulations/JavaThreadPrioritySim").then((m) => ({ default: m.JavaThreadPrioritySim })));
const JavaThreadSyncSim = lazy(() => import("@/components/simulations/JavaThreadSyncSim").then((m) => ({ default: m.JavaThreadSyncSim })));
const JavaIsAliveSim = lazy(() => import("@/components/simulations/JavaIsAliveSim").then((m) => ({ default: m.JavaIsAliveSim })));
const JavaInterruptSim = lazy(() => import("@/components/simulations/JavaInterruptSim").then((m) => ({ default: m.JavaInterruptSim })));
const JavaDaemonSim = lazy(() => import("@/components/simulations/JavaDaemonSim").then((m) => ({ default: m.JavaDaemonSim })));
const JavaProducerConsumerSim = lazy(() => import("@/components/simulations/JavaProducerConsumerSim").then((m) => ({ default: m.JavaProducerConsumerSim })));
const JavaPackageSim = lazy(() => import("@/components/simulations/JavaPackageSim").then((m) => ({ default: m.JavaPackageSim })));
const JavaFXLabelImageSim = lazy(() => import("@/components/simulations/JavaFXLabelImageSim").then((m) => ({ default: m.JavaFXLabelImageSim })));
const JavaFXTipCalcSim = lazy(() => import("@/components/simulations/JavaFXTipCalcSim").then((m) => ({ default: m.JavaFXTipCalcSim })));
const JavaJDBCConnectSim = lazy(() => import("@/components/simulations/JavaJDBCConnectSim").then((m) => ({ default: m.JavaJDBCConnectSim })));
const JavaJDBCInsertSim = lazy(() => import("@/components/simulations/JavaJDBCInsertSim").then((m) => ({ default: m.JavaJDBCInsertSim })));
const JavaJDBCDeleteSim = lazy(() => import("@/components/simulations/JavaJDBCDeleteSim").then((m) => ({ default: m.JavaJDBCDeleteSim })));
const QuantumWorkspace = lazy(() => import("@/components/QuantumWorkspace").then((m) => ({ default: m.QuantumWorkspace })));
const BlochSphereSandbox = lazy(() => import("@/components/quantum/BlochSphereSandbox").then((m) => ({ default: m.BlochSphereSandbox })));
const BB84QkdSimulator = lazy(() => import("@/components/quantum/BB84QkdSimulator").then((m) => ({ default: m.BB84QkdSimulator })));
const RabiJaynesCummingsSim = lazy(() => import("@/components/quantum/RabiJaynesCummingsSim").then((m) => ({ default: m.RabiJaynesCummingsSim })));

const LabPlayground = lazy(() => import("@/components/labs/LabPlayground"));

function SimLoading() {
  return <div role="status" className="p-10 text-center text-sm text-muted-foreground">Loading…</div>;
}

type WorkspaceSearch = {
  exp?: string;
  mode?: "learn" | "solve";
};

export const Route = createFileRoute("/workspace")({
  validateSearch: (search: Record<string, unknown>): WorkspaceSearch => {
    return {
      exp: search.exp as string | undefined,
      mode: search.mode as "learn" | "solve" | undefined,
    };
  },
  head: () => ({ meta: [{ title: "Compiler Sandbox — VLMS" }, { name: "description", content: "Isolated compiler sandbox and runtime workspace for running code." }] }),
  // Only warms the cache; WorkspacePage reads the course through use()
  loaderDeps: ({ search }) => ({ exp: search.exp }),
  loader: async ({ deps }) => {
    await loadCourse(courseIdOfExperiment(deps.exp));
  },
  component: WorkspacePage,
});

// Remount per experiment and mode, so steps, answers and output never carry over
function WorkspacePage() {
  const { exp, mode } = Route.useSearch();
  const course = use(loadCourse(courseIdOfExperiment(exp)));
  return <Workspace key={`${exp}|${mode}`} course={course} />;
}

function getExperimentDetails(course?: Course, expId?: string) {
  for (const week of course?.weeks ?? []) {
    const experiment = week.experiments.find((e) => e.id === expId);
    if (course && experiment) return { course, week, experiment };
  }
  return null;
}

const getAILogoUrl = (expId?: string) => {
  if (!expId) return null;
  const map: Record<string, string> = {
    "ai-m1-1": "/Logos/googlegemini.svg", 
    "ai-m1-2": "/Logos/chatgpt-4.svg", 
    "ai-m1-3": "/Logos/leonardo-ai-seeklogo.svg", 
    "ai-m1-4": "/Logos/midjourney-seeklogo.svg", 
    "ai-m2-1": "/Logos/chatgpt-4.svg", 
    "ai-m2-2": "/Logos/claude-seeklogo.svg", 
    "ai-m2-3": "/Logos/googlegemini.svg", 
    "ai-m2-4": "https://logo.clearbit.com/perplexity.ai", 
    "ai-m3-1": "/Logos/claudecode.svg", 
    "ai-m3-2": "/Logos/cursor.svg", 
    "ai-m3-3": "/Logos/githubcopilot.svg", 
    "ai-m3-4": "/Logos/replit-seeklogo.svg", 
    "ai-m4-1": "/Logos/lovable-color.svg", 
    "ai-m4-2": "https://logo.clearbit.com/stackblitz.com", 
    "ai-m4-3": "/Logos/v0-seeklogo.svg", 
    "ai-m4-4": "/Logos/figma.svg", 
    "ai-m5-1": "/Logos/notebooklm.svg", 
    "ai-m5-2": "https://tse3.mm.bing.net/th/id/OIP.Efys2NIOKWykw5OUjsUjkAHaFj?pid=Api&P=0&h=180", 
    "ai-m5-3": "https://logo.clearbit.com/napkin.ai", 
    "ai-m5-4": "https://logo.clearbit.com/elicit.com" 
  };
  return map[expId];
};


// ── SQL execution via sql.js (SQLite WASM, loaded from CDN) ──────────────────
let sqlJsPromise: Promise<any> | null = null;

function loadSqlJs(): Promise<any> {
  if (sqlJsPromise) return sqlJsPromise;
  sqlJsPromise = new Promise((resolve, reject) => {
    // Inject sql.js script from CDN if not already present
    if ((window as any).initSqlJs) {
      (window as any).initSqlJs({
        locateFile: (file: string) => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/${file}`,
      }).then(resolve).catch(reject);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-wasm.js";
    script.onload = () => {
      (window as any).initSqlJs({
        locateFile: (file: string) => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/${file}`,
      }).then(resolve).catch(reject);
    };
    script.onerror = () => reject(new Error("Failed to load sql.js from CDN"));
    document.head.appendChild(script);
  });
  return sqlJsPromise;
}

// ── Pyodide execution via CDN ───────────────────────────────────────────────
let pyodidePromise: Promise<any> | null = null;

function loadPyodide(): Promise<any> {
  if (pyodidePromise) return pyodidePromise;
  pyodidePromise = new Promise((resolve, reject) => {
    if ((window as any).loadPyodide) {
      (window as any).loadPyodide({
        indexURL: "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/",
      }).then(resolve).catch(reject);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js";
    script.onload = () => {
      (window as any).loadPyodide({
        indexURL: "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/",
      }).then(resolve).catch(reject);
    };
    script.onerror = () => reject(new Error("Failed to load Pyodide from CDN"));
    document.head.appendChild(script);
  });
  return pyodidePromise;
}

interface SqlResultTable {
  columns: string[];
  rows: any[][];
}

let quantumPyodidePromise: Promise<any> | null = null;

async function loadQuantumPyodide(): Promise<any> {
  if (quantumPyodidePromise) return quantumPyodidePromise;
  quantumPyodidePromise = (async () => {
    // Reuse the base Pyodide loader
    const pyodide = await loadPyodide();
    // Load numpy and matplotlib
    await pyodide.loadPackage(['numpy', 'matplotlib']);
    // Build matplotlib's font cache now so its notice doesn't show up in the first run
    await pyodide.runPythonAsync("import matplotlib\nmatplotlib.use('Agg')\nimport matplotlib.pyplot");
    return pyodide;
  })();
  return quantumPyodidePromise;
}

// ── DataViz-specific Pyodide state ────────────────────────────────────────────
let datavizPyodidePromise: Promise<any> | null = null;

async function loadDatavizPyodide(): Promise<any> {
  if (datavizPyodidePromise) return datavizPyodidePromise;
  datavizPyodidePromise = (async () => {
    const pyodide = await loadPyodide();

    // 1. Load everything available as a native Pyodide wheel first
    await pyodide.loadPackage(['numpy', 'pandas', 'matplotlib', 'micropip', 'pyodide-http']);

    // 2. Install packages not bundled with Pyodide via micropip (PyPI pure-python/WASM wheels)
    await pyodide.runPythonAsync(`
import micropip
await micropip.install(['seaborn', 'scipy', 'plotly'])
    `);

    // 3. Pre-import heavy libraries once so subsequent runs are fast,
    //    and so any import errors surface immediately at load time (not at Run time).
    //    pyodide_http lets urllib (sns.load_dataset, pd.read_csv) use the browser's network.
    await pyodide.runPythonAsync(`
import pyodide_http
pyodide_http.patch_all()
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import seaborn as sns
import plotly
import plotly.express as px
import plotly.graph_objects as go
    `);

    return pyodide;
  })();
  return datavizPyodidePromise;
}

function runSqlQuery(SQL: any, dbRef: React.MutableRefObject<any>, query: string): { tables: SqlResultTable[]; messages: string[]; error?: string } {
  try {
    // Create a fresh in-memory DB each run so state is predictable
    if (dbRef.current) {
      try { dbRef.current.close(); } catch {}
    }
    dbRef.current = new SQL.Database();
    const db = dbRef.current;

    const tables: SqlResultTable[] = [];
    const messages: string[] = [];

    const results = db.exec(query);

    if (results.length === 0) {
      // DML / DDL statements return empty results
      messages.push("Query executed successfully. No rows returned.");
    } else {
      for (const result of results) {
        tables.push({ columns: result.columns, rows: result.values });
      }
    }

    return { tables, messages };
  } catch (err: any) {
    return { tables: [], messages: [], error: err.message || "Unknown SQL error" };
  }
}

// ── SQL Result Renderer ──────────────────────────────────────────────────────
function SqlResultView({ tables, messages, error }: { tables: SqlResultTable[]; messages: string[]; error?: string }) {
  if (error) {
    return (
      <pre className="text-red-400 text-[12px] font-mono whitespace-pre-wrap p-1">
        ERROR: {error}
      </pre>
    );
  }

  if (messages.length > 0 && tables.length === 0) {
    return (
      <div className="text-green-400 text-[12px] font-mono p-1">
        {messages.map((m, i) => <div key={i}>✓ {m}</div>)}
      </div>
    );
  }

  return (
    <div className="space-y-3 overflow-auto">
      {tables.map((t, ti) => (
        <div key={ti} className="text-[11px] font-mono">
          <div className="text-white/40 mb-1">{t.rows.length} row{t.rows.length !== 1 ? "s" : ""} returned</div>
          <table className="w-full border-collapse">
            <thead>
              <tr>
                {t.columns.map((col, ci) => (
                  <th
                    key={ci}
                    className="text-left px-3 py-1.5 bg-white/10 text-white/80 border border-white/10 font-semibold uppercase tracking-wider text-[10px]"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {t.rows.map((row, ri) => (
                <tr key={ri} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  {row.map((cell, ci) => (
                    <td key={ci} className="px-3 py-1.5 text-green-300 border-x border-white/5">
                      {cell === null ? <span className="text-white/30 italic">NULL</span> : String(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}

// ── Main Component ───────────────────────────────────────────────────────────
function SimulationPlayer({ data }: { data: any }) {
  const [stepIdx, setStepIdx] = useState(0);
  // Some labs ship a standalone HTML page instead of step data
  if (typeof data === "string") {
    return <iframe src={data} title="Interactive simulation" className="w-full h-full min-h-[600px] rounded-lg border border-border bg-white" />;
  }
  const step = data?.steps?.[stepIdx];
  if (!step) return null;

  return (
    <div className="flex flex-col h-full bg-card rounded-lg border border-border overflow-hidden">
      <div className="flex-1 grid grid-cols-[1fr_250px_1fr] divide-x divide-border overflow-hidden">
        {/* Code Panel */}
        <div className="p-4 overflow-y-auto bg-[#1e1e1e] font-mono text-sm">
          <div className="text-muted-foreground mb-4 font-sans text-[10px] uppercase tracking-wider">Source Code</div>
          {data.code.split('\n').map((line: string, i: number) => {
            const lineNum = i + 1;
            const isActive = step.line === lineNum;
            return (
              <div key={lineNum} className={`flex px-2 py-0.5 transition-colors ${isActive ? 'bg-yellow-500/20 border-y border-yellow-500/30' : 'border-y border-transparent'}`}>
                <span className="w-6 text-muted-foreground/50 select-none text-right mr-4 text-xs">{lineNum}</span>
                <span className={isActive ? 'text-yellow-100' : 'text-gray-300'}>{line}</span>
              </div>
            );
          })}
        </div>
        {/* Memory Panel */}
        <div className="bg-card overflow-y-auto flex flex-col">
          <div className="p-4 border-b border-border text-muted-foreground font-sans text-[10px] uppercase tracking-wider">Memory State</div>
          <div className="p-4 flex-1">
            {step.memory && step.memory.length > 0 ? (
              <table className="w-full text-left border-collapse">
                <thead className="text-[10px] text-muted-foreground uppercase">
                  <tr>
                    <th className="pb-2 font-medium">Var</th>
                    <th className="pb-2 font-medium">Val</th>
                  </tr>
                </thead>
                <tbody className="text-xs font-mono">
                  {step.memory.map((m: any, i: number) => (
                    <tr key={i} className="border-t border-border/30">
                      <td className="py-2 text-cyan truncate pr-2 max-w-[80px]" title={`${m.type} ${m.variable}`}>{m.variable}</td>
                      <td className="py-2 text-mint truncate max-w-[80px]" title={m.value}>{m.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="text-muted-foreground/50 text-xs italic text-center mt-10">Empty memory</div>
            )}
          </div>
        </div>
        {/* Output Panel */}
        <div className="bg-black flex flex-col">
          <div className="p-4 border-b border-border/20 text-muted-foreground font-sans text-[10px] uppercase tracking-wider bg-[#0f111a]">Console Output</div>
          <div className="p-4 flex-1 font-mono text-sm text-[#3fb950] whitespace-pre-wrap overflow-y-auto bg-[#0a0a0a]">
            {step.output}
          </div>
        </div>
      </div>
      {/* Controls */}
      <div className="p-4 border-t border-border bg-secondary/30 flex items-center justify-between">
        <div className="flex-1 flex items-center gap-4">
          <span className="px-3 py-1 bg-cyan/20 text-cyan rounded-full text-xs font-medium border border-cyan/30 whitespace-nowrap">Step {stepIdx + 1} / {data.steps.length}</span>
          <p className="text-sm text-foreground/90 font-medium">{step.annotation}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setStepIdx(0)} disabled={stepIdx === 0} className="px-3 py-1.5 bg-secondary text-foreground text-xs font-medium rounded border border-border hover:bg-secondary/80 disabled:opacity-50 transition-colors">Reset</button>
          <button onClick={() => setStepIdx(s => s - 1)} disabled={stepIdx === 0} className="px-3 py-1.5 bg-secondary text-foreground text-xs font-medium rounded border border-border hover:bg-secondary/80 disabled:opacity-50 transition-colors">Step Back</button>
          <button onClick={() => setStepIdx(s => s + 1)} disabled={stepIdx === data.steps.length - 1} className="px-4 py-1.5 bg-cyan text-cyan-foreground text-xs font-medium rounded hover:bg-cyan/90 disabled:opacity-50 transition-colors">Next</button>
        </div>
      </div>
    </div>
  );
}

// ── TTS Components ───────────────────────────────────────────────────────────
function HighlightableText({ text, activeCharIndex }: { text: string, activeCharIndex: number }) {
  const tokens = useMemo(() => {
    const parts = text.split(/(\s+)/);
    let currentIdx = 0;
    return parts.map(part => {
      const start = currentIdx;
      const end = currentIdx + part.length;
      currentIdx = end;
      return { part, start, end, isWord: /\S/.test(part) };
    });
  }, [text]);

  return (
    <>
      {tokens.map((t, i) => {
        const isActive = activeCharIndex >= t.start && activeCharIndex < t.end && t.isWord;
        return (
          <span key={i} className={isActive ? "text-fuchsia-400 bg-fuchsia-400/20 rounded px-0.5 transition-colors duration-75" : ""}>
            {t.part}
          </span>
        );
      })}
    </>
  );
}

function TTSSection({ heading, textContent, renderContent }: { heading: string, textContent: string, renderContent: (activeCharIndex: number) => React.ReactNode }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeCharIndex, setActiveCharIndex] = useState(-1);

  const getFemaleVoice = () => {
    const voices = window.speechSynthesis.getVoices();
    return voices.find(v => v.name.toLowerCase().includes('female') || v.name.toLowerCase().includes('girl') || v.name.toLowerCase().includes('samantha') || v.name.toLowerCase().includes('victoria') || v.name.toLowerCase().includes('zira')) || voices[0];
  };

  const toggleSpeak = () => {
    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      setActiveCharIndex(-1);
    } else {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(textContent);
      const voice = getFemaleVoice();
      if (voice) utterance.voice = voice;
      
      utterance.onstart = () => setIsPlaying(true);
      utterance.onend = () => {
        setIsPlaying(false);
        setActiveCharIndex(-1);
      };
      utterance.onboundary = (e) => {
        if (e.name === 'word') {
          setActiveCharIndex(e.charIndex);
        }
      };
      utterance.onerror = () => {
        setIsPlaying(false);
        setActiveCharIndex(-1);
      };

      window.speechSynthesis.speak(utterance);
    }
  };

  useEffect(() => {
    return () => window.speechSynthesis.cancel();
  }, [textContent]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <h2 className="text-3xl font-bold font-display">{heading}</h2>
        <button 
          onClick={toggleSpeak}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-fuchsia-400/10 text-fuchsia-400 hover:bg-fuchsia-400/20 transition-colors border border-fuchsia-400/30 text-xs font-medium"
        >
          {isPlaying ? <Square className="size-3" /> : <Volume2 className="size-3" />}
          {isPlaying ? "Stop" : "Speak"}
        </button>
      </div>
      {renderContent(activeCharIndex)}
    </div>
  );
}

function HintTooltip({ hint }: { hint: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative flex-shrink-0">
      <button
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onClick={() => setOpen(o => !o)}
        className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-secondary border border-border text-muted-foreground hover:bg-purple-500/10 hover:border-purple-400/50 hover:text-purple-400 transition-colors"
        aria-label="Show hint"
      >
        <HelpCircle className="size-4" />
      </button>

      {open && (
        <div
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={() => setOpen(false)}
          className="absolute right-0 top-9 w-72 z-50 bg-card border border-purple-400/40 rounded-lg p-4 shadow-lg text-sm leading-relaxed"
        >
          <div className="absolute -top-[5px] right-2.5 w-2.5 h-2.5 bg-card border-l border-t border-purple-400/40 rotate-45" />
          <div className="flex items-center gap-1.5 mb-2 text-purple-400 text-[11px] font-medium uppercase tracking-wider">
            <Lightbulb className="size-3.5" />
            Hint
          </div>
          <p className="text-foreground/80 text-[13px]">{hint}</p>
        </div>
      )}
    </div>
  );
}

// ── Sandbox Mode Boilerplate Templates ───────────────────────────────────────────
const sandboxTemplates: Record<string, Array<{ name: string; desc: string; code: string }>> = {
  c: [
    {
      name: "Hello World",
      desc: "Standard greeting program",
      code: `#include <stdio.h>\n\nint main() {\n    printf("Hello, World!\\n");\n    return 0;\n}`
    },
    {
      name: "Interactive Sum",
      desc: "Reads two integers from standard input and prints their sum",
      code: `#include <stdio.h>\n\nint main() {\n    int a, b;\n    printf("Enter two numbers: ");\n    // Ensure you provide input in the stdin box below!\n    if (scanf("%d %d", &a, &b) == 2) {\n        printf("\\nSum of %d and %d is %d\\n", a, b, a + b);\n    } else {\n        printf("\\nError: Invalid input\\n");\n    }\n    return 0;\n}`
    },
    {
      name: "Factorial (Recursion)",
      desc: "Calculates factorial of a number using recursion",
      code: `#include <stdio.h>\n\nlong long factorial(int n) {\n    if (n <= 1) return 1;\n    return n * factorial(n - 1);\n}\n\nint main() {\n    int num = 5;\n    printf("Factorial of %d is %lld\\n", num, factorial(num));\n    return 0;\n}`
    },
    {
      name: "Bubble Sort",
      desc: "Sorts a static integer array in ascending order",
      code: `#include <stdio.h>\n\nvoid bubbleSort(int arr[], int n) {\n    for (int i = 0; i < n-1; i++) {\n        for (int j = 0; j < n-i-1; j++) {\n            if (arr[j] > arr[j+1]) {\n                int temp = arr[j];\n                arr[j] = arr[j+1];\n                arr[j+1] = temp;\n            }\n        }\n    }\n}\n\nint main() {\n    int arr[] = {64, 34, 25, 12, 22, 11, 90};\n    int n = sizeof(arr)/sizeof(arr[0]);\n    \n    printf("Original array: ");\n    for (int i = 0; i < n; i++) printf("%d ", arr[i]);\n    printf("\\n");\n    \n    bubbleSort(arr, n);\n    \n    printf("Sorted array:   ");\n    for (int i = 0; i < n; i++) printf("%d ", arr[i]);\n    printf("\\n");\n    \n    return 0;\n}`
    },
    {
      name: "String Reversal",
      desc: "Reverses a string buffer in-place",
      code: `#include <stdio.h>\n#include <string.h>\n\nvoid reverseString(char str[]) {\n    int len = strlen(str);\n    for (int i = 0; i < len / 2; i++) {\n        char temp = str[i];\n        str[i] = str[len - i - 1];\n        str[len - i - 1] = temp;\n    }\n}\n\nint main() {\n    char word[] = "Antigravity";\n    printf("Original: %s\\n", word);\n    reverseString(word);\n    printf("Reversed: %s\\n", word);\n    return 0;\n}`
    },
    {
      name: "Struct & Pointer",
      desc: "Demonstrates C structs, pointers, and memory layout",
      code: `#include <stdio.h>\n\nstruct Student {\n    int id;\n    char name[50];\n    float gpa;\n};\n\nint main() {\n    struct Student s1 = {101, "Alice Smith", 3.85};\n    struct Student *ptr = &s1;\n    \n    printf("Student Information:\\n");\n    printf("ID: %d\\n", ptr->id);\n    printf("Name: %s\\n", ptr->name);\n    printf("GPA: %.2f\\n", ptr->gpa);\n    \n    return 0;\n}`
    }
  ],
  java: [
    {
      name: "Hello World",
      desc: "Basic Java console application",
      code: `public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}`
    },
    {
      name: "Scanner Input",
      desc: "Reads string and integer from standard input using Scanner",
      code: `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner scanner = new Scanner(System.in);\n        System.out.print("Enter your name: ");\n        String name = scanner.nextLine();\n        System.out.print("Enter your age: ");\n        int age = scanner.nextInt();\n        \n        System.out.println("\\nHello, " + name + "! Next year you will be " + (age + 1) + " years old.");\n        scanner.close();\n    }\n}`
    },
    {
      name: "Fibonacci Series",
      desc: "Generates Fibonacci numbers up to N terms",
      code: `public class Main {\n    public static void main(String[] args) {\n        int n = 10;\n        int firstTerm = 0, secondTerm = 1;\n        System.out.print("Fibonacci Series up to " + n + " terms: ");\n\n        for (int i = 1; i <= n; ++i) {\n            System.out.print(firstTerm + ", ");\n            int nextTerm = firstTerm + secondTerm;\n            firstTerm = secondTerm;\n            secondTerm = nextTerm;\n        }\n        System.out.println();\n    }\n}`
    },
    {
      name: "Matrix Addition",
      desc: "Performs cell addition on two 2x2 matrices",
      code: `public class Main {\n    public static void main(String[] args) {\n        int[][] a = {{1, 3}, {2, 4}};\n        int[][] b = {{5, 2}, {8, 1}};\n        int[][] sum = new int[2][2];\n        \n        System.out.println("Sum of Matrices:");\n        for (int i = 0; i < 2; i++) {\n            for (int j = 0; j < 2; j++) {\n                sum[i][j] = a[i][j] + b[i][j];\n                System.out.print(sum[i][j] + " ");\n            }\n            System.out.println();\n        }\n    }\n}`
    },
    {
      name: "Class Inheritance",
      desc: "Simple object-oriented inheritance demo",
      code: `class Animal {\n    void speak() {\n        System.out.println("The animal makes a sound");\n    }\n}\n\nclass Dog extends Animal {\n    @Override\n    void speak() {\n        System.out.println("The dog barks: Woof! Woof!");\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Animal myPet = new Dog();\n        myPet.speak();\n    }\n}`
    },
    {
      name: "Simple Thread",
      desc: "Demonstrates Runnable interface and multi-threading",
      code: `class Task implements Runnable {\n    @Override\n    public void run() {\n        for (int i = 1; i <= 3; i++) {\n            System.out.println("Thread running step " + i);\n            try {\n                Thread.sleep(200);\n            } catch (InterruptedException e) {\n                System.out.println(e.getMessage());\n            }\n        }\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Thread thread = new Thread(new Task());\n        thread.start();\n        System.out.println("Main thread running alongside.");\n    }\n}`
    }
  ],
  python: [
    {
      name: "Hello World",
      desc: "Sleek Python starter script",
      code: `print("Hello, World!")`
    },
    {
      name: "Reading Input",
      desc: "Demonstrates standard input parsing in Python",
      code: `import sys\n\nprint("Reading line by line from standard input:")\nfor line in sys.stdin:\n    stripped = line.strip()\n    if stripped:\n        print(f"Processed input: {stripped.upper()}")`
    },
    {
      name: "List Operations",
      desc: "Common list operations, filtering, and sorting",
      code: `# Creating a list of squares for even numbers\nnumbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]\neven_squares = [x**2 for x in numbers if x % 2 == 0]\n\nprint("Original list:", numbers)\nprint("Squares of even numbers:", even_squares)\nprint("Sorted squares in reverse:", sorted(even_squares, reverse=True))`
    },
    {
      name: "Prime Sieve",
      desc: "Finds all prime numbers up to N using Sieve of Eratosthenes",
      code: `def sieve_of_eratosthenes(n):\n    primes = [True] * (n + 1)\n    p = 2\n    while p * p <= n:\n        if primes[p]:\n            for i in range(p * p, n + 1, p):\n                primes[i] = False\n        p += 1\n    return [x for x in range(2, n + 1) if primes[x]]\n\nprint("Primes up to 50:")\nprint(sieve_of_eratosthenes(50))`
    },
    {
      name: "OOP & Classes",
      desc: "Standard object-oriented model with custom properties",
      code: `class Car:\n    def __init__(self, brand, model, year):\n        self.brand = brand\n        self.model = model\n        self.year = year\n        \n    def get_description(self):\n        return f"{self.year} {self.brand} {self.model}"\n\nmy_car = Car("Tesla", "Model S", 2023)\nprint(my_car.get_description())`
    },
    {
      name: "Exception Handling",
      desc: "Handles dividing by zero safely using try/except blocks",
      code: `def safe_divide(a, b):\n    try:\n        return a / b\n    except ZeroDivisionError:\n        return "Error: Cannot divide by zero!"\n    finally:\n        print("Division check complete.")\n\nprint("10 / 2 =", safe_divide(10, 2))\nprint("10 / 0 =", safe_divide(10, 0))`
    }
  ],
  sql: [
    {
      name: "Student Grading System",
      desc: "Creates a student table, inserts records, and queries grades",
      code: `-- 1. Initialize schema\nCREATE TABLE students (\n  id INTEGER PRIMARY KEY AUTOINCREMENT,\n  name TEXT NOT NULL,\n  grade INTEGER,\n  city TEXT\n);\n\n-- 2. Populate records\nINSERT INTO students (name, grade, city) VALUES\n  ('Aarav', 92, 'Mumbai'),\n  ('Diya', 78, 'Delhi'),\n  ('Ishaan', 85, 'Bangalore'),\n  ('Ananya', 95, 'Mumbai');\n\n-- 3. Query records\nSELECT name, grade, city \nFROM students \nWHERE grade >= 80 \nORDER BY grade DESC;`
    },
    {
      name: "Company Database Joins",
      desc: "Demonstrates relational database inner joins",
      code: `-- Create Departments Table\nCREATE TABLE departments (\n  dept_id INTEGER PRIMARY KEY,\n  dept_name TEXT NOT NULL\n);\n\n-- Create Employees Table\nCREATE TABLE employees (\n  emp_id INTEGER PRIMARY KEY AUTOINCREMENT,\n  name TEXT NOT NULL,\n  salary INTEGER,\n  dept_id INTEGER,\n  FOREIGN KEY (dept_id) REFERENCES departments(dept_id)\n);\n\n-- Insert Departments\nINSERT INTO departments VALUES (1, 'Engineering'), (2, 'Design'), (3, 'Marketing');\n\n-- Insert Employees\nINSERT INTO employees (name, salary, dept_id) VALUES\n  ('Amit', 75000, 1),\n  ('Rohan', 62000, 2),\n  ('Priya', 80000, 1),\n  ('Sania', 55000, 3);\n\n-- Perform Inner Join\nSELECT e.name AS Employee, e.salary, d.dept_name AS Department\nFROM employees e\nINNER JOIN departments d ON e.dept_id = d.dept_id\nORDER BY e.salary DESC;`
    },
    {
      name: "Aggregates & GROUP BY",
      desc: "Performs analytics aggregates across cities and scores",
      code: `-- Create students table\nCREATE TABLE student_records (\n  id INTEGER PRIMARY KEY AUTOINCREMENT,\n  name TEXT,\n  score INTEGER,\n  city TEXT\n);\n\nINSERT INTO student_records (name, score, city) VALUES\n  ('Rahul', 88, 'Delhi'),\n  ('Sneha', 92, 'Mumbai'),\n  ('Kabir', 79, 'Delhi'),\n  ('Nehal', 85, 'Bangalore'),\n  ('Rohan', 90, 'Mumbai');\n\n-- Run aggregation\nSELECT city, COUNT(*) AS total_students, AVG(score) AS average_score\nFROM student_records\nGROUP BY city\nHAVING total_students >= 2;`
    },
    {
      name: "Nested Subqueries",
      desc: "Selects items based on average score thresholds using subqueries",
      code: `-- Setup products table\nCREATE TABLE products (\n  id INTEGER PRIMARY KEY AUTOINCREMENT,\n  name TEXT,\n  price REAL\n);\n\nINSERT INTO products (name, price) VALUES\n  ('Laptop', 1200.00),\n  ('Smartphone', 800.00),\n  ('Tablet', 450.00),\n  ('Monitor', 300.00),\n  ('Keyboard', 50.00);\n\n-- Retrieve products priced above average\nSELECT name, price\nFROM products\nWHERE price > (SELECT AVG(price) FROM products)\nORDER BY price DESC;`
    },
    {
      name: "Database Constraints",
      desc: "Demonstrates column limits and check constraints",
      code: `-- Setup table with constraints\nCREATE TABLE library_books (\n  isbn TEXT PRIMARY KEY,\n  title TEXT NOT NULL,\n  copies_available INTEGER CHECK (copies_available >= 0),\n  published_year INTEGER CHECK (published_year BETWEEN 1900 AND 2100)\n);\n\nINSERT INTO library_books VALUES\n  ('978-0131103627', 'The C Programming Language', 5, 1988),\n  ('978-0596007126', 'Head First Design Patterns', 2, 2004);\n\nSELECT * FROM library_books;`
    }
  ]
};

// ── Sandbox Mode Cheatsheets ─────────────────────────────────────────────────────
const sandboxCheatsheets: Record<string, { title: string; sections: Array<{ heading: string; lines: string[] }> }> = {
  c: {
    title: "C Cheatsheet",
    sections: [
      {
        heading: "Input / Output",
        lines: [
          "Print: printf(\"Hello %s\\n\", name);",
          "Read int: scanf(\"%d\", &intVar);",
          "Read string: scanf(\"%s\", strVar);",
          "Read line: fgets(str, sizeof(str), stdin);"
        ]
      },
      {
        heading: "Data Types",
        lines: [
          "Integer: int (%d)",
          "Float/Double: float (%f) / double (%lf)",
          "Character: char (%c)",
          "String: char str[100] (%s)"
        ]
      },
      {
        heading: "Common Libraries",
        lines: [
          "#include <stdio.h> - Standard I/O functions",
          "#include <stdlib.h> - Memory allocations",
          "#include <string.h> - String manipulation",
          "#include <math.h> - Math functions (with -lm)"
        ]
      }
    ]
  },
  java: {
    title: "Java Cheatsheet",
    sections: [
      {
        heading: "Input / Output",
        lines: [
          "Print line: System.out.println(\"Hello\");",
          "Scanner sc = new Scanner(System.in);",
          "Read string line: String s = sc.nextLine();",
          "Read integer: int n = sc.nextInt();"
        ]
      },
      {
        heading: "Compiling Tip",
        lines: [
          "The main entry point class name must be 'Main'.",
          "Do not declare the class as public (use 'class Main')."
        ]
      },
      {
        heading: "Key Classes",
        lines: [
          "Strings: String, StringBuilder",
          "Lists: ArrayList, LinkedList",
          "Maps: HashMap, TreeMap",
          "Math: Math.max(), Math.sqrt()"
        ]
      }
    ]
  },
  python: {
    title: "Python 3 Cheatsheet",
    sections: [
      {
        heading: "Input / Output",
        lines: [
          "Print: print(f\"Hello {name}\")",
          "Read line: val = input(\"Prompt: \")",
          "Read all stdin: import sys; sys.stdin.read()"
        ]
      },
      {
        heading: "Lists & Dicts",
        lines: [
          "Create list: arr = [1, 2, 3]",
          "Append to list: arr.append(4)",
          "List comprehension: [x * 2 for x in arr]",
          "Create dictionary: d = {'key': 'value'}"
        ]
      },
      {
        heading: "Functions",
        lines: [
          "def greet(name):",
          "    return f\"Hello {name}\""
        ]
      }
    ]
  },
  sql: {
    title: "SQL SQLite Cheatsheet",
    sections: [
      {
        heading: "DDL Schema",
        lines: [
          "CREATE TABLE t (id INTEGER PRIMARY KEY, name TEXT);",
          "DROP TABLE IF EXISTS t;"
        ]
      },
      {
        heading: "DML Operations",
        lines: [
          "INSERT INTO t (name) VALUES ('Alice');",
          "UPDATE t SET name = 'Bob' WHERE id = 1;",
          "DELETE FROM t WHERE id = 1;"
        ]
      },
      {
        heading: "Querying & Joins",
        lines: [
          "SELECT col1, col2 FROM t WHERE col3 > 10 ORDER BY col1 DESC;",
          "SELECT t1.name, t2.role FROM t1 INNER JOIN t2 ON t1.id = t2.id;"
        ]
      }
    ]
  }
};

function DataVizWorkspace({ 
  experimentCode, 
  isLoaded, 
  loadError, 
  pyodideRef,
  shimRef 
}: { 
  experimentCode: string; 
  isLoaded: boolean; 
  loadError: string | null; 
  pyodideRef: React.MutableRefObject<any>;
  shimRef: React.MutableRefObject<string | null>;
}) {
  const [output, setOutput] = useState("");
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [code, setCode] = useState(experimentCode || `import matplotlib.pyplot as plt
import numpy as np

# Create sample data
x = np.linspace(0, 10, 100)
y = np.sin(x)

# Create plot
plt.figure(figsize=(8, 4))
plt.plot(x, y, label='sin(x)')
plt.xlabel('x')
plt.ylabel('sin(x)')
plt.title('Sample Sine Wave')
plt.legend()
plt.grid(True)
plt.show()`);

  // Update code when experiment changes
  useEffect(() => {
    if (experimentCode) {
      setCode(experimentCode);
    }
  }, [experimentCode]);

  const runDataVizCode = async () => {
    if (!pyodideRef.current) {
      setOutput(loadError || "Python engine is loading, please wait…");
      setIsError(true);
      return;
    }
    setIsLoading(true);
    setOutput("Executing...");
    setIsError(false);
  
    try {
      const pyodide = pyodideRef.current;
      let stdoutBuffer = "";
      let stderrBuffer = "";
  
      pyodide.setStdout({
        batched: (str: string) => {
          stdoutBuffer += str + "\n";
        },
      });
  
      pyodide.setStderr({
        batched: (str: string) => {
          stderrBuffer += str + "\n";
        },
      });
  
      const runCode = `
  import sys, io, builtins, traceback, json
  import matplotlib
  matplotlib.use('Agg')
  import matplotlib.pyplot as plt
  import numpy as np
  import pandas as pd
  import seaborn as sns
  import plotly
  import plotly.express as px
  import plotly.graph_objects as go
  import base64
  from io import BytesIO
  
  # ── Capture Matplotlib/Seaborn figures as base64 PNGs ──────────────────────
  _plots = []
  _original_show = plt.show
  def _captured_show(*args, **kwargs):
      buf = BytesIO()
      plt.savefig(buf, format='png', bbox_inches='tight', dpi=100)
      buf.seek(0)
      img_b64 = base64.b64encode(buf.read()).decode('utf-8')
      _plots.append(('png', img_b64))
      plt.close('all')
  
  plt.show = _captured_show
  
  # ── Capture Plotly figures as embeddable HTML/JS (no kaleido needed) ───────
  _plotly_htmls = []
  def _captured_plotly_show(self, *args, **kwargs):
      html = plotly.io.to_html(self, include_plotlyjs='cdn', full_html=False)
      _plotly_htmls.append(html)
  
  plotly.graph_objects.Figure.show = _captured_plotly_show
  
  _globals = {
      "__builtins__": builtins,
      "__name__": "__main__",
      "plt": plt,
      "np": np,
      "pd": pd,
      "sns": sns,
      "px": px,
      "go": go,
      "plotly": plotly,
  }
  
  _vlms_failed = False
  try:
      exec(${JSON.stringify(code)}, _globals)
  except SystemExit:
      pass
  except BaseException:
      _vlms_failed = True
      traceback.print_exc()
  
  # Emit results as a single JSON blob on its own dedicated marker line
  _result = {
      "plots": [p[1] for p in _plots],
      "plotly_htmls": _plotly_htmls
  }
  print("\\n__DATAVIZ_RESULT__:" + json.dumps(_result))
  `;
  
      await pyodide.runPythonAsync(runCode);
  
      // Parse output: pull out the single JSON result line, everything else is plain stdout
      const lines = stdoutBuffer.split('\n');
      let cleanOutput = '';
      let imageData: string[] = [];
      let plotlyHtmls: string[] = [];
  
      for (const line of lines) {
        if (line.startsWith('__DATAVIZ_RESULT__:')) {
          try {
            const jsonStr = line.slice('__DATAVIZ_RESULT__:'.length);
            const parsed = JSON.parse(jsonStr);
            imageData = (parsed.plots || []).map((b64: string) => `data:image/png;base64,${b64}`);
            plotlyHtmls = parsed.plotly_htmls || [];
          } catch (e) {
            // ignore parse errors, fall through
          }
        } else {
          cleanOutput += line + '\n';
        }
      }
  
      // stderr also carries harmless warnings; only a real exception is an error
      const hasPlots = imageData.length > 0 || plotlyHtmls.length > 0;
      setIsError(pyodide.globals.get("_vlms_failed"));
      setOutput(
        [cleanOutput.trim(), stderrBuffer.trim()].filter(Boolean).join("\n\n") ||
          (hasPlots ? "Plot generated successfully!" : "Program exited with no output."),
      );
      (window as any).__dataviz_images = imageData;
      (window as any).__dataviz_plotly_htmls = plotlyHtmls;
    } catch (err: any) {
      setIsError(true);
      setOutput(err.message || "An error occurred during execution.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 flex flex-col bg-[#0f111a]">
        {/* Toolbar */}
        <div className="flex items-center justify-between p-3 border-b border-border/10 bg-black/20">
          <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground ml-2">
            <span className="size-2 rounded-full bg-destructive/70" />
            <span className="size-2 rounded-full bg-cyan/80" />
            <span className="size-2 rounded-full bg-mint" />
            <span className="ml-2 text-white/60">Data Visualization with Python (Matplotlib/Seaborn)</span>
            <span className="ml-2 text-white/40">|</span>
            <span className="ml-2 flex items-center gap-1 text-cyan/70">
              <Terminal className="size-3" />
              {isLoaded ? "Ready" : loadError ? "Load failed" : "Loading Python, Pandas, Seaborn & Plotly…"}
            </span>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => {
                setCode(experimentCode || `import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(0, 10, 100)
y = np.sin(x)

plt.figure(figsize=(8, 4))
plt.plot(x, y)
plt.title('Sine Wave')
plt.grid(True)
plt.show()`);
                setOutput("");
                setIsError(false);
                (window as any).__dataviz_images = [];
                (window as any).__dataviz_plotly_htmls = [];
              }} 
              className="inline-flex items-center gap-2 rounded-md border border-border/10 bg-white/5 px-3 py-1.5 text-xs text-white/70 hover:bg-white/10 hover:text-white transition-colors"
            >
              <RotateCcw className="size-3.5" /> Reset
            </button>
            <button
              onClick={runDataVizCode}
              disabled={isLoading || !isLoaded}
              className="inline-flex items-center gap-2 rounded-md bg-mint/20 text-mint border border-mint/20 px-4 py-1.5 text-xs font-medium hover:bg-mint/30 transition-colors disabled:opacity-50"
            >
              <Play className="size-3.5" /> {isLoading ? "Running…" : "Run Code"}
            </button>
          </div>
        </div>

        {/* Editor */}
        <div className="flex-1 overflow-hidden">
          <Editor
            height="100%"
            language="python"
            theme="vs-dark"
            value={code}
            onChange={(val) => setCode(val || "")}
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
              scrollBeyondLastLine: false,
              padding: { top: 16, bottom: 16 },
              lineHeight: 24,
            }}
          />
        </div>

        {/* Output Panel with Image Support */}
        <div className="h-72 border-t border-border/10 bg-black/40 flex flex-col">
          <div className="flex items-center gap-2 px-4 py-2 border-b border-border/10 text-xs font-mono uppercase tracking-wider text-muted-foreground">
            <Terminal className="size-3.5" /> Output / Plots
          </div>
          <div className="flex-1 overflow-auto p-4">
            {isLoading ? (
              <span className="text-white/30 text-[13px] font-mono italic">Executing…</span>
            ) : output ? (
              <>
                <pre className={`text-[13px] font-mono whitespace-pre-wrap ${isError ? "text-red-400" : "text-green-400"}`}>
                  {output}
                </pre>
                {(window as any).__dataviz_images?.length > 0 && (
                  <div className="mt-4 space-y-4">
                    {(window as any).__dataviz_images.map((img: string, i: number) => (
                      <img 
                        key={i} 
                        src={img} 
                        alt={`Generated Plot ${i + 1}`} 
                        className="max-w-full rounded-lg border border-white/10 shadow-lg"
                      />
                    ))}
                  </div>
                )}
                {(window as any).__dataviz_plotly_htmls?.length > 0 && (
                  <div className="mt-4 space-y-4">
                    {(window as any).__dataviz_plotly_htmls.map((html: string, i: number) => (
                      <iframe
                        key={`plotly-${i}`}
                        srcDoc={html}
                        title={`Plotly Chart ${i + 1}`}
                        className="w-full rounded-lg border border-white/10 shadow-lg bg-white"
                        style={{ height: '500px' }}
                        sandbox="allow-scripts"
                      />
                    ))}
                  </div>
                )}
              </>
            ) : (
              <span className="text-white/30 text-[13px] font-mono italic">Results and plots will appear here…</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Workspace({ course }: { course?: Course }) {
  const { exp, mode } = Route.useSearch();
  const navigate = useNavigate();
  const details = getExperimentDetails(course, exp);

  const title = details?.experiment.title || "Experiment Workspace";
  const courseTitle = details?.course.title || "Sandbox";
  const weekTitle = details?.week.title || "";

  const [language, setLanguage] = useState("c");
  const [code, setCode] = useState("");
  const [stdin, setStdin] = useState("");
  const [output, setOutput] = useState("");
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(true);

  useEffect(() => {
    if (details?.course?.id) {
      const checkAccess = async () => {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          const uid = user?.id || (typeof window !== "undefined" ? localStorage.getItem("vlms_user_id") : null);
          setIsUnlocked(isCourseUnlocked(details.course.id, uid));
        } catch (e) {
          setIsUnlocked(isCourseUnlocked(details.course.id, null));
        }
      };
      checkAccess();
      const unsub = subscribeToPaymentUpdates(() => checkAccess());
      return () => unsub();
    }
  }, [details?.course?.id]);

  // SQL-specific state
  const [sqlLoaded, setSqlLoaded] = useState(false);
  const [sqlLoadError, setSqlLoadError] = useState<string | null>(null);
  const [sqlResult, setSqlResult] = useState<{ tables: SqlResultTable[]; messages: string[]; error?: string } | null>(null);
  const sqlRef = useRef<any>(null);    // sql.js SQL instance
  const sqlDbRef = useRef<any>(null);  // current in-memory DB

  // Pyodide-specific state
  const [pyodideLoaded, setPyodideLoaded] = useState(false);
  const [pyodideLoadError, setPyodideLoadError] = useState<string | null>(null);
  const pyodideRef = useRef<any>(null); // pyodide instance

  // ── Quantum-specific Pyodide state ────────────────────────────────────────────
  const [quantumPyodideLoaded, setQuantumPyodideLoaded] = useState(false);
  const [quantumPyodideError, setQuantumPyodideError] = useState<string | null>(null);
  const quantumPyodideRef = useRef<any>(null);
  const quantumShimRef = useRef<string | null>(null);

  // ── DataViz-specific Pyodide state ────────────────────────────────────────────
  const [datavizPyodideLoaded, setDatavizPyodideLoaded] = useState(false);
  const [datavizPyodideError, setDatavizPyodideError] = useState<string | null>(null);
  const datavizPyodideRef = useRef<any>(null);
  const datavizShimRef = useRef<string | null>(null);

  const [showPostSolveModal, setShowPostSolveModal] = useState(false);

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [sidebarTab, setSidebarTab] = useState<"templates" | "docs">("templates");

  const downloadCode = () => {
    const element = document.createElement("a");
    const file = new Blob([code], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = templates[language]?.file || "code.txt";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    toast.success("Code downloaded successfully!");
  };

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Pre-load sql.js when SQL tab is selected
  useEffect(() => {
    if (language === "sql" && !sqlLoaded) {
      loadSqlJs()
        .then((SQL) => {
          sqlRef.current = SQL;
          setSqlLoaded(true);
        })
        .catch((err) => {
          setSqlLoadError(err.message || "Failed to load SQL engine");
        });
    }
  }, [language, sqlLoaded]);

  // Pre-load pyodide when python is active for any Python-language course
  useEffect(() => {
    if (language === "python" && !pyodideLoaded) {
      loadPyodide()
        .then((pyodide) => {
          pyodideRef.current = pyodide;
          setPyodideLoaded(true);
        })
        .catch((err) => {
          setPyodideLoadError(err.message || "Failed to load Python engine");
        });
    }
  }, [language, pyodideLoaded]);

  const templates: Record<string, { file: string; code: string; version: string }> = {
    c: {
      file: "main.c",
      version: "10.2.0",
      code: `#include <stdio.h>\n\nint main() {\n    // Write your solution here\n    \n    printf("Hello World\\n");\n    \n    return 0;\n}`,
    },
    java: {
      file: "Main.java",
      version: "15.0.2",
      code: `public class Main {\n    public static void main(String[] args) {\n        // Write your solution here\n        \n        System.out.println("Hello World");\n    }\n}`,
    },
    python: {
      file: "main.py",
      version: "3.10.0",
      code: `def solve():\n    # Write your solution here\n    print("Hello World")\n\nif __name__ == "__main__":\n    solve()`,
    },
    sql: {
      file: "query.sql",
      version: "SQLite 3.x",
      code: `-- SQL Sandbox (SQLite — in-memory, resets on each run)
-- Every run starts with a fresh database.

-- 1. Create a table
CREATE TABLE students (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  name    TEXT    NOT NULL,
  grade   INTEGER,
  city    TEXT
);

-- 2. Insert rows
INSERT INTO students (name, grade, city) VALUES
  ('Alice',  92, 'Hyderabad'),
  ('Bob',    78, 'Chennai'),
  ('Charlie',85, 'Bangalore'),
  ('Diana',  95, 'Hyderabad');

-- 3. Query
SELECT name, grade, city
FROM   students
WHERE  grade >= 85
ORDER  BY grade DESC;`,
    },
  };

  useEffect(() => {
    if (details?.course.id === "dbms") {
      setLanguage("sql");
    } else if (
      details?.course.id === "machine-learning" ||
      details?.course.id === "llms" ||
      details?.course.id === "python" ||
      details?.course.id?.startsWith("dataviz-") ||
      details?.course.id?.startsWith("data-visualization-")
    ) {
      setLanguage("python");
    } else if (details?.course.id === "advanced-data-structures" || details?.course.id === "java") {
      setLanguage("java");
    } 
    else {
      setLanguage("c");
    }
  }, [exp]);

  // Reset code on language / experiment change
  useEffect(() => {
    experimentStartTime.current = Date.now();
    // Prefer the experiment's own starter code, then fall back to the language template
    let newCode = details?.experiment.code || templates[language].code;
    if (!details?.experiment.code && language === "c" && details?.experiment.title === "Hello World") {
      newCode = `#include<stdio.h>\nint main(){\n  printf("Hello World");\n  return 0;\n}`;
    }
    setCode(newCode);
    setOutput("");
    setSqlResult(null);
    setIsError(false);
  }, [language, exp]);

  const handleReset = () => {
    setCode(details?.experiment.code || templates[language].code);
    setOutput("");
    setSqlResult(null);
    setIsError(false);
  };

  // ── SQL Run ──────────────────────────────────────────────────────────────
  const handleRunSql = () => {
    if (!sqlRef.current) {
      setSqlResult({ tables: [], messages: [], error: sqlLoadError || "SQL engine not loaded yet. Please wait…" });
      return;
    }
    setIsLoading(true);
    setSqlResult(null);
    try {
      const result = runSqlQuery(sqlRef.current, sqlDbRef, code);
      setSqlResult(result);
    } finally {
      setIsLoading(false);
    }
  };

  // ── Pyodide Python execution in-browser ───────────────────────────────────
  const handleRunPyodide = async () => {
    if (!pyodideRef.current) {
      setOutput(pyodideLoadError || "Python engine is loading, please wait…");
      setIsError(true);
      return;
    }
    setIsLoading(true);
    setOutput("Executing locally in browser...");
    setIsError(false);

    try {
      const pyodide = pyodideRef.current;
      // Fetch numpy, pandas, sklearn, etc. on demand when the code imports them
      await pyodide.loadPackagesFromImports(code);

      // One buffer for both streams keeps output and errors in the order they happened
      // (`write`, unlike `batched`, also delivers text that has no trailing newline)
      let buffer = "";
      const capture = () => {
        const decoder = new TextDecoder();
        return {
          write: (bytes: Uint8Array) => {
            buffer += decoder.decode(bytes, { stream: true });
            return bytes.length;
          },
        };
      };
      pyodide.setStdout(capture());
      pyodide.setStderr(capture());

      // Run user code directly — Pyodide captures print() output via the
      // JS-level setStdout/setStderr callbacks registered above.
      // Do NOT redirect sys.stdout inside Python; Pyodide bypasses it.
      const runCode = `
import sys, io, os, builtins, traceback

os.environ["MPLBACKEND"] = "Agg"
sys.stdin = io.StringIO(${JSON.stringify(stdin || "")})

def _custom_input(prompt=""):
    if prompt:
        print(prompt, end="")
    line = sys.stdin.readline()
    if not line:
        raise EOFError("EOF when reading a line")
    return line.rstrip('\\r\\n')

builtins.input = _custom_input

_vlms_failed = False
try:
    exec(${JSON.stringify(code)}, {"__builtins__": builtins, "__name__": "__main__"})
except SystemExit:
    pass
except BaseException:
    _vlms_failed = True
    sys.stdout.flush()
    traceback.print_exc()
finally:
    sys.stdout.flush()
`;
      await pyodide.runPythonAsync(runCode);

      setIsError(pyodide.globals.get("_vlms_failed"));
      setOutput(buffer.replace(/\n$/, "") || "Program exited with no output.");
    } catch (err: any) {
      setIsError(true);
      setOutput(err.message || "An error occurred during local python execution.");
    } finally {
      setIsLoading(false);
    }
  };

  // ── C / Java Run (Wandbox + Paiza fallback) ─────────────────────
  const handleRunCode = async () => {
    setIsLoading(true);
    setOutput("Executing...");
    setIsError(false);
  
    try {
      const compilerMap: Record<string, string> = {
        c: "gcc-head-c",
        java: "openjdk-jdk-22+36",
      };
  
      let finalCode = code;
  
      // Fix for Java compilation on Wandbox
      if (language === "java") {
        finalCode = code.replace(/public\s+class\s+/, "class ");
      }
  
      const bodyPayload: any = {
        compiler: compilerMap[language] || "gcc-head",
        code: finalCode,
        stdin,
        options: language === "c" ? "warning" : "",
      };
  
      if (language === "c") {
        bodyPayload["compiler-option-raw"] = "-lm";
      }

      // --- Attempt Wandbox with 1 retry ---
      let wandboxOk = false;
      let data: any = null;

      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const response = await fetch("https://wandbox.org/api/compile.json", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(bodyPayload),
          });

          if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Wandbox HTTP ${response.status}: ${errorText}`);
          }
          data = await response.json();

          // Check for OCI / container runtime errors in compiler_error or program_error
          const combinedErr = (data.compiler_error || "") + (data.program_error || "");
          if (combinedErr.includes("OCI runtime") || combinedErr.includes("crun:") || combinedErr.includes("Resource temporarily unavailable")) {
            throw new Error("Wandbox container overloaded");
          }

          wandboxOk = true;
          break;
        } catch (e: any) {
          if (attempt === 0) {
            setOutput("Server busy, retrying...");
            await new Promise(r => setTimeout(r, 1500));
          }
        }
      }

      // --- If Wandbox failed, try Paiza.io as fallback for Java ---
      if (!wandboxOk && language === "java") {
        setOutput("Wandbox unavailable. Using backup compiler...");
        try {
          // Paiza.io create endpoint
          const createRes = await fetch("https://api.paiza.io/runners/create", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              source_code: code, // Paiza supports public class
              language: "java",
              input: stdin || "",
              api_key: "guest",
            }),
          });
          const createData = await createRes.json();
          const sessionId = createData.id;

          // Poll for result
          let result: any = null;
          for (let i = 0; i < 20; i++) {
            await new Promise(r => setTimeout(r, 1000));
            const statusRes = await fetch(`https://api.paiza.io/runners/get_details?id=${sessionId}&api_key=guest`);
            result = await statusRes.json();
            if (result.status === "completed") break;
          }

          if (result && result.status === "completed") {
            if (result.build_stderr) {
              setIsError(true);
              setOutput(result.build_stderr);
            } else if (result.stderr) {
              setIsError(true);
              setOutput(result.stderr);
            } else {
              setIsError(false);
              setOutput(result.stdout || "Program exited with no output.");
            }
            return;
          } else {
            throw new Error("Backup compiler timed out");
          }
        } catch (paizaErr: any) {
          throw new Error(`Both compilers unavailable. Please try again in a moment.\n\n${paizaErr.message}`);
        }
      }

      // --- If Wandbox still failed for non-Java, throw ---
      if (!wandboxOk) {
        throw new Error("Compiler server is temporarily overloaded. Please try again in a few seconds.");
      }

      // --- Process successful Wandbox response ---
      const result = formatRunResult(data);
      setIsError(result.isError);
      setOutput(result.output);
    } catch (err: any) {
      setIsError(true);
      setOutput(`Execution failed: ${err.message || "Compiler server unavailable"}\n\nPlease try again.`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRun = () => {
    if (language === "sql") {
      handleRunSql();
    } else if (language === "python") {
      handleRunPyodide();
    } else {
      handleRunCode();
    }
  };

  const isSql = language === "sql";
  const isAITools = details?.course.id === "ai-tools";
  const isIot = details?.course.id === "iot";
  const isQuantum = details?.course.id === "foundations-of-quantum-computing" || details?.course.id === "quantum-computing-using-qiskit-lab";
  const isDataViz = (details?.course.id?.startsWith("dataviz-") || details?.course.id?.startsWith("data-visualization-")) ?? false;
  const isMathCourse = ["mathematics-for-emerging-technologies", "classical-mechanics-and-electromagnetism", "computer-architecture-and-digital-logic", "data-visualization-foundations"].includes(details?.course?.id ?? "");

  useEffect(() => {
    // Pre-load Pyodide + numpy + matplotlib for quantum course
    if (isQuantum && !quantumPyodideLoaded) {
      // Fetch the shim source from the public folder
      fetch('/quantumShim.py')
        .then(r => r.text())
        .then(shimSrc => {
          quantumShimRef.current = shimSrc;
          return loadQuantumPyodide();
        })
        .then(pyodide => {
          quantumPyodideRef.current = pyodide;
          setQuantumPyodideLoaded(true);
        })
        .catch(err => setQuantumPyodideError(err.message));
    }
  }, [isQuantum, quantumPyodideLoaded]);

  // ── DataViz Pyodide loader ────────────────────────────────────────────────────
  useEffect(() => {
    // Pre-load Pyodide + numpy + pandas + matplotlib for data visualization courses
    if (isDataViz && !datavizPyodideLoaded) {
      loadDatavizPyodide()
        .then(pyodide => {
          datavizPyodideRef.current = pyodide;
          setDatavizPyodideLoaded(true);
        })
        .catch(err => setDatavizPyodideError(err.message));
    }
  }, [isDataViz, datavizPyodideLoaded]);

  // These labs have no simulation in their course data; they open a LabPlayground instead
  const playgroundId =
    details && !details.experiment.content?.simulation && /^(llms-w|dv-(pd|mpl|sp)-)/.test(details.experiment.id)
      ? details.experiment.id
      : undefined;
  const hasSimulation = !!details?.experiment.content?.simulation || !!playgroundId;
  const WORKSPACE_STEPS = useMemo(() => {
    if (isMathCourse) {
      return ["Aim", "Theory", "Procedure", "Quiz", "References"];
    }  
    const baseSteps = isAITools 
      ? ["Aim", "Theory", "Pretest", "Procedure", "Solve", "Posttest", "References"]
      : isIot
      ? ["Aim", "Theory", "Pretest", "Procedure", "Tinkercad", "Posttest", "References"]
      : isQuantum
      ? ["Aim", "Theory", "Visualization", "Interactive Experiment", "Quiz"]
      : ["Aim", "Theory", "Pretest", "Procedure", ...(hasSimulation ? ["Simulation"] : []), "Code Test", "Posttest", "References"]
    if (mode === "learn") {
      return baseSteps.filter(step => 
        ["aim", "theory", "pretest", "procedure", "visualization"].includes(step.toLowerCase())
      );
    } else if (mode === "solve") {
      return baseSteps.filter(step => 
        ["simulation", "code test", "solve", "tinkercad", "interactive experiment", "posttest", "quiz", "references"].includes(step.toLowerCase())
      );
    }
    return baseSteps;
  }, [mode, isAITools, isIot, isQuantum, isMathCourse, hasSimulation]);
  const experimentStartTime = useRef<number>(Date.now());
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [maxStepReached, setMaxStepReached] = useState(0);
  
  const [pretestAnswers, setPretestAnswers] = useState<Record<number, number>>({});
  const [posttestAnswers, setPosttestAnswers] = useState<Record<number, number>>({});
  const [pretestReviewed, setPretestReviewed] = useState(false);
  const [posttestReviewed, setPosttestReviewed] = useState(false);

  const [sampledPretest, setSampledPretest] = useState<any[]>([]);
  const [sampledPosttest, setSampledPosttest] = useState<any[]>([]);

  const [isLoadingQuestions, setIsLoadingQuestions] = useState(true);

  useEffect(() => {
    async function loadQuestions() {
      if (details?.experiment?.id && details?.course?.id) {
        setIsLoadingQuestions(true);
        let pretest = await getQuestionsForExperiment(details.course.id, details.experiment.id, 'pretest');
        let posttest = await getQuestionsForExperiment(details.course.id, details.experiment.id, 'posttest');

        if (!pretest || pretest.length === 0) {
          const localPre = details.experiment.content?.pretest || [];
          if (localPre.length > 0) {
            const shuffled = [...localPre].sort(() => 0.5 - Math.random());
            pretest = shuffled.slice(0, 5).map((q: any, idx: number) => ({
              id: q.id || `local-pre-${idx}-${Math.random()}`,
              course_id: details.course.id,
              experiment_id: details.experiment.id,
              type: 'pretest' as const,
              question: q.question,
              options: q.options,
              answer_index: q.answerIndex !== undefined ? q.answerIndex : q.answer_index,
              hint: q.hint
            }));
          }
        }

        if (!posttest || posttest.length === 0) {
          const localPost = details.experiment.content?.posttest || [];
          if (localPost.length > 0) {
            const shuffled = [...localPost].sort(() => 0.5 - Math.random());
            posttest = shuffled.slice(0, 5).map((q: any, idx: number) => ({
              id: q.id || `local-post-${idx}-${Math.random()}`,
              course_id: details.course.id,
              experiment_id: details.experiment.id,
              type: 'posttest' as const,
              question: q.question,
              options: q.options,
              answer_index: q.answerIndex !== undefined ? q.answerIndex : q.answer_index,
              hint: q.hint
            }));
          }
        }

        // Helper function to shuffle options for a question and update its answer_index
        const shuffleQuestionOptions = (q: any) => {
          if (!q || !q.options || q.options.length === 0) return q;
          const origAnsIdx = q.answer_index !== undefined ? q.answer_index : q.answerIndex;
          if (origAnsIdx === undefined) return q;
          
          // Map options to keep track of their original indices
          const mapped = q.options.map((opt: string, idx: number) => ({ opt, originalIdx: idx }));
          
          // Fisher-Yates shuffle
          for (let i = mapped.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const temp = mapped[i];
            mapped[i] = mapped[j];
            mapped[j] = temp;
          }
          
          return {
            ...q,
            options: mapped.map((item: any) => item.opt),
            answer_index: mapped.findIndex((item: any) => item.originalIdx === origAnsIdx)
          };
        };

        // Shuffle options for all pretest and posttest questions
        if (pretest && pretest.length > 0) {
          pretest = pretest.map(shuffleQuestionOptions);
        }
        if (posttest && posttest.length > 0) {
          posttest = posttest.map(shuffleQuestionOptions);
        }

        setSampledPretest(pretest);
        setSampledPosttest(posttest);
        setPretestAnswers({});
        setPosttestAnswers({});
        setPretestReviewed(false);
        setPosttestReviewed(false);
        setIsLoadingQuestions(false);
      }
    }
    loadQuestions();
  }, [details?.experiment?.id, details?.course?.id]);


  const currentStepName = WORKSPACE_STEPS[activeStepIndex].toLowerCase();
  const currentContent = details?.experiment?.content as any;
  let isNextEnabled = true;

  const calculateScore = (stepName: "pretest" | "posttest" | "quiz") => {
    const test = stepName === "pretest" ? sampledPretest : sampledPosttest;
    if (!test || test.length === 0) return 0;
    const answers = stepName === "pretest" ? pretestAnswers : posttestAnswers;
    let score = 0;
    test.forEach((q: any, i: number) => {
      if (answers[i] === q.answer_index) score++;
    });
    return score;
  };

  if (currentContent) {
    if (currentStepName === "pretest") {
      const hasPretestLocal = currentContent.pretest?.length > 0;
      if (isLoadingQuestions || (hasPretestLocal && sampledPretest.length === 0) || (sampledPretest.length > 0 && Object.keys(pretestAnswers).length < sampledPretest.length)) {
        isNextEnabled = false;
      }
    } else if (currentStepName === "posttest" || currentStepName === "quiz") {
      const hasPosttestLocal = currentContent.posttest?.length > 0;
      if (isLoadingQuestions || (hasPosttestLocal && sampledPosttest.length === 0) || (sampledPosttest.length > 0 && Object.keys(posttestAnswers).length < sampledPosttest.length)) {
        isNextEnabled = false;
      }
    }
  }

  const handleSubmit = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      if (details) markGuestSolved(details.experiment.id, details.course.id);

      // ── GUEST PATH: Check if they've already skipped once for this experiment ──
      const alreadyShown = sessionStorage.getItem('vlms_popup_shown') === 'true';
      if (alreadyShown) {
        toast.success("Experiment Completed! 🎉");
        if (details?.course?.id) {
          navigate({ to: `/course/${details.course.id}`, hash: 'experiments' });
        } else {
          navigate({ to: '/courses' });
        }
        return;
      }
  
      // First time completing without login — show the prompt modal
      setShowPostSolveModal(true);
      return;
    }
  
    // ── LOGGED-IN PATH (unchanged from your original) ─────────────────────────
    if (details?.experiment?.id && details?.course?.id) {
      const saved = await markExperimentComplete(user.id, details.experiment.id, details.course.id);
      if (saved) console.log(`✅ Saved: ${details.experiment.id}`);
    }
  
    // Keep localStorage in sync for logged-in users too (optional, harmless)
    if (details?.experiment?.id) {
      const solved = JSON.parse(localStorage.getItem('solved_experiments') || '{}');
      solved[details.experiment.id] = true;
      localStorage.setItem('solved_experiments', JSON.stringify(solved));
    }
  
    // Badge logic (your existing code, unchanged)
    try {
      const badgePromises: Promise<void>[] = [];
      const { data: completions } = await supabase
        .from('experiment_completions')
        .select('experiment_id, course_id')
        .eq('user_id', user.id);
  
      const totalSolved = completions?.length ?? 0;
      const solvedIds = new Set(completions?.map((c: any) => c.experiment_id) ?? []);
  
      if (totalSolved === 1) badgePromises.push(awardBadge(user.id, 'first_solve'));
  
      const elapsedMs = Date.now() - experimentStartTime.current;
      if (elapsedMs < 2 * 60 * 1000) badgePromises.push(awardBadge(user.id, 'speed_coder'));
  
      if (sampledPosttest.length > 0) {
        const correct = sampledPosttest.filter(
          (q: any, i: number) => posttestAnswers[i] === q.answer_index
        ).length;
        if (correct === sampledPosttest.length) {
          badgePromises.push(awardBadge(user.id, 'perfect_score'));
        }
      }
  
      if (details?.course) {
        const allExpIds: string[] = details.course.weeks.flatMap(
          (w: any) => w.experiments.map((e: any) => e.id)
        );
        if (allExpIds.every(id => solvedIds.has(id))) badgePromises.push(awardBadge(user.id, 'all_courses'));
      }
  
      const uniqueCourses = new Set(completions?.map((c: any) => c.course_id) ?? []);
      if (uniqueCourses.size >= 3) badgePromises.push(awardBadge(user.id, 'curious_mind'));
  
      await Promise.all(badgePromises);
    } catch (err) {
      console.error('Badge error:', err);
    }
  
    toast.success("Experiment Completed Successfully! 🎉");
    if (details?.course?.id) {
      navigate({ to: `/course/${details.course.id}`, hash: 'experiments' });
    } else {
      navigate({ to: '/courses' });
    }
  };

  // Called when guest clicks "Skip for now"
  const handlePostSolveSkip = () => {
    setShowPostSolveModal(false);
    if (details?.experiment?.id && details?.course?.id) {
      sessionStorage.setItem('vlms_popup_shown', 'true');
    }
    toast.success("Experiment saved locally! Sign in anytime to sync. 🎉");
    if (details?.course?.id) {
      navigate({ to: `/course/${details.course.id}`, hash: 'experiments' });
    } else {
      navigate({ to: '/courses' });
    }
  };

  // Called when guest successfully logs in / signs up from the post-solve modal
  const handlePostSolveAuthenticated = async (userId: string) => {
    setShowPostSolveModal(false);

    await migrateGuestProgress(userId);

    if (details?.experiment?.id && details?.course?.id) {
      await markExperimentComplete(userId, details.experiment.id, details.course.id);
    }

    try {
      const { data: completions } = await supabase
        .from('experiment_completions')
        .select('experiment_id')
        .eq('user_id', userId);
      if ((completions?.length ?? 0) === 1) {
        await awardBadge(userId, 'first_solve');
      }
    } catch (err) {
      console.error('Badge error on post-solve auth:', err);
    }

    toast.success("Progress saved! Welcome to VLMS 🎉");

    // Wait for Supabase session to be fully written before reloading
    await new Promise(r => setTimeout(r, 800));

    window.location.href = details?.course?.id
      ? `/course/${details.course.id}#experiments`
      : '/courses';
  };

  const handleLearnComplete = () => {
    if (details?.experiment?.id) {
      // Mark as learned (for unlocking Solve mode in non-math courses)
      const learned = JSON.parse(localStorage.getItem('learned_experiments') || '{}');
      learned[details.experiment.id] = true;
      localStorage.setItem('learned_experiments', JSON.stringify(learned));

      if (isMathCourse) {
        // For math courses, also mark as solved to count toward progress
        const solved = JSON.parse(localStorage.getItem('solved_experiments') || '{}');
        solved[details.experiment.id] = true;
        localStorage.setItem('solved_experiments', JSON.stringify(solved));

        // Also save to Supabase if user is logged in
        const saveCompletion = async () => {
          const { data: { user } } = await supabase.auth.getUser();
          if (user && details?.experiment?.id && details?.course?.id) {
            await markExperimentComplete(user.id, details.experiment.id, details.course.id);
          } else if (details) {
            markGuestSolved(details.experiment.id, details.course.id);
          }
        };
        saveCompletion();

        toast.success("Module Completed Successfully! 🎉");
        if (details?.course?.id) {
          navigate({ to: `/course/${details.course.id}`, hash: 'experiments' });
        } else {
          navigate({ to: '/courses' });
        }
        return;
      }

      toast.success("Learn phase completed! Solve mode unlocked. 🎉");
      navigate({
        to: "/workspace",
        search: { exp: details.experiment.id, mode: "solve" }
      });
      setActiveStepIndex(0);
      setMaxStepReached(0);
    }
  };

  const handleNext = () => {
    if (!isNextEnabled) {
      toast.error(`Please answer all questions in the ${currentStepName} before proceeding.`);
      return;
    }
    if (activeStepIndex < WORKSPACE_STEPS.length - 1) {
      const nextIdx = activeStepIndex + 1;
      setActiveStepIndex(nextIdx);
      setMaxStepReached(prev => Math.max(prev, nextIdx));
    }
  };

  const handlePrev = () => {
    if (activeStepIndex > 0) setActiveStepIndex(activeStepIndex - 1);
  };

  const renderSandbox = () => {
    const activeCheatsheet = sandboxCheatsheets[language];
    const activeTemplates = sandboxTemplates[language] || [];

    return (
      <div className="min-h-[calc(100vh-96px)] flex bg-slate-50 text-slate-800 font-sans p-6 justify-center">
        {/* Main Centered Container with Max Width */}
        <div className="w-full max-w-7xl flex bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
          
          {/* ── Left Panel: Sidebar (Collapsible) ────────────────────────────────── */}
          <div
            className={`flex flex-col border-r border-slate-200 bg-slate-50/50 z-10 transition-all duration-300 ${
              isSidebarOpen ? "w-72 md:w-80" : "w-0 overflow-hidden border-r-0"
            }`}
          >
            {/* Tabs header */}
            <div className="flex border-b border-slate-200 shrink-0 bg-white">
              <button
                onClick={() => setSidebarTab("templates")}
                className={`flex-1 py-3 text-xs font-bold uppercase tracking-widest transition-all duration-300 border-b-2 cursor-pointer ${
                  sidebarTab === "templates"
                    ? "text-blue-600 border-blue-600 bg-blue-50/50"
                    : "text-slate-500 border-transparent hover:text-slate-800 hover:bg-slate-50"
                }`}
              >
                Templates
              </button>
              <button
                onClick={() => setSidebarTab("docs")}
                className={`flex-1 py-3 text-xs font-bold uppercase tracking-widest transition-all duration-300 border-b-2 cursor-pointer ${
                  sidebarTab === "docs"
                    ? "text-blue-600 border-blue-600 bg-blue-50/50"
                    : "text-slate-500 border-transparent hover:text-slate-800 hover:bg-slate-50"
                }`}
              >
                Cheatsheet
              </button>
            </div>

            {/* Sidebar Content */}
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
              {sidebarTab === "templates" ? (
                <div className="space-y-4">
                  <div>
                    <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">More Programs</h3>
                    <p className="text-[11px] text-slate-500 mb-3">Load a starter program into the editor.</p>
                  </div>
                  <div className="space-y-2">
                    {activeTemplates.map((t, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setCode(t.code);
                          toast.success(`Loaded template: ${t.name}`);
                        }}
                        className="w-full text-left p-3 rounded-xl bg-white border border-slate-200 hover:border-blue-300 hover:shadow-md transition-all duration-300 group cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <span className={`size-2 rounded-full ${
                            language === "c" ? "bg-blue-500"
                            : language === "java" ? "bg-orange-500"
                            : language === "python" ? "bg-yellow-500"
                            : "bg-emerald-500"
                          }`} />
                          <div className="text-sm font-semibold text-slate-800 group-hover:text-blue-600 transition-colors">{t.name}</div>
                        </div>
                        <div className="text-xs text-slate-500 mt-1.5 leading-relaxed">{t.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">{activeCheatsheet?.title || "Language Reference"}</h3>
                    <p className="text-xs text-slate-500 mt-1">Quick syntax guide & compiling notes.</p>
                  </div>
                  {activeCheatsheet?.sections.map((sect, sIdx) => (
                    <div key={sIdx} className="space-y-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 border-b border-slate-200 pb-1">{sect.heading}</h4>
                      <div className="space-y-1.5 font-mono text-[11px] text-slate-700">
                        {sect.lines.map((ln, lIdx) => (
                          <div key={lIdx} className="p-2 rounded bg-slate-100 border border-slate-200 whitespace-pre-wrap leading-relaxed">
                            {ln}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ── Main Workspace ──────────────────────────────────────────────────── */}
          <div className="flex-1 flex flex-col min-w-0 relative">
            
            {/* Sidebar Toggle Button */}
            <button
              onClick={() => setIsSidebarOpen(open => !open)}
              className="absolute top-1/2 -left-3 -translate-y-1/2 z-20 flex items-center justify-center size-6 rounded-full bg-white border border-slate-200 hover:border-blue-400 text-slate-600 hover:text-blue-600 transition-all shadow-md cursor-pointer"
            >
              {isSidebarOpen ? <ChevronLeft className="size-4" /> : <ChevronRight className="size-4" />}
            </button>

            {/* Header */}
            <div className="px-6 py-4 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 z-10">
              <div className="flex flex-wrap items-center gap-6">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 shadow-sm">
                    <Code2 className="size-5" />
                  </div>
                  <div>
                    <h1 className="text-base font-extrabold tracking-tight font-display text-slate-900">Compiler Playground</h1>
                    <p className="text-[10px] font-bold text-slate-500 mt-0.5 tracking-wider uppercase">Isolated Environment</p>
                  </div>
                </div>

                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200 shrink-0">
                  {(["c", "java", "python", "sql"] as const).map((lang) => {
                    const isActive = language === lang;
                    const label = lang === "c" ? "C" : lang === "java" ? "Java" : lang === "python" ? "Python 3" : "SQL";
                    
                    const activeClass = lang === "c" ? "bg-blue-600 text-white shadow-md"
                                      : lang === "java" ? "bg-orange-600 text-white shadow-md"
                                      : lang === "python" ? "bg-yellow-500 text-white shadow-md"
                                      : "bg-emerald-600 text-white shadow-md";

                    const hoverClass = "hover:bg-slate-200 text-slate-600";

                    return (
                      <button
                        key={lang}
                        onClick={() => {
                          setLanguage(lang);
                          setCode(sandboxTemplates[lang]?.[0]?.code || templates[lang].code);
                          setOutput("");
                          setSqlResult(null);
                          setIsError(false);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold tracking-wide transition-all cursor-pointer ${
                          isActive ? activeClass : hoverClass
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleReset}
                  className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-all text-slate-600 cursor-pointer shadow-sm"
                  title="Reset code"
                >
                  <RotateCcw className="size-4" />
                </button>
                <button
                  onClick={downloadCode}
                  className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-all text-slate-600 cursor-pointer shadow-sm"
                  title="Download code"
                >
                  <Download className="size-4" />
                </button>
                <button
                  onClick={handleRun}
                  disabled={isLoading || (isSql && !sqlLoaded) || (language === "python" && !pyodideLoaded)}
                  className="flex items-center gap-2 px-5 py-2 text-xs font-bold uppercase tracking-wider rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition-all shadow-md active:scale-95 disabled:opacity-50 cursor-pointer shrink-0"
                >
                  <Play className={`size-4 ${isLoading ? "animate-spin" : "fill-current"}`} />
                  {isLoading ? "Running..." : "Run Code"}
                </button>
              </div>
            </div>

            {/* IDE Area */}
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden divide-y md:divide-y-0 md:divide-x divide-slate-200">
              {/* Editor Pane */}
              <div className="flex-1 flex flex-col min-w-0">
                <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600 font-mono font-bold select-none">
                  <span>{templates[language]?.file || "code.txt"}</span>
                  <span className="text-[10px] font-normal text-slate-500 bg-slate-200 px-2 py-0.5 rounded-full">
                    {language === "sql" ? "SQLite WASM" : language === "python" ? "Pyodide Local" : "Wandbox Engine"}
                  </span>
                </div>
                <div className="flex-1 bg-white relative">
                  {isMounted && (
                    <Editor
                      height="100%"
                      language={
                        language === "python" ? "python"
                        : language === "java"   ? "java"
                        : language === "sql"    ? "sql"
                        : "c"
                      }
                      theme="light"
                      value={code}
                      onChange={(val) => setCode(val || "")}
                      options={{
                        minimap: { enabled: false },
                        fontSize: 14,
                        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                        scrollBeyondLastLine: false,
                        padding: { top: 16, bottom: 16 },
                        lineHeight: 24,
                      }}
                    />
                  )}
                </div>
              </div>

              {/* Console / Input Pane */}
              <div className="w-full md:w-80 lg:w-96 flex flex-col bg-slate-50 divide-y divide-slate-200">
                {isSql ? (
                  <div className="flex-1 flex flex-col">
                    <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200 bg-white text-xs font-bold uppercase tracking-wider text-slate-700">
                      <span className="flex items-center gap-1.5"><Database className="size-3.5 text-blue-600" /> Results</span>
                      {sqlResult?.tables && <span className="text-[10px] font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">{sqlResult.tables.length} tables</span>}
                    </div>
                    <div className="flex-1 overflow-auto p-4 custom-scrollbar bg-slate-50">
                      {isLoading ? (
                        <div className="text-slate-500 text-xs font-mono animate-pulse">Executing query...</div>
                      ) : sqlResult ? (
                        <div className="text-slate-800"><SqlResultView {...sqlResult} /></div>
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center opacity-50">
                          <Database className="size-8 text-slate-400 mb-2" />
                          <div className="text-slate-500 text-[11px] font-mono text-center">Run query to see results</div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="h-1/3 min-h-[120px] flex flex-col bg-white">
                      <div className="px-4 py-2 border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                        <Terminal className="size-3.5 text-blue-600" /> Standard Input
                      </div>
                      <textarea
                        value={stdin}
                        onChange={(e) => setStdin(e.target.value)}
                        placeholder="Enter program input here..."
                        className="flex-1 p-3 bg-white border-none outline-none resize-none text-[13px] font-mono text-slate-800 placeholder:text-slate-400"
                      />
                    </div>
                    <div className="flex-1 flex flex-col bg-white">
                      <div className="px-4 py-2 border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <span className="size-2 rounded-full bg-emerald-500" /> Console Output
                        </span>
                        {output && <button onClick={() => setOutput("")} className="text-[10px] text-blue-600 hover:underline">Clear</button>}
                      </div>
                      <div className="flex-1 overflow-auto p-4 bg-slate-900 text-slate-100 custom-scrollbar">
                        {output ? (
                          <div className="space-y-2">
                            <div className="text-[10px] text-slate-500 font-mono flex items-center gap-1.5 select-none">
                              <span className="text-emerald-500">➜</span>
                              {language === "python" ? "python3 main.py" : language === "java" ? "javac Main.java && java Main" : "gcc main.c -o main -lm && ./main"}
                            </div>
                            <pre className={`text-[13px] font-mono whitespace-pre-wrap leading-relaxed ${isError ? "text-red-400" : "text-slate-200"}`}>
                              {output}
                            </pre>
                          </div>
                        ) : (
                          <div className="text-slate-600 text-xs font-mono italic">Program output...</div>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (!details) {
    return renderSandbox();
  }

  if (details?.course?.id && !isUnlocked) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center p-4">
        <div className="w-full max-w-xl p-8 rounded-3xl border border-amber-500/30 bg-card/90 backdrop-blur-xl shadow-2xl text-center">
          <div className="size-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto mb-4 text-amber-500">
            <Lock className="size-8" />
          </div>
          <span className="px-3 py-1 rounded-full bg-secondary text-xs font-semibold text-muted-foreground">
            {details.course.title}
          </span>
          <h2 className="text-2xl font-bold font-display text-foreground mt-3 mb-2">
            Experiment Locked — Course Access Required
          </h2>
          <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto leading-relaxed">
            "{title}" is part of {details.course.title}. Unlock full access to this course, all {details.course.weeks.flatMap((w) => w.experiments).length} experiments, and the theoretical handbook for just ₹50.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/payment"
              search={{ course: details.course.id }}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-sm shadow-lg transition-all"
            >
              Unlock Course for ₹50
            </Link>
            <Link
              to="/course/$courseId"
              params={{ courseId: details.course.id }}
              className="w-full sm:w-auto px-5 py-3 rounded-xl border border-border hover:bg-secondary text-xs font-semibold text-muted-foreground hover:text-foreground transition-all"
            >
              Back to Course
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-30px)] flex flex-col bg-background module-container relative overflow-hidden">
      {/* Ambient background orbs for premium glassmorphism */}
      <div className="orb orb1 opacity-65" />
      <div className="orb orb2 opacity-65" />
      {/* Top Header / Stepper */}
      <div className="px-8 py-4 flex items-center justify-center z-20 relative min-h-[80px]">

        {/* Floating Glass Pills Stepper (Centered) */}
        <div className="flex items-center gap-5 overflow-x-auto py-3 px-8 rounded-full bg-white/40 dark:bg-black/40 backdrop-blur-2xl shadow-[0_8px_32px_rgba(31,38,135,0.1)] border border-white/40 dark:border-white/10">
          {WORKSPACE_STEPS.map((step, idx) => {
            const isCompleted = idx < activeStepIndex;
            const isActive = idx === activeStepIndex;
            const isLocked = idx > maxStepReached && idx !== activeStepIndex;
            
            let icon = "🎯";
            const s = step.toLowerCase();
            if (s.includes("theory")) icon = "📖";
            else if (s.includes("test") || s.includes("quiz")) icon = "🧠";
            else if (s.includes("solve") || s.includes("code") || s.includes("procedure")) icon = "🧪";

            const displayName = step === "Code Test" || step === "Solve" ? "Procedure" : step === "Pretest" ? "Quiz" : step;

            return (
              <button
                key={step}
                onClick={() => {
                  if (idx <= maxStepReached) {
                    setActiveStepIndex(idx);
                  } else if (idx === activeStepIndex + 1) {
                    handleNext();
                  } else {
                    toast.error(`Please complete the ${WORKSPACE_STEPS[activeStepIndex]} step first.`);
                  }
                }}
                className={`flex items-center justify-center gap-3 px-8 py-3.5 min-w-[160px] rounded-full text-sm font-medium whitespace-nowrap transition-all duration-300 ${
                  isActive ? "bg-white/90 dark:bg-black/90 backdrop-blur-xl border border-[#00e5ff] shadow-[0_0_20px_rgba(0,229,255,0.35),inset_0_0_10px_rgba(124,58,237,0.15)] scale-105 text-foreground font-semibold" : 
                  "text-muted-foreground opacity-45 hover:opacity-90 hover:scale-102 hover:bg-white/25 dark:hover:bg-black/25"
                } ${isLocked ? "!cursor-not-allowed hover:!scale-100" : ""}`}
              >
                <span className="text-lg">{icon}</span>
                <span>{displayName}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        {currentStepName === "code test" || currentStepName === "solve" || currentStepName === "tinkercad" || currentStepName === "interactive experiment" ? (
          // SIMULATION VIEW (Existing Split Pane for Code Test) OR AI LAB SOLVE VIEW OR TINKERCAD
          <div className="h-full grid lg:grid-cols-[1fr_1fr] divide-x divide-border">
            {/* ── Left Pane: Problem Description ─────────────────────────── */}
            <div className="h-full flex flex-col overflow-y-auto bg-card relative pb-24">
              <div className="p-6 border-b border-border bg-secondary/20 flex flex-col gap-4">
                {/* Breadcrumb inside problem description header */}
                <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
                  {details ? (
                    <Link to={`/course/${details.course.id}` as any} hash="experiments" className="hover:text-foreground flex items-center gap-1">
                      <ArrowLeft className="size-3" /> {courseTitle}
                    </Link>
                  ) : (
                    <Link to="/courses" className="hover:text-foreground flex items-center gap-1">
                      <ArrowLeft className="size-3" /> Back
                    </Link>
                  )}
                  {details && <span className="text-muted-foreground/30">/</span>}
                  {details && <span className="text-muted-foreground/80">{weekTitle}</span>}
                </div>

                <div className="flex items-center gap-4">
                {isAITools && getAILogoUrl(details?.experiment.id) && (
                  <div className="size-16 rounded-xl bg-white border border-border flex items-center justify-center p-2 shadow-sm overflow-hidden shrink-0">
                    <img src={getAILogoUrl(details?.experiment.id)!} alt="Tool Logo" className="w-full h-full object-contain" onError={(e) => e.currentTarget.style.display = 'none'} />
                  </div>
                )}
                <div>
                  <h1 className="text-2xl font-bold font-display leading-tight">{title}</h1>
                  <div className="mt-4 flex gap-2">
                    <span className="px-2 py-1 rounded text-[10px] font-mono uppercase tracking-wider bg-mint/20 text-mint border border-mint/30">Easy</span>
                    <span className="px-2 py-1 rounded text-[10px] font-mono uppercase tracking-wider bg-secondary text-foreground border border-border">Core</span>
                  </div>
                </div>
              </div>
            </div>

              <div className="p-8 flex-1 flex justify-center text-sm text-foreground/90">
                {details ? (
                  <div className="w-full max-w-[1100px] glass-card !p-10 !rounded-3xl space-y-10 self-start mt-4">
                    <section>
                      <h2 className="font-semibold text-2xl font-display mb-4 flex items-center gap-3"><span className="text-cyan text-2xl">🎯</span> Learning Objective</h2>
                      <div className="text-lg leading-relaxed text-foreground/80 space-y-4">
                        <p>{details.experiment.desc}</p>
                        <p className="text-muted-foreground">{details.week.objective}</p>
                      </div>
                    </section>
                    <section>
                      <h2 className="font-semibold text-lg font-display mb-4 flex items-center gap-2"><Lightbulb className="size-5 text-mint" /> Expected Output</h2>
                      <div className="bg-black/10 dark:bg-black/30 border border-border rounded-xl p-5 font-mono text-sm shadow-inner">
                        <div className="text-[#3fb950] font-medium">{details.experiment.expected}</div>
                      </div>
                    </section>
                    <section>
                      <h2 className="font-semibold text-lg font-display mb-4 flex items-center gap-2"><HelpCircle className="size-5 text-primary" /> Mini Questions</h2>
                      <ul className="list-disc list-inside space-y-3 text-muted-foreground text-base leading-relaxed ml-2">
                        {details.experiment.content?.pretest?.slice(0, 3).map((q: any, i: number) => (
                          <li key={i} className="pl-2">{q.question}</li>
                        )) || (
                          <>
                            <li className="pl-2">What edge cases should you consider for this problem?</li>
                            <li className="pl-2">Can you optimize the time complexity?</li>
                            <li className="pl-2">How would this approach scale for large inputs?</li>
                          </>
                        )}
                      </ul>
                    </section>
                  </div>
                ) : (
                  <div className="text-muted-foreground">Select a specific experiment from a course to view details here.</div>
                )}
              </div>

              <div className="p-6 border-t border-border bg-secondary/20">
                <div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground mb-3">Evaluation Criteria</div>
                <div className="space-y-2">
                  {["Compiles successfully", "Passes base test cases", "Memory efficient"].map((t) => (
                    <div key={t} className="flex items-center gap-2 text-sm">
                      <CheckCircle2 className="size-4 text-mint" /> {t}
                    </div>
                  ))}
                </div>
              </div>

              {/* Next/Prev Buttons for Simulation Pane */}
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-card border-t border-border flex items-center justify-between">
                <button 
                  onClick={handlePrev} 
                  disabled={activeStepIndex === 0}
                  className="px-4 py-2 rounded-md border border-border bg-secondary hover:bg-secondary/80 text-sm font-medium transition-colors disabled:opacity-50"
                >
                  Previous{activeStepIndex > 0 ? `: ${WORKSPACE_STEPS[activeStepIndex - 1]}` : ""}
                </button>
                <button 
  onClick={activeStepIndex === WORKSPACE_STEPS.length - 1 ? (mode === "learn" ? handleLearnComplete : handleSubmit) : handleNext} 
  className="px-5 py-2.5 rounded-xl bg-cyan text-cyan-foreground font-semibold text-sm hover:bg-cyan/90 transition-all shadow-[0_0_15px_rgba(6,182,212,0.25)]"
>
  {activeStepIndex === WORKSPACE_STEPS.length - 1 
    ? (isMathCourse ? "Complete Module" : (mode === "learn" ? "Proceed to Solve" : "Submit")) 
    : "Next"}
</button>
              </div>
            </div>

            {/* ── Right Pane: Editor & Console OR Tool Launch ────────────────────────────── */}
            <div className="h-full flex flex-col bg-[#0f111a]">
              {isAITools ? (
                <div className="h-full flex flex-col items-center justify-center p-10 bg-card/50 text-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-cyan/5 to-fuchsia-400/5" />
                  <div className="relative z-10 flex flex-col items-center max-w-md">
                    <div className="size-20 rounded-2xl bg-secondary/80 border border-border flex items-center justify-center mb-6 shadow-xl">
                      <Sparkles className="size-10 text-cyan animate-pulse" />
                    </div>
                    <h2 className="text-2xl font-bold font-display mb-3">AI Tool Workspace</h2>
                    <p className="text-muted-foreground text-sm leading-relaxed mb-8">
                      This experiment requires you to use an external AI tool. Click the button below to launch the tool in a new secure tab. Keep this virtual lab open to refer to the procedure and complete the posttest.
                    </p>
                    <button
                      onClick={() => {
                        const links: Record<string, string> = {
                          "ai-m1-1": "https://gemini.google.com/advanced",
                          "ai-m1-2": "https://chatgpt.com",
                          "ai-m1-3": "https://leonardo.ai",
                          "ai-m1-4": "https://midjourney.com",
                          "ai-m2-1": "https://chatgpt.com",
                          "ai-m2-2": "https://claude.ai",
                          "ai-m2-3": "https://gemini.google.com",
                          "ai-m2-4": "https://perplexity.ai",
                          "ai-m3-1": "https://claude.ai",
                          "ai-m3-2": "https://cursor.sh",
                          "ai-m3-3": "https://github.com/features/copilot",
                          "ai-m3-4": "https://replit.com",
                          "ai-m4-1": "https://lovable.dev",
                          "ai-m4-2": "https://bolt.new",
                          "ai-m4-3": "https://v0.dev",
                          "ai-m4-4": "https://figma.com",
                          "ai-m5-1": "https://notebooklm.google.com",
                          "ai-m5-2": "https://gamma.app",
                          "ai-m5-3": "https://napkin.ai",
                          "ai-m5-4": "https://elicit.com"
                        };
                        const url = details?.experiment.id ? links[details.experiment.id] : null;
                        if (url) {
                          window.open(url, "_blank");
                        } else {
                          toast.error("Tool link not found for this experiment.");
                        }
                      }}
                      className="px-6 py-3 rounded-full bg-cyan text-cyan-foreground font-semibold text-sm hover:bg-cyan/90 transition-all hover:scale-105 shadow-lg flex items-center gap-2"
                    >
                      <ExternalLink className="size-4" /> Launch External Tool
                    </button>
                  </div>
                </div>
              ) : isIot ? (
                <div className="h-full flex flex-col items-center justify-center bg-slate-50/50 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-cyan/5 to-fuchsia-400/5" />
                  <div className="relative z-10 w-full h-full p-4 flex flex-col gap-4">
                    <div className="flex items-center justify-between px-4 py-3 bg-secondary/80 border border-border rounded-xl">
                      <div className="flex items-center gap-3">
                        <Cpu className="size-5 text-cyan" />
                        <div>
                          <h3 className="font-semibold text-sm">Tinkercad Workspace</h3>
                          <p className="text-xs text-muted-foreground">Complete your circuit and code inside Tinkercad</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => window.open("https://www.tinkercad.com/dashboard", "_blank")}
                        className="px-4 py-1.5 rounded-lg border border-border hover:bg-secondary/80 text-xs font-medium transition-colors flex items-center gap-2"
                      >
                        <ExternalLink className="size-3.5" /> Open in New Tab
                      </button>
                    </div>
                    <div className="flex-1 rounded-xl border border-border overflow-hidden bg-white flex flex-col items-center justify-center p-8 text-center shadow-sm">
                      <div className="size-20 rounded-2xl bg-cyan/10 text-cyan grid place-items-center mb-6 ring-1 ring-cyan/20">
                        <ExternalLink className="size-10" />
                      </div>
                      <h2 className="text-2xl font-bold mb-3 font-display text-slate-900">Tinkercad Requires a New Window</h2>
                      <p className="text-slate-500 max-w-md mb-8 leading-relaxed">
                        For security reasons, Tinkercad cannot be embedded directly within the Virtual Lab. Please open it in a separate tab to continue your experiment.
                      </p>
                      <button 
                        onClick={() => window.open("https://www.tinkercad.com/dashboard", "_blank")}
                        className="px-8 py-3 rounded-full bg-cyan text-cyan-foreground font-semibold hover:bg-cyan/90 transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:scale-105 flex items-center gap-2"
                      >
                        Launch Tinkercad Workspace <ExternalLink className="size-4.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ) : isQuantum ? (
                <Suspense fallback={<SimLoading />}>
                <QuantumWorkspace
                  experimentCode={details?.experiment?.code ?? ''}
                  isLoaded={quantumPyodideLoaded}
                  loadError={quantumPyodideError}
                  pyodideRef={quantumPyodideRef}
                  shimRef={quantumShimRef}
                />
                </Suspense>
              ) : isDataViz ? (
                <DataVizWorkspace
                  experimentCode={details?.experiment?.code ?? ''}
                  isLoaded={datavizPyodideLoaded}
                  loadError={datavizPyodideError}
                  pyodideRef={datavizPyodideRef}
                  shimRef={datavizShimRef}
                />
              ) :  (
                <>
                  {/* Toolbar */}
              <div className="flex items-center justify-between p-3 border-b border-border/10 bg-black/20">
                <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground ml-2">
                  <span className="size-2 rounded-full bg-destructive/70" />
                  <span className="size-2 rounded-full bg-cyan/80" />
                  <span className="size-2 rounded-full bg-mint" />
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="ml-2 bg-transparent border-none text-muted-foreground focus:ring-0 cursor-pointer hover:text-foreground transition-colors"
                  >
                    <option value="c">C</option>
                    <option value="java">Java</option>
                    <option value="python">Python 3</option>
                    <option value="sql">SQL</option>
                  </select>
                  <span className="ml-2 text-white/40">|</span>
                  <span className="ml-2">{templates[language].file}</span>
                  {isSql && (
                    <>
                      <span className="ml-2 text-white/40">|</span>
                      <span className="ml-2 flex items-center gap-1 text-cyan/70">
                        <Database className="size-3" />
                        {sqlLoaded ? "SQLite ready" : sqlLoadError ? "Load failed" : "Loading…"}
                      </span>
                    </>
                  )}
                  {language === "python" && details?.course.id === "python" && (
                    <>
                      <span className="ml-2 text-white/40">|</span>
                      <span className="ml-2 flex items-center gap-1 text-cyan/70">
                        <Terminal className="size-3" />
                        {pyodideLoaded ? "Pyodide ready" : pyodideLoadError ? "Load failed" : "Loading…"}
                      </span>
                    </>
                  )}
                </div>
                <div className="flex gap-2">
                  <button onClick={handleReset} className="inline-flex items-center gap-2 rounded-md border border-border/10 bg-white/5 px-3 py-1.5 text-xs text-white/70 hover:bg-white/10 hover:text-white transition-colors">
                    <RotateCcw className="size-3.5" /> Reset
                  </button>
                  <button className="inline-flex items-center gap-2 rounded-md border border-border/10 bg-white/5 px-3 py-1.5 text-xs text-white/70 hover:bg-white/10 hover:text-white transition-colors">
                    <Save className="size-3.5" /> Save
                  </button>
                  <button
                    onClick={handleRun}
                    disabled={
                      isLoading ||
                      (isSql && !sqlLoaded && !sqlLoadError) ||
                      (language === "python" && details?.course.id === "python" && !pyodideLoaded && !pyodideLoadError)
                    }
                    className="inline-flex items-center gap-2 rounded-md bg-mint/20 text-mint border border-mint/20 px-4 py-1.5 text-xs font-medium hover:bg-mint/30 transition-colors disabled:opacity-50"
                  >
                    <Play className="size-3.5" /> {isLoading ? "Running…" : "Run Code"}
                  </button>
                </div>
              </div>

              {/* Monaco Editor */}
              <div className="flex-1 overflow-hidden relative">
                {isMounted && (
                  <Editor
                    height="100%"
                    language={
                      language === "python" ? "python"
                      : language === "java"   ? "java"
                      : language === "sql"    ? "sql"
                      : "c"
                    }
                    theme="vs-dark"
                    value={code}
                    onChange={(val) => setCode(val || "")}
                    options={{
                      minimap: { enabled: false },
                      fontSize: 14,
                      scrollBeyondLastLine: false,
                    }}
                  />
                )}
              </div>

              {/* Bottom Panel: stdin / output — adapts for SQL */}
              <div className="h-64 border-t border-border/10 bg-black/40 flex flex-col">
                {isSql ? (
                  /* SQL: full-width result pane (no stdin) */
                  <div className="flex flex-col h-full">
                    <div className="flex items-center gap-2 px-4 py-2 border-b border-border/10 text-xs font-mono uppercase tracking-wider text-muted-foreground">
                      <Database className="size-3.5" /> Query Results
                    </div>
                    <div className="flex-1 overflow-auto p-4">
                      {isLoading ? (
                        <span className="text-white/30 text-[13px] font-mono italic">Executing…</span>
                      ) : sqlResult ? (
                        <SqlResultView {...sqlResult} />
                      ) : (
                        <span className="text-white/30 text-[13px] font-mono italic">Results will appear here after you run a query…</span>
                      )}
                    </div>
                  </div>
                ) : (
                  /* C / Java / Python: split stdin + stdout */
                  <div className="grid grid-cols-2 h-full divide-x divide-border/10">
                    <div className="flex flex-col h-full">
                      <div className="flex items-center gap-2 px-4 py-2 border-b border-border/10 text-xs font-mono uppercase tracking-wider text-muted-foreground">
                        <Terminal className="size-3.5" /> stdin
                      </div>
                      <textarea
                        value={stdin}
                        onChange={(e) => setStdin(e.target.value)}
                        placeholder="Enter inputs here (e.g. for scanf)..."
                        className="flex-1 p-4 bg-transparent border-none outline-none resize-none text-[13px] font-mono text-white/80"
                      />
                    </div>
                    <div className="flex flex-col h-full">
                      <div className="flex items-center gap-2 px-4 py-2 border-b border-border/10 text-xs font-mono uppercase tracking-wider text-muted-foreground">
                        <Terminal className="size-3.5" /> Console Output
                      </div>
                      <div className="flex-1 overflow-auto p-4">
                        {output ? (
                          <pre className={`text-[13px] font-mono whitespace-pre-wrap ${isError ? "text-red-400" : "text-green-400"}`}>
                            {output}
                          </pre>
                        ) : (
                          <span className="text-white/30 text-[13px] font-mono italic">Output will appear here…</span>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
                </>
              )}
            </div>
          </div>
        ) : (
          // CONTENT VIEWS FOR OTHER MODULES
          <div className="h-full flex flex-col max-w-6xl mx-auto px-4 py-6 z-10 relative w-full gap-4">
            {/* Breadcrumb aligned with card */}
            <div className="flex items-center gap-3 text-sm text-muted-foreground glass-breadcrumb self-start shrink-0">
              {details ? (
                <Link to={`/course/${details.course.id}` as any} hash="experiments" className="hover:text-foreground flex items-center gap-1 font-medium">
                  <ArrowLeft className="size-3.5" /> {courseTitle}
                </Link>
              ) : (
                <Link to="/courses" className="hover:text-foreground flex items-center gap-1 font-medium">
                  <ArrowLeft className="size-3.5" /> Back
                </Link>
              )}
              {details && <span className="text-white/20">/</span>}
              {details && <span className="font-semibold text-foreground/90">{weekTitle}</span>}
            </div>
            
            <div className="flex-1 glass-card flex flex-col overflow-hidden shadow-2xl border border-white/40 dark:border-white/10 rounded-3xl animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex-1 overflow-y-auto p-10">
              {isAITools && getAILogoUrl(details?.experiment.id) && currentStepName !== "pretest" && currentStepName !== "posttest" && (
                <div className="mb-8 flex justify-center">
                  <div className="size-24 rounded-2xl bg-white border border-border/50 flex items-center justify-center p-4 shadow-xl overflow-hidden animate-in zoom-in-95 duration-500">
                    <img 
                      src={getAILogoUrl(details?.experiment.id)!} 
                      alt="Tool Logo" 
                      className="w-full h-full object-contain drop-shadow-md" 
                      onError={(e) => e.currentTarget.style.display = 'none'} 
                    />
                  </div>
                </div>
              )}
              <Suspense fallback={<SimLoading />}>
              {/* Keep simulations usable on short laptop screens; the panel scrolls */}
              <div className={currentStepName === "simulation" ? "h-[max(100%,600px)]" : "contents"}>
              {(() => {
                const step = WORKSPACE_STEPS[activeStepIndex].toLowerCase();
                // @ts-ignore - content is dynamically added
                const content = details?.experiment?.content;
                
                if (step === "simulation" && playgroundId) return <LabPlayground id={playgroundId} />;

                const dataKey = step === "quiz" ? "posttest" : step === "visualization" ? "theory" : step;
                if (!content || !(content as any)[dataKey]) {
                  return (
                    <div className="h-full flex flex-col items-center justify-center text-center">
                      <h2 className="text-4xl font-display font-bold mb-4">{WORKSPACE_STEPS[activeStepIndex]}</h2>
                      <p className="text-muted-foreground text-lg max-w-lg mb-8">
                        Content for {WORKSPACE_STEPS[activeStepIndex]} has not been added yet for this module.
                      </p>
                      <div className="grid place-items-center size-24 rounded-full bg-secondary/50 border border-border">
                        <Book className="size-8 text-muted-foreground/50" />
                      </div>
                    </div>
                  );
                }

                if (step === "aim") {
                  let textContent = (content.aim?.text ?? "") + " ";
                  if (content.aim?.bullets) {
                    content.aim.bullets.forEach((b: string) => textContent += b + " ");
                  }
                  
                  return (
                    <TTSSection 
                      key="aim"
                      heading="Aim"
                      textContent={textContent}
                      renderContent={(activeCharIndex) => {
                        let offset = 0;
                        
                        const mainText = (content.aim?.text ?? "") + " ";
                        const mainStart = offset;
                        offset += mainText.length;
                        
                        return (
                          <div className="space-y-6">
                            <p className="text-lg text-foreground/90 leading-relaxed">
                              <HighlightableText text={mainText} activeCharIndex={activeCharIndex - mainStart} />
                            </p>
                            {content.aim?.bullets && (
                              <ul className="list-disc list-outside pl-5 space-y-3 mt-6 text-muted-foreground">
                                {content.aim.bullets.map((b: string, i: number) => {
                                  const bText = b + " ";
                                  const bStart = offset;
                                  offset += bText.length;
                                  return (
                                    <li key={i} className="leading-relaxed">
                                      <HighlightableText text={bText} activeCharIndex={activeCharIndex - bStart} />
                                    </li>
                                  );
                                })}
                              </ul>
                            )}
                          </div>
                        );
                      }}
                    />
                  );
                }
                
                if (step === "theory") {
                  let textContent = "";
                  (content.theory ?? []).forEach((section: any) => {
                    textContent += section.title + ". ";
                    section.body.forEach((p: string) => textContent += p + " ");
                  });
                  
                  return (
                    <TTSSection
                      key="theory"
                      heading="Theory"
                      textContent={textContent}
                      renderContent={(activeCharIndex) => {
                        let offset = 0;
                        return (
                          <div className="space-y-10">
                            {(content.theory ?? []).map((section: any, i: number) => {
                              const titleText = section.title + ". ";
                              const titleStart = offset;
                              offset += titleText.length;
                              
                              return (
                                <div key={i} className="space-y-3">
                                  <h3 className="text-xl font-semibold text-foreground">
                                    <HighlightableText text={titleText} activeCharIndex={activeCharIndex - titleStart} />
                                  </h3>
                                  {section.body.map((p: string, j: number) => {
                                    const pText = p + " ";
                                    const pStart = offset;
                                    offset += pText.length;
                                    
                                    // Check for a markdown image ![alt](url)
                                    const imgMatch = pText.match(/!\[([^\]]*)\]\(([^)]+)\)/);
                                    
                                    if (imgMatch && imgMatch.index !== undefined) {
                                      const textBefore = pText.substring(0, imgMatch.index);
                                      const textAfter = pText.substring(imgMatch.index + imgMatch[0].length);
                                      if (isQuantum) {
                                        return (
                                          <div key={j} className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                                            {textBefore && <HighlightableText text={textBefore} activeCharIndex={activeCharIndex - pStart} />}
                                            {textAfter && <HighlightableText text={textAfter} activeCharIndex={activeCharIndex - pStart - imgMatch.index - imgMatch[0].length} />}
                                          </div>
                                        );
                                      }
                                      
                                      return (
                                        <div key={j} className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                                          {textBefore && (
                                            <span className="block mb-3">
                                              <HighlightableText text={textBefore} activeCharIndex={activeCharIndex - pStart} />
                                            </span>
                                          )}
                                          <figure className="my-6 flex flex-col items-center gap-2">
                                            <div className="w-full bg-white rounded-xl border border-slate-200/30 shadow-md overflow-hidden flex items-center justify-center p-4">
                                              <img
                                                src={imgMatch[2]}
                                                alt={imgMatch[1]}
                                                className="max-h-64 w-auto object-contain"
                                                onError={(e) => { e.currentTarget.closest("figure")!.style.display = "none"; }}
                                              />
                                            </div>
                                            {imgMatch[1] && (
                                              <figcaption className="text-xs text-muted-foreground/60 italic text-center">
                                                {imgMatch[1]}
                                              </figcaption>
                                            )}
                                          </figure>
                                          {textAfter && textAfter.trim() && (
                                            <span className="block mt-3">
                                              <HighlightableText text={textAfter} activeCharIndex={activeCharIndex - pStart - imgMatch.index! - imgMatch[0].length} />
                                            </span>
                                          )}
                                        </div>
                                      );
                                    }

                                    // Check for a table string [TABLE]:<table...>
                                    const tableMatch = pText.match(/\[TABLE\]:(<table[\s\S]*?<\/table>)/);
                                    if (tableMatch && tableMatch.index !== undefined) {
                                      const textBefore = pText.substring(0, tableMatch.index);
                                      const textAfter = pText.substring(tableMatch.index + tableMatch[0].length);
                                      
                                      return (
                                        <div key={j} className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                                          {textBefore && (
                                            <span className="block mb-3">
                                              <HighlightableText text={textBefore} activeCharIndex={activeCharIndex - pStart} />
                                            </span>
                                          )}
                                          <div 
                                            className="my-4 overflow-x-auto w-full" 
                                            dangerouslySetInnerHTML={{ __html: tableMatch[1] }} 
                                          />
                                          {textAfter && textAfter.trim() && (
                                            <span className="block mt-3">
                                              <HighlightableText text={textAfter} activeCharIndex={activeCharIndex - pStart - tableMatch.index! - tableMatch[0].length} />
                                            </span>
                                          )}
                                        </div>
                                      );
                                    }

                                    return (
                                      <div key={j} className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                                        <HighlightableText text={pText} activeCharIndex={activeCharIndex - pStart} />
                                      </div>
                                    );
                                  })}
                                </div>
                              );
                            })}
                          </div>
                        );
                      }}
                    />
                  );
                }

                if (step === "procedure" || step === "references") {
                  let textContent = "";
                  ((content as any)[step] as string[] ?? []).forEach((item: string) => textContent += item + " ");
                  
                  return (
                    <TTSSection
                      key={`procedure-refs-${step}`}
                      heading={WORKSPACE_STEPS[activeStepIndex]}
                      textContent={textContent}
                      renderContent={(activeCharIndex) => {
                        let offset = 0;
                        return (
                          <ul className="list-decimal list-outside pl-5 space-y-4 text-muted-foreground">
                            {(content[step as keyof typeof content] as string[] ?? []).map((item: string, i: number) => {
                              const itemText = item + " ";
                              const itemStart = offset;
                              offset += itemText.length;
                              return (
                                <li key={i} className="leading-relaxed pl-1">
                                  <HighlightableText text={itemText} activeCharIndex={activeCharIndex - itemStart} />
                                </li>
                              );
                            })}
                          </ul>
                        );
                      }}
                    />
                  );
                }

                if (step === "simulation") {
                  if (details?.experiment.id === "java-e1-1") {
                    return <div className="h-full bg-background"><JavaMemoryInspectorSim /></div>;
                  }
                  if (details?.experiment.id === "java-e1-2") {
                    return <div className="h-full bg-background"><JavaParabolaPlotterSim /></div>;
                  }
                  if (details?.experiment.id === "java-e2-1") {
                    return <div className="h-full bg-background"><JavaBinarySearchSim /></div>;
                  }
                  if (details?.experiment.id === "java-e2-2") {
                    return <div className="h-full bg-background"><JavaBubbleSortSim /></div>;
                  }
                  if (details?.experiment.id === "java-e2-3") {
                    return <div className="h-full bg-background"><JavaStringBufferSim /></div>;
                  }
                  if (details?.experiment.id === "java-e3-1") {
                    return <div className="h-full bg-background"><JavaBlueprintFactorySim /></div>;
                  }
                  if (details?.experiment.id === "java-e3-2") {
                    return <div className="h-full bg-background"><JavaMethodDispatcherSim /></div>;
                  }
                  if (details?.experiment.id === "java-e3-3") {
                    return <div className="h-full bg-background"><JavaObjectAssemblySim /></div>;
                  }
                  if (details?.experiment.id === "java-e3-4") {
                    return <div className="h-full bg-background"><JavaConstructorSelectorSim /></div>;
                  }
                  if (details?.experiment.id === "java-e4-1") {
                    return <div className="h-full bg-background"><JavaFamilyTreeSim /></div>;
                  }
                  if (details?.experiment.id === "java-e4-2") {
                    return <div className="h-full bg-background"><JavaInheritanceChainSim /></div>;
                  }
                  if (details?.experiment.id === "java-e4-3") {
                    return <div className="h-full bg-background"><JavaShapeFactorySim /></div>;
                  }
                  if (details?.experiment.id === "java-e5-1") {
                    return <div className="h-full bg-background"><JavaTryCatchSim /></div>;
                  }
                  if (details?.experiment.id === "java-e5-2") {
                    return <div className="h-full bg-background"><JavaMultipleCatchSim /></div>;
                  }
                  if (details?.experiment.id === "java-e5-3") {
                    return <div className="h-full bg-background"><JavaThrowsSim /></div>;
                  }
                  if (details?.experiment.id === "java-e6-1") {
                    return <div className="h-full bg-background"><JavaThreadLifecycleSim /></div>;
                  }
                  if (details?.experiment.id === "java-e6-2") {
                    return <div className="h-full bg-background"><JavaRunnableSim /></div>;
                  }
                  if (details?.experiment.id === "java-e6-3") {
                    return <div className="h-full bg-background"><JavaThreadPrioritySim /></div>;
                  }
                  if (details?.experiment.id === "java-e6-4") {
                    return <div className="h-full bg-background"><JavaThreadSyncSim /></div>;
                  }
                  if (details?.experiment.id === "java-e7-1") {
                    return <div className="h-full bg-background"><JavaIsAliveSim /></div>;
                  }
                  if (details?.experiment.id === "java-e7-2") {
                    return <div className="h-full bg-background"><JavaInterruptSim /></div>;
                  }
                  if (details?.experiment.id === "java-e7-3") {
                    return <div className="h-full bg-background"><JavaDaemonSim /></div>;
                  }
                  if (details?.experiment.id === "java-e7-4") {
                    return <div className="h-full bg-background"><JavaProducerConsumerSim /></div>;
                  }
                  if (details?.experiment.id === "java-e8-1") {
                    return <div className="h-full bg-background"><JavaPackageSim /></div>;
                  }
                  if (details?.experiment.id === "java-e8-2") {
                    return <div className="h-full bg-background"><JavaFXLabelImageSim /></div>;
                  }
                  if (details?.experiment.id === "java-e8-3") {
                    return <div className="h-full bg-background"><JavaFXTipCalcSim /></div>;
                  }
                  if (details?.experiment.id === "java-e9-1") {
                    return <div className="h-full bg-background"><JavaJDBCConnectSim /></div>;
                  }
                  if (details?.experiment.id === "java-e9-2") {
                    return <div className="h-full bg-background"><JavaJDBCInsertSim /></div>;
                  }
                  if (details?.experiment.id === "java-e9-3") {
                    return <div className="h-full bg-background"><JavaJDBCDeleteSim /></div>;
                  }
                  if (details?.experiment.id === "c-w1-2") {
                    return (
                      <div className="h-full">
                        <MemoryManagerSim />
                      </div>
                    );
                  }
                  if (details?.experiment.id === "ds-e1-1") {
                    return (
                      <div className="h-full">
                        <MirrorPortalSim />
                      </div>
                    );
                  }
                  if (details?.experiment.id === "ds-e1-2") {
                    return (
                      <div className="h-full">
                        <LinearSearchSim />
                      </div>
                    );
                  }
                  if (details?.experiment.id === "ds-e1-3") {
                    return (
                      <div className="h-full">
                        <BinarySearchSim />
                      </div>
                    );
                  }
                  if (details?.experiment.id === "ds-e1-4") {
                    return (
                      <div className="h-full bg-background">
                        <BubbleSortSim />
                      </div>
                    );
                  }
                  if (details?.experiment.id === "ds-e1-5") {
                    return (
                      <div className="h-full bg-background">
                        <SelectionSortSim />
                      </div>
                    );
                  }
                  if (details?.experiment.id === "ds-e1-6") {
                    return (
                      <div className="h-full bg-background">
                        <InsertionSortSim />
                      </div>
                    );
                  }
                  if (
                    details?.experiment.id?.startsWith("ds-e2-") ||
                    details?.experiment.id?.startsWith("ds-e3-") ||
                    details?.experiment.id?.startsWith("ds-e4-")
                  ) {
                    return (
                      <div className="h-full bg-background">
                        <LinkedCityCampaign expId={details.experiment.id} />
                      </div>
                    );
                  }
                  if (details?.experiment.id?.startsWith("ds-e5-")) {
                    return (
                      <div className="h-full bg-background">
                        <StackTowerCampaign expId={details.experiment.id} />
                      </div>
                    );
                  }
                  if (details?.experiment.id?.startsWith("ds-e6-")) {
                    return (
                      <div className="h-full bg-background">
                        <TransitDistrictCampaign expId={details.experiment.id} />
                      </div>
                    );
                  }
                  if (details?.experiment.id?.startsWith("ds-e7-")) {
                    return (
                      <div className="h-full bg-background">
                        <IntelligenceCenterCampaign expId={details.experiment.id} />
                      </div>
                    );
                  }
                  if (details?.experiment.id?.startsWith("ds-e8-")) {
                    return (
                      <div className="h-full bg-background">
                        <CommandTreeCampaign expId={details.experiment.id} />
                      </div>
                    );
                  }
                  if (details?.experiment.id?.startsWith("ds-e9-")) {
                    return (
                      <div className="h-full bg-background">
                        <DataVaultCampaign expId={details.experiment.id} />
                      </div>
                    );
                  }
                  
                  if (details?.experiment.id?.startsWith("py-e1-")) {
                    return (
                      <div className="h-full bg-background">
                        <PythonInterpreterCampaign expId={details.experiment.id} />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("py-e2-")) {
                    return (
                      <div className="h-full bg-background">
                        <PythonDataTypesPlayground expId={details.experiment.id} />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("py-e3-")) {
                    return (
                      <div className="h-full bg-background">
                        <PythonInputOutputPlayground expId={details.experiment.id} />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("py-e4-")) {
                    return (
                      <div className="h-full bg-background">
                        <PythonConditionalsPlayground expId={details.experiment.id} />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("py-e5-")) {
                    return (
                      <div className="h-full bg-background">
                        <PythonLoopsPlayground expId={details.experiment.id} />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("py-e6-")) {
                    return (
                      <div className="h-full bg-background">
                        <PythonFunctionsPlayground expId={details.experiment.id} />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("py-e7-")) {
                    return (
                      <div className="h-full bg-background">
                        <PythonStringsPlayground expId={details.experiment.id} />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("py-e8-")) {
                    return (
                      <div className="h-full bg-background">
                        <PythonCollectionsPlayground expId={details.experiment.id} />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("py-e9-")) {
                    return (
                      <div className="h-full bg-background">
                        <PythonFileHandlingPlayground expId={details.experiment.id} />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("py-e10-")) {
                    return (
                      <div className="h-full bg-background">
                        <PythonExceptionHandlingPlayground expId={details.experiment.id} />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("py-e11-")) {
                    return (
                      <div className="h-full bg-background">
                        <PythonModulesPlayground expId={details.experiment.id} />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("py-e12-")) {
                    return (
                      <div className="h-full bg-background">
                        <PythonOOPPlayground expId={details.experiment.id} />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("py-e13-")) {
                    return (
                      <div className="h-full bg-background">
                        <PythonInheritancePlayground expId={details.experiment.id} />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("py-e14-")) {
                    return (
                      <div className="h-full bg-background">
                        <PythonDataAnalysisPlayground expId={details.experiment.id} />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("py-e15-")) {
                    return (
                      <div className="h-full bg-background">
                        <PythonGradeManagementPlayground expId={details.experiment.id} />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("c-w1-")) {
                    return (
                      <div className="h-full bg-background">
                        <GenesisTerminalCampaign expId={details.experiment.id} />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("c-w2-")) {
                    return (
                      <div className="h-full bg-background">
                        <AlgorithmForestCampaign expId={details.experiment.id} />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("c-w4-")) {
                    return (
                      <div className="h-full bg-background">
                        <ExpressionLaboratoryCampaign expId={details.experiment.id} />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("c-w5-")) {
                    return (
                      <div className="h-full bg-background">
                        <DecisionKingdomCampaign expId={details.experiment.id} />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("c-w6-")) {
                    return (
                      <div className="h-full bg-background">
                        <TimeLoopValleyCampaign expId={details.experiment.id} />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("c-w7-")) {
                    return (
                      <div className="h-full bg-background">
                        <ArrayWarehouseDistrictCampaign expId={details.experiment.id} />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("c-w8-")) {
                    return (
                      <div className="h-full bg-background">
                        <MatrixCitadelCampaign expId={details.experiment.id} />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("c-w9-")) {
                    return (
                      <div className="h-full bg-background">
                        <MemoryNexusCampaign expId={details.experiment.id} />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("c-w10-")) {
                    return (
                      <div className="h-full bg-background">
                        <DataArchitectDistrictCampaign expId={details.experiment.id} />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("c-w11-")) {
                    return (
                      <div className="h-full bg-background">
                        <FunctionTempleCampaign expId={details.experiment.id} />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("c-w12-")) {
                    return (
                      <div className="h-full bg-background">
                        <RecursiveCavernsCampaign expId={details.experiment.id} />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("c-w13-")) {
                    return (
                      <div className="h-full bg-background">
                        <PointerDimensionCampaign expId={details.experiment.id} />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("c-w14-")) {
                    return (
                      <div className="h-full bg-background">
                        <ArchiveKingdomCampaign expId={details.experiment.id} />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("ml-w1-")) {
                    return (
                      <div className="h-full bg-background">
                        <DataDetectiveLabCampaign />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("ml-w2-")) {
                    return (
                      <div className="h-full bg-background">
                        <DataCleaningLabCampaign />
                      </div>
                    );
                  }
                  
                  if (details?.experiment.id?.startsWith("ml-w3-")) {
                    return (
                      <div className="h-full bg-background">
                        <SimilarityLabCampaign />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("ml-w4-")) {
                    return (
                      <div className="h-full bg-background">
                        <DecisionLabCampaign />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("ml-w5-")) {
                    return (
                      <div className="h-full bg-background">
                        <PredictionLabCampaign />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("ml-w6-")) {
                    return (
                      <div className="h-full bg-background">
                        <EnsembleIntelligenceLabCampaign />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("ml-w7-")) {
                    return (
                      <div className="h-full bg-background">
                        <ProbabilityLabCampaign />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("ml-w8-")) {
                    return (
                      <div className="h-full bg-background">
                        <BoundaryLabCampaign />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("ml-w9-")) {
                    return (
                      <div className="h-full bg-background">
                        <SimpleRegressionLabCampaign />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("ml-w10-")) {
                    return (
                      <div className="h-full bg-background">
                        <ClassificationLabCampaign />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("ml-w11-")) {
                    return (
                      <div className="h-full bg-background">
                        <NeuralNetworkLabCampaign />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("ml-w12-")) {
                    return (
                      <div className="h-full bg-background">
                        <CustomerSegmentationLabCampaign />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("ml-w13-")) {
                    return (
                      <div className="h-full bg-background">
                        <MembershipIntelligenceLabCampaign />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("ml-w14-")) {
                    return (
                      <div className="h-full bg-background">
                        <HiddenPatternLabCampaign />
                      </div>
                    );
                  }

                  if (details?.experiment.id === "db-exp1") {
                    return (
                      <div className="h-full bg-background">
                        <DBMSConstraintsSim />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("db-exp2")) {
                    return (
                      <div className="h-full bg-background">
                        <DBMSSubqueriesSim />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("db-exp3")) {
                    return (
                      <div className="h-full bg-background">
                        <DBMSQueryquestSim />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("db-exp4")) {
                    return (
                      <div className="h-full bg-background">
                        <DBMSDatacitySim />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("db-exp5")) {
                    return (
                      <div className="h-full bg-background">
                        <PLSQLQuestSim />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("db-exp6")) {
                    return (
                      <div className="h-full bg-background">
                        <LogicKingdomSim />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("db-exp7")) {
                    return (
                      <div className="h-full bg-background">
                        <LoopVerseSim />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("db-exp8")) {
                    return (
                      <div className="h-full bg-background">
                        <PLSQLCommandCenterSim />
                      </div>
                    );
                  }
                  
                  if (details?.experiment.id?.startsWith("db-exp9")) {
                    return (
                      <div className="h-full bg-background">
                        <SQLKingdomSim />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("db-exp10")) {
                    return (
                      <div className="h-full bg-background">
                        <CursorQuestSim />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("db-exp11")) {
                    return (
                      <div className="h-full bg-background">
                        <TriggerCitySim />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("db-exp12")) {
                    return (
                      <div className="h-full bg-background">
                        <DataKingdomSim />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("db-exp13")) {
                    return (
                      <div className="h-full bg-background">
                        <JDBCOdysseySim />
                      </div>
                    );
                  }
                  
                  if (details?.experiment.id?.startsWith("db-exp14")) {
                    return (
                      <div className="h-full bg-background">
                        <SQLDefenseAcademySim />
                      </div>
                    );
                  }

                  if (details?.experiment.id?.startsWith("db-exp15")) {
                    return (
                      <div className="h-full bg-background">
                        <DatabaseAssassinSim />
                      </div>
                    );
                  }

                  if (details?.experiment.id === "ads-w1-1") {
                    return (
                      <div className="h-full bg-background">
                        <AVLTreeSim />
                      </div>
                    );
                  }

                  if (details?.experiment.id === "ads-w1-2") {
                    return (
                      <div className="h-full bg-background">
                        <AVLDeletionSim/>
                      </div>
                    );
                  }

                  if (details?.experiment.id === "ads-w2-1") {
                    return (
                      <div className="h-full bg-background">
                        <RedBlackSim/>
                      </div>
                    );
                  }
                  
                  if (details?.experiment.id === "ads-w3-1") {
                    return (
                      <div className="h-full bg-background">
                        <BTreeSim/>
                      </div>
                    );
                  }

                  if (details?.experiment.id === "ads-w4-1") {
                    return (
                      <div className="h-full bg-background">
                        <BPlusTreeSim/>
                      </div>
                    );
                  }
                  if (details?.experiment.id === "ads-w5-1") {
                    return (
                      <div className="h-full bg-background">
                        <SegmentTreeSim/>
                      </div>
                    );
                  }
                  if (details?.experiment.id === "ads-w5-2") {
                    return (
                      <div className="h-full bg-background">
                        <FenwickCitySim/>
                      </div>
                    );
                  }
                  if (details?.experiment.id === "ads-w6-1") {
                    return (
                      <div className="h-full bg-background">
                        <HeapCitySim/>
                      </div>
                    );
                  }
                  if (details?.experiment.id === "ads-w7-1") {
                    return (
                      <div className="h-full bg-background">
                        <UnionVerseSim/>
                      </div>
                    );
                  }
                  if (details?.experiment.id === "ads-w8-1") {
                    return (
                      <div className="h-full bg-background">
                        <HashCitySim/>
                      </div>
                    );
                  }
                  if (details?.experiment.id === "ads-w8-2") {
                    return (
                      <div className="h-full bg-background">
                        <CuckooKingdomSim/>
                      </div>
                    );
                  }
                  if (details?.experiment.id === "ads-w9-1") {
                    return (
                      <div className="h-full bg-background">
                        <TrieSim/>
                      </div>
                    );
                  }
                  if (details?.experiment.id === "ads-w10-1") {
                    return (
                      <div className="h-full bg-background">
                        <PathfinderSim/>
                      </div>
                    );
                  }
                  if (details?.experiment.id === "ads-w10-2") {
                    return (
                      <div className="h-full bg-background">
                        <BellmanFordSim/>
                      </div>
                    );
                  }
                  if (details?.experiment.id === "ads-w11-1") {
                    return (
                      <div className="h-full bg-background">
                        <KruskalSim/>
                      </div>
                    );
                  }
                  if (details?.experiment.id === "ads-w11-2") {
                    return (
                      <div className="h-full bg-background">
                        <PrimAlgorithmSim/>
                      </div>
                    );
                  }
                  if (details?.experiment.id === "ads-w12-1") {
                    return (
                      <div className="h-full bg-background">
                        <GraphRaidersSim/>
                      </div>
                    );
                  }
                  


                  return (
                    <div className="h-full">
                      <SimulationPlayer data={content.simulation} />
                    </div>
                  );
                }

                if (step === "visualization") {
                  // Dedicated Quantum Interactive Simulators
                  if (isQuantum) {
                    const expId = details?.experiment?.id ?? "";
                    const isBlochExp = expId === "qc-m2-2" || expId === "qk-m2-1";
                    const isQkdExp = expId === "qc-m4-5" || expId === "qk-m3-3";
                    const isRabiExp = expId === "qc-m5-6";

                    if (isBlochExp) {
                      return (
                        <div className="h-[640px] rounded-2xl overflow-hidden border border-border shadow-2xl animate-in fade-in zoom-in-95 duration-500">
                          <BlochSphereSandbox />
                        </div>
                      );
                    }

                    if (isQkdExp) {
                      return (
                        <div className="h-[640px] rounded-2xl overflow-hidden border border-border shadow-2xl animate-in fade-in zoom-in-95 duration-500">
                          <BB84QkdSimulator />
                        </div>
                      );
                    }

                    if (isRabiExp) {
                      return (
                        <div className="h-[640px] rounded-2xl overflow-hidden border border-border shadow-2xl animate-in fade-in zoom-in-95 duration-500">
                          <RabiJaynesCummingsSim />
                        </div>
                      );
                    }
                  }

                  const visuals: { alt: string, url: string }[] = [];
                  (content.theory ?? []).forEach((section: any) => {
                    section.body.forEach((p: string) => {
                      const imgMatch = p.match(/!\[([^\]]*)\]\(([^)]+)\)/);
                      if (imgMatch) visuals.push({ alt: imgMatch[1], url: imgMatch[2] });
                    });
                  });

                  if (visuals.length === 0) {
                     return (
                      <div className="h-full flex flex-col items-center justify-center text-center">
                        <h2 className="text-4xl font-display font-bold mb-4">Visualization</h2>
                        <p className="text-muted-foreground text-lg max-w-lg mb-8">
                          No visualization available for this experiment.
                        </p>
                      </div>
                     );
                  }

                  return (
                    <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500 pb-12">
                      {visuals.map((v, i) => {
                         const isVideo = v.url.endsWith('.mp4') || v.url.includes('video/upload');
                         return (
                           <div key={i} className="flex flex-col items-center justify-center p-6 bg-secondary/20 rounded-2xl border border-border shadow-sm">
                             <h3 className="text-xl font-display font-semibold mb-6 text-foreground/90">{v.alt}</h3>
                             {isVideo ? (
                               <video src={v.url} controls autoPlay loop muted className="w-full max-w-4xl rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-border" />
                             ) : (
                               <img src={v.url} alt={v.alt} className="w-full max-w-4xl rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-border" />
                             )}
                           </div>
                         );
                      })}
                    </div>
                  );
                }

                if (step === "pretest" || step === "posttest" || step === "quiz") {
                  const state = step === "pretest" ? pretestAnswers : posttestAnswers;
                  const setState = step === "pretest" ? setPretestAnswers : setPosttestAnswers;
                  const isReviewed = step === "pretest" ? pretestReviewed : posttestReviewed;
                  const testArray = step === "pretest" ? sampledPretest : sampledPosttest;
                  return (
                    <div className="space-y-10">
                      <h2 className="text-3xl font-bold font-display mb-6">{WORKSPACE_STEPS[activeStepIndex]}</h2>
                      {isLoadingQuestions ? (
                        <div className="flex flex-col items-center justify-center p-12 text-muted-foreground animate-pulse border border-border rounded-xl bg-card">
                          <Cpu className="size-8 mb-4 opacity-50 animate-spin" />
                          <p>Loading questions from database...</p>
                        </div>
                      ) : testArray.length === 0 ? (
                        <div className="flex flex-col items-center justify-center p-12 text-muted-foreground border border-border rounded-xl bg-card">
                          <p>No questions found for this section.</p>
                        </div>
                      ) : (
                        <>
                          {testArray.map((mcq: any, i: number) => (
                        <div key={i} className="p-6 rounded-xl border border-border bg-card space-y-4">
                          <div className="font-medium text-foreground flex items-start justify-between gap-3">
  <div>
    <span className="text-cyan mr-2">Q{i+1}.</span>
    {mcq.question}
  </div>
  {!isReviewed && mcq.hint && (
    <HintTooltip hint={mcq.hint} />
  )}
</div>
                          <div className="space-y-2 pl-6">
                            {mcq.options.map((opt: string, j: number) => {
                              const isCorrect = j === mcq.answer_index;
                              const isSelected = state[i] === j;
                              
                              let labelClass = `flex items-center gap-3 p-3 rounded-lg border hover:bg-secondary/50 cursor-pointer transition-colors ${isSelected ? 'border-cyan bg-cyan/10' : 'border-border/50'}`;
                              
                              if (isReviewed) {
                                if (isCorrect) {
                                  labelClass = "flex items-center gap-3 p-3 rounded-lg border border-mint/50 bg-mint/10 pointer-events-none";
                                } else if (isSelected) {
                                  labelClass = "flex items-center gap-3 p-3 rounded-lg border border-destructive/50 bg-destructive/10 pointer-events-none";
                                } else {
                                  labelClass = "flex items-center gap-3 p-3 rounded-lg border border-border/50 opacity-50 pointer-events-none";
                                }
                              }
                              
                              return (
                                <label key={j} className={labelClass}>
                                  <input 
                                    type="radio" 
                                    name={`${step}-q${i}`} 
                                    className="accent-cyan"
                                    checked={isSelected}
                                    onChange={() => {
                                      if (isReviewed) return;
                                      const newState = { ...state, [i]: j };
                                      setState(newState);
                                      if (Object.keys(newState).length === testArray?.length) {
                                        if (step === "pretest") setPretestReviewed(true);
                                        else setPosttestReviewed(true);
                                      }
                                    }}
                                    disabled={isReviewed}
                                  />
                                  <span className="text-muted-foreground text-sm">{opt}</span>
                                  {isReviewed && isCorrect && <CheckCircle2 className="size-4 text-mint ml-auto" />}
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                      </>
                      )}
                    </div>
                  );
                }

                return null;
              })()}
              </div>
              </Suspense>
              </div>
              
              <div className="flex items-center justify-between border-t border-white/20 dark:border-white/10 p-6 bg-white/20 dark:bg-black/20 backdrop-blur-md">
                <button 
                  onClick={handlePrev} 
                  disabled={activeStepIndex === 0}
                  className="px-5 py-2.5 rounded-xl border border-white/25 dark:border-white/10 bg-white/40 dark:bg-black/40 hover:bg-white/60 dark:hover:bg-black/60 text-foreground text-sm font-medium transition-all disabled:opacity-50 disabled:pointer-events-none"
                >
                  Previous
                </button>
                
                <div className="flex items-center gap-4">
                  {(currentStepName === "pretest" || currentStepName === "posttest" || currentStepName === "quiz") && isNextEnabled && (currentStepName === "pretest" ? sampledPretest.length > 0 : sampledPosttest.length > 0) && (
                    <div className="flex items-center gap-2 text-sm font-medium px-4 py-2 bg-white/30 dark:bg-black/30 backdrop-blur-md rounded-xl border border-white/20 dark:border-white/10">
                      <span className="text-muted-foreground">Score:</span>
                      <span className="text-mint text-base font-semibold">{calculateScore(currentStepName as any)} / {(currentStepName === "pretest" ? sampledPretest : sampledPosttest).length || 0}</span>
                    </div>
                  )}
                  
                  <button 
  onClick={activeStepIndex === WORKSPACE_STEPS.length - 1 ? (mode === "learn" ? handleLearnComplete : handleSubmit) : handleNext} 
  className="px-5 py-2.5 rounded-xl bg-cyan text-cyan-foreground font-semibold text-sm hover:bg-cyan/90 transition-all shadow-[0_0_15px_rgba(6,182,212,0.25)]"
>
  {activeStepIndex === WORKSPACE_STEPS.length - 1 
    ? (isMathCourse ? "Complete Module" : (mode === "learn" ? "Proceed to Solve" : "Submit")) 
    : "Next"}
</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      <PostSolveAuthModal
  isOpen={showPostSolveModal}
  experimentId={details?.experiment?.id || ''}
  onSkip={handlePostSolveSkip}
  onAuthenticated={handlePostSolveAuthenticated}
/>
    </div>
  );
}