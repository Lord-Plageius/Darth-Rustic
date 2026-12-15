import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Code2,
  Copy,
  Cpu,
  ExternalLink,
  HelpCircle,
  ListChecks,
  Lock,
  LogIn,
  Play,
  RotateCcw,
  Search,
  Video,
} from 'lucide-react';
import {
  BOOK_PARTS,
  RUST_BOOK_CHAPTERS,
  RustBookChapter,
} from '../data/rustBookData';
import {
  COURSE_LECTURES,
  extractVideoId,
  getLectureForChapter,
  parseYouTubeUrl,
  VideoEntry,
} from '../data/videoLecturesData';
import { useLearningPath } from '../context/LearningPathContext';

interface CustomChapterVideo {
  title: string;
  embedUrl: string;
  watchUrl: string;
  lectureId?: string;
}

export function RustBookSection() {
  const {
    authReady,
    user,
    learning,
    signIn,
    toggleChapterRead,
    answerChapterQuiz,
  } = useLearningPath();

  const chapterVideoStorageKey = `darth_rustic_chapter_videos_v1_${user?.uid || 'guest'}`;

  const [selectedPart, setSelectedPart] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeChapterNum, setActiveChapterNum] = useState<number>(1);
  const [copiedChapter, setCopiedChapter] = useState<number | null>(null);

  const [customVideos, setCustomVideos] = useState<Record<string, CustomChapterVideo>>({});
  const [resolvedTitles, setResolvedTitles] = useState<Record<string, string>>({});
  const [showVideoEditor, setShowVideoEditor] = useState(false);
  const [customUrlInput, setCustomUrlInput] = useState('');
  const [customTitleInput, setCustomTitleInput] = useState('');
  const [videoUrlError, setVideoUrlError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(chapterVideoStorageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, CustomChapterVideo>;
        if (parsed && typeof parsed === 'object') {
          setCustomVideos(parsed);
          return;
        }
      }
      setCustomVideos({});
    } catch {
      setCustomVideos({});
    }
  }, [chapterVideoStorageKey]);

  useEffect(() => {
    let cancelled = false;

    async function fetchTitles() {
      const results = await Promise.allSettled(
        COURSE_LECTURES.map(async (lecture) => {
          const videoId = extractVideoId(lecture.embedUrl);
          if (!videoId) return null;
          const cleanWatch = `https://www.youtube.com/watch?v=${videoId}`;
          const res = await fetch(
            `https://www.youtube.com/oembed?url=${encodeURIComponent(cleanWatch)}&format=json`
          );
          if (!res.ok) return null;
          const data = (await res.json()) as { title?: string };
          return data.title ? { id: lecture.id, title: data.title } : null;
        })
      );

      if (cancelled) return;
      const titleMap: Record<string, string> = {};
      for (const result of results) {
        if (result.status === 'fulfilled' && result.value) {
          titleMap[result.value.id] = result.value.title;
        }
      }
      if (Object.keys(titleMap).length > 0) {
        setResolvedTitles(titleMap);
      }
    }

    void fetchTitles();
    return () => {
      cancelled = true;
    };
  }, []);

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
          ch.sections.some(
            (s) =>
              s.heading.toLowerCase().includes(q) ||
              s.body.toLowerCase().includes(q)
          ) ||
          `chapter ${ch.number}`.includes(q)
        );
      }
      return true;
    });
  }, [selectedPart, searchQuery]);

  const activeChapter: RustBookChapter =
    RUST_BOOK_CHAPTERS.find((c) => c.number === activeChapterNum) ||
    RUST_BOOK_CHAPTERS[0];

  const defaultLecture: VideoEntry = getLectureForChapter(activeChapter.number);
  const savedOverride = customVideos[String(activeChapter.number)];

  const activeVideoDisplay = useMemo(() => {
    if (savedOverride) {
      const matchedLecture = savedOverride.lectureId
        ? COURSE_LECTURES.find((l) => l.id === savedOverride.lectureId)
        : undefined;
      const resolvedLectureTitle =
        matchedLecture && resolvedTitles[matchedLecture.id]
          ? `Lecture ${matchedLecture.lectureNumber}: ${resolvedTitles[matchedLecture.id]}`
          : savedOverride.title;
      return {
        title: resolvedLectureTitle,
        embedUrl: savedOverride.embedUrl,
        watchUrl: savedOverride.watchUrl,
        isCustom: true,
      };
    }

    const fetchedTitle = resolvedTitles[defaultLecture.id];
    const title =
      defaultLecture.lectureNumber && fetchedTitle
        ? `Lecture ${defaultLecture.lectureNumber}: ${fetchedTitle}`
        : defaultLecture.title;

    return {
      title,
      embedUrl: defaultLecture.embedUrl,
      watchUrl: defaultLecture.watchUrl,
      isCustom: false,
    };
  }, [defaultLecture, resolvedTitles, savedOverride]);

  const persistChapterVideos = (next: Record<string, CustomChapterVideo>) => {
    setCustomVideos(next);
    try {
      localStorage.setItem(chapterVideoStorageKey, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }
  };

  const handleAssignLecture = (lectureId: string) => {
    const lecture = COURSE_LECTURES.find((l) => l.id === lectureId);
    if (!lecture) return;
    const next = {
      ...customVideos,
      [String(activeChapter.number)]: {
        title: lecture.title,
        embedUrl: lecture.embedUrl,
        watchUrl: lecture.watchUrl,
        lectureId: lecture.id,
      },
    };
    persistChapterVideos(next);
    setVideoUrlError(null);
  };

  const handleSaveCustomChapterVideo = (e: React.FormEvent) => {
    e.preventDefault();
    setVideoUrlError(null);

    const parsed = parseYouTubeUrl(customUrlInput);
    if (!parsed) {
      setVideoUrlError(
        'Please paste a valid YouTube video URL (for example: https://www.youtube.com/watch?v=...).'
      );
      return;
    }

    const label =
      customTitleInput.trim() ||
      `Chapter ${activeChapter.number} Video (${parsed.id})`;

    const next = {
      ...customVideos,
      [String(activeChapter.number)]: {
        title: label,
        embedUrl: parsed.embedUrl,
        watchUrl: parsed.watchUrl,
      },
    };
    persistChapterVideos(next);
    setCustomUrlInput('');
    setCustomTitleInput('');
    setShowVideoEditor(false);
  };

  const handleResetChapterVideo = () => {
    const next = { ...customVideos };
    delete next[String(activeChapter.number)];
    persistChapterVideos(next);
    setShowVideoEditor(false);
    setVideoUrlError(null);
  };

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
    <section id="book" className="py-12 lg:py-16 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        {/* Section Header + Personal Book Progress */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-orange-700 mb-2">
              The Rust Programming Language · Chapters 1–21
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900"
              style={{ textWrap: 'balance' }}
            >
              Every chapter explained in detail—with its matching video lesson
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 mt-3">
              Each chapter pairs a plain-English lesson, line-by-line code walkthrough, common
              beginner error guide, and UoN lab bridge with a companion video lecture—and you can
              swap in new YouTube videos for any chapter anytime.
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
          <div className="lg:col-span-4 border border-slate-200 rounded-2xl bg-slate-50/70 overflow-hidden lg:sticky lg:top-20">
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-100/70 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800">
                Table of Contents
              </span>
              <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                {filteredChapters.length} chapters
              </span>
            </div>

            <div className="max-h-[600px] overflow-y-auto divide-y divide-slate-200/80">
              {filteredChapters.map((ch) => {
                const isActive = ch.number === activeChapter.number;
                const isDone = Boolean(user) && readSet.has(ch.number);
                const chDefaultLec = getLectureForChapter(ch.number);
                const hasCustom = Boolean(customVideos[String(ch.number)]);
                return (
                  <button
                    key={ch.number}
                    type="button"
                    onClick={() => {
                      setActiveChapterNum(ch.number);
                      setShowVideoEditor(false);
                      setVideoUrlError(null);
                    }}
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
                        <span className="tabular-nums">
                          {hasCustom ? 'Custom Video' : `Lec. ${chDefaultLec.lectureNumber}`} ·{' '}
                          {ch.readMinutes}m
                        </span>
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

          {/* Right Pane: Active Chapter Deep Study Monograph */}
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
              {/* Chapter Big-Picture Summary */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  What This Chapter Is Really About
                </p>
                <p className="text-sm sm:text-base leading-relaxed text-slate-800">
                  {activeChapter.summary}
                </p>
              </div>

              {/* Chapter Companion Video Player */}
              <div className="rounded-2xl border border-slate-800 bg-[#0F172A] text-slate-100 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <Video className="w-4 h-4 text-orange-400 shrink-0" />
                    <span className="text-xs font-semibold text-white truncate">
                      Chapter {activeChapter.number} Companion Video · {activeVideoDisplay.title}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <a
                      href={activeVideoDisplay.watchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>YouTube</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>

                    <button
                      type="button"
                      onClick={() => setShowVideoEditor((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium text-orange-200 hover:text-white bg-orange-950/60 hover:bg-orange-900/70 border border-orange-500/40 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      <Play className="w-3 h-3" />
                      <span>{showVideoEditor ? 'Close Video Picker' : 'Change / Add Video'}</span>
                    </button>
                  </div>
                </div>

                {showVideoEditor && (
                  <div className="p-4 border-b border-slate-800 bg-[#151F30] space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1 flex-1">
                        <label
                          htmlFor="chapter-lecture-select"
                          className="block text-[11px] font-medium text-slate-300"
                        >
                          Switch to another lecture from your 12-video playlist
                        </label>
                        <select
                          id="chapter-lecture-select"
                          value={
                            savedOverride?.lectureId || defaultLecture.id
                          }
                          onChange={(e) => handleAssignLecture(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-[#0B111A] border border-slate-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                        >
                          {COURSE_LECTURES.map((lec) => (
                            <option key={lec.id} value={lec.id}>
                              {lec.lectureNumber && resolvedTitles[lec.id]
                                ? `Lecture ${lec.lectureNumber}: ${resolvedTitles[lec.id]}`
                                : lec.title}
                            </option>
                          ))}
                        </select>
                      </div>

                      {activeVideoDisplay.isCustom && (
                        <button
                          type="button"
                          onClick={handleResetChapterVideo}
                          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[36px] text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg self-start sm:self-end whitespace-nowrap shrink-0"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reset to Default</span>
                        </button>
                      )}
                    </div>

                    <form
                      onSubmit={handleSaveCustomChapterVideo}
                      className="pt-3 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
                    >
                      <div className="sm:col-span-5">
                        <label
                          htmlFor="chapter-custom-yt-url"
                          className="block text-[11px] font-medium text-slate-300 mb-1"
                        >
                          Or paste a new YouTube URL for Chapter {activeChapter.number}
                        </label>
                        <input
                          id="chapter-custom-yt-url"
                          type="url"
                          required
                          value={customUrlInput}
                          onChange={(e) => setCustomUrlInput(e.target.value)}
                          placeholder="https://www.youtube.com/watch?v=..."
                          className="w-full px-3 py-2 text-xs bg-[#0B111A] border border-slate-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <label
                          htmlFor="chapter-custom-yt-title"
                          className="block text-[11px] font-medium text-slate-300 mb-1"
                        >
                          Video Title (optional)
                        </label>
                        <input
                          id="chapter-custom-yt-title"
                          type="text"
                          value={customTitleInput}
                          onChange={(e) => setCustomTitleInput(e.target.value)}
                          placeholder={`Ch. ${activeChapter.number} Tutorial`}
                          className="w-full px-3 py-2 text-xs bg-[#0B111A] border border-slate-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <button
                          type="submit"
                          className="w-full px-3 py-2 min-h-[34px] text-xs font-medium text-white bg-orange-600 hover:bg-orange-500 rounded-lg transition-colors whitespace-nowrap"
                        >
                          Save Video
                        </button>
                      </div>
                      {videoUrlError && (
                        <p className="sm:col-span-12 text-xs text-red-300">
                          {videoUrlError}
                        </p>
                      )}
                    </form>
                  </div>
                )}

                <div className="aspect-video w-full bg-black">
                  <iframe
                    key={`${activeChapter.number}-${activeVideoDisplay.embedUrl}`}
                    src={activeVideoDisplay.embedUrl}
                    title={`Chapter ${activeChapter.number}: ${activeVideoDisplay.title}`}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                </div>
              </div>

              {/* Detailed Plain-English Lesson Sections */}
              <div className="space-y-3">
                <h4 className="font-display text-sm font-bold text-slate-900">
                  Detailed Step-by-Step Breakdown
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeChapter.sections.map((sec) => (
                    <div
                      key={sec.heading}
                      className="p-4 rounded-xl border border-slate-200 bg-white space-y-2"
                    >
                      <h5 className="font-display text-sm font-bold text-slate-900">
                        {sec.heading}
                      </h5>
                      <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
                        {sec.body}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Annotated Code Specimen + Line-by-Line English Walkthrough */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-display font-bold text-slate-900">
                  <Code2 className="w-4 h-4 text-orange-600 shrink-0" />
                  <h4>Example Code &amp; Line-by-Line Translation</h4>
                </div>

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

                {/* Line-by-Line Decoder Table */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-100/80">
                    <span className="text-xs font-semibold text-slate-800">
                      What Each Line Means in Plain English
                    </span>
                  </div>
                  <div className="divide-y divide-slate-200/80">
                    {activeChapter.codeWalkthrough.map((step, idx) => (
                      <div
                        key={`${activeChapter.number}-line-${idx}`}
                        className="p-3.5 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 items-start"
                      >
                        <code className="md:col-span-5 text-xs font-mono text-sky-900 bg-sky-50 border border-sky-200/80 rounded-lg px-2.5 py-1.5 overflow-x-auto block">
                          {step.line}
                        </code>
                        <p className="md:col-span-7 text-xs sm:text-sm leading-relaxed text-slate-700">
                          {step.explanation}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Common Beginner Mistake & How to Fix It */}
              <div className="p-5 rounded-xl border border-amber-200 bg-amber-50/60 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-900">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Common Beginner Mistake: {activeChapter.commonMistake.title}</span>
                </div>
                <pre className="p-3.5 rounded-lg bg-[#0F1722] border border-slate-800 text-xs font-mono leading-relaxed text-amber-200 overflow-x-auto">
                  <code>{activeChapter.commonMistake.wrongCode}</code>
                </pre>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  <div className="p-3 rounded-lg bg-white border border-amber-200/80 space-y-1">
                    <p className="text-[11px] font-semibold text-amber-900">
                      Why Rust stops this
                    </p>
                    <p className="text-xs leading-relaxed text-slate-700">
                      {activeChapter.commonMistake.whyItFails}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-white border border-emerald-200 space-y-1">
                    <p className="text-[11px] font-semibold text-emerald-900">
                      How to fix it
                    </p>
                    <p className="text-xs leading-relaxed text-slate-700">
                      {activeChapter.commonMistake.fix}
                    </p>
                  </div>
                </div>
              </div>

              {/* Key Takeaways Checklist */}
              <div className="p-5 rounded-xl border border-emerald-200 bg-emerald-50/50 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-900">
                  <ListChecks className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Key Rules to Remember Before Moving On</span>
                </div>
                <ul className="space-y-2">
                  {activeChapter.keyTakeaways.map((point, idx) => (
                    <li
                      key={`${activeChapter.number}-takeaway-${idx}`}
                      className="flex items-start gap-2.5 text-xs sm:text-sm leading-relaxed text-slate-700"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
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

              {/* Prev / Next Chapter Navigation (within The Book tab only) */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={activeChapter.number <= 1}
                  onClick={() => {
                    setActiveChapterNum((n) => Math.max(1, n - 1));
                    setShowVideoEditor(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous Chapter</span>
                </button>

                <button
                  type="button"
                  disabled={activeChapter.number >= RUST_BOOK_CHAPTERS.length}
                  onClick={() => {
                    setActiveChapterNum((n) =>
                      Math.min(RUST_BOOK_CHAPTERS.length, n + 1)
                    );
                    setShowVideoEditor(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-medium text-white bg-orange-600 hover:bg-orange-700 rounded-lg disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Next Chapter</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
