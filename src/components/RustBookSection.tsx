import { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Copy,
  Cpu,
  HelpCircle,
  Lock,
  LogIn,
  Search,
} from 'lucide-react';
import {
  BOOK_PARTS,
  RUST_BOOK_CHAPTERS,
  RustBookChapter,
} from '../data/rustBookData';
import { useLearningPath } from '../context/LearningPathContext';

interface RustBookSectionProps {
  activeChapterNum?: number;
  onSelectChapterNum?: (chapterNum: number) => void;
  onJumpToBookExercises?: () => void;
}

export function RustBookSection({
  activeChapterNum: controlledChapterNum,
  onSelectChapterNum,
  onJumpToBookExercises,
}: RustBookSectionProps = {}) {
  const {
    authReady,
    user,
    learning,
    signIn,
    toggleChapterRead,
    answerChapterQuiz,
  } = useLearningPath();

  const [selectedPart, setSelectedPart] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [internalChapterNum, setInternalChapterNum] = useState<number>(1);
  const activeChapterNum = controlledChapterNum ?? internalChapterNum;
  const setActiveChapterNum = (next: number | ((prev: number) => number)) => {
    const resolved =
      typeof next === 'function' ? next(activeChapterNum) : next;
    setInternalChapterNum(resolved);
    onSelectChapterNum?.(resolved);
  };
  const [copiedChapter, setCopiedChapter] = useState<number | null>(null);

  const readSet = useMemo(
    () => new Set(learning.readChapters),
    [learning.readChapters]
  );

  const filteredChapters = useMemo(() => {
    return RUST_BOOK_CHAPTERS.filter((ch) => {
      if (selectedPart !== 'all' && ch.part !== selectedPart) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          ch.title.toLowerCase().includes(q) ||
          ch.summary.toLowerCase().includes(q) ||
          ch.instrumentationBridge.toLowerCase().includes(q) ||
          `chapter ${ch.number}`.includes(q)
        );
      }
      return true;
    });
  }, [selectedPart, searchQuery]);

  const activeChapter: RustBookChapter =
    RUST_BOOK_CHAPTERS.find((c) => c.number === activeChapterNum) ||
    RUST_BOOK_CHAPTERS[0];

  const isCurrentRead = Boolean(user) && readSet.has(activeChapter.number);
  const selectedQuizIdx = user
    ? learning.quizAnswers[String(activeChapter.number)]
    : undefined;
  const hasAnsweredQuiz = typeof selectedQuizIdx === 'number';
  const isQuizCorrect =
    hasAnsweredQuiz && selectedQuizIdx === activeChapter.quiz.correctIndex;

  const bookPct = user
    ? Math.round((learning.readChapters.length / RUST_BOOK_CHAPTERS.length) * 100)
    : 0;

  const totalMinutesRemaining = useMemo(() => {
    return RUST_BOOK_CHAPTERS.filter((c) => !user || !readSet.has(c.number)).reduce(
      (sum, c) => sum + c.readMinutes,
      0
    );
  }, [readSet, user]);

  const handleCopyCode = async (chapterNum: number, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedChapter(chapterNum);
      setTimeout(() => setCopiedChapter(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <section id="book" className="py-16 lg:py-24 border-b border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        {/* Section Header + Personal Book Progress */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-orange-700 mb-2">
              02. The Whole Rust Book Made Simple (Chapters 1–21)
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900"
              style={{ textWrap: 'balance' }}
            >
              All 21 chapters in plain English, plus microprocessor lab tips
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 mt-3">
              Start at Chapter 1 and go at your own pace. Every chapter summarizes the big idea,
              shows a tiny code example, links it to your UoN Microprocessor &amp; Instrumentation
              labs, and ends with one quick check question.
            </p>
          </div>

          <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 min-w-[270px] shrink-0">
            {user ? (
              <>
                <div className="flex items-baseline justify-between gap-4 mb-2">
                  <span className="text-xs font-semibold text-slate-800 truncate">
                    {user.displayName || 'Your'} Book Path
                  </span>
                  <span className="font-mono text-xs font-semibold text-emerald-700 tabular-nums shrink-0">
                    {learning.readChapters.length} / {RUST_BOOK_CHAPTERS.length} ch ({bookPct}%)
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden mb-2">
                  <div
                    className="h-full bg-emerald-600 transition-all duration-300"
                    style={{ width: `${bookPct}%` }}
                  />
                </div>
                <p className="text-[11px] font-mono text-slate-500 tabular-nums">
                  ~{Math.round(totalMinutesRemaining / 60)}h {totalMinutesRemaining % 60}m reading left
                </p>
              </>
            ) : (
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-slate-900">
                  Individual Learning Progress
                </p>
                <p className="text-[11px] leading-relaxed text-slate-600">
                  Sign in to track your own chapters &amp; quizzes privately.
                </p>
                <button
                  type="button"
                  disabled={!authReady}
                  onClick={() => void signIn()}
                  className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 min-h-[38px] text-xs font-medium text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors disabled:opacity-60"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign in with Google</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Part Filter Bar + Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setSelectedPart('all')}
              className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                selectedPart === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All 21 Chapters
            </button>
            {BOOK_PARTS.map((part, i) => (
              <button
                key={part}
                type="button"
                onClick={() => setSelectedPart(part)}
                className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  selectedPart === part
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Part {['I', 'II', 'III', 'IV', 'V'][i]}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chapter or topic..."
              aria-label="Search Rust book chapters"
              className="w-full pl-9 pr-3 py-2 min-h-[40px] text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600 focus:bg-white"
            />
          </div>
        </div>

        {/* Two-Pane Interactive Book Reader */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Pane: Chapter Directory */}
          <div className="lg:col-span-4 border border-slate-200 rounded-2xl bg-slate-50/70 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-100/70 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800">
                Table of Contents
              </span>
              <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                {filteredChapters.length} chapters
              </span>
            </div>

            <div className="max-h-[560px] overflow-y-auto divide-y divide-slate-200/80">
              {filteredChapters.map((ch) => {
                const isActive = ch.number === activeChapter.number;
                const isDone = Boolean(user) && readSet.has(ch.number);
                return (
                  <button
                    key={ch.number}
                    type="button"
                    onClick={() => setActiveChapterNum(ch.number)}
                    className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-600 ${
                      isActive
                        ? 'bg-white text-slate-900'
                        : 'hover:bg-white/70 text-slate-700'
                    }`}
                  >
                    <span className="mt-0.5 shrink-0">
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Circle
                          className={`w-4 h-4 ${
                            isActive ? 'text-orange-600' : 'text-slate-300'
                          }`}
                        />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500">
                        <span className="tabular-nums">Ch. {ch.number}</span>
                        <span className="tabular-nums">{ch.readMinutes} min</span>
                      </div>
                      <p
                        className={`text-sm font-medium leading-snug mt-0.5 ${
                          isActive ? 'text-orange-700 font-semibold' : 'text-slate-800'
                        }`}
                      >
                        {ch.title}
                      </p>
                    </div>
                  </button>
                );
              })}

              {filteredChapters.length === 0 && (
                <div className="p-6 text-center text-xs text-slate-500">
                  No chapters match &ldquo;{searchQuery}&rdquo;.
                </div>
              )}
            </div>
          </div>

          {/* Right Pane: Active Chapter Study Monograph */}
          <article className="lg:col-span-8 border border-slate-200 rounded-2xl bg-white overflow-hidden shadow-xs">
            <div className="px-6 py-5 border-b border-slate-200 bg-gradient-to-r from-slate-50 via-white to-sky-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1.5">
                  <span className="font-mono font-semibold text-orange-700 tabular-nums">
                    Chapter {activeChapter.number} of 21
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeChapter.part}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{activeChapter.readMinutes} min read</span>
                </div>
                <h3 className="font-display text-2xl font-bold tracking-tight text-slate-900">
                  {activeChapter.title}
                </h3>
              </div>

              {user ? (
                <button
                  type="button"
                  onClick={() => void toggleChapterRead(activeChapter.number)}
                  className={`inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                    isCurrentRead
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {isCurrentRead ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Chapter Completed</span>
                    </>
                  ) : (
                    <>
                      <BookOpen className="w-4 h-4 text-slate-500" />
                      <span>Mark Chapter Read</span>
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void signIn()}
                  className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg border border-orange-200 bg-orange-50 text-orange-800 hover:bg-orange-100 transition-colors whitespace-nowrap shrink-0"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Sign In to Track</span>
                </button>
              )}
            </div>

            <div className="p-6 space-y-6">
              <p className="text-sm sm:text-base leading-relaxed text-slate-700">
                {activeChapter.summary}
              </p>

              {/* Core Chapter Sections */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeChapter.sections.map((sec) => (
                  <div
                    key={sec.heading}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1.5"
                  >
                    <h4 className="font-display text-sm font-bold text-slate-900">
                      {sec.heading}
                    </h4>
                    <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
                      {sec.body}
                    </p>
                  </div>
                ))}
              </div>

              {/* UoN Microprocessor Technology & Instrumentation Bridge */}
              <div className="p-5 rounded-xl border border-sky-200 bg-sky-50/70 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-sky-900">
                  <Cpu className="w-4 h-4 text-sky-700 shrink-0" />
                  <span>
                    UoN Microprocessor Technology &amp; Instrumentation Bridge
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-slate-700">
                  {activeChapter.instrumentationBridge}
                </p>
              </div>

              {/* Annotated Code Specimen */}
              <div className="rounded-xl overflow-hidden border border-slate-200 bg-[#0F1722]">
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800">
                  <span className="text-xs font-mono text-slate-300 truncate">
                    {activeChapter.codeTitle}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyCode(activeChapter.number, activeChapter.codeSnippet)
                    }
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700 rounded transition-colors shrink-0"
                  >
                    {copiedChapter === activeChapter.number ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy snippet</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-4 text-xs font-mono leading-relaxed text-slate-100 overflow-x-auto">
                  <code>{activeChapter.codeSnippet}</code>
                </pre>
              </div>

              {/* Chapter Concept Check Quiz */}
              <div className="p-5 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                    <HelpCircle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Chapter {activeChapter.number} Concept Check</span>
                  </div>
                  {!user && (
                    <span className="text-[11px] text-slate-500">
                      Sign in required to save quiz progress
                    </span>
                  )}
                </div>
                <p className="text-sm font-medium text-slate-900">
                  {activeChapter.quiz.question}
                </p>

                <div className="grid grid-cols-1 gap-2">
                  {activeChapter.quiz.options.map((opt, idx) => {
                    const isSelected = selectedQuizIdx === idx;
                    const isCorrectOption = idx === activeChapter.quiz.correctIndex;
                    let buttonStyle =
                      'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-100/60';
                    if (hasAnsweredQuiz) {
                      if (isCorrectOption) {
                        buttonStyle =
                          'bg-emerald-50 border-emerald-400 text-emerald-900 font-medium';
                      } else if (isSelected) {
                        buttonStyle = 'bg-red-50 border-red-300 text-red-900';
                      }
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          if (!user) {
                            void signIn();
                            return;
                          }
                          void answerChapterQuiz(activeChapter.number, idx);
                        }}
                        className={`w-full text-left px-3.5 py-2.5 min-h-[40px] text-xs sm:text-sm rounded-lg border transition-colors flex items-center justify-between gap-3 ${buttonStyle}`}
                      >
                        <span>{opt}</span>
                        {hasAnsweredQuiz && isCorrectOption && (
                          <span className="text-[11px] font-semibold text-emerald-700 shrink-0">
                            Correct
                          </span>
                        )}
                        {hasAnsweredQuiz && isSelected && !isCorrectOption && (
                          <span className="text-[11px] font-semibold text-red-700 shrink-0">
                            Review
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {hasAnsweredQuiz && (
                  <p
                    className={`text-xs leading-relaxed pt-1 ${
                      isQuizCorrect ? 'text-emerald-800' : 'text-slate-700'
                    }`}
                  >
                    {activeChapter.quiz.explanation}
                  </p>
                )}
              </div>

              {/* Prev / Practice / Next Chapter Navigation */}
              <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={activeChapter.number <= 1}
                  onClick={() => setActiveChapterNum((n) => Math.max(1, n - 1))}
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous Chapter</span>
                </button>

                <div className="flex flex-wrap items-center gap-2.5">
                  {onJumpToBookExercises && (
                    <button
                      type="button"
                      onClick={onJumpToBookExercises}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Practice Book Exercises</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={activeChapter.number >= RUST_BOOK_CHAPTERS.length}
                    onClick={() =>
                      setActiveChapterNum((n) =>
                        Math.min(RUST_BOOK_CHAPTERS.length, n + 1)
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-medium text-white bg-orange-600 hover:bg-orange-700 rounded-lg disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Next Chapter</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
