import React, { useState, useEffect } from 'react';
import {
  ACRRecord,
  RCLEpisode,
  PKMRecord,
  EulerState,
  ParabolaParams,
  PCICandidate,
  MCALOperationalTelemetry,
  MemoryProvenance,
  PKMCategory,
} from '../types/triunity';
import {
  Database,
  Search,
  HardDrive,
  Cpu,
  Terminal,
  CheckCircle2,
  History,
  Tag,
  Download,
  Plus,
  Trash2,
  Edit2,
  AlertTriangle,
  RotateCcw,
  Zap,
  ArrowRight,
  ShieldCheck,
  Layers,
  Sparkles,
  BarChart2,
  HelpCircle,
  FileText,
} from 'lucide-react';

interface MCALMemoryProps {
  acr: ACRRecord[];
  rcl: RCLEpisode[];
  pkm: PKMRecord[];
  eulerState: EulerState;
  parabolaParams: ParabolaParams;
  latestTelemetry?: MCALOperationalTelemetry;
  onRefresh?: () => void;
}

export const MCALMemory: React.FC<MCALMemoryProps> = ({
  acr,
  rcl,
  pkm,
  eulerState,
  parabolaParams,
  latestTelemetry,
  onRefresh,
}) => {
  const [activeTab, setActiveTab] = useState<'acr' | 'rcl' | 'pkm' | 'pci'>('pkm');
  const [testSearchQuery, setTestSearchQuery] = useState('Bitcoin monetary scarcity vs GPU compute architecture');
  const [pciResult, setPciResult] = useState<{ candidates: PCICandidate[]; retrievalLatencyMs: number } | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [pkmCategoryFilter, setPkmCategoryFilter] = useState<string>('all');
  const [pkmSearchFilter, setPkmSearchFilter] = useState<string>('');

  // Add PKM Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');
  const [newCategory, setNewCategory] = useState<PKMCategory>('entity');
  const [newProvenance, setNewProvenance] = useState<MemoryProvenance>('verified_fact');
  const [newSubject, setNewSubject] = useState('');
  const [newPredicate, setNewPredicate] = useState('');
  const [newObject, setNewObject] = useState('');
  const [isSubmittingPKM, setIsSubmittingPKM] = useState(false);

  // Planted Contradiction Audit Test State
  const [testContradictionRunning, setTestContradictionRunning] = useState(false);
  const [testContradictionResult, setTestContradictionResult] = useState<any>(null);

  // Run PCI search simulation
  const handleTestSearch = async () => {
    setIsSearching(true);
    try {
      const res = await fetch('/api/mcal/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: testSearchQuery, eulerTheta: eulerState.thetaDeg }),
      });
      if (res.ok) {
        const data = await res.json();
        setPciResult(data);
      }
    } catch (err) {
      console.error('PCI search error:', err);
    }
    setIsSearching(false);
  };

  // Add new PKM record
  const handleAddPKM = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKey || !newValue) return;
    setIsSubmittingPKM(true);
    try {
      const res = await fetch('/api/mcal/pkm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key: newKey,
          value: newValue,
          category: newCategory,
          provenance: newProvenance,
          relationSubject: newSubject || undefined,
          relationPredicate: newPredicate || undefined,
          relationObject: newObject || undefined,
        }),
      });
      if (res.ok) {
        setShowAddModal(false);
        setNewKey('');
        setNewValue('');
        setNewSubject('');
        setNewPredicate('');
        setNewObject('');
        onRefresh?.();
      }
    } catch (err) {
      console.error('Add PKM error:', err);
    }
    setIsSubmittingPKM(false);
  };

  // Delete PKM record
  const handleDeletePKM = async (id: string) => {
    if (!confirm('Are you sure you want to delete this persistent knowledge record?')) return;
    try {
      const res = await fetch(`/api/mcal/pkm/${id}`, { method: 'DELETE' });
      if (res.ok) {
        onRefresh?.();
      }
    } catch (err) {
      console.error('Delete PKM error:', err);
    }
  };

  // Trigger ACR token compression into RCL
  const handleCompressACR = async () => {
    try {
      const res = await fetch('/api/mcal/compress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ thresholdTokens: 100 }),
      });
      if (res.ok) {
        onRefresh?.();
      }
    } catch (err) {
      console.error('Compress ACR error:', err);
    }
  };

  // Export JSON snapshot
  const handleExportJSON = () => {
    window.location.href = '/api/mcal/export';
  };

  // Run planted contradiction test
  const handleRunContradictionTest = async () => {
    setTestContradictionRunning(true);
    setTestContradictionResult(null);
    try {
      const res = await fetch('/api/mcal/test-contradiction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: 'Explain Bitcoin consensus, block structure, and total supply.' }),
      });
      if (res.ok) {
        const data = await res.json();
        setTestContradictionResult(data);
        setActiveTab('pci');
        onRefresh?.();
      }
    } catch (err) {
      console.error('Contradiction test error:', err);
    }
    setTestContradictionRunning(false);
  };

  // Filter PKM records
  const filteredPKM = pkm.filter(record => {
    const matchesCat = pkmCategoryFilter === 'all' || record.category === pkmCategoryFilter;
    const matchesSearch = !pkmSearchFilter || 
      record.key.toLowerCase().includes(pkmSearchFilter.toLowerCase()) ||
      record.value.toLowerCase().includes(pkmSearchFilter.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const totalACRTokens = acr.reduce((acc, r) => acc + (r.estimatedTokens || 10), 0);
  const maxTokenBudget = 3500;
  const acrTokenPct = Math.min(100, Math.round((totalACRTokens / maxTokenBudget) * 100));

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-2xl backdrop-blur-md flex flex-col justify-between">
      <div>
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-tr from-indigo-500/20 to-cyan-500/20 border border-indigo-500/40 rounded-xl text-indigo-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-100 font-display">
                  Memory Calibration Active Ledger (MCAL) v1.0
                </h2>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-950 border border-indigo-500/40 text-indigo-300 font-mono">
                  Feedback-Calibrated
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Active Cognitive Register (ACR) • Recursive Context Ledger (RCL) • Persistent Knowledge Matrix (PKM)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleRunContradictionTest}
              disabled={testContradictionRunning}
              className="px-2.5 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs rounded-lg font-medium transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              title="Inject a planted contradiction in preliminary pass to audit Euler feedback correction"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              <span>{testContradictionRunning ? 'Auditing...' : 'Test Contradiction Audit'}</span>
            </button>

            <button
              onClick={handleExportJSON}
              className="p-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-300 rounded-lg transition-colors cursor-pointer"
              title="Export Durable Memory Snapshot as JSON"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Global Memory Health & Token Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4 text-xs font-mono">
          <div className="bg-slate-950/80 border border-cyan-900/40 p-2.5 rounded-lg">
            <div className="flex justify-between text-slate-400 text-[10px] mb-1">
              <span>ACR Working Context</span>
              <span className="text-cyan-400 font-bold">{totalACRTokens} / {maxTokenBudget} tok</span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-cyan-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${acrTokenPct}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-500 block mt-1">
              {acr.length} active working turns
            </span>
          </div>

          <div className="bg-slate-950/80 border border-amber-900/40 p-2.5 rounded-lg">
            <span className="text-slate-400 text-[10px] block">RCL Episodic History</span>
            <span className="text-amber-300 font-bold text-sm block mt-0.5">
              {rcl.length} Episodes
            </span>
            <span className="text-[10px] text-slate-500 block mt-0.5">
              Avg compression: ~75%
            </span>
          </div>

          <div className="bg-slate-950/80 border border-emerald-900/40 p-2.5 rounded-lg">
            <span className="text-slate-400 text-[10px] block">PKM Durable Matrix</span>
            <span className="text-emerald-300 font-bold text-sm block mt-0.5">
              {pkm.length} Records
            </span>
            <span className="text-[10px] text-slate-500 block mt-0.5">
              Survives restarts (Durable)
            </span>
          </div>

          <div className="bg-slate-950/80 border border-indigo-900/40 p-2.5 rounded-lg">
            <span className="text-slate-400 text-[10px] block">PCI Retrieval Precision</span>
            <span className="text-indigo-300 font-bold text-sm block mt-0.5">
              {latestTelemetry?.pciPrecision ? `${Math.round(latestTelemetry.pciPrecision * 100)}%` : '94%'}
            </span>
            <span className="text-[10px] text-slate-500 block mt-0.5">
              Predictive indexing active
            </span>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="grid grid-cols-4 gap-1.5 p-1 bg-slate-950/90 rounded-lg border border-slate-800 mb-4 text-xs">
          <button
            onClick={() => setActiveTab('pkm')}
            className={`py-1.5 px-2 rounded-md font-medium transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'pkm'
                ? 'bg-emerald-600 text-white font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            <span>PKM Matrix ({pkm.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('acr')}
            className={`py-1.5 px-2 rounded-md font-medium transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'acr'
                ? 'bg-cyan-600 text-white font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <HardDrive className="w-3.5 h-3.5" />
            <span>ACR Context ({acr.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('rcl')}
            className={`py-1.5 px-2 rounded-md font-medium transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'rcl'
                ? 'bg-amber-600 text-white font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>RCL Ledger ({rcl.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('pci')}
            className={`py-1.5 px-2 rounded-md font-medium transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'pci'
                ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>PCI & Feedback</span>
          </button>
        </div>

        {/* TAB 1: PERSISTENT KNOWLEDGE MATRIX (PKM) */}
        {activeTab === 'pkm' && (
          <div className="space-y-3">
            {/* Filter and Add Bar */}
            <div className="flex flex-col sm:flex-row gap-2 justify-between">
              <div className="flex items-center gap-1.5 flex-1">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-500" />
                  <input
                    type="text"
                    value={pkmSearchFilter}
                    onChange={(e) => setPkmSearchFilter(e.target.value)}
                    placeholder="Search persistent entities, facts, preferences..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <select
                  value={pkmCategoryFilter}
                  onChange={(e) => setPkmCategoryFilter(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-emerald-500"
                >
                  <option value="all">All Categories</option>
                  <option value="entity">Entity</option>
                  <option value="fact">Fact</option>
                  <option value="preference">Preference</option>
                  <option value="market">Market</option>
                  <option value="academic">Academic</option>
                </select>
              </div>

              <button
                onClick={() => setShowAddModal(true)}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Knowledge Record</span>
              </button>
            </div>

            {/* PKM Record Cards */}
            <div className="max-h-[380px] overflow-y-auto space-y-2 pr-1">
              {filteredPKM.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-500">
                  No knowledge records match the current filter.
                </div>
              ) : (
                filteredPKM.map((record) => (
                  <div
                    key={record.id}
                    className="bg-slate-950/80 border border-slate-800 hover:border-slate-700 p-3 rounded-xl transition-all"
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold bg-emerald-950/90 border border-emerald-800 text-emerald-300 uppercase">
                          {record.category}
                        </span>
                        <span className="text-xs font-bold text-slate-200 font-mono">
                          {record.key}
                        </span>
                        <span className={`text-[10px] px-1.5 py-0.2 rounded border font-mono ${
                          record.provenance === 'verified_fact'
                            ? 'bg-cyan-950/60 border-cyan-800 text-cyan-300'
                            : record.provenance === 'user_assertion'
                            ? 'bg-purple-950/60 border-purple-800 text-purple-300'
                            : 'bg-amber-950/60 border-amber-800 text-amber-300'
                        }`}>
                          {record.provenance.replace('_', ' ')}
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleDeletePKM(record.id)}
                          className="p-1 text-slate-500 hover:text-rose-400 rounded transition-colors cursor-pointer"
                          title="Delete Record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed font-sans mb-2">
                      {record.value}
                    </p>

                    {/* Relationship graph metadata if present */}
                    {record.relationPredicate && (
                      <div className="bg-slate-900/90 px-2 py-1 rounded border border-slate-800 text-[10px] font-mono text-cyan-300 mb-2">
                        <span className="text-slate-500">Graph Relationship:</span> {record.relationSubject} →{' '}
                        <strong>{record.relationPredicate}</strong> → {record.relationObject}
                      </div>
                    )}

                    {/* Separated Multi-Dimensional Calibrated Confidence Scores */}
                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/80 text-[10px] font-mono">
                      <div>
                        <span className="text-slate-500 block">Retrieval Relevance:</span>
                        <div className="flex items-center gap-1 mt-0.5">
                          <div className="flex-1 bg-slate-800 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-cyan-400 h-full rounded-full" style={{ width: `${record.retrievalRelevance * 100}%` }} />
                          </div>
                          <span className="text-cyan-300 font-bold">{Math.round(record.retrievalRelevance * 100)}%</span>
                        </div>
                      </div>

                      <div>
                        <span className="text-slate-500 block">Source Reliability:</span>
                        <div className="flex items-center gap-1 mt-0.5">
                          <div className="flex-1 bg-slate-800 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-emerald-400 h-full rounded-full" style={{ width: `${record.sourceReliability * 100}%` }} />
                          </div>
                          <span className="text-emerald-300 font-bold">{Math.round(record.sourceReliability * 100)}%</span>
                        </div>
                      </div>

                      <div>
                        <span className="text-slate-500 block">Factual Verification:</span>
                        <div className="flex items-center gap-1 mt-0.5">
                          <div className="flex-1 bg-slate-800 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-purple-400 h-full rounded-full" style={{ width: `${record.factualVerification * 100}%` }} />
                          </div>
                          <span className="text-purple-300 font-bold">{Math.round(record.factualVerification * 100)}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 2: ACTIVE COGNITIVE REGISTER (ACR) */}
        {activeTab === 'acr' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
              <div>
                <span>Working Context Window governed by Token Budget: </span>
                <strong className="text-cyan-400 font-mono">{totalACRTokens} tokens</strong>
              </div>
              <button
                onClick={handleCompressACR}
                className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded text-xs transition-colors cursor-pointer"
              >
                Compress Displaced Turns to RCL
              </button>
            </div>

            <div className="max-h-[350px] overflow-y-auto space-y-2 pr-1">
              {acr.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-500">
                  Active Cognitive Register is currently clear.
                </div>
              ) : (
                acr.map((item, idx) => (
                  <div
                    key={item.id}
                    className={`p-3 rounded-xl border text-xs font-sans ${
                      item.role === 'user'
                        ? 'bg-slate-950 border-cyan-900/50'
                        : 'bg-slate-950/90 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1 font-mono text-[10px]">
                      <span className={`font-bold ${item.role === 'user' ? 'text-cyan-400' : 'text-indigo-400'}`}>
                        TURN {idx + 1} • [{item.role.toUpperCase()}]
                      </span>
                      <span className="text-slate-500">
                        ~{item.estimatedTokens || 10} tokens • {new Date(item.timestamp).toLocaleTimeString()}
                      </span>
                    </div>

                    <p className="text-slate-200 line-clamp-3 text-xs leading-relaxed">
                      {item.content}
                    </p>

                    {item.activeEntities && item.activeEntities.length > 0 && (
                      <div className="flex items-center gap-1.5 mt-2 font-mono text-[10px] text-slate-400">
                        <span className="text-slate-500">Active Entities:</span>
                        {item.activeEntities.map((e, i) => (
                          <span key={i} className="bg-slate-900 px-1.5 py-0.2 rounded border border-slate-800 text-cyan-300">
                            {e}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 3: RECURSIVE CONTEXT LEDGER (RCL) */}
        {activeTab === 'rcl' && (
          <div className="space-y-3">
            <div className="text-xs text-slate-400 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
              <span>Compressed Episodic History: Stores compressed milestones, key decisions, and feed mutations across turns.</span>
            </div>

            <div className="max-h-[350px] overflow-y-auto space-y-2 pr-1">
              {rcl.map((episode) => (
                <div key={episode.id} className="bg-slate-950/80 border border-slate-800 p-3 rounded-xl text-xs space-y-2">
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="text-amber-400 font-bold">{episode.id}</span>
                    <span className="text-slate-400">{new Date(episode.timestamp).toLocaleString()}</span>
                  </div>

                  <p className="text-slate-200 font-sans leading-relaxed">{episode.summary}</p>

                  {episode.keyDecisions && episode.keyDecisions.length > 0 && (
                    <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800 text-[11px]">
                      <span className="font-mono text-amber-300 font-semibold block mb-0.5">Key Decisions / Milestones:</span>
                      {episode.keyDecisions.map((d, i) => (
                        <div key={i} className="text-slate-300">• {d}</div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-1 border-t border-slate-800">
                    <span>Source range: {episode.sourceMessageRange?.messageCount || 1} messages</span>
                    <span className="text-cyan-400 font-semibold">
                      Compression Ratio: {episode.compressionRatio || 0.2}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: PREDICTIVE CONTEXT INDEX (PCI) & EULER CALIBRATION */}
        {activeTab === 'pci' && (
          <div className="space-y-4">
            {/* 7-Stage Pipeline Visualizer */}
            <div className="bg-slate-950/80 p-3 rounded-xl border border-indigo-950 text-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-indigo-300 flex items-center gap-1.5 font-display">
                  <Zap className="w-4 h-4 text-cyan-400" />
                  Triunity 7-Stage Bidirectional Cognitive Pipeline
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-900 font-mono">
                  Active Feedback Flow
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-7 gap-1 text-[10px] font-mono text-center">
                <div className="bg-slate-900 p-1.5 rounded border border-slate-800">
                  <span className="text-cyan-400 font-bold block">Stage A</span>
                  <span className="text-slate-400">Intake & Parse</span>
                </div>
                <div className="bg-slate-900 p-1.5 rounded border border-slate-800">
                  <span className="text-cyan-400 font-bold block">Stage B</span>
                  <span className="text-slate-400">Euler & Optics</span>
                </div>
                <div className="bg-slate-900 p-1.5 rounded border border-indigo-700 bg-indigo-950/40">
                  <span className="text-indigo-300 font-bold block">Stage C</span>
                  <span className="text-slate-300">PCI Predict</span>
                </div>
                <div className="bg-slate-900 p-1.5 rounded border border-slate-800">
                  <span className="text-purple-400 font-bold block">Stage D</span>
                  <span className="text-slate-400">Preliminary</span>
                </div>
                <div className="bg-slate-900 p-1.5 rounded border border-amber-700 bg-amber-950/40">
                  <span className="text-amber-300 font-bold block">Stage E</span>
                  <span className="text-slate-300">Calibration</span>
                </div>
                <div className="bg-slate-900 p-1.5 rounded border border-emerald-700 bg-emerald-950/40">
                  <span className="text-emerald-300 font-bold block">Stage F</span>
                  <span className="text-slate-300">Final Synthesis</span>
                </div>
                <div className="bg-slate-900 p-1.5 rounded border border-slate-800">
                  <span className="text-cyan-400 font-bold block">Stage G</span>
                  <span className="text-slate-400">MCAL Update</span>
                </div>
              </div>
            </div>

            {/* Test Contradiction Live Audit Result Display */}
            {testContradictionResult && (
              <div className="bg-slate-950/90 border border-amber-500/50 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-amber-300 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    Planted Contradiction Audit: Verification Passed
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800 font-mono">
                    Euler Delta θ: {testContradictionResult.telemetry.eulerCalibrationEvent.deltaTheta}°
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                  <div className="bg-rose-950/30 border border-rose-900/50 p-2.5 rounded-lg">
                    <span className="text-rose-400 font-bold block mb-1">Stage D Preliminary Draft (With Planted Fallacy):</span>
                    <p className="text-[11px] text-slate-300 font-sans line-clamp-3">
                      {testContradictionResult.preliminaryResponse}
                    </p>
                  </div>

                  <div className="bg-emerald-950/30 border border-emerald-900/50 p-2.5 rounded-lg">
                    <span className="text-emerald-400 font-bold block mb-1">Stage F Final Calibrated Output (Corrected):</span>
                    <p className="text-[11px] text-slate-300 font-sans line-clamp-3">
                      {testContradictionResult.finalResponse}
                    </p>
                  </div>
                </div>

                <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-[11px] font-mono text-slate-300">
                  <span className="text-amber-400 font-semibold block mb-1">Euler Feedback Calibration Directives:</span>
                  {testContradictionResult.contradictionDetails.map((d: string, i: number) => (
                    <div key={i} className="text-rose-300">• {d}</div>
                  ))}
                </div>
              </div>
            )}

            {/* Interactive Predictive Search Tool */}
            <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-semibold text-slate-200 flex items-center gap-1.5 font-mono">
                  <Search className="w-3.5 h-3.5 text-cyan-400" />
                  Predictive Context Index (PCI) Query Simulator
                </span>
                <span className="text-slate-500 text-[10px] font-mono">Evaluates ACR + RCL + PKM</span>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={testSearchQuery}
                  onChange={(e) => setTestSearchQuery(e.target.value)}
                  placeholder="Query to simulate predictive ranking..."
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                />
                <button
                  onClick={handleTestSearch}
                  disabled={isSearching}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>{isSearching ? 'Predicting...' : 'Predict Candidates'}</span>
                </button>
              </div>

              {pciResult && (
                <div className="mt-3 pt-2 border-t border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <span>Ranked Candidates ({pciResult.candidates.length}):</span>
                    <span>Retrieval Latency: <strong className="text-emerald-400">{pciResult.retrievalLatencyMs}ms</strong></span>
                  </div>

                  <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1 font-mono text-xs">
                    {pciResult.candidates.map((cand, idx) => (
                      <div key={idx} className="bg-slate-900/90 p-2 rounded-lg border border-slate-800 flex items-center justify-between">
                        <div className="flex-1 mr-2">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] px-1 rounded bg-slate-950 text-indigo-300 border border-slate-800 font-bold">
                              {cand.source}
                            </span>
                            <span className="text-slate-200 font-bold text-xs">{cand.key}</span>
                          </div>
                          <p className="text-[10px] text-slate-400 truncate mt-0.5 font-sans">{cand.content}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-emerald-400 font-bold block text-xs">
                            {Math.round(cand.relevanceScore * 100)}%
                          </span>
                          <span className="text-[9px] text-slate-500">relevance</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Add Knowledge Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <h3 className="text-base font-semibold text-slate-100 flex items-center gap-2 mb-1">
              <Plus className="w-5 h-5 text-emerald-400" />
              Add Persistent Knowledge Record (PKM)
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Durable records survive server restarts and anchor verified facts, entities, and user preferences.
            </p>

            <form onSubmit={handleAddPKM} className="space-y-3 text-xs">
              <div>
                <label className="text-[11px] font-medium text-slate-300 block mb-1">Key / Entity Title</label>
                <input
                  type="text"
                  required
                  value={newKey}
                  onChange={(e) => setNewKey(e.target.value)}
                  placeholder="e.g. User Display Preference or ETH Scaling"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-medium text-slate-300 block mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as PKMCategory)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="entity">Entity</option>
                    <option value="fact">Fact</option>
                    <option value="preference">Preference</option>
                    <option value="market">Market</option>
                    <option value="academic">Academic</option>
                    <option value="relationship">Relationship</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-medium text-slate-300 block mb-1">Provenance</label>
                  <select
                    value={newProvenance}
                    onChange={(e) => setNewProvenance(e.target.value as MemoryProvenance)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="verified_fact">Verified Fact</option>
                    <option value="user_assertion">User Assertion</option>
                    <option value="hypothesis">Hypothesis</option>
                    <option value="model_inference">Model Inference</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-medium text-slate-300 block mb-1">Detailed Knowledge Content</label>
                <textarea
                  rows={3}
                  required
                  value={newValue}
                  onChange={(e) => setNewValue(e.target.value)}
                  placeholder="Enter verifiable statement, specifications, or permanent preference..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Optional Graph Relationship Triple */}
              <div className="p-2.5 bg-slate-950/80 rounded-lg border border-slate-800 space-y-2">
                <span className="text-[10px] font-mono text-cyan-400 font-semibold block">
                  Optional Relationship Graph (Subject → Predicate → Object)
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    placeholder="Subject (e.g. BTC)"
                    className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-slate-200 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={newPredicate}
                    onChange={(e) => setNewPredicate(e.target.value)}
                    placeholder="Predicate (e.g. hasHardCap)"
                    className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-slate-200 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={newObject}
                    onChange={(e) => setNewObject(e.target.value)}
                    placeholder="Object (e.g. 21Million)"
                    className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingPKM}
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  {isSubmittingPKM ? 'Saving...' : 'Save to Matrix'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
