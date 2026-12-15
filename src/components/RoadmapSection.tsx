import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Compass,
  Copy,
  Download,
  FileText,
  Lock,
  LogIn,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  ConfidenceLevel,
  INITIAL_ROADMAP_TOPICS,
  ROADMAP_PHASES,
  RoadmapTopic,
} from '../data/roadmapData';
import { FocusTrack, useLearningPath } from '../context/LearningPathContext';
import { buildStudyMarkdown } from '../utils/exportMarkdown';

const CONFIDENCE_OPTIONS: {
  value: ConfidenceLevel;
  label: string;
  icon: typeof Circle;
}[] = [
  { value: 'learning', label: 'Learning', icon: BookOpen },
  { value: 'practiced', label: 'Practiced', icon: Compass },
  { value: 'mastered', label: 'Mastered', icon: Sparkles },
];

const FOCUS_TRACKS: {
  id: FocusTrack;
  label: string;
  recommendedPhases: string[];
}[] = [
  {
    id: 'embedded-instrumentation',
    label: 'Beginner Microprocessor Track',
    recommendedPhases: ['phase-1', 'phase-2', 'phase-3', 'phase-5'],
  },
  {
    id: 'systems-core',
    label: 'Core Rust Basics',
    recommendedPhases: ['phase-1', 'phase-2', 'phase-3', 'phase-5'],
  },
  {
    id: 'async-networking',
    label: 'Web & Networking Basics',
    recommendedPhases: ['phase-1', 'phase-2', 'phase-4'],
  },
  {
    id: 'full-curriculum',
    label: 'Complete Beginner Path',
    recommendedPhases: ['phase-1', 'phase-2', 'phase-3', 'phase-4', 'phase-5'],
  },
];

const PHASE_ACCENTS: Record<string, { badge: string; bar: string }> = {
  'phase-1': { badge: 'text-orange-700', bar: 'bg-orange-600' },
  'phase-2': { badge: 'text-sky-700', bar: 'bg-sky-600' },
  'phase-3': { badge: 'text-amber-700', bar: 'bg-amber-600' },
  'phase-4': { badge: 'text-emerald-700', bar: 'bg-emerald-600' },
  'phase-5': { badge: 'text-indigo-700', bar: 'bg-indigo-600' },
};

export function RoadmapSection() {
  const {
    authReady,
    user,
    profileLoading,
    authError,
    learning,
    signIn,
    setFocusTrack,
    toggleTopicCompleted,
    setTopicConfidence,
    setTopicNoteDraft,
    flushTopicNote,
    addCustomMilestone,
    deleteCustomMilestone,
    resetPersonalProgress,
  } = useLearningPath();

  const [activePhase, setActivePhase] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'remaining' | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>('cargo-workspaces');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPhaseId, setNewPhaseId] = useState('phase-5');
  const [newHours, setNewHours] = useState('4');
  const [newDrill, setNewDrill] = useState('');
  const [savingMilestone, setSavingMilestone] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [includeUncompletedInMd, setIncludeUncompletedInMd] = useState(false);
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);

  const allTopics = useMemo(
    () =>
      user
        ? [...INITIAL_ROADMAP_TOPICS, ...learning.customTopics]
        : INITIAL_ROADMAP_TOPICS,
    [user, learning.customTopics]
  );

  const completedSet = useMemo(
    () => new Set(user ? learning.completedTopicIds : []),
    [user, learning.completedTopicIds]
  );

  const totalHours = useMemo(
    () => allTopics.reduce((sum, t) => sum + t.hours, 0),
    [allTopics]
  );

  const completedHours = useMemo(
    () =>
      allTopics
        .filter((t) => completedSet.has(t.id))
        .reduce((sum, t) => sum + t.hours, 0),
    [allTopics, completedSet]
  );

  const completionPct =
    user && allTopics.length > 0
      ? Math.round((learning.completedTopicIds.length / allTopics.length) * 100)
      : 0;

  const activeTrackMeta =
    FOCUS_TRACKS.find((t) => t.id === learning.focusTrack) || FOCUS_TRACKS[0];

  const visiblePhases = useMemo(() => {
    return activePhase === 'all'
      ? ROADMAP_PHASES
      : ROADMAP_PHASES.filter((p) => p.id === activePhase);
  }, [activePhase]);

  const filterTopic = (topic: RoadmapTopic) => {
    const isDone = completedSet.has(topic.id);
    if (statusFilter === 'completed' && !isDone) return false;
    if (statusFilter === 'remaining' && isDone) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matches =
        topic.title.toLowerCase().includes(q) ||
        topic.objective.toLowerCase().includes(q) ||
        topic.concepts.some((c) => c.toLowerCase().includes(q));
      if (!matches) return false;
    }
    return true;
  };

  const handleAddCustomTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      void signIn();
      return;
    }
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    setSavingMilestone(true);
    try {
      const createdId = await addCustomMilestone({
        title: trimmed,
        phaseId: newPhaseId,
        hours: Number(newHours) || 4,
        drill: newDrill.trim(),
      });
      setNewTitle('');
      setNewDrill('');
      setShowAddForm(false);
      if (createdId) setExpandedId(createdId);
    } finally {
      setSavingMilestone(false);
    }
  };

  useEffect(() => {
    if (!exportModalOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setExportModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [exportModalOpen]);

  const markdownContent = useMemo(() => {
    if (!exportModalOpen) return '';
    const suffix = user?.uid || 'guest';
    let watchedLectureIds: string[] = [];
    let completedExerciseIds: string[] = [];
    let masteredFlashcardIds: string[] = [];

    try {
      const rawLectures = localStorage.getItem(`darth_rustic_watched_lectures_${suffix}`);
      if (rawLectures) {
        const parsed = JSON.parse(rawLectures) as unknown;
        if (Array.isArray(parsed)) watchedLectureIds = parsed.filter((x): x is string => typeof x === 'string');
      }
    } catch {
      // Ignore storage error
    }

    try {
      const rawExercises = localStorage.getItem(`darth_rustic_exercises_${suffix}`);
      if (rawExercises) {
        const parsed = JSON.parse(rawExercises) as unknown;
        if (Array.isArray(parsed)) completedExerciseIds = parsed.filter((x): x is string => typeof x === 'string');
      }
    } catch {
      // Ignore storage error
    }

    try {
      const rawFlashcards = localStorage.getItem(`darth_rustic_flashcards_v1_${suffix}`);
      if (rawFlashcards) {
        const parsed = JSON.parse(rawFlashcards) as { masteredIds?: unknown };
        if (Array.isArray(parsed?.masteredIds)) {
          masteredFlashcardIds = parsed.masteredIds.filter((x): x is string => typeof x === 'string');
        }
      }
    } catch {
      // Ignore storage error
    }

    return buildStudyMarkdown({
      learnerName: user?.displayName || user?.email || 'Guest Student',
      learnerEmail: user?.email,
      focusTrackLabel: activeTrackMeta.label,
      focusTrack: learning.focusTrack,
      learning,
      allTopics,
      watchedLectureIds,
      completedExerciseIds,
      masteredFlashcardIds,
      includeUncompleted: includeUncompletedInMd,
    });
  }, [exportModalOpen, user, activeTrackMeta.label, learning, allTopics, includeUncompletedInMd]);

  const handleDownloadMarkdown = () => {
    const today = new Date().toISOString().slice(0, 10);
    const blob = new Blob([markdownContent], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rust-study-progress-${today}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(markdownContent);
      setCopiedMarkdown(true);
      setTimeout(() => setCopiedMarkdown(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleExportJson = () => {
    if (!user) return;
    const payload = {
      learner: user.displayName || user.email,
      focusTrack: learning.focusTrack,
      exportedAt: new Date().toISOString(),
      completedCount: learning.completedTopicIds.length,
      totalTopics: allTopics.length,
      progress: learning,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'my-rust-learning-path.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    if (!user) return;
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    void resetPersonalProgress();
    setConfirmReset(false);
  };

  const handleCopy = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <section id="roadmap" className="py-16 lg:py-24 border-b border-slate-200 bg-[#EEF2F7]">
      <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-emerald-700 mb-2">
              Individual Learning Path &amp; Syllabus
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900"
              style={{ textWrap: 'balance' }}
            >
              Personal Rust Mastery Roadmap
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 mt-3">
              Every learner follows their own isolated learning path—choose your specialization
              track, check off completed modules, record private study notes, and add custom
              microprocessor lab milestones synced exclusively to your account.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {user && (
              <button
                type="button"
                onClick={() => setShowAddForm((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600"
              >
                <Plus className="w-4 h-4" />
                <span>Add Milestone</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setExportModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
            >
              <FileText className="w-3.5 h-3.5 text-sky-700" />
              <span>Export Markdown (.md)</span>
            </button>
            {user && (
              <button
                type="button"
                onClick={handleReset}
                onBlur={() => setConfirmReset(false)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 ${
                  confirmReset
                    ? 'bg-red-50 border-red-300 text-red-700 hover:bg-red-100'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{confirmReset ? 'Confirm Reset' : 'Reset'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Auth Gate / Individual Learner Workspace Card */}
        {!user ? (
          <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 bg-white mb-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-semibold text-orange-700">
                <Lock className="w-4 h-4" />
                <span>Private Per-User Progress</span>
              </div>
              <h3 className="font-display text-xl font-bold text-slate-900">
                Sign in to start following your personal Rust path
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Each account maintains a completely separate progression state starting cleanly at
                0%. Sign in with Google to unlock checkboxes, personal study notes, focus tracks,
                and custom lab milestones.
              </p>
              {authError && (
                <p className="text-xs font-medium text-red-700 pt-1">{authError}</p>
              )}
            </div>
            <button
              type="button"
              disabled={!authReady}
              onClick={() => void signIn()}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              <LogIn className="w-4 h-4" />
              <span>{authReady ? 'Sign in with Google' : 'Checking session...'}</span>
            </button>
          </div>
        ) : (
          <div className="p-6 rounded-2xl border border-slate-200 bg-white mb-8 shadow-xs space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <p className="text-xs text-slate-500">
                  Signed in as{' '}
                  <span className="font-medium text-slate-800">{user.email}</span>
                </p>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {user.displayName || 'Personal'}&rsquo;s Study Path
                  {profileLoading ? ' · Syncing...' : ''}
                </h3>
              </div>

              {/* Personal Specialization Track Picker */}
              <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
                {FOCUS_TRACKS.map((track) => (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => void setFocusTrack(track.id)}
                    className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      learning.focusTrack === track.id
                        ? 'bg-white text-sky-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {track.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-7 space-y-3">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-sm font-semibold text-slate-900">
                    Your Roadmap Completion
                  </span>
                  <span className="font-mono text-sm font-semibold text-sky-700 tabular-nums">
                    {learning.completedTopicIds.length} / {allTopics.length} modules (
                    {completionPct}%)
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={completionPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Your roadmap completion percentage"
                  className="h-2.5 w-full bg-slate-200 rounded-full overflow-hidden"
                >
                  <div
                    className="h-full bg-gradient-to-r from-orange-600 via-amber-500 to-emerald-600 transition-all duration-300"
                    style={{ width: `${completionPct}%` }}
                  />
                </div>
              </div>

              <div className="md:col-span-5 grid grid-cols-2 gap-4 md:border-l md:border-slate-200 md:pl-6">
                <div>
                  <p className="text-xs text-slate-500">Completed Effort</p>
                  <p className="font-mono text-lg font-semibold text-emerald-700 tabular-nums">
                    {completedHours} hrs
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Remaining Study</p>
                  <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                    {Math.max(0, totalHours - completedHours)} hrs
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Add Custom Milestone Form */}
        {user && showAddForm && (
          <form
            onSubmit={(e) => void handleAddCustomTopic(e)}
            className="mb-8 p-6 rounded-2xl border border-slate-200 bg-white space-y-4 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-slate-900">
                Add Custom Milestone to Your Path
              </h3>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="text-xs font-medium text-slate-500 hover:text-slate-800"
              >
                Cancel
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-5">
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Topic Title
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. STM32 Timer PWM & Input Capture Lab"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600 focus:bg-white"
                />
              </div>
              <div className="md:col-span-4">
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Curriculum Phase
                </label>
                <select
                  value={newPhaseId}
                  onChange={(e) => setNewPhaseId(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600 focus:bg-white"
                >
                  {ROADMAP_PHASES.map((phase) => (
                    <option key={phase.id} value={phase.id}>
                      {phase.index}. {phase.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-3">
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Estimated Hours
                </label>
                <input
                  type="number"
                  min={1}
                  max={40}
                  value={newHours}
                  onChange={(e) => setNewHours(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-600 focus:bg-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Practice Drill or Objective
              </label>
              <input
                type="text"
                maxLength={400}
                value={newDrill}
                onChange={(e) => setNewDrill(e.target.value)}
                placeholder="e.g. Measure servo duty-cycle pulse width using TIM2 interrupt"
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600 focus:bg-white"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingMilestone}
                className="px-4 py-2 min-h-[40px] text-xs font-medium text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors disabled:opacity-60"
              >
                {savingMilestone ? 'Saving...' : 'Save Milestone'}
              </button>
            </div>
          </form>
        )}

        {/* Filter & Search Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setActivePhase('all')}
              className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                activePhase === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Phases
            </button>
            {ROADMAP_PHASES.map((phase) => (
              <button
                key={phase.id}
                type="button"
                onClick={() => setActivePhase(phase.id)}
                className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  activePhase === phase.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {phase.index}. {phase.title.split('&')[0].split(',')[0].trim()}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {user && (
              <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl border border-slate-200">
                {(['all', 'remaining', 'completed'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg capitalize transition-colors whitespace-nowrap shrink-0 ${
                      statusFilter === status
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            )}

            <div className="relative flex-1 sm:w-56">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter modules or crates..."
                aria-label="Filter roadmap modules"
                className="w-full pl-9 pr-3 py-2 min-h-[40px] text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>
          </div>
        </div>

        {/* Phase Lists */}
        <div className="space-y-10">
          {visiblePhases.map((phase) => {
            const phaseTopics = allTopics
              .filter((t) => t.phaseId === phase.id)
              .filter(filterTopic);
            const totalInPhase = allTopics.filter((t) => t.phaseId === phase.id);
            const doneInPhase = totalInPhase.filter((t) => completedSet.has(t.id)).length;
            const phaseAccent = PHASE_ACCENTS[phase.id] || PHASE_ACCENTS['phase-1'];
            const isTrackPriority =
              user && activeTrackMeta.recommendedPhases.includes(phase.id);

            if (phaseTopics.length === 0 && (searchQuery.trim() || statusFilter !== 'all')) {
              return null;
            }

            return (
              <div key={phase.id} className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-3 border-b border-slate-300/70">
                  <div>
                    <h3 className="font-display text-xl font-bold tracking-tight text-slate-900">
                      <span className={phaseAccent.badge}>{phase.index}.</span> {phase.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1">
                      {phase.subtitle}
                      {isTrackPriority ? ` · Priority in ${activeTrackMeta.label}` : ''}
                    </p>
                  </div>
                  <div className="text-xs font-mono text-slate-700 tabular-nums shrink-0">
                    {user ? `${doneInPhase} / ${totalInPhase.length} completed` : `${totalInPhase.length} modules`}
                  </div>
                </div>

                <div className="divide-y divide-slate-200 border border-slate-200 rounded-2xl bg-white overflow-hidden shadow-xs">
                  {phaseTopics.map((topic) => {
                    const isDone = completedSet.has(topic.id);
                    const isExpanded = expandedId === topic.id;
                    const confidence = (user && learning.confidence[topic.id]) || 'learning';
                    const noteValue = (user && learning.notes[topic.id]) || '';

                    return (
                      <div key={topic.id} className="transition-colors">
                        <div className="p-4 sm:p-5 flex items-start sm:items-center justify-between gap-4 hover:bg-slate-50/80">
                          <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                            <button
                              type="button"
                              onClick={() => {
                                if (!user) {
                                  void signIn();
                                  return;
                                }
                                void toggleTopicCompleted(topic.id);
                              }}
                              aria-label={
                                !user
                                  ? `Sign in to track ${topic.title}`
                                  : isDone
                                  ? `Mark ${topic.title} as incomplete`
                                  : `Mark ${topic.title} as completed`
                              }
                              className="w-10 h-10 -ml-1.5 flex items-center justify-center rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-slate-100 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                            >
                              {isDone ? (
                                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                              ) : (
                                <Circle className="w-5 h-5 text-slate-300" />
                              )}
                            </button>

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-0.5">
                                <span
                                  className={`font-mono font-semibold tabular-nums ${phaseAccent.badge}`}
                                >
                                  {topic.code}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">{topic.hours}h</span>
                                <span aria-hidden="true">·</span>
                                <span className="truncate">{topic.concepts.join(' · ')}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedId(isExpanded ? null : topic.id)
                                }
                                className={`text-left font-display text-base font-semibold transition-colors focus-visible:outline-none focus-visible:underline ${
                                  isDone
                                    ? 'text-slate-500 line-through decoration-slate-300'
                                    : 'text-slate-900 hover:text-sky-700'
                                }`}
                              >
                                {topic.title}
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {user && (
                              <span
                                className={`hidden sm:inline-block text-xs capitalize font-medium ${
                                  isDone ? 'text-emerald-700' : 'text-slate-500'
                                }`}
                              >
                                {isDone ? 'Completed' : confidence}
                              </span>
                            )}

                            {user && topic.isCustom && (
                              <button
                                type="button"
                                onClick={() => void deleteCustomMilestone(topic.id)}
                                aria-label={`Delete custom milestone ${topic.title}`}
                                className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() =>
                                setExpandedId(isExpanded ? null : topic.id)
                              }
                              aria-expanded={isExpanded}
                              aria-label={
                                isExpanded
                                  ? `Collapse details for ${topic.title}`
                                  : `Expand details for ${topic.title}`
                              }
                              className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
                            >
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4" />
                              ) : (
                                <ChevronDown className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Expanded Study Detail Workspace */}
                        {isExpanded && (
                          <div className="px-5 pb-6 pt-3 bg-slate-50/90 border-t border-slate-100 grid grid-cols-1 lg:grid-cols-12 gap-6">
                            <div className="lg:col-span-7 space-y-4">
                              <div>
                                <p className="text-xs font-semibold text-slate-900 mb-1">
                                  Study Objective
                                </p>
                                <p className="text-sm leading-relaxed text-slate-600">
                                  {topic.objective}
                                </p>
                              </div>
                              <div>
                                <p className="text-xs font-semibold text-slate-900 mb-1">
                                  Why It Matters in Production &amp; Instrumentation
                                </p>
                                <p className="text-sm leading-relaxed text-slate-600">
                                  {topic.productionWhy}
                                </p>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                                <div>
                                  <p className="text-xs font-semibold text-slate-900 mb-1">
                                    Practice Drill
                                  </p>
                                  <p className="text-xs leading-relaxed text-slate-600">
                                    {topic.practiceDrill}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-xs font-semibold text-slate-900 mb-1">
                                    Canonical Reference
                                  </p>
                                  <p className="text-xs leading-relaxed text-slate-600">
                                    {topic.resource}
                                  </p>
                                </div>
                              </div>

                              {/* Confidence Selector */}
                              <div className="pt-2">
                                <p className="text-xs font-semibold text-slate-900 mb-2">
                                  Self-Assessment
                                </p>
                                <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 border border-slate-200 rounded-xl">
                                  {CONFIDENCE_OPTIONS.map((opt) => {
                                    const Icon = opt.icon;
                                    const selected = user && confidence === opt.value;
                                    return (
                                      <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => {
                                          if (!user) {
                                            void signIn();
                                            return;
                                          }
                                          void setTopicConfidence(topic.id, opt.value);
                                        }}
                                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                                          selected
                                            ? 'bg-white text-sky-700 shadow-xs'
                                            : 'text-slate-600 hover:text-slate-900'
                                        }`}
                                      >
                                        <Icon className="w-3.5 h-3.5" />
                                        <span>{opt.label}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>

                            <div className="lg:col-span-5 space-y-4">
                              <div className="rounded-xl overflow-hidden border border-slate-200 bg-[#0F1722]">
                                <div className="flex items-center justify-between px-3.5 py-2 border-b border-slate-800">
                                  <span className="text-[11px] font-mono text-slate-400">
                                    Rust Pattern
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleCopy(topic.id, topic.codeSnippet)}
                                    className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-300 hover:text-white"
                                  >
                                    {copiedId === topic.id ? (
                                      <>
                                        <Check className="w-3 h-3 text-emerald-400" />
                                        <span>Copied</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="w-3 h-3" />
                                        <span>Copy</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                                <pre className="p-3.5 text-xs font-mono leading-relaxed text-slate-100 overflow-x-auto">
                                  <code>{topic.codeSnippet}</code>
                                </pre>
                              </div>

                              <div>
                                <label
                                  htmlFor={`note-${topic.id}`}
                                  className="block text-xs font-semibold text-slate-900 mb-1.5"
                                >
                                  Personal Study Notes{' '}
                                  {user ? '(saved to your account)' : '(sign in to save)'}
                                </label>
                                <textarea
                                  id={`note-${topic.id}`}
                                  rows={3}
                                  disabled={!user}
                                  value={noteValue}
                                  onChange={(e) =>
                                    setTopicNoteDraft(topic.id, e.target.value)
                                  }
                                  onBlur={(e) =>
                                    void flushTopicNote(topic.id, e.target.value)
                                  }
                                  placeholder={
                                    user
                                      ? 'Capture borrow-checker insights, lab pinouts, or benchmarks...'
                                      : 'Sign in with Google to save private study notes for this module.'
                                  }
                                  className="w-full p-3 text-xs leading-relaxed bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600 disabled:bg-slate-100 disabled:text-slate-500"
                                />
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {visiblePhases.every(
            (phase) =>
              allTopics.filter((t) => t.phaseId === phase.id).filter(filterTopic).length === 0
          ) && (
            <div className="p-10 text-center border border-slate-200 rounded-2xl bg-white">
              <p className="font-display text-base font-semibold text-slate-900">
                No roadmap modules match your current filters
              </p>
              <p className="text-xs text-slate-600 mt-1 mb-4">
                Try clearing the search query or switching back to All Phases.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActivePhase('all');
                  setStatusFilter('all');
                  setSearchQuery('');
                }}
                className="px-4 py-2 min-h-[40px] text-xs font-medium text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Markdown Export & Preview Modal */}
      {exportModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="md-export-title"
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          onClick={() => setExportModalOpen(false)}
        >
          <div
            className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h3
                  id="md-export-title"
                  className="font-display text-lg font-bold text-slate-900 truncate"
                >
                  Export Study Progress &amp; Notes (.md)
                </h3>
                <p className="text-xs text-slate-500 truncate">
                  Formatted Markdown checklist ready for Obsidian, Notion, GitHub, or VS Code
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExportModalOpen(false)}
                aria-label="Close Markdown export"
                className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeUncompletedInMd}
                  onChange={(e) => setIncludeUncompletedInMd(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-orange-600 focus:ring-orange-600"
                />
                <span>Include uncompleted checklist items</span>
              </label>

              <div className="flex flex-wrap items-center gap-2">
                {user && (
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>JSON Backup</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void handleCopyMarkdown()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-[36px] text-xs font-medium text-slate-800 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  {copiedMarkdown ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Copied Markdown</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Markdown</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadMarkdown}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-[36px] text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download .md</span>
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto flex-1 bg-[#0F1722]">
              <pre className="font-mono text-xs leading-relaxed text-slate-100 whitespace-pre-wrap break-words">
                {markdownContent}
              </pre>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
