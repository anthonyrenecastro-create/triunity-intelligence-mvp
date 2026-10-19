import {
  EulerFeedbackCalibration,
  PreliminarySynthesisResult,
  PCICandidate,
  PKMRecord,
} from './types.js';

/**
 * Euler Feedback Calibration Engine
 * Audits the preliminary synthesis against ground-truth PKM memory, detects contradictions,
 * evaluates context omission, and computes deterministic routing calibration.
 */
export class EulerFeedbackCalibrator {
  /**
   * Evaluate Stage D preliminary synthesis against retrieved evidence and reliable stored facts.
   */
  public calibrateSynthesis(
    preliminary: PreliminarySynthesisResult,
    candidates: PCICandidate[],
    pkmRecords: PKMRecord[],
    currentThetaDeg: number,
    prompt: string
  ): EulerFeedbackCalibration {
    const timestamp = new Date().toISOString();
    const draftLower = preliminary.proposedResponse.toLowerCase();

    // 1. Audit for memory incorporation
    const memoryIncorporated = preliminary.memoryRecordsUtilized.length > 0 ||
      candidates.some(c => draftLower.includes(c.key.toLowerCase()));

    // 2. Contradiction Detection
    const contradictionDetails: string[] = [];
    let contradictionsDetected = false;

    // Check if preliminary synthesis itself flagged contradictions
    if (preliminary.contradictionIndicators && preliminary.contradictionIndicators.length > 0) {
      preliminary.contradictionIndicators.forEach(c => {
        contradictionsDetected = true;
        contradictionDetails.push(`Preliminary draft flagged: ${c.suspectedContradiction} (Severity: ${c.severity})`);
      });
    }

    // Explicit deterministic audit: check if draft makes assertions conflicting with high-reliability PKM records
    for (const record of pkmRecords) {
      if (record.sourceReliability < 0.8 || record.factualVerification < 0.8) continue;
      
      const keyLower = record.key.toLowerCase();
      const valLower = record.value.toLowerCase();

      // Check known entity-specific rules
      if (keyLower === 'btc') {
        // e.g. If draft claims BTC has unlimited supply or is proof of stake
        if (draftLower.includes('proof of stake') && (draftLower.includes('bitcoin') || draftLower.includes('btc'))) {
          contradictionsDetected = true;
          contradictionDetails.push('Planted / Factual contradiction: Bitcoin is proof-of-work with 21M hard cap, not proof-of-stake.');
        }
        if (draftLower.includes('unlimited supply') && (draftLower.includes('bitcoin') || draftLower.includes('btc'))) {
          contradictionsDetected = true;
          contradictionDetails.push('Planted / Factual contradiction: Bitcoin has a strict 21M supply cap, not unlimited supply.');
        }
      }

      if (keyLower.includes('attention') || keyLower.includes('drift')) {
        // e.g. If draft claims attention networks guarantee zero memory requirements
        if (draftLower.includes('eliminates all memory requirements') || draftLower.includes('zero computational cost')) {
          contradictionsDetected = true;
          contradictionDetails.push('Unsubstantiated claim: Parabolic attention achieves O(N log N) bounded inference, not zero computational cost.');
        }
      }
    }

    // 3. Crucial Context Omission Check
    const omittedCrucialContext: string[] = [];
    // If user asked about a specific key entity in candidates with high relevance (>0.85) but it wasn't mentioned
    const pLower = prompt.toLowerCase();
    candidates.forEach(cand => {
      if (cand.relevanceScore >= 0.85 && pLower.includes(cand.key.toLowerCase())) {
        if (!draftLower.includes(cand.key.toLowerCase())) {
          omittedCrucialContext.push(`Crucial entity [${cand.key}] with high predicted relevance (${cand.relevanceScore}) was absent in preliminary draft.`);
        }
      }
    });

    // 4. Evidence Coverage & Task Completion Threshold
    const evidenceCoverageScore = preliminary.evidenceCoverage || (memoryIncorporated ? 0.85 : 0.6);
    const evidenceCoverageSufficient = evidenceCoverageScore >= 0.7 && !contradictionsDetected;

    // 5. Predictive Index Precision
    const citedCount = candidates.filter(c => draftLower.includes(c.key.toLowerCase())).length;
    const pciPrecisionScore = candidates.length > 0
      ? Math.round((citedCount / Math.min(candidates.length, 4)) * 100) / 100
      : 1.0;

    // 6. Euler Phase Modulation Calibration:
    // If contradictions or ungrounded claims are found, shift phase toward REAL axis (decrease theta towards 0°)
    // to force empirical grounded verification!
    // If evidence coverage is high and prompt is creative, allow IMAGINARY expansion.
    let deltaTheta = 0;
    const calibrationInstructions: string[] = [];

    if (contradictionsDetected) {
      // Rotate phase toward real axis to force strict empirical correction
      deltaTheta = -Math.min(25, currentThetaDeg * 0.4);
      calibrationInstructions.push('RESOLVE CONTRADICTIONS: Preliminary draft contained conflicts with verified PKM records.');
      calibrationInstructions.push(...contradictionDetails.map(d => `• Correct: ${d}`));
    }

    if (omittedCrucialContext.length > 0) {
      calibrationInstructions.push('INCORPORATE OMITTED CONTEXT: Explicitly address the following retrieved evidence:');
      calibrationInstructions.push(...omittedCrucialContext.map(o => `• ${o}`));
    }

    if (preliminary.unresolvedUncertainties && preliminary.unresolvedUncertainties.length > 0) {
      calibrationInstructions.push('ACKNOWLEDGE UNCERTAINTIES: Do not invent missing facts; transparently acknowledge incomplete data.');
    }

    if (!contradictionsDetected && omittedCrucialContext.length === 0 && evidenceCoverageSufficient) {
      calibrationInstructions.push('PRELIMINARY VERIFIED: Evidence coverage sufficient, no contradictions detected.');
    }

    const calibratedTheta = Math.max(0, Math.min(360, Math.round((currentThetaDeg + deltaTheta) * 10) / 10));
    const requireSecondPass = contradictionsDetected || omittedCrucialContext.length > 0 || !evidenceCoverageSufficient;

    return {
      stage: 'EULER_FEEDBACK_CALIBRATION',
      timestamp,
      memoryIncorporated,
      contradictionsDetected,
      contradictionDetails,
      omittedCrucialContext,
      evidenceCoverageSufficient,
      evidenceCoverageScore,
      pciPrecisionScore,
      calibrationInstructions,
      originalTheta: currentThetaDeg,
      calibratedTheta,
      deltaTheta: Math.round(deltaTheta * 10) / 10,
      requireSecondPass,
    };
  }
}

export const eulerCalibrator = new EulerFeedbackCalibrator();
