import React, { useState, useRef, useEffect } from 'react';
import { L1Message, EulerState, ParabolaParams } from '../types/triunity';
import {
  Send,
  Sparkles,
  Bot,
  User,
  ChevronDown,
  ChevronUp,
  Cpu,
  Compass,
  Target,
  Database,
  ArrowRight,
  ShieldCheck,
  Zap,
  TrendingUp,
  ShoppingBag,
  BookOpen,
  Trophy,
} from 'lucide-react';

interface TriunityChatProps {
  messages: L1Message[];
  onSendMessage: (text: string) => Promise<void>;
  isLoading: boolean;
  eulerState: EulerState;
  parabolaParams: ParabolaParams;
  hasGeminiKey: boolean;
}

export const TriunityChat: React.FC<TriunityChatProps> = ({
  messages,
  onSendMessage,
  isLoading,
  eulerState,
  parabolaParams,
  hasGeminiKey,
}) => {
  const [inputText, setInputText] = useState('');
  const [openTelemetryId, setOpenTelemetryId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    const text = inputText;
    setInputText('');
    await onSendMessage(text);
  };

  const conversationalStarters = [
    {
      title: 'Market & Macro Intelligence',
      prompt: 'What are the biggest moves across Bitcoin, tech equities, and macro bond yields today?',
      icon: <TrendingUp className="w-4 h-4 text-emerald-400" />,
      tag: 'Finance & News',
    },
    {
      title: 'Smart Tech Buying Strategy',
      prompt: 'Can you compare the top OLED curved monitors on pricing spreads and overall sentiment?',
      icon: <ShoppingBag className="w-4 h-4 text-amber-400" />,
      tag: 'Shopping Intelligence',
    },
    {
      title: 'Theoretical Research Synthesis',
      prompt: 'How do continuous parabolic attention networks prevent cognitive memory drift?',
      icon: <BookOpen className="w-4 h-4 text-purple-400" />,
      tag: 'Academic Synthesis',
    },
    {
      title: 'Live Sports Momentum',
      prompt: 'What is the current match momentum and win probability for the Champions League fixture?',
      icon: <Trophy className="w-4 h-4 text-cyan-400" />,
      tag: 'Sports Analytics',
    },
  ];

  // Helper to format clean, conversational markdown
  const renderConversationalContent = (content: string) => {
    const lines = content.split('\n');
    return (
      <div className="space-y-2.5 text-sm leading-relaxed text-slate-200">
        {lines.map((line, i) => {
          if (line.startsWith('### ') || line.startsWith('## ')) {
            return (
              <h3 key={i} className="text-sm font-bold text-cyan-300 mt-2 mb-1">
                {line.replace(/^#{2,3}\s+/, '')}
              </h3>
            );
          }
          if (line.startsWith('#### ')) {
            return (
              <h4 key={i} className="text-xs font-semibold text-emerald-400 mt-1.5 mb-0.5">
                {line.replace('#### ', '')}
              </h4>
            );
          }
          if (line.startsWith('* ') || line.startsWith('- ')) {
            return (
              <div key={i} className="flex items-start gap-2 pl-2">
                <span className="text-cyan-400 font-bold mt-1 text-xs">•</span>
                <span className="flex-1">{formatInline(line.replace(/^(\*|-)\s+/, ''))}</span>
              </div>
            );
          }
          if (/^\d+\.\s+/.test(line)) {
            const num = line.match(/^(\d+)\.\s+/)?.[1];
            const rest = line.replace(/^\d+\.\s+/, '');
            return (
              <div key={i} className="flex items-start gap-2 pl-2">
                <span className="text-cyan-400 font-mono font-bold text-xs mt-0.5">{num}.</span>
                <span className="flex-1">{formatInline(rest)}</span>
              </div>
            );
          }
          if (line.startsWith('---')) {
            return <hr key={i} className="border-slate-800 my-2" />;
          }
          if (line.trim() === '') {
            return <div key={i} className="h-1" />;
          }
          return (
            <p key={i}>
              {formatInline(line)}
            </p>
          );
        })}
      </div>
    );
  };

  const formatInline = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g);
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={index} className="text-white font-semibold">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code key={index} className="bg-slate-900 px-1.5 py-0.5 rounded text-cyan-300 font-mono text-xs border border-slate-800">
            {part.slice(1, -1)}
          </code>
        );
      }
      return part;
    });
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800/80 rounded-2xl shadow-2xl backdrop-blur-md flex flex-col h-[700px] overflow-hidden">
      {/* Sleek Conversational Header */}
      <div className="px-5 py-3.5 bg-slate-950/70 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-cyan-500/20">
              <Bot className="w-5 h-5" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-slate-950" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-slate-100 font-display">
                Triunity Intelligence
              </h2>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-950/80 border border-cyan-500/30 text-cyan-300 font-medium">
                Augmented Conversational Engine
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Continuous multi-stream grounding • Euler Governor • Parabolic Focus
            </p>
          </div>
        </div>

        {/* Ambient Backend Governor Pill */}
        <div className="flex items-center gap-2 text-xs font-mono">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-300">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-[11px]">
              Euler Phase: <strong className="text-cyan-300">{eulerState.thetaDeg}°</strong>{' '}
              <span className="text-slate-500">({Math.round(eulerState.cosTheta * 100)}% Re / {Math.round(eulerState.sinTheta * 100)}% Im)</span>
            </span>
          </div>
        </div>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 scrollbar-thin">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto py-6">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-4 shadow-lg shadow-cyan-500/10">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <h3 className="text-base font-semibold text-slate-100 font-display">
              How can I assist your thinking today?
            </h3>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed max-w-md">
              Ask anything naturally. Behind the scenes, Euler's Identity and dual parabolic collectors focus live market, news, academic, sports, and shopping data directly into our conversation.
            </p>

            {/* Conversational starter cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full mt-6 text-left">
              {conversationalStarters.map((starter, idx) => (
                <button
                  key={idx}
                  onClick={() => onSendMessage(starter.prompt)}
                  className="p-3 bg-slate-950/60 hover:bg-slate-950 border border-slate-800/80 hover:border-cyan-500/40 rounded-xl transition-all group cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider font-mono">
                      {starter.tag}
                    </span>
                    {starter.icon}
                  </div>
                  <h4 className="text-xs font-semibold text-slate-200 group-hover:text-cyan-300 mb-1">
                    {starter.title}
                  </h4>
                  <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                    "{starter.prompt}"
                  </p>
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role !== 'user' && (
                <div className="w-8 h-8 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center text-cyan-400 shrink-0 mt-0.5 shadow-sm">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-2xl p-4 sm:p-5 transition-all ${
                  msg.role === 'user'
                    ? 'bg-cyan-600 text-white rounded-tr-sm shadow-md shadow-cyan-600/10'
                    : 'bg-slate-950/90 border border-slate-800/90 rounded-tl-sm text-slate-200 shadow-md'
                }`}
              >
                {/* Message Body */}
                {msg.role === 'user' ? (
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                ) : (
                  <div>
                    {renderConversationalContent(msg.content)}

                    {/* Subtle Backend Telemetry Inspection Toggle */}
                    {msg.telemetry && (
                      <div className="mt-3.5 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          <span>
                            Governor: <strong className="text-cyan-300">{msg.telemetry.eulerGovernor?.phaseDeg ?? 45}°</strong>
                          </span>
                          <span className="text-slate-600">•</span>
                          <span>
                            Parabolic Feeds: <strong className="text-emerald-300">
                              {(msg.telemetry.parabolicBridge?.ingestedFeedCounts?.vertical ?? 0) + (msg.telemetry.parabolicBridge?.ingestedFeedCounts?.horizontal ?? 0)}
                            </strong>
                          </span>
                          {msg.telemetry.mcalTelemetry?.eulerCalibrationEvent && (
                            <>
                              <span className="text-slate-600">•</span>
                              <span className="text-indigo-300">
                                MCAL Evidence: <strong className="text-indigo-200">
                                  {Math.round(msg.telemetry.mcalTelemetry.eulerCalibrationEvent.evidenceCoverageScore * 100)}%
                                </strong>
                              </span>
                            </>
                          )}
                        </div>

                        <button
                          onClick={() =>
                            setOpenTelemetryId(openTelemetryId === msg.id ? null : msg.id)
                          }
                          className="flex items-center gap-1 text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer ml-auto"
                        >
                          <span>{openTelemetryId === msg.id ? 'Hide Optics & MCAL' : 'View Optics & MCAL Telemetry'}</span>
                          {openTelemetryId === msg.id ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    )}

                    {/* Telemetry Details Drawer (only on demand) */}
                    {msg.telemetry && openTelemetryId === msg.id && (
                      <div className="mt-3 p-3.5 bg-slate-900/95 rounded-xl border border-indigo-500/30 font-mono text-[11px] text-slate-300 space-y-3 shadow-inner">
                        <div className="flex items-center justify-between text-xs font-semibold text-cyan-300 border-b border-slate-800 pb-2">
                          <span className="flex items-center gap-1.5">
                            <Zap className="w-3.5 h-3.5 text-amber-400" />
                            <span>Triunity & MCAL v1.0 Cognitive Routing Telemetry</span>
                          </span>
                          <span className="text-emerald-400 text-[10px] bg-emerald-950 px-2 py-0.5 rounded border border-emerald-900 font-mono">
                            {msg.telemetry.mcalTelemetry ? 'MCAL Bidirectional Verified' : 'Triunity Engine Verified'}
                          </span>
                        </div>

                        {/* Top Plane Summary */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px]">
                          {/* Euler Governor */}
                          <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                            <div className="flex items-center justify-between text-slate-400 mb-1">
                              <span className="font-semibold text-cyan-300 flex items-center gap-1">
                                <Compass className="w-3 h-3 text-cyan-400" /> Euler Governor ($e^{'{ix}'}$)
                              </span>
                              <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-300 font-mono">
                                {msg.telemetry.eulerGovernor?.phaseMode || 'auto'}
                              </span>
                            </div>
                            <span className="text-cyan-200 font-bold block">{msg.telemetry.eulerGovernor?.equation}</span>
                            <div className="text-slate-400 mt-1 space-y-0.5">
                              <div>• Real Axis ($\cos\theta$): {((msg.telemetry.eulerGovernor?.cosTheta ?? 0.707) * 100).toFixed(1)}% empirical weight</div>
                              <div>• Imag Axis ($i\sin\theta$): {((msg.telemetry.eulerGovernor?.sinTheta ?? 0.707) * 100).toFixed(1)}% intent weight</div>
                            </div>
                          </div>

                          {/* Parabolic Bridge */}
                          <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                            <div className="flex items-center justify-between text-slate-400 mb-1">
                              <span className="font-semibold text-emerald-300 flex items-center gap-1">
                                <Target className="w-3 h-3 text-emerald-400" /> Dual Parabolic Optics
                              </span>
                              <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-emerald-300 font-mono">
                                p={msg.telemetry.parabolicBridge?.p ?? 2.5}
                              </span>
                            </div>
                            <div className="text-slate-300 font-mono text-[10px] space-y-0.5">
                              <div>Vertical Focus: <span className="text-emerald-300 font-bold">({msg.telemetry.parabolicBridge?.verticalFocalPoint?.x ?? 0}, {msg.telemetry.parabolicBridge?.verticalFocalPoint?.y ?? 2.5})</span></div>
                              <div>Horizontal Focus: <span className="text-amber-300 font-bold">({msg.telemetry.parabolicBridge?.horizontalFocalPoint?.x ?? 2.5}, {msg.telemetry.parabolicBridge?.horizontalFocalPoint?.y ?? 0})</span></div>
                              <div className="text-slate-400 mt-1">
                                • Macro Ingested: {msg.telemetry.parabolicBridge?.ingestedFeedCounts?.vertical ?? 0} streams | Lateral: {msg.telemetry.parabolicBridge?.ingestedFeedCounts?.horizontal ?? 0} streams
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* MCAL Stage E: Euler Feedback Calibration */}
                        {msg.telemetry.mcalTelemetry?.eulerCalibrationEvent && (
                          <div className="bg-slate-950 p-2.5 rounded-lg border border-indigo-900/40 text-[10px] space-y-1.5">
                            <div className="flex items-center justify-between">
                              <span className="text-indigo-300 font-bold flex items-center gap-1">
                                <ShieldCheck className="w-3 h-3 text-indigo-400" />
                                Stage E: Euler Feedback Calibration
                              </span>
                              <span className="text-[9px] px-2 py-0.5 rounded bg-indigo-950 border border-indigo-800 text-indigo-200">
                                Coverage: {Math.round(msg.telemetry.mcalTelemetry.eulerCalibrationEvent.evidenceCoverageScore * 100)}%
                              </span>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[9px] pt-1">
                              <div className="bg-slate-900 p-1.5 rounded border border-slate-800">
                                <span className="text-slate-500 block">Contradictions</span>
                                <span className={msg.telemetry.mcalTelemetry.eulerCalibrationEvent.contradictionsDetected ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
                                  {msg.telemetry.mcalTelemetry.eulerCalibrationEvent.contradictionsDetected ? 'Flagged & Resolved' : 'None Detected'}
                                </span>
                              </div>
                              <div className="bg-slate-900 p-1.5 rounded border border-slate-800">
                                <span className="text-slate-500 block">Phase Modulation</span>
                                <span className="text-cyan-300 font-bold">
                                  $\Delta\theta$: {msg.telemetry.mcalTelemetry.eulerCalibrationEvent.deltaTheta > 0 ? `+${msg.telemetry.mcalTelemetry.eulerCalibrationEvent.deltaTheta}` : msg.telemetry.mcalTelemetry.eulerCalibrationEvent.deltaTheta}°
                                </span>
                              </div>
                              <div className="bg-slate-900 p-1.5 rounded border border-slate-800">
                                <span className="text-slate-500 block">PCI Precision</span>
                                <span className="text-amber-300 font-bold">
                                  {Math.round(msg.telemetry.mcalTelemetry.eulerCalibrationEvent.pciPrecisionScore * 100)}%
                                </span>
                              </div>
                              <div className="bg-slate-900 p-1.5 rounded border border-slate-800">
                                <span className="text-slate-500 block">Synthesis Passes</span>
                                <span className="text-purple-300 font-bold">
                                  {msg.telemetry.mcalTelemetry.eulerCalibrationEvent.requireSecondPass ? '2 Passes (Calibrated)' : '1 Pass (Optimal)'}
                                </span>
                              </div>
                            </div>

                            {msg.telemetry.mcalTelemetry.preliminaryToFinalRevisionDiff?.summary && (
                              <div className="text-[10px] text-slate-400 bg-slate-900/80 p-1.5 rounded border border-slate-800 mt-1">
                                <span className="text-indigo-400 font-semibold">Calibration Delta: </span>
                                {msg.telemetry.mcalTelemetry.preliminaryToFinalRevisionDiff.summary}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Retrieved MCAL Records (Stage C PCI) */}
                        {((msg.telemetry.mcal?.pciCandidates && msg.telemetry.mcal.pciCandidates.length > 0) ||
                          (msg.telemetry.chatSorter?.preGenCheck?.retrievedFacts && msg.telemetry.chatSorter.preGenCheck.retrievedFacts.length > 0)) && (
                          <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-[10px]">
                            <span className="text-cyan-300 font-bold block mb-1.5 flex items-center gap-1">
                              <Database className="w-3 h-3 text-cyan-400" />
                              Active MCAL Memory Anchors (PCI Predictive Index):
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {msg.telemetry.mcal?.pciCandidates ? (
                                msg.telemetry.mcal.pciCandidates.map((c, i) => (
                                  <span key={i} className="bg-slate-900 px-2 py-0.5 rounded border border-slate-800 text-slate-300 flex items-center gap-1">
                                    <span className="text-indigo-400 font-mono">[{c.source}]</span>
                                    <span>{c.key}</span>
                                    <strong className="text-emerald-400 font-mono">({Math.round(c.relevanceScore * 100)}%)</strong>
                                  </span>
                                ))
                              ) : (
                                msg.telemetry.chatSorter?.preGenCheck?.retrievedFacts?.map((f: any, i: number) => (
                                  <span key={i} className="bg-slate-900 px-2 py-0.5 rounded border border-slate-800 text-slate-300">
                                    {f.key} <strong className="text-emerald-400">({f.weight})</strong>
                                  </span>
                                ))
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 shrink-0 mt-0.5 shadow-sm">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))
        )}

        {/* Loading state indicator */}
        {isLoading && (
          <div className="flex gap-3 justify-start items-center">
            <div className="w-8 h-8 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center text-cyan-400 shrink-0">
              <Bot className="w-4 h-4 animate-spin-slow" />
            </div>
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl px-4 py-3 text-slate-300 text-xs flex items-center gap-3 shadow-md">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              <span className="font-medium text-slate-300">
                Synthesizing response with live parabolic streams and Euler modulation...
              </span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Form Bar */}
      <div className="p-4 bg-slate-950/80 border-t border-slate-800/80">
        <form onSubmit={handleSubmit} className="relative flex items-center">
          <input
            ref={inputRef}
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your message naturally..."
            disabled={isLoading}
            className="w-full bg-slate-900/90 border border-slate-700/80 focus:border-cyan-500 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none pr-12 transition-all shadow-inner"
          />
          <button
            type="submit"
            disabled={isLoading || !inputText.trim()}
            className="absolute right-2 p-2 bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-600 text-slate-950 font-bold rounded-lg transition-colors flex items-center justify-center cursor-pointer disabled:cursor-not-allowed shadow-sm"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
        <div className="flex items-center justify-between mt-2 text-[11px] text-slate-500 px-1">
          <span>Natural conversation augmented by backend mathematical feeds</span>
          <span className="font-mono text-cyan-400/80">Continuous Stream Synchronization Active</span>
        </div>
      </div>
    </div>
  );
};
