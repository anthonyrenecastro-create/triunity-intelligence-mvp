import {
  MCALState,
  PCICandidate,
  PKMRecord,
  ACRRecord,
  RCLEpisode,
} from './types.js';

/**
 * Predictive Context Index (PCI)
 * Anticipates and ranks historical, factual, and episodic context candidates
 * using hybrid retrieval (semantic text scoring, entity graph matching, and provenance reliability).
 */
export class PredictiveContextIndex {
  /**
   * Search and predict candidate memory records relevant to the prompt and Euler state.
   */
  public predictContext(
    query: string,
    mcalState: MCALState,
    eulerThetaDeg: number,
    limit: number = 8
  ): {
    candidates: PCICandidate[];
    queryTokens: string[];
    retrievalLatencyMs: number;
  } {
    const startTime = Date.now();
    const qNormalized = query.toLowerCase();
    const queryTokens = this.tokenize(qNormalized);

    const candidates: PCICandidate[] = [];

    // 1. Evaluate PKM (Persistent Knowledge Matrix)
    for (const record of mcalState.pkm) {
      if (record.status === 'disputed' || record.status === 'contradicted') {
        if (!qNormalized.includes('contradict') && !qNormalized.includes('dispute')) {
          continue;
        }
      }

      const score = this.calculatePKMScore(record, queryTokens, qNormalized, eulerThetaDeg);
      if (score.relevanceScore >= 0.2) {
        candidates.push({
          source: 'PKM',
          recordId: record.id,
          key: record.key,
          content: `${record.key}: ${record.value}${record.relationPredicate ? ` [Relationship: ${record.relationSubject} ${record.relationPredicate} ${record.relationObject}]` : ''}`,
          relevanceScore: score.relevanceScore,
          sourceReliability: record.sourceReliability,
          factualVerification: record.factualVerification,
          provenance: record.provenance,
          reason: score.reason,
          status: record.status,
        });
      }
    }

    // 2. Evaluate RCL (Recursive Context Ledger - Episodic History)
    for (const episode of mcalState.rcl) {
      const score = this.calculateRCLEpisodeScore(episode, queryTokens, qNormalized);
      if (score.relevanceScore >= 0.3) {
        candidates.push({
          source: 'RCL',
          recordId: episode.id,
          key: `Episode ${episode.id}`,
          content: `Historical Episode [${new Date(episode.timestamp).toLocaleTimeString()}]: ${episode.summary} (Key decisions: ${episode.keyDecisions.join('; ')})`,
          relevanceScore: score.relevanceScore,
          sourceReliability: 0.9,
          factualVerification: 0.88,
          provenance: 'verified_fact',
          reason: score.reason,
          status: 'active',
        });
      }
    }

    // 3. Evaluate ACR (Active Cognitive Register - Recent Working Context)
    // Only search ACR entries that are not the immediate last turn to provide historical continuity
    if (mcalState.acr.length > 2) {
      for (const acr of mcalState.acr.slice(0, -2)) {
        const score = this.calculateACRScore(acr, queryTokens);
        if (score.relevanceScore >= 0.35) {
          candidates.push({
            source: 'ACR',
            recordId: acr.id,
            key: `Working Context (${acr.role})`,
            content: `Prior Turn [${acr.role}]: ${acr.content.slice(0, 150)}...`,
            relevanceScore: score.relevanceScore,
            sourceReliability: 0.95,
            factualVerification: 0.9,
            provenance: 'user_assertion',
            reason: score.reason,
            status: 'active',
          });
        }
      }
    }

    // Sort descending by composite predicted utility:
    // utility = relevance * 0.6 + sourceReliability * 0.25 + factualVerification * 0.15
    candidates.sort((a, b) => {
      const utilityA = a.relevanceScore * 0.6 + a.sourceReliability * 0.25 + a.factualVerification * 0.15;
      const utilityB = b.relevanceScore * 0.6 + b.sourceReliability * 0.25 + b.factualVerification * 0.15;
      return utilityB - utilityA;
    });

    const rankedCandidates = candidates.slice(0, limit);
    const retrievalLatencyMs = Math.max(1, Date.now() - startTime);

    return {
      candidates: rankedCandidates,
      queryTokens,
      retrievalLatencyMs,
    };
  }

  private calculatePKMScore(
    record: PKMRecord,
    queryTokens: string[],
    rawQuery: string,
    eulerThetaDeg: number
  ): { relevanceScore: number; reason: string } {
    let score = 0;
    const reasons: string[] = [];

    const keyLower = record.key.toLowerCase();
    const valLower = record.value.toLowerCase();
    const keyTokens = this.tokenize(keyLower);
    const valTokens = this.tokenize(valLower);

    // Exact phrase match in key or common entity aliases
    const aliases: Record<string, string[]> = {
      'btc': ['bitcoin', 'crypto'],
      'nvda': ['nvidia', 'gpu', 'geforce'],
      'fed policy benchmark': ['fed', 'interest rate', 'rates', 'yield'],
      'attention mechanisms': ['attention', 'transformer', 'neural', 'drift'],
    };

    const recordAliases = aliases[keyLower] || [];
    const matchedAlias = recordAliases.find(a => rawQuery.includes(a));

    if (rawQuery.includes(keyLower) || keyLower.includes(rawQuery) || matchedAlias) {
      score += 0.55;
      reasons.push(matchedAlias ? `entity alias [${matchedAlias}] match` : 'key match');
    }

    // Token overlap in key
    const keyOverlap = queryTokens.filter(t => keyTokens.includes(t) || keyLower.includes(t)).length;
    if (keyOverlap > 0) {
      score += Math.min(0.4, keyOverlap * 0.2);
      reasons.push(`${keyOverlap} key tokens matched`);
    }

    // Token overlap in value
    const valOverlap = queryTokens.filter(t => valTokens.includes(t) || valLower.includes(t)).length;
    if (valOverlap > 0) {
      score += Math.min(0.4, valOverlap * 0.18);
      reasons.push(`${valOverlap} content tokens matched`);
    }

    // Entity relationship graph match
    if (record.relationSubject && rawQuery.includes(record.relationSubject.toLowerCase())) {
      score += 0.25;
      reasons.push(`relationship subject [${record.relationSubject}] match`);
    }
    if (record.relationObject && rawQuery.includes(record.relationObject.toLowerCase())) {
      score += 0.25;
      reasons.push(`relationship object [${record.relationObject}] match`);
    }

    // Modulate by Euler governor phase alignment:
    // If Euler phase is real-heavy (low theta), market/fact/ticker categories get an empirical boost
    if (eulerThetaDeg < 30 && (record.category === 'market' || record.category === 'entity')) {
      score *= 1.15;
      reasons.push('Euler empirical focus boost');
    } else if (eulerThetaDeg > 60 && (record.category === 'academic' || record.category === 'preference')) {
      score *= 1.15;
      reasons.push('Euler abstract/intent boost');
    }

    // Access frequency prior (decayed dampening)
    if (record.accessCount > 5) {
      score += Math.min(0.08, Math.log10(record.accessCount) * 0.04);
    }

    const normalizedScore = Math.min(0.99, Math.round(score * 100) / 100);
    return {
      relevanceScore: normalizedScore,
      reason: reasons.join(', ') || 'semantic contextual prior',
    };
  }

  private calculateRCLEpisodeScore(
    episode: RCLEpisode,
    queryTokens: string[],
    rawQuery: string
  ): { relevanceScore: number; reason: string } {
    let score = 0;
    const text = (episode.summary + ' ' + episode.keyDecisions.join(' ')).toLowerCase();
    const episodeTokens = this.tokenize(text);

    const overlap = queryTokens.filter(t => episodeTokens.includes(t)).length;
    if (overlap > 0) {
      score += Math.min(0.6, overlap * 0.12);
    }

    // Recency decay factor (newer episodes score higher)
    const ageHours = (Date.now() - new Date(episode.timestamp).getTime()) / (1000 * 3600);
    const recencyFactor = Math.max(0.7, 1 - ageHours * 0.02);
    score *= recencyFactor;

    const normalized = Math.min(0.95, Math.round(score * 100) / 100);
    return {
      relevanceScore: normalized,
      reason: `${overlap} episodic tokens matched (recency: ${(recencyFactor * 100).toFixed(0)}%)`,
    };
  }

  private calculateACRScore(
    acr: ACRRecord,
    queryTokens: string[]
  ): { relevanceScore: number; reason: string } {
    const text = acr.content.toLowerCase();
    const acrTokens = this.tokenize(text);
    const overlap = queryTokens.filter(t => acrTokens.includes(t)).length;
    const score = Math.min(0.85, Math.round((overlap * 0.14) * 100) / 100);

    return {
      relevanceScore: score,
      reason: `${overlap} prior turn token matches`,
    };
  }

  private tokenize(text: string): string[] {
    return text
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .map(t => t.trim())
      .filter(t => t.length > 2 && !STOP_WORDS.has(t));
  }
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'have', 'what', 'when',
  'where', 'which', 'who', 'how', 'why', 'are', 'was', 'were', 'will', 'been',
  'can', 'could', 'should', 'would', 'about', 'some', 'any', 'into', 'over'
]);

export const predictiveIndex = new PredictiveContextIndex();
