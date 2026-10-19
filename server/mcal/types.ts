/**
 * Memory Calibration Active Ledger (MCAL) v1.0 Types
 * Part of the Triunity Intelligence Model Cognitive Architecture
 */

export type MemoryProvenance = 
  | 'verified_fact'       // Grounded in verified feed or external authority
  | 'user_assertion'      // Stated by the user as preference or claim
  | 'hypothesis'          // Plausible theoretical proposal
  | 'model_inference';    // Inferred by LLM synthesis (provisional)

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
 * Durable factual knowledge, entities, relationships, and user preferences.
 */
export interface PKMRecord {
  id: string;
  category: PKMCategory;
  key: string;
  value: string;
  // Relationship graph metadata (optional)
  relationSubject?: string;
  relationPredicate?: string;
  relationObject?: string;
  // Multi-dimensional confidence calibration (separated scores)
  retrievalRelevance: number;   // 0.0 - 1.0 (contextual match)
  sourceReliability: number;    // 0.0 - 1.0 (source authority)
  factualVerification: number;  // 0.0 - 1.0 (verified ground truth)
  provenance: MemoryProvenance;
  status: RecordStatus;
  contradictionNotes?: string;
  lastVerifiedAt: string;
  createdAt: string;
  accessCount: number;
}

/**
 * Active Cognitive Register (ACR) Record
 * Immediate working context governed by token budget.
 */
export interface ACRRecord {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  estimatedTokens: number;
  taskObjectives?: string[];
  activeEntities?: string[];
  evidenceRefs?: string[];
  eulerPhase?: {
    theta: number;
    realWeight: number;
    imagWeight: number;
  };
}

/**
 * Recursive Context Ledger (RCL) Record
 * Compressed episodic summaries of older conversational exchanges.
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
  compressionRatio: number; // e.g., 0.25 = 75% compressed
  reintroducedCount: number;
}

/**
 * Predictive Context Index (PCI) Candidate
 */
export interface PCICandidate {
  source: 'ACR' | 'RCL' | 'PKM';
  recordId: string;
  key: string;
  content: string;
  relevanceScore: number;       // Normalized 0.0 - 1.0
  sourceReliability: number;
  factualVerification: number;
  provenance: MemoryProvenance;
  reason: string;
  status: RecordStatus;
}

/**
 * Preliminary Synthesis Metadata emitted by Stage D
 */
export interface PreliminarySynthesisResult {
  proposedResponse: string;
  memoryRecordsUtilized: string[];
  unresolvedUncertainties: string[];
  contradictionIndicators: Array<{
    suspectedContradiction: string;
    conflictingRecordId?: string;
    severity: 'high' | 'medium' | 'low';
  }>;
  evidenceCoverage: number; // 0.0 - 1.0
  possibleRetrievalGaps: string[];
  rawDraftTokens: number;
}

/**
 * Euler Feedback Calibration Instructions emitted by Stage E
 */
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

/**
 * Complete Synthesis Operational Telemetry
 */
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

/**
 * Full MCAL State
 */
export interface MCALState {
  acr: ACRRecord[];
  rcl: RCLEpisode[];
  pkm: PKMRecord[];
  pciStats: {
    totalSearches: number;
    averagePrecision: number;
    lastEvaluationAt: string;
  };
  latestTelemetry?: MCALOperationalTelemetry;
}
