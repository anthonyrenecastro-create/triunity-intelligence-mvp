import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  MCALState,
  ACRRecord,
  RCLEpisode,
  PKMRecord,
  MCALOperationalTelemetry,
} from './types.js';

// import.meta.url is unavailable when bundled as CJS (e.g. Vercel serverless
// functions); fall back to the working directory instead of throwing here at
// import time, which would fail the function invocation. Disk writes are
// already best-effort (see ensureDataDir/persistToDisk), so a fallback dir is safe.
const __filename = (() => {
  try {
    return fileURLToPath(import.meta.url);
  } catch {
    return '';
  }
})();
const __dirname = __filename ? path.dirname(__filename) : process.cwd();
const DATA_DIR = path.resolve(__dirname, '../../data');
const STORE_PATH = path.join(DATA_DIR, 'mcal_store.json');

const INITIAL_PKM_BASELINE: PKMRecord[] = [
  {
    id: 'pkm-1',
    category: 'entity',
    key: 'BTC',
    value: 'Bitcoin: Benchmark proof-of-work decentralized asset with strict 21M supply cap.',
    relationSubject: 'BTC',
    relationPredicate: 'isStoreOfValue',
    relationObject: 'CryptoEconomy',
    retrievalRelevance: 0.95,
    sourceReliability: 0.98,
    factualVerification: 0.99,
    provenance: 'verified_fact',
    status: 'active',
    lastVerifiedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    accessCount: 12,
  },
  {
    id: 'pkm-2',
    category: 'entity',
    key: 'NVDA',
    value: 'NVIDIA: Dominant enterprise AI accelerated compute, GPU architecture, and CUDA ecosystem vendor.',
    relationSubject: 'NVDA',
    relationPredicate: 'dominatesMarket',
    relationObject: 'AI_Hardware',
    retrievalRelevance: 0.92,
    sourceReliability: 0.96,
    factualVerification: 0.98,
    provenance: 'verified_fact',
    status: 'active',
    lastVerifiedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    accessCount: 9,
  },
  {
    id: 'pkm-3',
    category: 'academic',
    key: 'Attention Mechanisms',
    value: 'Vaswani et al. scaled dot-product attention; modern continuous attention networks utilize parabolic focal collimation to reduce hallucination.',
    relationSubject: 'ContinuousAttention',
    relationPredicate: 'reducesDrift',
    relationObject: 'LLM_Hallucination',
    retrievalRelevance: 0.88,
    sourceReliability: 0.95,
    factualVerification: 0.94,
    provenance: 'verified_fact',
    status: 'active',
    lastVerifiedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    accessCount: 6,
  },
  {
    id: 'pkm-4',
    category: 'market',
    key: 'Fed Policy Benchmark',
    value: 'Federal Reserve rate expectations benchmarked near 4.25%-4.50%, influencing tech valuations and debt yields.',
    relationSubject: 'FedInterestRate',
    relationPredicate: 'impacts',
    relationObject: '10Y_TreasuryYield',
    retrievalRelevance: 0.85,
    sourceReliability: 0.92,
    factualVerification: 0.91,
    provenance: 'verified_fact',
    status: 'active',
    lastVerifiedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    accessCount: 5,
  },
  {
    id: 'pkm-5',
    category: 'preference',
    key: 'Triunity Operational Stance',
    value: 'Conversational persona augmented by backend Euler Governor e^{ix}=cos(x)+i*sin(x), Dual Parabolic Optics, and MCAL active calibration.',
    retrievalRelevance: 0.99,
    sourceReliability: 0.99,
    factualVerification: 0.99,
    provenance: 'verified_fact',
    status: 'active',
    lastVerifiedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    accessCount: 15,
  },
];

const INITIAL_RCL_BASELINE: RCLEpisode[] = [
  {
    id: 'rcl-init-0',
    timestamp: new Date().toISOString(),
    sourceMessageRange: {
      startId: 'genesis-0',
      endId: 'genesis-1',
      messageCount: 2,
    },
    summary: 'System initialized MCAL active ledger. Calibrated baseline epistemics and continuous feed synchronization.',
    keyDecisions: [
      'Activated Euler Identity phase governor',
      'Established dual parabolic macro and lateral collimation targets',
    ],
    unresolvedQuestions: [],
    feedDeltas: ['Synchronized initial baseline across Finance, News, Sports, Academic, Shopping feeds.'],
    compressionRatio: 0.2,
    reintroducedCount: 0,
  },
];

export class MCALStorage {
  private state: MCALState;

  constructor() {
    this.ensureDataDir();
    this.state = this.loadFromDisk();
  }

  private ensureDataDir() {
    // Vercel serverless functions have a read-only filesystem (except /tmp):
    // degrade to in-memory state instead of crashing at import time.
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
    } catch (err) {
      console.warn('[MCALStorage] Warning: data dir not writable, using in-memory state:', (err as Error).message);
    }
  }

  private loadFromDisk(): MCALState {
    try {
      if (fs.existsSync(STORE_PATH)) {
        const raw = fs.readFileSync(STORE_PATH, 'utf-8');
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.pkm) && Array.isArray(parsed.acr)) {
          return parsed;
        }
      }
    } catch (err) {
      console.warn('[MCALStorage] Warning: Failed to parse store from disk, seeding baseline:', err);
    }

    const baselineState: MCALState = {
      acr: [],
      rcl: [...INITIAL_RCL_BASELINE],
      pkm: [...INITIAL_PKM_BASELINE],
      pciStats: {
        totalSearches: 0,
        averagePrecision: 0.92,
        lastEvaluationAt: new Date().toISOString(),
      },
    };
    this.persistToDisk(baselineState);
    return baselineState;
  }

  private persistToDisk(state: MCALState): void {
    try {
      this.ensureDataDir();
      const tmpPath = `${STORE_PATH}.tmp`;
      fs.writeFileSync(tmpPath, JSON.stringify(state, null, 2), 'utf-8');
      fs.renameSync(tmpPath, STORE_PATH);
    } catch (err) {
      console.error('[MCALStorage] Error persisting MCAL state to disk:', err);
    }
  }

  public getState(): MCALState {
    return this.state;
  }

  public saveState(partial: Partial<MCALState>): MCALState {
    this.state = {
      ...this.state,
      ...partial,
    };
    this.persistToDisk(this.state);
    return this.state;
  }

  // --- ACR Operations ---
  public getACR(): ACRRecord[] {
    return this.state.acr;
  }

  public appendACR(record: Omit<ACRRecord, 'id' | 'estimatedTokens'>): ACRRecord {
    // 1 token approx 4 characters for English text
    const estimatedTokens = Math.max(1, Math.ceil(record.content.length / 4));
    const newRecord: ACRRecord = {
      ...record,
      id: `acr-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      estimatedTokens,
    };

    const newAcr = [...this.state.acr, newRecord];
    this.state.acr = newAcr;
    this.persistToDisk(this.state);
    return newRecord;
  }

  public compressOldestACRExchanges(keepTokenBudget: number = 3000): RCLEpisode | null {
    let currentTokens = this.state.acr.reduce((acc, r) => acc + r.estimatedTokens, 0);
    if (currentTokens <= keepTokenBudget || this.state.acr.length < 6) {
      return null;
    }

    // Identify exchanges to compress into RCL (take the oldest 4 messages)
    const toCompressCount = Math.min(4, this.state.acr.length - 2);
    const toCompress = this.state.acr.slice(0, toCompressCount);
    const remainingAcr = this.state.acr.slice(toCompressCount);

    const startId = toCompress[0].id;
    const endId = toCompress[toCompress.length - 1].id;
    const uncompressedTokens = toCompress.reduce((acc, r) => acc + r.estimatedTokens, 0);

    const summaries = toCompress.map(r => `[${r.role.toUpperCase()}]: ${r.content.slice(0, 100)}...`).join(' | ');
    const episodeSummary = `Compressed exchange of ${toCompress.length} turns: ${summaries}`;
    const compressedTokens = Math.ceil(episodeSummary.length / 4);
    const compressionRatio = Math.round((compressedTokens / uncompressedTokens) * 100) / 100;

    const episode: RCLEpisode = {
      id: `rcl-${Date.now()}`,
      timestamp: new Date().toISOString(),
      sourceMessageRange: {
        startId,
        endId,
        messageCount: toCompress.length,
      },
      summary: episodeSummary,
      keyDecisions: ['Displaced working dialogue compressed into episodic history to maintain token budget.'],
      unresolvedQuestions: [],
      feedDeltas: [`Token reclamation: ${uncompressedTokens} -> ${compressedTokens} tokens (ratio: ${compressionRatio})`],
      compressionRatio,
      reintroducedCount: 0,
    };

    this.state.acr = remainingAcr;
    this.state.rcl = [episode, ...this.state.rcl].slice(0, 30);
    this.persistToDisk(this.state);
    return episode;
  }

  public clearACR(): void {
    this.state.acr = [];
    this.persistToDisk(this.state);
  }

  // --- RCL Operations ---
  public getRCL(): RCLEpisode[] {
    return this.state.rcl;
  }

  public addRCLEpisode(episode: RCLEpisode): void {
    this.state.rcl = [episode, ...this.state.rcl].slice(0, 40);
    this.persistToDisk(this.state);
  }

  public markRCLReintroduced(episodeId: string): void {
    this.state.rcl = this.state.rcl.map(ep => 
      ep.id === episodeId ? { ...ep, reintroducedCount: ep.reintroducedCount + 1 } : ep
    );
    this.persistToDisk(this.state);
  }

  // --- PKM Operations ---
  public getPKM(): PKMRecord[] {
    return this.state.pkm;
  }

  public addPKMRecord(record: Omit<PKMRecord, 'id' | 'createdAt' | 'accessCount'>): PKMRecord {
    const newRecord: PKMRecord = {
      ...record,
      id: `pkm-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      createdAt: new Date().toISOString(),
      accessCount: 1,
    };

    this.state.pkm = [newRecord, ...this.state.pkm];
    this.persistToDisk(this.state);
    return newRecord;
  }

  public updatePKMRecord(id: string, updates: Partial<PKMRecord>): PKMRecord | null {
    const idx = this.state.pkm.findIndex(r => r.id === id);
    if (idx === -1) return null;

    const updated = {
      ...this.state.pkm[idx],
      ...updates,
      lastVerifiedAt: new Date().toISOString(),
    };
    this.state.pkm[idx] = updated;
    this.persistToDisk(this.state);
    return updated;
  }

  public deletePKMRecord(id: string): boolean {
    const lenBefore = this.state.pkm.length;
    this.state.pkm = this.state.pkm.filter(r => r.id !== id);
    const deleted = this.state.pkm.length < lenBefore;
    if (deleted) {
      this.persistToDisk(this.state);
    }
    return deleted;
  }

  public incrementPKMAccess(ids: string[]): void {
    const set = new Set(ids);
    this.state.pkm = this.state.pkm.map(r => {
      if (set.has(r.id)) {
        return { ...r, accessCount: r.accessCount + 1 };
      }
      return r;
    });
    this.persistToDisk(this.state);
  }

  // --- Telemetry & Stats ---
  public setLatestTelemetry(telemetry: MCALOperationalTelemetry): void {
    this.state.latestTelemetry = telemetry;
    this.persistToDisk(this.state);
  }

  public updatePCIStats(precision: number): void {
    const prevSearches = this.state.pciStats.totalSearches || 0;
    const prevAvg = this.state.pciStats.averagePrecision || 0.9;
    const newAvg = (prevAvg * prevSearches + precision) / (prevSearches + 1);

    this.state.pciStats = {
      totalSearches: prevSearches + 1,
      averagePrecision: Math.round(newAvg * 100) / 100,
      lastEvaluationAt: new Date().toISOString(),
    };
    this.persistToDisk(this.state);
  }

  // Reset & Export
  public resetToBaseline(): MCALState {
    this.state = {
      acr: [],
      rcl: [...INITIAL_RCL_BASELINE],
      pkm: [...INITIAL_PKM_BASELINE],
      pciStats: {
        totalSearches: 0,
        averagePrecision: 0.92,
        lastEvaluationAt: new Date().toISOString(),
      },
    };
    this.persistToDisk(this.state);
    return this.state;
  }
}

// Global persistent storage singleton
export const mcalStorage = new MCALStorage();
