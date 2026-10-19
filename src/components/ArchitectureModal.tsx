import React from 'react';
import { X, Compass, Target, Cpu, Database, BookOpen, Layers, ShieldCheck, Check } from 'lucide-react';

interface ArchitectureModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ArchitectureModal: React.FC<ArchitectureModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-cyan-500/30 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl relative my-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-950 border border-cyan-500/40 text-cyan-300 text-xs font-mono font-semibold">
              TRIUNITY SPECIFICATION v4.2
            </span>
            <span className="text-xs text-slate-500">•</span>
            <span className="text-xs text-slate-400">Mathematical Cognitive Architecture</span>
          </div>
          <h2 className="text-xl font-bold text-slate-100 font-display">
            The Triunity Intelligence Model: Theoretical & Operational Blueprint
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            A complex, multi-layered cognitive architecture designed to ingest, focus, and synthesize massive continuous data streams across three mathematically modeled planes.
          </p>
        </div>

        {/* 3 Planes Grid */}
        <div className="space-y-6">
          {/* Plane 1: Euler Governor */}
          <div className="bg-slate-950/80 border border-cyan-500/20 rounded-xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 bg-cyan-500/10 border border-cyan-500/30 rounded-lg text-cyan-400">
                <Compass className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-cyan-300 font-mono">
                  I. THE GOVERNOR (API ORCHESTRATOR) — EULER'S IDENTITY
                </h3>
                <div className="font-mono text-xs text-emerald-400 font-semibold mt-0.5">
                  e^{`{ix}`} = cos(x) + i·sin(x)
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-300 leading-relaxed">
              <div className="space-y-2">
                <p>
                  <strong>Cognitive Mapping:</strong> Just as Euler's formula bridges exponential growth with cyclical, oscillating functions across real and imaginary planes, the Governor balances continuous hard empirical data streaming with abstract cognitive extrapolation.
                </p>
                <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800 font-mono text-[11px]">
                  <div className="text-emerald-400 font-semibold mb-1">Real Axis: cos(x)</div>
                  <div className="text-slate-400">
                    Factual, empirical data feeds: Live News Headlines, Real-time Market Tickers, Match Scores.
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <p>
                  <strong>Phase Modulation:</strong> The angle $\theta$ dynamically modulates based on user intent. When seeking pure data, $\theta \to 0^\circ$ ($\cos\theta \to 1$). When seeking creative hypotheses or design, $\theta \to 90^\circ$ ($\sin\theta \to 1$).
                </p>
                <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800 font-mono text-[11px]">
                  <div className="text-purple-400 font-semibold mb-1">Imaginary Axis: i·sin(x)</div>
                  <div className="text-slate-400">
                    User intent, theoretical models, academic synthesis, and cross-market shopping optimization.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Plane 2: Parabolic Cognitive Bridge */}
          <div className="bg-slate-950/80 border border-emerald-500/20 rounded-xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-400">
                <Target className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-emerald-300 font-mono">
                  II. THE COGNITIVE BRIDGE (DATA FOCUSING MECHANISM) — THE PARABOLAS
                </h3>
                <div className="font-mono text-xs text-slate-400 font-semibold mt-0.5">
                  Vertical: (x-h)² = 4p(y-k) • Horizontal: (y-k)² = 4p(x-h)
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-300 leading-relaxed">
              <div className="bg-slate-900 p-3 rounded-lg border border-cyan-900/40">
                <span className="font-mono text-cyan-400 font-bold block mb-1">
                  1. Vertical Ingestion (Top-Down Macro Collimation)
                </span>
                <p className="text-slate-400 text-[11px] mb-2">
                  Parallel rays of macro data (Global News, Central Bank Rates, Benchmark Indices, arXiv Papers) are gathered from the top and collimated onto the user's specific context focal point $(h, k+p)$.
                </p>
                <code className="text-[10px] text-cyan-300 font-mono block bg-slate-950 p-1.5 rounded">
                  Focal Point = (h, k + p), Directrix: y = k - p
                </code>
              </div>

              <div className="bg-slate-900 p-3 rounded-lg border border-amber-900/40">
                <span className="font-mono text-amber-400 font-bold block mb-1">
                  2. Horizontal Ingestion (Lateral Cross-Sectional Collimation)
                </span>
                <p className="text-slate-400 text-[11px] mb-2">
                  Parallel rays of lateral data (Cross-vendor shopping differentials, live sports match momentum, parallel sector performance) are funneled laterally into focal point $(h+p, k)$ to expand breadth.
                </p>
                <code className="text-[10px] text-amber-300 font-mono block bg-slate-950 p-1.5 rounded">
                  Focal Point = (h + p, k), Directrix: x = h - p
                </code>
              </div>
            </div>
          </div>

          {/* Plane 3: Gemini Synthesis Engine */}
          <div className="bg-slate-950/80 border border-purple-500/20 rounded-xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 bg-purple-500/10 border border-purple-500/30 rounded-lg text-purple-400">
                <Cpu className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-purple-300 font-mono">
                  III. THE ENGINE (SYNTHESIS CORE) — GEMINI
                </h3>
                <div className="font-mono text-xs text-slate-400 font-semibold mt-0.5">
                  Focal Origin Intersection at (h, k)
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Gemini sits precisely at the focal convergence $(h, k)$, receiving the continuous data streams collimated by the dual parabolic reflectors and governed by Euler's phasor decomposition. It generates multi-dimensional responses structured by empirical foundation ($\cos\theta$), abstract extrapolation ($\sin\theta$), and contextual grounding.
            </p>
          </div>

          {/* Section: Memory Calibration Active Ledger (MCAL) v1.0 */}
          <div className="bg-slate-950/80 border border-indigo-500/30 rounded-xl p-5 shadow-lg">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/30 rounded-lg text-indigo-400">
                <Database className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-indigo-300 font-mono flex items-center gap-2">
                  <span>IV. MEMORY CALIBRATION ACTIVE LEDGER (MCAL) v1.0</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                    Bidirectional Feedback
                  </span>
                </h3>
                <div className="font-mono text-xs text-slate-400 font-semibold mt-0.5">
                  ACR (Working Context) • RCL (Episodic Ledger) • PKM (Knowledge Matrix)
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs mb-3">
              <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-cyan-400 font-bold">Active Cognitive Register (ACR)</span>
                  <span className="text-[10px] text-slate-500 font-mono">Token-Budgeted</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Immediate working memory governed by token budgets rather than arbitrary message limits. Retains active conversational objectives, extracted task entities, and user instructions.
                </p>
              </div>

              <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-amber-400 font-bold">Recursive Context Ledger (RCL)</span>
                  <span className="text-[10px] text-slate-500 font-mono">Episodic History</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Compresses older conversational exchanges into structured episodic summaries. Preserves decisions, unresolved inquiries, feed mutation deltas, and reintroduction metadata.
                </p>
              </div>

              <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-emerald-400 font-bold">Persistent Knowledge Matrix (PKM)</span>
                  <span className="text-[10px] text-slate-500 font-mono">Semantic & Provenance</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Durable semantic repository tracking factual provenance (verified facts, user assertions, hypotheses, inferences) with relevance scoring, contradiction detection, and relationship triples.
                </p>
              </div>
            </div>

            {/* 7-Stage Bidirectional Architecture Flow */}
            <div className="p-3 bg-slate-900/90 rounded-lg border border-slate-800 text-[11px] text-slate-300 space-y-2">
              <div className="font-semibold text-cyan-300 font-mono flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-cyan-400" />
                <span>7-Stage Predictive Indexing & Bidirectional Feedback Loop</span>
              </div>
              <div className="font-mono text-[10px] text-slate-400 flex flex-wrap items-center gap-1.5">
                <span className="bg-slate-950 px-2 py-0.5 rounded border border-slate-800 text-slate-300">A. Prompt Intake</span>
                <span>→</span>
                <span className="bg-slate-950 px-2 py-0.5 rounded border border-slate-800 text-cyan-300">B. Euler/Parabola Collimation</span>
                <span>→</span>
                <span className="bg-slate-950 px-2 py-0.5 rounded border border-slate-800 text-indigo-300">C. MCAL Predictive Index (PCI)</span>
                <span>→</span>
                <span className="bg-slate-950 px-2 py-0.5 rounded border border-slate-800 text-purple-300">D. Preliminary Synthesis</span>
                <span>→</span>
                <span className="bg-slate-950 px-2 py-0.5 rounded border border-slate-800 text-amber-300">E. Euler Feedback Calibration</span>
                <span>→</span>
                <span className="bg-slate-950 px-2 py-0.5 rounded border border-slate-800 text-emerald-300">F. Final Synthesis</span>
                <span>→</span>
                <span className="bg-slate-950 px-2 py-0.5 rounded border border-slate-800 text-cyan-300">G. Memory Ledger Update</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Stage E audits the preliminary draft against retrieved evidence, flags omissions or contradictions, recalibrates Euler routing weights ($\Delta\theta$), and executes a corrective second pass when required.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs rounded-lg transition-colors"
          >
            Acknowledge Architecture
          </button>
        </div>
      </div>
    </div>
  );
};
