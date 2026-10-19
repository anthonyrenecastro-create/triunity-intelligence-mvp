export interface EulerState {
  thetaDeg: number;
  thetaRad: number;
  cosTheta: number;
  sinTheta: number;
  mode: 'auto' | 'manual';
  equation: string;
}

export interface ParabolaParams {
  h: number;
  k: number;
  p: number; // focal parameter
}

export interface FinanceFeedItem {
  symbol: string;
  price: number;
  change24h: number;
  volume: string;
  status: string;
}

export interface NewsFeedItem {
  id: string;
  headline: string;
  region: string;
  sector: string;
  impact: 'High' | 'Medium' | 'Low';
  time: string;
}

export interface SportsFeedItem {
  id: string;
  event: string;
  score: string;
  prediction: string;
  momentum: string;
  status: string;
}

export interface AcademicFeedItem {
  id: string;
  title: string;
  field: string;
  arxiv: string;
  keyFinding: string;
}

export interface ShoppingFeedItem {
  id: string;
  item: string;
  amazonPrice: number;
  bestBuyPrice: number;
  bhPrice: number;
  sentiment: string;
  valueScore: number;
}

export interface FeedsData {
  finance: FinanceFeedItem[];
  news: NewsFeedItem[];
  sports: SportsFeedItem[];
  academic: AcademicFeedItem[];
  shopping: ShoppingFeedItem[];
}

// ==========================================
// MCAL (Memory Calibration Active Ledger) v1.0
// ==========================================

export type MemoryProvenance = 
  | 'verified_fact' 
  | 'user_assertion' 
  | 'hypothesis' 
  | 'model_inference';

export type PKMCategory = 
  | 'fact' 
  | 'entity' 
  | 'preference' 
  | 'relationship' 
  | 'market' 
  | 'academic';

export type RecordStatus = 'active' | 'superseded' | 'disputed' | 'contradicted';

/**
 * Persistent Knowledge Matrix (PKM) Record
 * Formerly L3
 */
export interface PKMRecord {
  id: string;
  category: PKMCategory;
  key: string;
  value: string;
  relationSubject?: string;
  relationPredicate?: string;
  relationObject?: string;
  retrievalRelevance: number;   // 0.0 - 1.0
  sourceReliability: number;    // 0.0 - 1.0
  factualVerification: number;  // 0.0 - 1.0
  provenance: MemoryProvenance;
  status: RecordStatus;
  contradictionNotes?: string;
  lastVerifiedAt: string;
  createdAt: string;
  accessCount: number;
}

// Backward compatibility alias for legacy components
export type L3Fact = PKMRecord;

/**
 * Active Cognitive Register (ACR) Record
 * Formerly L1
 */
export interface ACRRecord {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  estimatedTokens?: number;
  taskObjectives?: string[];
  activeEntities?: string[];
  eulerPhase?: {
    theta: number;
    realWeight: number;
    imagWeight: number;
  };
  telemetry?: MessageTelemetry;
}

// Backward compatibility alias for legacy components
export type L1Message = ACRRecord;

/**
 * Recursive Context Ledger (RCL) Record
 * Formerly L2
 */
export interface RCLEpisode {
  id: string;
  timestamp: string;
  sourceMessageRange: {
    startId: string;
    endId: string;
    messageCount: number;
  };
  summary: string;
  keyDecisions: string[];
  unresolvedQuestions: string[];
  feedDeltas: string[];
  compressionRatio: number;
  reintroducedCount: number;
}

// Backward compatibility alias for legacy components
export interface L2Summary {
  id: string;
  timestamp: string;
  summary: string;
  feedDeltas: string[];
}

export interface PCICandidate {
  source: 'ACR' | 'RCL' | 'PKM';
  recordId: string;
  key: string;
  content: string;
  relevanceScore: number;
  sourceReliability: number;
  factualVerification: number;
  provenance: MemoryProvenance;
  reason: string;
  status: RecordStatus;
}

export interface EulerFeedbackCalibration {
  stage: 'EULER_FEEDBACK_CALIBRATION';
  timestamp: string;
  memoryIncorporated: boolean;
  contradictionsDetected: boolean;
  contradictionDetails: string[];
  omittedCrucialContext: string[];
  evidenceCoverageSufficient: boolean;
  evidenceCoverageScore: number;
  pciPrecisionScore: number;
  calibrationInstructions: string[];
  originalTheta: number;
  calibratedTheta: number;
  deltaTheta: number;
  requireSecondPass: boolean;
}

export interface MCALOperationalTelemetry {
  promptIntakeMs: number;
  pciRetrievalMs: number;
  preliminarySynthesisMs: number;
  eulerCalibrationMs: number;
  finalSynthesisMs: number;
  totalPipelineMs: number;
  acrTokenUtilization: number;
  acrTokenBudget: number;
  rclCompressionEvents: number;
  pkmTotalRecords: number;
  pciCandidatesPredicted: number;
  pciMemoriesCited: number;
  pciPrecision: number;
  pciOmissionRate: number;
  preliminaryDraftTokens: number;
  finalDraftTokens: number;
  preliminaryToFinalRevisionDiff: {
    hadRevisions: boolean;
    contradictionsResolved: number;
    addedContextCount: number;
    summary: string;
  };
  eulerCalibrationEvent: EulerFeedbackCalibration;
  modelUsed: string;
}

export interface MessageTelemetry {
  mcalTelemetry?: MCALOperationalTelemetry;
  eulerGovernor: {
    phaseDeg: number;
    originalPhaseDeg?: number;
    deltaTheta?: number;
    cosTheta: number;
    sinTheta: number;
    phaseMode: 'auto' | 'manual' | 'auto_calibrated';
    equation: string;
  };
  parabolicBridge: {
    h: number;
    k: number;
    p: number;
    verticalFocalPoint: { x: number; y: number };
    verticalEquation: string;
    horizontalFocalPoint: { x: number; y: number };
    horizontalEquation: string;
    ingestedFeedCounts: {
      vertical: number;
      horizontal: number;
    };
  };
  mcal?: {
    acrTokenUtilization: number;
    acrTokenBudget: number;
    rclCompressionEvents: number;
    pkmTotalRecords: number;
    pciCandidates: PCICandidate[];
    calibrationEvent: EulerFeedbackCalibration;
    revisionDiff: {
      hadRevisions: boolean;
      contradictionsResolved: number;
      addedContextCount: number;
      summary: string;
    };
  };
  chatSorter?: {
    preGenCheck: {
      timestamp: string;
      eulerAlignment: {
        theta: string;
        realBias: string;
        imagBias: string;
      };
      verticalFocusTarget: { x: number; y: number };
      horizontalFocusTarget: { x: number; y: number };
      retrievedL3FactCount: number;
      retrievedFacts: any[];
      l1BufferContextLength: number;
      preCheckStatus: string;
    };
    l1BufferSize: number;
    l2SummaryCount: number;
    l3FactCount: number;
  };
}
