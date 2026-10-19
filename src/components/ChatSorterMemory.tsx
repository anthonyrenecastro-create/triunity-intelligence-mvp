/**
 * Backward compatibility adapter: ChatSorterMemory -> MCALMemory
 */
import React from 'react';
import { MCALMemory } from './MCALMemory';
import { L1Message, L2Summary, L3Fact, EulerState, ParabolaParams } from '../types/triunity';

interface ChatSorterMemoryProps {
  l1Buffer: L1Message[];
  l2Summaries: L2Summary[];
  l3Facts: L3Fact[];
  eulerState: EulerState;
  parabolaParams: ParabolaParams;
  onManualPreGenCheck?: (query: string) => Promise<any>;
}

export const ChatSorterMemory: React.FC<ChatSorterMemoryProps> = ({
  l1Buffer,
  l2Summaries,
  l3Facts,
  eulerState,
  parabolaParams,
}) => {
  return (
    <MCALMemory
      acr={l1Buffer}
      rcl={l2Summaries.map((s, idx) => ({
        id: s.id,
        timestamp: s.timestamp,
        sourceMessageRange: { startId: `l1-${idx}`, endId: `l1-${idx + 1}`, messageCount: 2 },
        summary: s.summary,
        keyDecisions: [],
        unresolvedQuestions: [],
        feedDeltas: s.feedDeltas || [],
        compressionRatio: 0.25,
        reintroducedCount: 0,
      }))}
      pkm={l3Facts}
      eulerState={eulerState}
      parabolaParams={parabolaParams}
    />
  );
};
