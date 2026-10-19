/**
 * Automated Test Suite for Memory Calibration Active Ledger (MCAL) v1.0
 * Run with: tsx tests/mcal.test.ts
 */

import assert from 'assert';
import { mcalStorage } from '../server/mcal/storage';
import { predictiveIndex } from '../server/mcal/pci';
import { eulerCalibrator } from '../server/mcal/calibration';
import { mcalController } from '../server/mcal/mcalController';

let passedTests = 0;
let totalTests = 0;
const initialState = JSON.parse(JSON.stringify(mcalStorage.getState())) as ReturnType<typeof mcalStorage.getState>;

function runTest(name: string, fn: () => void | Promise<void>) {
  totalTests++;
  try {
    const res = fn();
    if (res instanceof Promise) {
      return res.then(() => {
        console.log(`  ✓ PASS: ${name}`);
        passedTests++;
      }).catch((err) => {
        console.error(`  ✗ FAIL: ${name}`);
        console.error('    Error:', err.message);
      });
    } else {
      console.log(`  ✓ PASS: ${name}`);
      passedTests++;
    }
  } catch (err: any) {
    console.error(`  ✗ FAIL: ${name}`);
    console.error('    Error:', err.message);
  }
}

async function main() {
  console.log('\n======================================================');
  console.log('🧪 RUNNING MCAL v1.0 COMPREHENSIVE AUTOMATED TEST SUITE');
  console.log('======================================================\n');

  // Test 1: Persistence and Storage Initialization
  await runTest('1. Storage Initialization & Durable State', () => {
    const state = mcalStorage.getState();
    assert.ok(state, 'MCAL state should exist');
    assert.ok(Array.isArray(state.acr), 'ACR should be an array');
    assert.ok(Array.isArray(state.rcl), 'RCL should be an array');
    assert.ok(Array.isArray(state.pkm), 'PKM should be an array');
    assert.ok(state.pkm.length >= 4, 'PKM should have baseline records initialized');

    // Check specific baseline record
    const btc = state.pkm.find(r => r.key === 'BTC');
    assert.ok(btc, 'BTC record must be in baseline PKM');
    assert.strictEqual(btc?.provenance, 'verified_fact');
    assert.ok(btc?.sourceReliability! >= 0.9, 'Source reliability score must be calibrated');
  });

  // Test 2: Predictive Context Index (PCI) Hybrid Retrieval
  await runTest('2. PCI Hybrid Retrieval & Evidence Grounding', () => {
    const query = 'What is Bitcoin and how does it compare to NVIDIA AI compute?';
    const state = mcalStorage.getState();
    const result = predictiveIndex.predictContext(query, state, 45, 5);

    assert.ok(result.candidates.length > 0, 'PCI should return ranked candidates');
    const btcCandidate = result.candidates.find(c => c.key === 'BTC');
    const nvdaCandidate = result.candidates.find(c => c.key === 'NVDA');

    assert.ok(btcCandidate, 'BTC candidate should be predicted for Bitcoin query');
    assert.ok(nvdaCandidate, 'NVDA candidate should be predicted for NVIDIA query');
    assert.ok(btcCandidate!.relevanceScore > 0.5, 'Relevance score should be strong');
    assert.strictEqual(btcCandidate!.status, 'active');
    assert.ok(result.retrievalLatencyMs >= 0, 'Retrieval latency must be measured in ms');
  });

  // Test 3: Multi-dimensional Confidence Calibration
  await runTest('3. Separated Multi-dimensional Confidence Scores in PKM', () => {
    const newRecord = mcalStorage.addPKMRecord({
      key: 'Quantum Interconnect Pilot',
      value: 'Optical interconnect achieves 800 Gbps cross-rack bandwidth.',
      category: 'academic',
      provenance: 'verified_fact',
      retrievalRelevance: 0.88,
      sourceReliability: 0.94,
      factualVerification: 0.96,
      status: 'active',
      lastVerifiedAt: new Date().toISOString(),
    });

    assert.ok(newRecord.id.startsWith('pkm-'), 'Record ID should have pkm prefix');
    assert.strictEqual(newRecord.provenance, 'verified_fact');
    assert.strictEqual(newRecord.sourceReliability, 0.94);
    assert.strictEqual(newRecord.factualVerification, 0.96);

    // Clean up
    mcalStorage.deletePKMRecord(newRecord.id);
  });

  // Test 4: Contradiction Detection in Euler Feedback Calibration
  await runTest('4. Contradiction Detection & Delta Theta Calibration', () => {
    const candidates = predictiveIndex.predictContext('Bitcoin consensus and supply', mcalStorage.getState(), 45).candidates;
    const pkm = mcalStorage.getPKM();

    // Contradictory preliminary draft asserting proof of stake and unlimited supply
    const contradictoryDraft = {
      proposedResponse: 'Bitcoin utilizes proof of stake with an unlimited supply mechanism to process transactions with zero computational cost.',
      memoryRecordsUtilized: ['pkm-1'],
      unresolvedUncertainties: [],
      contradictionIndicators: [],
      evidenceCoverage: 0.5,
      possibleRetrievalGaps: [],
      rawDraftTokens: 30,
    };

    const calibration = eulerCalibrator.calibrateSynthesis(
      contradictoryDraft,
      candidates,
      pkm,
      45,
      'Explain Bitcoin'
    );

    assert.strictEqual(calibration.contradictionsDetected, true, 'Contradiction must be flagged');
    assert.ok(calibration.contradictionDetails.length > 0, 'Details of contradiction must be present');
    assert.ok(calibration.deltaTheta < 0, 'Euler Theta must rotate toward Real axis (deltaTheta < 0) to enforce empirical rigor');
    assert.strictEqual(calibration.requireSecondPass, true, 'Second synthesis pass must be required');
    assert.ok(calibration.calibrationInstructions.some(i => i.includes('RESOLVE CONTRADICTIONS')), 'Calibration instructions must direct resolution');
  });

  // Test 5: Working Context Eviction & RCL Episodic Compression
  await runTest('5. ACR Token Budget Eviction & RCL Episodic Compression', () => {
    // Add multiple long working turns to trigger budget compression
    for (let i = 0; i < 8; i++) {
      mcalStorage.appendACR({
        role: i % 2 === 0 ? 'user' : 'assistant',
        content: `Detailed dialogue turn ${i}: Discussing macroeconomic interest rate trajectory and yield curve inversions with Federal Reserve policy implications.`.repeat(3),
        timestamp: new Date().toISOString(),
      });
    }

    const episode = mcalStorage.compressOldestACRExchanges(100);
    assert.ok(episode, 'Compression episode must be created when tokens exceed budget');
    assert.ok(episode!.summary.includes('Compressed exchange'), 'Episode summary must record compression event');
    assert.ok(episode!.compressionRatio < 1.0, 'Compression ratio should indicate size reduction');
    assert.ok(mcalStorage.getRCL().length > 0, 'RCL must contain the new episode');
  });

  // Test 6: Full 7-Stage Pipeline Execution with Planted Contradiction Verification
  await runTest('6. Full Pipeline Integration & Contradiction Resolution', async () => {
    const mockFeeds = {
      finance: [{ symbol: 'BTC/USD', price: 92450, change24h: 3.4, volume: '$40B', status: 'Bullish' }],
      news: [{ id: 'n-1', headline: 'Optical interconnect standard released', region: 'Global', sector: 'Tech', impact: 'High', time: '1m ago' }],
      sports: [],
      academic: [],
      shopping: [],
    };

    const mockCallGemini = async (prompt: string, sysInst: string) => {
      // Mock synthesis resolving the contradiction as instructed by calibration
      if (prompt.includes('EULER FEEDBACK CALIBRATION DIRECTIVES') || prompt.includes('FINAL SYNTHESIS')) {
        return 'Bitcoin operates on a proof-of-work mechanism with a strict 21 million supply limit. It maintains decentralization through cryptographic proof.';
      }
      // Preliminary draft with planted error
      return 'Bitcoin operates on proof of stake consensus with an unlimited supply model.';
    };

    const result = await mcalController.executePipeline(
      {
        prompt: 'How does Bitcoin maintain monetary scarcity?',
        simulateContradictionTest: false,
      },
      mockFeeds,
      mockCallGemini
    );

    assert.ok(result.finalResponse, 'Pipeline must return final response');
    assert.ok(result.telemetry, 'Telemetry must be populated');
    assert.strictEqual(result.telemetry.eulerCalibrationEvent.contradictionsDetected, true, 'Should detect preliminary error');
    assert.ok(result.finalResponse.includes('21 million'), 'Final response must resolve contradiction with verified fact');
    assert.ok(!result.finalResponse.includes('unlimited supply'), 'Final response must not contain corrected fallacy');
    assert.ok(result.telemetry.totalPipelineMs > 0, 'Total latency must be tracked');
  });

  // Test 7: Failure Handling / Graceful Degradation
  await runTest('7. Graceful Degradation on Novel or Empty Knowledge Query', async () => {
    const mockFeeds = { finance: [], news: [], sports: [], academic: [], shopping: [] };
    const mockCallGemini = async () => null; // Simulate Gemini offline / network timeout

    const result = await mcalController.executePipeline(
      { prompt: 'Tell me about an unknown topic with zero priors' },
      mockFeeds,
      mockCallGemini
    );

    assert.ok(result.finalResponse, 'System must produce valid synthetic fallback response');
    assert.ok(result.telemetry, 'Telemetry must be tracked even on fallback');
    assert.strictEqual(result.usedLiveGemini, false, 'Should gracefully record fallback model');
  });

  console.log('\n======================================================');
  console.log(`🏁 TEST RESULTS: ${passedTests} / ${totalTests} TESTS PASSED`);
  console.log('======================================================\n');

  if (passedTests !== totalTests) {
    process.exitCode = 1;
  }
}

main().finally(() => {
  mcalStorage.saveState(initialState);
}).catch(err => {
  console.error('Fatal test runner error:', err);
  process.exit(1);
});
