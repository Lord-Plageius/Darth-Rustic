import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Unlock,
} from 'lucide-react';
import { OWNERSHIP_SCENARIOS } from '../data/ownershipLabData';

export function OwnershipLabSection() {
  const [scenarioId, setScenarioId] = useState(OWNERSHIP_SCENARIOS[0].id);
  const [mode, setMode] = useState<'valid' | 'broken'>('valid');
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const scenario =
    OWNERSHIP_SCENARIOS.find((s) => s.id === scenarioId) || OWNERSHIP_SCENARIOS[0];

  const activeMode = scenario.supportsBrokenToggle ? mode : 'valid';
  const codeLines =
    activeMode === 'broken' && scenario.brokenCode
      ? scenario.brokenCode
      : scenario.validCode;
  const steps =
    activeMode === 'broken' && scenario.brokenSteps
      ? scenario.brokenSteps
      : scenario.validSteps;

  const safeStepIndex = Math.min(stepIndex, steps.length - 1);
  const currentStep = steps[safeStepIndex];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1500);
    return () => window.clearInterval(timer);
  }, [isPlaying, steps.length]);

  const handleSelectScenario = (id: string) => {
    setIsPlaying(false);
    setScenarioId(id);
    setMode('valid');
    setStepIndex(0);
  };

  const handleToggleMode = (nextMode: 'valid' | 'broken') => {
    setIsPlaying(false);
    setMode(nextMode);
    setStepIndex(0);
  };

  const handlePlayToggle = () => {
    if (!isPlaying && safeStepIndex >= steps.length - 1) {
      setStepIndex(0);
    }
    setIsPlaying((prev) => !prev);
  };

  const getSlotStateLabel = (state: string) => {
    switch (state) {
      case 'owned':
        return 'Owner';
      case 'moved':
        return 'Moved / Empty';
      case 'borrowed-shared':
        return 'Reading (&)';
      case 'borrowed-mut':
        return 'Editing (&mut)';
      case 'dropped':
        return 'Finished';
      default:
        return state;
    }
  };

  return (
    <section
      id="concepts"
      className="relative py-16 lg:py-24 border-b border-slate-800 bg-[#0B111A] text-slate-100 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 left-1/3 w-[32rem] h-[32rem] rounded-full bg-sky-500/10 blur-3xl"
      />

      <div className="relative max-w-6xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-amber-400 mb-2">
              05. Visual Memory Playground
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white"
              style={{ textWrap: 'balance' }}
            >
              See how Rust thinks about memory, step by step
            </h2>
            <p className="text-sm leading-relaxed text-slate-300 mt-3">
              Press Auto-Play or Step Forward to watch what happens line by line. You can even test
              a broken example to see why Rust protects you before your code runs.
            </p>
          </div>

          {/* Scenario Selector Tabs */}
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-900 rounded-xl border border-slate-800 self-start">
            {OWNERSHIP_SCENARIOS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectScenario(item.id)}
                className={`px-3.5 py-2 min-h-[40px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  scenario.id === item.id
                    ? 'bg-orange-600 text-white shadow-xs'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                {item.index}. {item.title}
              </button>
            ))}
          </div>
        </div>

        {/* Two-Zone Sandbox Stage */}
        <div className="bg-[#111927] border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
          {/* Top Control Bar */}
          <div className="px-6 py-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#151F30]">
            <p className="text-xs text-slate-300">{scenario.summary}</p>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {scenario.supportsBrokenToggle && (
                <div className="inline-flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg">
                  <button
                    type="button"
                    onClick={() => handleToggleMode('valid')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      activeMode === 'valid'
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Valid Code
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleMode('broken')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      activeMode === 'broken'
                        ? 'bg-red-600 text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Trigger Borrow Error
                  </button>
                </div>
              )}

              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePlayToggle}
                  className={`inline-flex items-center gap-1.5 px-3 h-10 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isPlaying
                      ? 'bg-amber-600 border-amber-500 text-white hover:bg-amber-500'
                      : 'bg-orange-600 border-orange-500 text-white hover:bg-orange-500'
                  }`}
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Auto-Play</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIndex((i) => Math.max(0, i - 1));
                  }}
                  disabled={safeStepIndex === 0}
                  aria-label="Step backward"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-2 font-mono text-xs font-medium text-sky-300 tabular-nums">
                  Step {safeStepIndex + 1} / {steps.length}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIndex((i) => Math.min(steps.length - 1, i + 1));
                  }}
                  disabled={safeStepIndex === steps.length - 1}
                  aria-label="Step forward"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIndex(0);
                  }}
                  aria-label="Reset steps"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Stage: Interactive Source Code */}
            <div className="lg:col-span-6 p-6 bg-[#0B111A] border-b lg:border-b-0 lg:border-r border-slate-800 flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-800">
                  <span className="text-xs font-mono text-slate-400">
                    src/main.rs (click any line to jump)
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                      currentStep.compilerStatus.ok ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {currentStep.compilerStatus.ok ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5" />
                    )}
                    <span>{currentStep.compilerStatus.badge}</span>
                  </span>
                </div>

                <div className="space-y-1 font-mono text-xs sm:text-sm">
                  {codeLines.map((line, idx) => {
                    const isCurrent = currentStep.lineIndex === idx;
                    const isErrorLine = !currentStep.compilerStatus.ok && isCurrent;

                    return (
                      <button
                        key={`${scenario.id}-${activeMode}-${idx}`}
                        type="button"
                        onClick={() => {
                          setIsPlaying(false);
                          const targetIdx = steps.findIndex((s) => s.lineIndex === idx);
                          if (targetIdx !== -1) setStepIndex(targetIdx);
                        }}
                        className={`w-full text-left flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                          isErrorLine
                            ? 'bg-red-950/70 text-red-200 ring-1 ring-red-500/60'
                            : isCurrent
                            ? 'bg-orange-950/70 text-white ring-1 ring-orange-500/70'
                            : 'text-slate-300 hover:bg-slate-800/70'
                        }`}
                      >
                        <span className="w-5 text-right text-slate-500 select-none tabular-nums">
                          {idx + 1}
                        </span>
                        <span className="whitespace-pre overflow-x-auto">{line}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800">
                <p className="text-xs font-semibold text-sky-300 mb-1">
                  What is happening on this line
                </p>
                <p className="text-xs sm:text-sm leading-relaxed text-slate-200">
                  {currentStep.explanation}
                </p>
              </div>
            </div>

            {/* Right Stage: Stack & Heap Memory Visualizer */}
            <div className="lg:col-span-6 p-6 bg-[#111927] flex flex-col justify-between gap-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 h-full">
                {/* Stack Frame Column */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                    <h3 className="font-display text-sm font-bold text-white">
                      Stack Frame
                    </h3>
                    <span className="text-[11px] font-mono text-slate-400">
                      Fast Local Slots
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {currentStep.stack.map((slot) => {
                      const isInvalid =
                        slot.state === 'moved' || slot.state === 'dropped';
                      return (
                        <motion.div
                          key={slot.name}
                          initial={{ opacity: 0.5, y: 4 }}
                          animate={{ opacity: isInvalid ? 0.6 : 1, y: 0 }}
                          transition={{ duration: 0.18 }}
                          className={`p-3 rounded-xl border transition-colors ${
                            slot.state === 'borrowed-mut'
                              ? 'border-orange-500/60 bg-orange-950/40'
                              : slot.state === 'borrowed-shared'
                              ? 'border-sky-500/60 bg-sky-950/40'
                              : isInvalid
                              ? 'border-slate-800 bg-slate-900/50'
                              : 'border-emerald-500/40 bg-emerald-950/20'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="font-mono text-xs font-semibold text-white truncate">
                              {slot.name}
                            </span>
                            <span
                              className={`text-[11px] font-medium shrink-0 ${
                                slot.state === 'borrowed-mut'
                                  ? 'text-orange-300'
                                  : slot.state === 'borrowed-shared'
                                  ? 'text-sky-300'
                                  : isInvalid
                                  ? 'text-slate-400'
                                  : 'text-emerald-300'
                              }`}
                            >
                              {getSlotStateLabel(slot.state)}
                            </span>
                          </div>
                          <p className="font-mono text-xs text-slate-200 break-all">
                            {slot.value}
                          </p>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>

                {/* Heap Allocations Column */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                    <h3 className="font-display text-sm font-bold text-white">
                      Heap Allocations
                    </h3>
                    <span className="text-[11px] font-mono text-slate-400">
                      Growable Storage
                    </span>
                  </div>

                  {currentStep.heap.length === 0 ? (
                    <div className="p-6 rounded-xl border border-dashed border-slate-800 text-center">
                      <p className="text-xs text-slate-400">
                        No heap buffers allocated yet. Simple values live right on the stack.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {currentStep.heap.map((block) => (
                        <motion.div
                          key={block.id}
                          initial={{ opacity: 0.5, scale: 0.98 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.18 }}
                          className="p-3.5 rounded-xl border border-slate-700 bg-slate-900/80 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-semibold text-amber-300">
                              {block.label}
                            </span>
                            {typeof block.refCount === 'number' && (
                              <span className="font-mono text-[11px] text-sky-300 tabular-nums">
                                shared owners: {block.refCount}
                              </span>
                            )}
                          </div>
                          <div className="p-2 rounded-lg bg-[#0B111A] border border-slate-800 font-mono text-xs text-slate-100">
                            {block.data}
                          </div>
                          {block.lockState && (
                            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-300">
                              {block.lockState === 'unlocked' ? (
                                <>
                                  <Unlock className="w-3.5 h-3.5 text-emerald-400" />
                                  <span>Unlocked (Ready)</span>
                                </>
                              ) : (
                                <>
                                  <Lock className="w-3.5 h-3.5 text-orange-400" />
                                  <span>Locked by active thread</span>
                                </>
                              )}
                            </div>
                          )}
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span>Rust Borrow Checker</span>
                <span>Automatic Cleanup on Exit</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
