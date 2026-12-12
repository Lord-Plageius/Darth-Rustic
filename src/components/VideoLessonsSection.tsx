import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  ExternalLink,
  ListVideo,
  Play,
  Plus,
  Trash2,
} from 'lucide-react';
import { useLearningPath } from '../context/LearningPathContext';

interface VideoEntry {
  id: string;
  lectureNumber?: number;
  title: string;
  embedUrl: string;
  watchUrl: string;
  kind: 'video' | 'playlist';
  isCustom?: boolean;
}

const COURSE_LECTURES: VideoEntry[] = [
  {
    id: 'lec-01',
    lectureNumber: 1,
    title: 'Lecture 1',
    embedUrl: 'https://www.youtube.com/embed/0CmusPJe3hs',
    watchUrl: 'https://www.youtube.com/watch?v=0CmusPJe3hs&list=PLM6eiSweZQ0c&index=12',
    kind: 'video',
  },
  {
    id: 'lec-02',
    lectureNumber: 2,
    title: 'Lecture 2',
    embedUrl: 'https://www.youtube.com/embed/0AR05fcfJWU',
    watchUrl: 'https://www.youtube.com/watch?v=0AR05fcfJWU&list=PLM6eiSweZQ0c&index=11',
    kind: 'video',
  },
  {
    id: 'lec-03',
    lectureNumber: 3,
    title: 'Lecture 3',
    embedUrl: 'https://www.youtube.com/embed/cveml9uTRmE',
    watchUrl: 'https://www.youtube.com/watch?v=cveml9uTRmE&list=PLM6eiSweZQ0c&index=10',
    kind: 'video',
  },
  {
    id: 'lec-04',
    lectureNumber: 4,
    title: 'Lecture 4',
    embedUrl: 'https://www.youtube.com/embed/Fqm1TRU-5jY',
    watchUrl: 'https://www.youtube.com/watch?v=Fqm1TRU-5jY&list=PLM6eiSweZQ0c&index=9',
    kind: 'video',
  },
  {
    id: 'lec-05',
    lectureNumber: 5,
    title: 'Lecture 5',
    embedUrl: 'https://www.youtube.com/embed/eAsTrPzAt3M',
    watchUrl: 'https://www.youtube.com/watch?v=eAsTrPzAt3M&list=PLM6eiSweZQ0c&index=8',
    kind: 'video',
  },
  {
    id: 'lec-06',
    lectureNumber: 6,
    title: 'Lecture 6',
    embedUrl: 'https://www.youtube.com/embed/D7IPI3vXty8',
    watchUrl: 'https://www.youtube.com/watch?v=D7IPI3vXty8&list=PLM6eiSweZQ0c&index=7',
    kind: 'video',
  },
  {
    id: 'lec-07',
    lectureNumber: 7,
    title: 'Lecture 7',
    embedUrl: 'https://www.youtube.com/embed/6-dbEX0aDBI',
    watchUrl: 'https://www.youtube.com/watch?v=6-dbEX0aDBI&list=PLM6eiSweZQ0c&index=6',
    kind: 'video',
  },
  {
    id: 'lec-08',
    lectureNumber: 8,
    title: 'Lecture 8',
    embedUrl: 'https://www.youtube.com/embed/_jvT65GXcWA',
    watchUrl: 'https://www.youtube.com/watch?v=_jvT65GXcWA&list=PLM6eiSweZQ0c&index=5',
    kind: 'video',
  },
  {
    id: 'lec-09',
    lectureNumber: 9,
    title: 'Lecture 9',
    embedUrl: 'https://www.youtube.com/embed/Pt7EX5u2Ncc',
    watchUrl: 'https://www.youtube.com/watch?v=Pt7EX5u2Ncc&list=PLM6eiSweZQ0c&index=4',
    kind: 'video',
  },
  {
    id: 'lec-10',
    lectureNumber: 10,
    title: 'Lecture 10',
    embedUrl: 'https://www.youtube.com/embed/lpXVNYXfk8U',
    watchUrl: 'https://www.youtube.com/watch?v=lpXVNYXfk8U&list=PLM6eiSweZQ0c&index=3',
    kind: 'video',
  },
  {
    id: 'lec-11',
    lectureNumber: 11,
    title: 'Lecture 11',
    embedUrl: 'https://www.youtube.com/embed/DYTgSJyM3QU',
    watchUrl: 'https://www.youtube.com/watch?v=DYTgSJyM3QU&list=PLM6eiSweZQ0c&index=2',
    kind: 'video',
  },
  {
    id: 'lec-12',
    lectureNumber: 12,
    title: 'Lecture 12',
    embedUrl: 'https://www.youtube.com/embed/XWrfbXClf_k',
    watchUrl: 'https://www.youtube.com/watch?v=XWrfbXClf_k&list=PLM6eiSweZQ0c&index=1',
    kind: 'video',
  },
];

function extractVideoId(embedUrl: string): string | null {
  const match = embedUrl.match(/\/embed\/([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
}

function parseYouTubeUrl(rawUrl: string): {
  kind: 'playlist' | 'video';
  id: string;
  embedUrl: string;
  watchUrl: string;
  isLikelyTruncatedPlaylist: boolean;
} | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const normalized = trimmed.startsWith('http')
      ? trimmed
      : `https://${trimmed}`;
    const url = new URL(normalized);
    const vParam = url.searchParams.get('v');
    const listParam = url.searchParams.get('list');

    if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) {
      return {
        kind: 'video',
        id: vParam,
        embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(vParam)}`,
        watchUrl: normalized,
        isLikelyTruncatedPlaylist: false,
      };
    }

    if (url.hostname.includes('youtu.be')) {
      const shortId = url.pathname.replace('/', '').trim();
      if (/^[a-zA-Z0-9_-]{11}$/.test(shortId)) {
        return {
          kind: 'video',
          id: shortId,
          embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(shortId)}`,
          watchUrl: `https://www.youtube.com/watch?v=${encodeURIComponent(shortId)}`,
          isLikelyTruncatedPlaylist: false,
        };
      }
    }

    if (url.pathname.startsWith('/embed/')) {
      const embedId = url.pathname.replace('/embed/', '').split('/')[0];
      if (/^[a-zA-Z0-9_-]{11}$/.test(embedId)) {
        return {
          kind: 'video',
          id: embedId,
          embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(embedId)}`,
          watchUrl: `https://www.youtube.com/watch?v=${encodeURIComponent(embedId)}`,
          isLikelyTruncatedPlaylist: false,
        };
      }
    }

    if (listParam && /^[a-zA-Z0-9_-]+$/.test(listParam)) {
      const isShortPl =
        listParam.startsWith('PL') && listParam.length < 24;
      return {
        kind: 'playlist',
        id: listParam,
        embedUrl: `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(listParam)}`,
        watchUrl: `https://www.youtube.com/playlist?list=${encodeURIComponent(listParam)}`,
        isLikelyTruncatedPlaylist: isShortPl,
      };
    }
  } catch {
    return null;
  }

  return null;
}

interface VideoLessonsSectionProps {
  activeLectureId?: string;
  onSelectLectureId?: (id: string) => void;
  onJumpToVideoExercises?: () => void;
}

export function VideoLessonsSection({
  activeLectureId,
  onSelectLectureId,
  onJumpToVideoExercises,
}: VideoLessonsSectionProps = {}) {
  const { user } = useLearningPath();
  const customStorageKey = `darth_rustic_custom_videos_v2_${user?.uid || 'guest'}`;
  const watchedStorageKey = `darth_rustic_watched_lectures_${user?.uid || 'guest'}`;

  const [customEntries, setCustomEntries] = useState<VideoEntry[]>([]);
  const [watchedIds, setWatchedIds] = useState<string[]>([]);
  const [internalActiveId, setInternalActiveId] = useState<string>(COURSE_LECTURES[0].id);
  const activeId = activeLectureId ?? internalActiveId;
  const setActiveId = (nextId: string) => {
    setInternalActiveId(nextId);
    onSelectLectureId?.(nextId);
  };
  const [resolvedTitles, setResolvedTitles] = useState<Record<string, string>>({});
  const [showAddForm, setShowAddForm] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [titleInput, setTitleInput] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const rawCustom = localStorage.getItem(customStorageKey);
      if (rawCustom) {
        const parsed = JSON.parse(rawCustom) as VideoEntry[];
        if (Array.isArray(parsed)) {
          setCustomEntries(parsed);
        }
      } else {
        setCustomEntries([]);
      }
    } catch {
      setCustomEntries([]);
    }

    try {
      const rawWatched = localStorage.getItem(watchedStorageKey);
      if (rawWatched) {
        const parsedWatched = JSON.parse(rawWatched) as string[];
        if (Array.isArray(parsedWatched)) {
          setWatchedIds(parsedWatched);
        }
      } else {
        setWatchedIds([]);
      }
    } catch {
      setWatchedIds([]);
    }
  }, [customStorageKey, watchedStorageKey]);

  // Best-effort client-side title lookup via YouTube oEmbed so lecture titles show when available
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

    fetchTitles();
    return () => {
      cancelled = true;
    };
  }, []);

  const allEntries = useMemo(
    () => [...COURSE_LECTURES, ...customEntries],
    [customEntries]
  );

  const activeIndex = useMemo(() => {
    const idx = allEntries.findIndex((e) => e.id === activeId);
    return idx >= 0 ? idx : 0;
  }, [allEntries, activeId]);

  const activeEntry = allEntries[activeIndex] || COURSE_LECTURES[0];

  const getDisplayTitle = (entry: VideoEntry) => {
    const fetchedTitle = resolvedTitles[entry.id];
    if (entry.lectureNumber && fetchedTitle) {
      return `Lecture ${entry.lectureNumber}: ${fetchedTitle}`;
    }
    return entry.title;
  };

  const activeParsed = useMemo(
    () =>
      activeEntry.isCustom ? parseYouTubeUrl(activeEntry.watchUrl) : null,
    [activeEntry]
  );

  const toggleWatched = (id: string) => {
    const next = watchedIds.includes(id)
      ? watchedIds.filter((item) => item !== id)
      : [...watchedIds, id];
    setWatchedIds(next);
    try {
      localStorage.setItem(watchedStorageKey, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }
  };

  const handleAddYouTubeLink = (e: React.FormEvent) => {
    e.preventDefault();
    setInputError(null);

    const parsed = parseYouTubeUrl(urlInput);
    if (!parsed) {
      setInputError(
        'Please paste a valid YouTube video or playlist URL (for example: https://www.youtube.com/watch?v=...).'
      );
      return;
    }

    const label =
      titleInput.trim() ||
      (parsed.kind === 'playlist'
        ? `Custom Playlist (${parsed.id.slice(0, 12)}...)`
        : `Extra Video (${parsed.id})`);

    const newEntry: VideoEntry = {
      id: `yt_${Date.now()}`,
      title: label,
      embedUrl: parsed.embedUrl,
      watchUrl: parsed.watchUrl,
      kind: parsed.kind,
      isCustom: true,
    };

    const next = [...customEntries, newEntry];
    setCustomEntries(next);
    try {
      localStorage.setItem(customStorageKey, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }
    setActiveId(newEntry.id);
    setUrlInput('');
    setTitleInput('');
    setShowAddForm(false);
  };

  const handleRemoveCustomEntry = (id: string) => {
    const next = customEntries.filter((e) => e.id !== id);
    setCustomEntries(next);
    try {
      localStorage.setItem(customStorageKey, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }
    if (activeId === id) {
      setActiveId(COURSE_LECTURES[0].id);
    }
  };

  const watchedCourseCount = COURSE_LECTURES.filter((lec) =>
    watchedIds.includes(lec.id)
  ).length;

  return (
    <section
      id="videos"
      className="py-16 lg:py-24 border-b border-slate-800 bg-[#0F172A] text-slate-100"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-sky-400 mb-2">
              03. Video Lectures (1–12)
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white"
              style={{ textWrap: 'balance' }}
            >
              Watch all 12 lectures step by step
            </h2>
            <p className="text-sm leading-relaxed text-slate-300 mt-3">
              Ordered from Lecture 1 to Lecture 12 so you can follow along from the basics without
              leaving your study space.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 self-start">
            <div className="space-y-1 min-w-[120px]">
              <div className="flex items-center justify-between text-xs text-slate-300 font-mono tabular-nums">
                <span>{watchedCourseCount}/12 watched</span>
              </div>
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all duration-300"
                  style={{ width: `${Math.round((watchedCourseCount / 12) * 100)}%` }}
                />
              </div>
            </div>
            <a
              href={activeEntry.watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] text-xs font-medium text-slate-100 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>Open on YouTube</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {activeParsed?.isLikelyTruncatedPlaylist && (
          <div className="mb-6 p-4 rounded-xl border border-amber-500/40 bg-amber-950/40 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm leading-relaxed text-amber-100">
              <p className="font-semibold text-amber-300">
                This custom playlist ID looks cut short
              </p>
              <p className="text-amber-100/90 mt-1">
                If YouTube shows an error, paste an individual video URL instead.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Embedded 16:9 YouTube Player */}
          <div className="lg:col-span-8 space-y-4">
            <div className="aspect-video w-full rounded-2xl overflow-hidden border border-slate-700 bg-black shadow-lg">
              <iframe
                key={activeEntry.embedUrl}
                src={activeEntry.embedUrl}
                title={getDisplayTitle(activeEntry)}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-1">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-sm text-white font-semibold">
                  <ListVideo className="w-4 h-4 text-orange-400 shrink-0" />
                  <span className="truncate">{getDisplayTitle(activeEntry)}</span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Now playing {activeIndex + 1} of {allEntries.length}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {onJumpToVideoExercises && (
                  <button
                    type="button"
                    onClick={onJumpToVideoExercises}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] text-xs font-medium rounded-lg border border-sky-500/40 bg-sky-950/60 text-sky-200 hover:bg-sky-900/70 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Practice Exercises</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => toggleWatched(activeEntry.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                    watchedIds.includes(activeEntry.id)
                      ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300 hover:bg-emerald-950'
                      : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                  }`}
                >
                  {watchedIds.includes(activeEntry.id) ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Watched</span>
                    </>
                  ) : (
                    <>
                      <Circle className="w-3.5 h-3.5" />
                      <span>Mark Watched</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={activeIndex <= 0}
                  onClick={() =>
                    setActiveId(allEntries[Math.max(0, activeIndex - 1)].id)
                  }
                  className="inline-flex items-center gap-1 px-3 py-2 min-h-[38px] text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:pointer-events-none border border-slate-700 text-slate-100 whitespace-nowrap shrink-0"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev</span>
                </button>

                <button
                  type="button"
                  disabled={activeIndex >= allEntries.length - 1}
                  onClick={() =>
                    setActiveId(
                      allEntries[Math.min(allEntries.length - 1, activeIndex + 1)].id
                    )
                  }
                  className="inline-flex items-center gap-1 px-3 py-2 min-h-[38px] text-xs font-medium rounded-lg bg-orange-600 hover:bg-orange-500 disabled:opacity-40 disabled:pointer-events-none text-white whitespace-nowrap shrink-0"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Panel: Lecture 1–12 Queue + Optional Custom Video Form */}
          <div className="lg:col-span-4 space-y-4">
            <div className="border border-slate-800 rounded-2xl bg-[#151F30] overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                <span className="text-xs font-semibold text-white">
                  Course Lectures
                </span>
                <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                  1 – {allEntries.length}
                </span>
              </div>

              <div className="divide-y divide-slate-800 max-h-[380px] overflow-y-auto">
                {allEntries.map((item) => {
                  const isCurrent = item.id === activeEntry.id;
                  const isWatched = watchedIds.includes(item.id);
                  const displayTitle = getDisplayTitle(item);
                  return (
                    <div
                      key={item.id}
                      className={`px-4 py-2.5 flex items-center justify-between gap-2 transition-colors ${
                        isCurrent ? 'bg-slate-800/80' : 'hover:bg-slate-800/40'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveId(item.id)}
                        className="flex items-center gap-2.5 text-left min-w-0 flex-1 py-0.5"
                      >
                        <Play
                          className={`w-3.5 h-3.5 shrink-0 ${
                            isCurrent ? 'text-orange-400' : 'text-slate-500'
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-xs font-medium truncate ${
                              isCurrent ? 'text-white' : 'text-slate-200'
                            }`}
                          >
                            {displayTitle}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {item.lectureNumber
                              ? `Lecture ${item.lectureNumber}`
                              : item.kind === 'playlist'
                                ? 'Custom playlist'
                                : 'Custom video'}
                            {isWatched ? ' · Watched' : ''}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleWatched(item.id)}
                        aria-label={
                          isWatched
                            ? `Unmark ${displayTitle} as watched`
                            : `Mark ${displayTitle} as watched`
                        }
                        className="w-7 h-7 inline-flex items-center justify-center rounded hover:bg-slate-800 shrink-0"
                      >
                        {isWatched ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-600 hover:text-slate-400" />
                        )}
                      </button>

                      {item.isCustom && (
                        <button
                          type="button"
                          onClick={() => handleRemoveCustomEntry(item.id)}
                          aria-label={`Remove ${item.title}`}
                          className="w-7 h-7 inline-flex items-center justify-center rounded text-slate-400 hover:text-red-400 hover:bg-slate-800 shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="border border-slate-800 rounded-2xl bg-[#151F30] p-4">
              <button
                type="button"
                onClick={() => setShowAddForm((prev) => !prev)}
                className="w-full flex items-center justify-between text-xs font-medium text-slate-200 hover:text-white"
              >
                <span className="inline-flex items-center gap-2">
                  <Plus className="w-4 h-4 text-orange-400" />
                  <span>Add another YouTube video</span>
                </span>
                <span className="text-[11px] text-slate-400">
                  {showAddForm ? 'Hide' : 'Show'}
                </span>
              </button>

              {showAddForm && (
                <form onSubmit={handleAddYouTubeLink} className="space-y-3 mt-4 pt-3 border-t border-slate-800">
                  <div>
                    <label
                      htmlFor="yt-title"
                      className="block text-xs font-medium text-slate-300 mb-1"
                    >
                      Lesson Title (optional)
                    </label>
                    <input
                      id="yt-title"
                      type="text"
                      value={titleInput}
                      onChange={(e) => setTitleInput(e.target.value)}
                      placeholder="e.g. Lecture 13: Extra Practice"
                      className="w-full px-3 py-2 text-xs bg-[#0B111A] border border-slate-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="yt-url"
                      className="block text-xs font-medium text-slate-300 mb-1"
                    >
                      YouTube Video URL
                    </label>
                    <input
                      id="yt-url"
                      type="url"
                      required
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=..."
                      className="w-full px-3 py-2 text-xs bg-[#0B111A] border border-slate-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                  {inputError && (
                    <p className="text-xs text-red-300">{inputError}</p>
                  )}
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[38px] text-xs font-medium text-white bg-orange-600 hover:bg-orange-500 rounded-lg transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add to List</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
