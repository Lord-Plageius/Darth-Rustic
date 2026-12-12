import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  Code2,
  Copy,
  Eye,
  EyeOff,
  PlayCircle,
  Terminal,
  X,
} from 'lucide-react';
import {
  BEGINNER_EXERCISES,
  BeginnerExercise,
  ExerciseSource,
} from '../data/portfolioData';
import { useLearningPath } from '../context/LearningPathContext';

interface ProjectsSectionProps {
  activeSource: ExerciseSource;
  onChangeSource: (source: ExerciseSource) => void;
  onJumpToChapter: (chapterNum: number) => void;
  onJumpToLecture: (lectureId: string) => void;
}

const SOURCE_TABS: { id: ExerciseSource; label: string }[] = [
  { id: 'all', label: 'All Exercises' },
  { id: 'video', label: 'Follow Video Exercises' },
  { id: 'book', label: 'Follow Book Exercises' },
];

const ACCENT_STYLES: Record<
  BeginnerExercise['accentTone'],
  { text: string; bar: string; subtleBg: string }
> = {
  orange: {
    text: 'text-orange-700 hover:text-orange-800',
    bar: 'bg-orange-500',
    subtleBg: 'bg-orange-50/60',
  },
  sky: {
    text: 'text-sky-700 hover:text-sky-800',
    bar: 'bg-sky-500',
    subtleBg: 'bg-sky-50/60',
  },
  emerald: {
    text: 'text-emerald-700 hover:text-emerald-800',
    bar: 'bg-emerald-500',
    subtleBg: 'bg-emerald-50/60',
  },
  amber: {
    text: 'text-amber-700 hover:text-amber-800',
    bar: 'bg-amber-500',
    subtleBg: 'bg-amber-50/60',
  },
};

export function ProjectsSection({
  activeSource,
  onChangeSource,
  onJumpToChapter,
  onJumpToLecture,
}: ProjectsSectionProps) {
  const { user } = useLearningPath();
  const storageKey = `darth_rustic_exercises_${user?.uid || 'guest'}`;

  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [selectedExercise, setSelectedExercise] = useState<BeginnerExercise | null>(null);
  const [showSolution, setShowSolution] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as string[];
        if (Array.isArray(parsed)) {
          setCompletedIds(parsed);
          return;
        }
      }
      setCompletedIds([]);
    } catch {
      setCompletedIds([]);
    }
  }, [storageKey]);

  const toggleExerciseDone = (id: string) => {
    const next = completedIds.includes(id)
      ? completedIds.filter((item) => item !== id)
      : [...completedIds, id];
    setCompletedIds(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }
  };

  const filteredExercises =
    activeSource === 'all'
      ? BEGINNER_EXERCISES
      : BEGINNER_EXERCISES.filter((ex) => ex.source === activeSource);

  useEffect(() => {
    if (!selectedExercise) return;
    setShowSolution(false);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedExercise(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedExercise]);

  const handleCopyCode = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const completedCount = BEGINNER_EXERCISES.filter((ex) =>
    completedIds.includes(ex.id)
  ).length;
  const progressPct = Math.round(
    (completedCount / BEGINNER_EXERCISES.length) * 100
  );

  return (
    <section
      id="exercises"
      className="py-16 lg:py-24 border-b border-slate-200 bg-gradient-to-b from-[#FFFBF6] via-[#F7F9FC] to-[#F4F6FA]"
    >
      <div className="max-w-6xl mx-auto px-6">
        {/* Section Header & Study Track Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-orange-700 mb-2">
              01. Beginner Practice Exercises
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900"
              style={{ textWrap: 'balance' }}
            >
              Follow the video exercises or the book
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 mt-3">
              No overwhelming projects here—pick small, 10–25 minute coding drills that match
              either your 12 video lectures or the Rust Book chapters.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Choose exercise track"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/80 rounded-xl border border-slate-200 self-start"
          >
            {SOURCE_TABS.map((tab) => {
              const isActive = activeSource === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onChangeSource(tab.id)}
                  className={`px-3.5 py-2 min-h-[40px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Progress Strip */}
        <div className="mb-8 p-4 sm:p-5 rounded-2xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Code2 className="w-5 h-5 text-orange-600 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-slate-900">
                Practice Progress ·{' '}
                <span className="font-mono text-emerald-700 tabular-nums">
                  {completedCount}/{BEGINNER_EXERCISES.length} finished ({progressPct}%)
                </span>
              </p>
              <p className="text-xs text-slate-500">
                {activeSource === 'video'
                  ? 'Showing exercises paired with Video Lectures 1–12'
                  : activeSource === 'book'
                    ? 'Showing exercises from Rust Book Chapters 1–9'
                    : 'Showing both Video Lecture drills and Rust Book chapter drills'}
              </p>
            </div>
          </div>

          <div className="w-full sm:w-56 h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200/80">
            <div
              className="h-full bg-gradient-to-r from-orange-500 via-amber-500 to-emerald-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Beginner Exercises Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredExercises.map((exercise, idx) => {
            const accent = ACCENT_STYLES[exercise.accentTone];
            const isDone = completedIds.includes(exercise.id);

            return (
              <motion.article
                key={exercise.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: Math.min(idx * 0.04, 0.2) }}
                className="group bg-white border border-slate-200/90 rounded-2xl overflow-hidden flex flex-col justify-between shadow-xs transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className={`h-1.5 w-full ${accent.bar}`} />

                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1.5">
                          <span className="font-semibold text-slate-800">
                            {exercise.source === 'video' ? 'Video Track' : 'Book Track'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{exercise.sourceLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{exercise.duration}</span>
                        </div>
                        <h3 className="font-display text-xl font-bold tracking-tight text-slate-900">
                          <button
                            type="button"
                            onClick={() => setSelectedExercise(exercise)}
                            className="text-left hover:text-orange-700 transition-colors focus-visible:outline-none focus-visible:underline"
                          >
                            {exercise.title}
                          </button>
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleExerciseDone(exercise.id)}
                        aria-label={
                          isDone
                            ? `Mark ${exercise.title} as not done`
                            : `Mark ${exercise.title} as done`
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                          isDone
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                        }`}
                      >
                        {isDone ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Done</span>
                          </>
                        ) : (
                          <>
                            <Circle className="w-3.5 h-3.5 text-slate-400" />
                            <span>Mark Done</span>
                          </>
                        )}
                      </button>
                    </div>

                    <p className="text-sm leading-relaxed text-slate-600">
                      {exercise.summary}
                    </p>

                    {/* Compact Interactive Starter Code Frame */}
                    <button
                      type="button"
                      onClick={() => setSelectedExercise(exercise)}
                      className="w-full text-left rounded-xl overflow-hidden border border-slate-800 bg-[#0F1722] hover:border-slate-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
                    >
                      <div className="px-3.5 py-2 border-b border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-400">
                        <span className="truncate">{exercise.starterTitle}</span>
                        <span className="text-sky-400 shrink-0 ml-2">Starter code</span>
                      </div>
                      <pre className="p-3.5 font-mono text-xs leading-relaxed text-slate-100 overflow-x-auto max-h-40">
                        <code>{exercise.starterCode}</code>
                      </pre>
                    </button>
                  </div>

                  {/* Action Footer */}
                  <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                      {exercise.source === 'video' && exercise.linkedLectureId && (
                        <button
                          type="button"
                          onClick={() => onJumpToLecture(exercise.linkedLectureId!)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 hover:text-sky-900 whitespace-nowrap shrink-0"
                        >
                          <PlayCircle className="w-3.5 h-3.5" />
                          <span>Watch Lecture {exercise.linkedLectureNum}</span>
                        </button>
                      )}
                      {exercise.source === 'book' && exercise.linkedChapter && (
                        <button
                          type="button"
                          onClick={() => onJumpToChapter(exercise.linkedChapter!)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 hover:text-sky-900 whitespace-nowrap shrink-0"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Read Chapter {exercise.linkedChapter}</span>
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedExercise(exercise)}
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 min-h-[36px] px-1 rounded ${accent.text}`}
                    >
                      <span>Open Exercise</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Guided Exercise Modal */}
      {selectedExercise && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="exercise-modal-title"
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          onClick={() => setSelectedExercise(null)}
        >
          <div
            className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs text-slate-500 truncate">
                  {selectedExercise.source === 'video' ? 'Video Exercise' : 'Book Exercise'} ·{' '}
                  {selectedExercise.sourceLabel} · {selectedExercise.duration}
                </p>
                <h3
                  id="exercise-modal-title"
                  className="font-display text-lg sm:text-xl font-bold text-slate-900 truncate"
                >
                  {selectedExercise.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedExercise(null)}
                aria-label="Close exercise"
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-7 space-y-3">
                  <h4 className="font-display text-sm font-semibold text-slate-900">
                    What You Will Practice
                  </h4>
                  <p className="text-sm leading-relaxed text-slate-700">
                    {selectedExercise.goal}
                  </p>
                  <div className="space-y-2 pt-1">
                    <p className="text-xs font-semibold text-slate-900">
                      Step-by-Step Guide
                    </p>
                    <ol className="space-y-2 text-xs sm:text-sm text-slate-600 list-decimal pl-4">
                      {selectedExercise.steps.map((step) => (
                        <li key={step} className="leading-relaxed">
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>

                <div className="md:col-span-5 space-y-3">
                  <h4 className="font-display text-sm font-semibold text-slate-900">
                    Expected Terminal Output
                  </h4>
                  <div className="rounded-xl border border-slate-200 bg-[#0F1722] p-3.5 text-xs font-mono text-emerald-300 whitespace-pre-wrap">
                    <div className="flex items-center gap-1.5 text-slate-400 mb-2 pb-1.5 border-b border-slate-800">
                      <Terminal className="w-3.5 h-3.5" />
                      <span>$ cargo run</span>
                    </div>
                    {selectedExercise.expectedOutput}
                  </div>

                  <div className="flex flex-col gap-2 pt-1">
                    {selectedExercise.linkedLectureId && (
                      <button
                        type="button"
                        onClick={() => {
                          const id = selectedExercise.linkedLectureId!;
                          setSelectedExercise(null);
                          onJumpToLecture(id);
                        }}
                        className="inline-flex items-center justify-center gap-2 px-3.5 py-2 min-h-[38px] text-xs font-medium text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg transition-colors whitespace-nowrap"
                      >
                        <PlayCircle className="w-3.5 h-3.5" />
                        <span>Watch Lecture {selectedExercise.linkedLectureNum}</span>
                      </button>
                    )}
                    {selectedExercise.linkedChapter && (
                      <button
                        type="button"
                        onClick={() => {
                          const ch = selectedExercise.linkedChapter!;
                          setSelectedExercise(null);
                          onJumpToChapter(ch);
                        }}
                        className="inline-flex items-center justify-center gap-2 px-3.5 py-2 min-h-[38px] text-xs font-medium text-orange-800 bg-orange-50 hover:bg-orange-100 border border-orange-200 rounded-lg transition-colors whitespace-nowrap"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Read Book Chapter {selectedExercise.linkedChapter}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Starter vs Solution Code Switcher */}
              <div className="rounded-xl overflow-hidden border border-slate-200 bg-[#0F1722]">
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-800">
                  <span className="text-xs font-mono text-slate-300 truncate">
                    {showSolution
                      ? `${selectedExercise.starterTitle} (Solution)`
                      : selectedExercise.starterTitle}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowSolution((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-amber-300 hover:text-amber-200 bg-slate-800 hover:bg-slate-700 rounded transition-colors whitespace-nowrap"
                    >
                      {showSolution ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Show Starter</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>Peek Solution</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyCode(
                          selectedExercise.id,
                          showSolution
                            ? selectedExercise.solutionCode
                            : selectedExercise.starterCode
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700 rounded transition-colors whitespace-nowrap"
                    >
                      {copiedId === selectedExercise.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy code</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
                <pre className="p-4 text-xs font-mono leading-relaxed text-slate-100 overflow-x-auto">
                  <code>
                    {showSolution
                      ? selectedExercise.solutionCode
                      : selectedExercise.starterCode}
                  </code>
                </pre>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => toggleExerciseDone(selectedExercise.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg border transition-colors ${
                    completedIds.includes(selectedExercise.id)
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100'
                      : 'bg-orange-600 border-orange-600 text-white hover:bg-orange-700'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {completedIds.includes(selectedExercise.id)
                      ? 'Completed! (Click to undo)'
                      : 'Mark Exercise Complete'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedExercise(null)}
                  className="px-4 py-2 min-h-[40px] text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
