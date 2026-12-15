import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import { BOOK_PARTS, RUST_BOOK_CHAPTERS } from '../data/rustBookData';
import {
  SELF_ASSESSMENT_QUESTIONS,
  SelfAssessmentQuestion,
} from '../data/quizData';
import { useLearningPath } from '../context/LearningPathContext';

type ScopeMode = 'all' | 'read' | 'part' | 'chapter';
type QuizLength = 5 | 10 | 'all';

interface QuizAttemptRecord {
  id: string;
  scopeLabel: string;
  correct: number;
  total: number;
  pct: number;
  dateIso: string;
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function QuizSection() {
  const { user, learning } = useLearningPath();
  const historyStorageKey = `darth_rustic_quiz_history_v1_${user?.uid || 'guest'}`;

  const [scopeMode, setScopeMode] = useState<ScopeMode>('all');
  const [selectedPart, setSelectedPart] = useState<string>(BOOK_PARTS[0]);
  const [selectedChapter, setSelectedChapter] = useState<number>(1);
  const [quizLength, setQuizLength] = useState<QuizLength>(10);

  const [phase, setPhase] = useState<'setup' | 'running' | 'summary'>('setup');
  const [activeQuestions, setActiveQuestions] = useState<SelfAssessmentQuestion[]>([]);
  const [activeScopeLabel, setActiveScopeLabel] = useState<string>('All 21 Chapters');
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [attempts, setAttempts] = useState<QuizAttemptRecord[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(historyStorageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as QuizAttemptRecord[];
        if (Array.isArray(parsed)) {
          setAttempts(parsed);
          return;
        }
      }
      setAttempts([]);
    } catch {
      setAttempts([]);
    }
  }, [historyStorageKey]);

  const saveAttempts = (next: QuizAttemptRecord[]) => {
    setAttempts(next);
    try {
      localStorage.setItem(historyStorageKey, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }
  };

  const readSet = useMemo(
    () => new Set(learning.readChapters),
    [learning.readChapters]
  );

  const availablePool = useMemo(() => {
    if (scopeMode === 'read') {
      return SELF_ASSESSMENT_QUESTIONS.filter((q) => readSet.has(q.chapterNumber));
    }
    if (scopeMode === 'part') {
      return SELF_ASSESSMENT_QUESTIONS.filter((q) => q.part === selectedPart);
    }
    if (scopeMode === 'chapter') {
      return SELF_ASSESSMENT_QUESTIONS.filter(
        (q) => q.chapterNumber === selectedChapter
      );
    }
    return SELF_ASSESSMENT_QUESTIONS;
  }, [scopeMode, readSet, selectedPart, selectedChapter]);

  const currentScopeLabel = useMemo(() => {
    if (scopeMode === 'read') {
      return `Chapters You've Read (${learning.readChapters.length})`;
    }
    if (scopeMode === 'part') {
      return selectedPart;
    }
    if (scopeMode === 'chapter') {
      const ch = RUST_BOOK_CHAPTERS.find((c) => c.number === selectedChapter);
      return ch ? `Chapter ${ch.number}: ${ch.title}` : `Chapter ${selectedChapter}`;
    }
    return 'All 21 Chapters';
  }, [scopeMode, learning.readChapters.length, selectedPart, selectedChapter]);

  const beginQuiz = (questionsToUse: SelfAssessmentQuestion[], label: string) => {
    if (questionsToUse.length === 0) return;
    setActiveQuestions(questionsToUse);
    setActiveScopeLabel(label);
    setCurrentIdx(0);
    setAnswers({});
    setPhase('running');
  };

  const handleStartConfiguredQuiz = () => {
    const shuffled = shuffleArray(availablePool);
    const limit =
      scopeMode === 'chapter' || quizLength === 'all'
        ? shuffled.length
        : Math.min(quizLength, shuffled.length);
    beginQuiz(shuffled.slice(0, limit), currentScopeLabel);
  };

  const currentQuestion = activeQuestions[currentIdx] || null;
  const chosenOption =
    currentQuestion !== null ? answers[currentQuestion.id] : undefined;
  const hasAnsweredCurrent = typeof chosenOption === 'number';
  const isCurrentCorrect =
    currentQuestion !== null &&
    hasAnsweredCurrent &&
    chosenOption === currentQuestion.correctIndex;

  const handleSelectOption = (optionIdx: number) => {
    if (!currentQuestion || hasAnsweredCurrent) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIdx }));
  };

  const handleAdvance = () => {
    if (currentIdx < activeQuestions.length - 1) {
      setCurrentIdx((i) => i + 1);
      return;
    }

    const correctCount = activeQuestions.filter(
      (q) => answers[q.id] === q.correctIndex
    ).length;
    const totalCount = activeQuestions.length;
    const pct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

    const record: QuizAttemptRecord = {
      id: `attempt_${Date.now()}`,
      scopeLabel: activeScopeLabel,
      correct: correctCount,
      total: totalCount,
      pct,
      dateIso: new Date().toISOString().slice(0, 10),
    };
    saveAttempts([record, ...attempts].slice(0, 12));
    setPhase('summary');
  };

  const summaryStats = useMemo(() => {
    const total = activeQuestions.length;
    const correct = activeQuestions.filter(
      (q) => answers[q.id] === q.correctIndex
    ).length;
    const missedQuestions = activeQuestions.filter(
      (q) => answers[q.id] !== q.correctIndex
    );
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

    const byChapterMap = new Map<
      number,
      { chapterNumber: number; chapterTitle: string; correct: number; total: number }
    >();
    for (const q of activeQuestions) {
      const entry = byChapterMap.get(q.chapterNumber) || {
        chapterNumber: q.chapterNumber,
        chapterTitle: q.chapterTitle,
        correct: 0,
        total: 0,
      };
      entry.total += 1;
      if (answers[q.id] === q.correctIndex) {
        entry.correct += 1;
      }
      byChapterMap.set(q.chapterNumber, entry);
    }

    return {
      total,
      correct,
      pct,
      missedQuestions,
      chapterBreakdown: Array.from(byChapterMap.values()).sort(
        (a, b) => a.chapterNumber - b.chapterNumber
      ),
    };
  }, [activeQuestions, answers]);

  const bestScorePct = useMemo(() => {
    if (attempts.length === 0) return 0;
    return Math.max(...attempts.map((a) => a.pct));
  }, [attempts]);

  const avgScorePct = useMemo(() => {
    if (attempts.length === 0) return 0;
    return Math.round(
      attempts.reduce((sum, a) => sum + a.pct, 0) / attempts.length
    );
  }, [attempts]);

  return (
    <section id="quiz" className="py-12 lg:py-16 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-orange-700 mb-2">
              Beginner Self-Assessment Quiz · 42 Questions Across Chapters 1–21
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900"
              style={{ textWrap: 'balance' }}
            >
              Test what you understood after reading each chapter
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 mt-3">
              Pick a single chapter you just finished, a book part, or the whole curriculum. Every
              question gives plain-English feedback so you immediately know why an answer works.
            </p>
          </div>

          <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 min-w-[260px] shrink-0">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                  {attempts.length}
                </p>
                <p className="text-[11px] text-slate-500">Quizzes</p>
              </div>
              <div>
                <p className="font-mono text-lg font-bold text-sky-700 tabular-nums">
                  {avgScorePct}%
                </p>
                <p className="text-[11px] text-slate-500">Average</p>
              </div>
              <div>
                <p className="font-mono text-lg font-bold text-emerald-700 tabular-nums">
                  {bestScorePct}%
                </p>
                <p className="text-[11px] text-slate-500">Best Score</p>
              </div>
            </div>
          </div>
        </div>

        {/* Phase 1: Quiz Setup */}
        {phase === 'setup' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 border border-slate-200 rounded-2xl bg-slate-50/70 p-6 space-y-6">
              <div className="space-y-2">
                <h3 className="font-display text-lg font-bold text-slate-900">
                  1. Choose what you want to be tested on
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setScopeMode('chapter')}
                    className={`p-3.5 rounded-xl border text-left transition-colors ${
                      scopeMode === 'chapter'
                        ? 'bg-white border-orange-500 ring-1 ring-orange-500/30'
                        : 'bg-white/70 border-slate-200 hover:bg-white'
                    }`}
                  >
                    <p className="text-xs font-semibold text-slate-900">
                      Single Chapter Check
                    </p>
                    <p className="text-[11px] text-slate-600 mt-1">
                      Test yourself right after reading one chapter
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setScopeMode('part')}
                    className={`p-3.5 rounded-xl border text-left transition-colors ${
                      scopeMode === 'part'
                        ? 'bg-white border-orange-500 ring-1 ring-orange-500/30'
                        : 'bg-white/70 border-slate-200 hover:bg-white'
                    }`}
                  >
                    <p className="text-xs font-semibold text-slate-900">
                      By Book Part
                    </p>
                    <p className="text-[11px] text-slate-600 mt-1">
                      Review a section such as Part I (Ch. 1–6)
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setScopeMode('all')}
                    className={`p-3.5 rounded-xl border text-left transition-colors ${
                      scopeMode === 'all'
                        ? 'bg-white border-orange-500 ring-1 ring-orange-500/30'
                        : 'bg-white/70 border-slate-200 hover:bg-white'
                    }`}
                  >
                    <p className="text-xs font-semibold text-slate-900">
                      All 21 Chapters
                    </p>
                    <p className="text-[11px] text-slate-600 mt-1">
                      Mixed review from the entire 42-question bank
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setScopeMode('read')}
                    className={`p-3.5 rounded-xl border text-left transition-colors ${
                      scopeMode === 'read'
                        ? 'bg-white border-orange-500 ring-1 ring-orange-500/30'
                        : 'bg-white/70 border-slate-200 hover:bg-white'
                    }`}
                  >
                    <p className="text-xs font-semibold text-slate-900">
                      Chapters I&apos;ve Read ({learning.readChapters.length})
                    </p>
                    <p className="text-[11px] text-slate-600 mt-1">
                      {learning.readChapters.length > 0
                        ? 'Only chapters marked read in The Book'
                        : 'Sign in and mark chapters read first'}
                    </p>
                  </button>
                </div>
              </div>

              {scopeMode === 'chapter' && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="quiz-chapter-select"
                    className="block text-xs font-semibold text-slate-800"
                  >
                    Pick a Rust Book Chapter
                  </label>
                  <select
                    id="quiz-chapter-select"
                    value={selectedChapter}
                    onChange={(e) => setSelectedChapter(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
                  >
                    {RUST_BOOK_CHAPTERS.map((ch) => (
                      <option key={ch.number} value={ch.number}>
                        Chapter {ch.number}: {ch.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {scopeMode === 'part' && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="quiz-part-select"
                    className="block text-xs font-semibold text-slate-800"
                  >
                    Pick a Book Part
                  </label>
                  <select
                    id="quiz-part-select"
                    value={selectedPart}
                    onChange={(e) => setSelectedPart(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
                  >
                    {BOOK_PARTS.map((part) => (
                      <option key={part} value={part}>
                        {part}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {scopeMode !== 'chapter' && (
                <div className="space-y-2">
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    2. How many questions?
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {([5, 10, 'all'] as QuizLength[]).map((len) => (
                      <button
                        key={String(len)}
                        type="button"
                        onClick={() => setQuizLength(len)}
                        className={`px-4 py-2 min-h-[38px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                          quizLength === len
                            ? 'bg-slate-900 border-slate-900 text-white'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {len === 'all'
                          ? `All (${availablePool.length})`
                          : `${len} Questions`}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {availablePool.length === 0 ? (
                <div className="p-4 rounded-xl border border-amber-200 bg-amber-50 text-xs leading-relaxed text-amber-900">
                  No chapters are marked as read yet. Switch to Single Chapter Check, All 21
                  Chapters, or mark chapters completed inside The Book tab first.
                </div>
              ) : (
                <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200">
                  <p className="text-xs text-slate-600">
                    Ready:{' '}
                    <span className="font-semibold text-slate-900">
                      {scopeMode === 'chapter' || quizLength === 'all'
                        ? availablePool.length
                        : Math.min(quizLength, availablePool.length)}{' '}
                      questions
                    </span>{' '}
                    from {currentScopeLabel}
                  </p>

                  <button
                    type="button"
                    onClick={handleStartConfiguredQuiz}
                    className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-xl transition-colors whitespace-nowrap shrink-0"
                  >
                    <ClipboardCheck className="w-4 h-4" />
                    <span>Start Self-Assessment</span>
                  </button>
                </div>
              )}
            </div>

            {/* Right Column: Recent Quiz History */}
            <div className="lg:col-span-5 border border-slate-200 rounded-2xl bg-white overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-900">
                  Your Recent Quiz Scores
                </span>
                {attempts.length > 0 && (
                  <button
                    type="button"
                    onClick={() => saveAttempts([])}
                    className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Clear</span>
                  </button>
                )}
              </div>

              {attempts.length === 0 ? (
                <div className="p-8 text-center space-y-2">
                  <HelpCircle className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-xs font-medium text-slate-700">
                    No quiz attempts recorded yet
                  </p>
                  <p className="text-[11px] leading-relaxed text-slate-500">
                    Complete a quick 5-question check on the left to track your personal mastery
                    over time.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 max-h-[380px] overflow-y-auto">
                  {attempts.map((item) => (
                    <div
                      key={item.id}
                      className="px-5 py-3.5 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900 truncate">
                          {item.scopeLabel}
                        </p>
                        <p className="text-[11px] font-mono text-slate-500 mt-0.5 tabular-nums">
                          {item.dateIso} · {item.correct} / {item.total} correct
                        </p>
                      </div>
                      <span
                        className={`font-mono text-sm font-bold tabular-nums shrink-0 ${
                          item.pct >= 80
                            ? 'text-emerald-700'
                            : item.pct >= 50
                              ? 'text-amber-700'
                              : 'text-red-700'
                        }`}
                      >
                        {item.pct}%
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Phase 2: Active Quiz Runner */}
        {phase === 'running' && currentQuestion && (
          <div className="max-w-3xl mx-auto border border-slate-200 rounded-2xl bg-white overflow-hidden shadow-xs">
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                <span className="font-mono font-semibold text-orange-700 tabular-nums">
                  Question {currentIdx + 1} of {activeQuestions.length}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-slate-800">
                  Ch. {currentQuestion.chapterNumber}: {currentQuestion.chapterTitle}
                </span>
                <span aria-hidden="true">·</span>
                <span>{currentQuestion.difficulty}</span>
              </div>

              <button
                type="button"
                onClick={() => setPhase('setup')}
                className="text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                Exit Quiz
              </button>
            </div>

            {/* Progress Bar */}
            <div className="h-1.5 w-full bg-slate-100">
              <div
                className="h-full bg-orange-600 transition-all duration-300"
                style={{
                  width: `${Math.round(
                    ((currentIdx + (hasAnsweredCurrent ? 1 : 0)) /
                      activeQuestions.length) *
                      100
                  )}%`,
                }}
              />
            </div>

            <div className="p-6 space-y-5">
              <h3 className="font-display text-lg sm:text-xl font-bold leading-snug text-slate-900">
                {currentQuestion.question}
              </h3>

              {currentQuestion.codeSnippet && (
                <pre className="p-4 rounded-xl bg-[#0F1722] border border-slate-800 text-xs font-mono leading-relaxed text-slate-100 overflow-x-auto">
                  <code>{currentQuestion.codeSnippet}</code>
                </pre>
              )}

              <div className="space-y-2.5">
                {currentQuestion.options.map((opt, idx) => {
                  const isSelected = chosenOption === idx;
                  const isCorrect = idx === currentQuestion.correctIndex;
                  const letter = ['A', 'B', 'C', 'D'][idx] || String(idx + 1);

                  let cardClass =
                    'bg-white border-slate-200 text-slate-800 hover:border-slate-300 hover:bg-slate-50';
                  if (hasAnsweredCurrent) {
                    if (isCorrect) {
                      cardClass =
                        'bg-emerald-50 border-emerald-400 text-emerald-950 font-medium';
                    } else if (isSelected) {
                      cardClass = 'bg-red-50 border-red-300 text-red-950';
                    } else {
                      cardClass = 'bg-slate-50/50 border-slate-200 text-slate-500';
                    }
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={hasAnsweredCurrent}
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full text-left p-4 rounded-xl border transition-colors flex items-start justify-between gap-3 ${cardClass}`}
                    >
                      <div className="flex items-start gap-3">
                        <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 shrink-0 mt-0.5">
                          {letter}
                        </span>
                        <span className="text-xs sm:text-sm leading-relaxed">{opt}</span>
                      </div>

                      {hasAnsweredCurrent && isCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      )}
                      {hasAnsweredCurrent && isSelected && !isCorrect && (
                        <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>

              {hasAnsweredCurrent && (
                <div
                  className={`p-4 rounded-xl border space-y-1.5 ${
                    isCurrentCorrect
                      ? 'bg-emerald-50/70 border-emerald-200'
                      : 'bg-amber-50/70 border-amber-200'
                  }`}
                >
                  <p
                    className={`text-xs font-semibold ${
                      isCurrentCorrect ? 'text-emerald-900' : 'text-amber-900'
                    }`}
                  >
                    {isCurrentCorrect
                      ? 'Spot on! Here is why:'
                      : 'Good try—here is the key idea:'}
                  </p>
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
                    {currentQuestion.explanation}
                  </p>
                </div>
              )}

              <div className="pt-2 flex items-center justify-end">
                <button
                  type="button"
                  disabled={!hasAnsweredCurrent}
                  onClick={handleAdvance}
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-xl disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
                >
                  <span>
                    {currentIdx < activeQuestions.length - 1
                      ? 'Next Question'
                      : 'Finish & View Score'}
                  </span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Phase 3: Results Scorecard */}
        {phase === 'summary' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="border border-slate-200 rounded-2xl bg-white p-6 sm:p-8 space-y-6 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-orange-700">
                    <Award className="w-4 h-4" />
                    <span>Self-Assessment Complete · {activeScopeLabel}</span>
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                    {summaryStats.pct >= 80
                      ? 'Strong grasp of these chapters!'
                      : summaryStats.pct >= 50
                        ? 'Solid progress—review a couple of spots'
                        : 'Great warm-up—revisit the highlighted chapters'}
                  </h3>
                </div>

                <div className="text-left sm:text-right shrink-0">
                  <p className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tabular-nums">
                    {summaryStats.correct} / {summaryStats.total}
                  </p>
                  <p className="font-mono text-xs text-emerald-700 font-semibold tabular-nums">
                    {summaryStats.pct}% accuracy
                  </p>
                </div>
              </div>

              {/* Chapter-by-Chapter Breakdown */}
              <div className="space-y-3">
                <h4 className="font-display text-sm font-bold text-slate-900">
                  Chapter Breakdown
                </h4>
                <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 overflow-hidden">
                  {summaryStats.chapterBreakdown.map((ch) => {
                    const isSolid = ch.correct === ch.total;
                    return (
                      <div
                        key={ch.chapterNumber}
                        className="px-4 py-3 flex items-center justify-between gap-4 bg-slate-50/50"
                      >
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-medium text-slate-900 truncate">
                            Chapter {ch.chapterNumber}: {ch.chapterTitle}
                          </p>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="font-mono text-xs text-slate-600 tabular-nums">
                            {ch.correct}/{ch.total}
                          </span>
                          <span
                            className={`text-[11px] font-semibold ${
                              isSolid ? 'text-emerald-700' : 'text-amber-700'
                            }`}
                          >
                            {isSolid ? 'Strong' : 'Review Ch.'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  {summaryStats.missedQuestions.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        beginQuiz(
                          summaryStats.missedQuestions,
                          `Retry Missed (${summaryStats.missedQuestions.length})`
                        )
                      }
                      className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] text-xs font-semibold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-300 rounded-xl transition-colors whitespace-nowrap"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>
                        Retry Missed ({summaryStats.missedQuestions.length})
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      beginQuiz(shuffleArray(activeQuestions), activeScopeLabel)
                    }
                    className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Retake Same Quiz</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setPhase('setup')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[40px] text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-xl transition-colors whitespace-nowrap"
                >
                  <span>Choose New Quiz</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
