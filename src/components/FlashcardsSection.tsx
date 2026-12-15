import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Layers,
  RotateCcw,
  Shuffle,
} from 'lucide-react';
import {
  FLASHCARD_CATEGORIES,
  FlashcardCategory,
  FlashcardKind,
  RUST_FLASHCARDS,
  RustFlashcard,
} from '../data/flashcardsData';
import { useLearningPath } from '../context/LearningPathContext';

type CategoryFilter = 'All' | FlashcardCategory;
type KindFilter = 'All' | FlashcardKind | 'Review';

interface FlashcardProgress {
  masteredIds: string[];
  reviewIds: string[];
}

export function FlashcardsSection() {
  const { user } = useLearningPath();
  const storageKey = `darth_rustic_flashcards_v1_${user?.uid || 'guest'}`;

  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');
  const [kindFilter, setKindFilter] = useState<KindFilter>('All');
  const [customOrder, setCustomOrder] = useState<string[] | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [progress, setProgress] = useState<FlashcardProgress>({
    masteredIds: [],
    reviewIds: [],
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<FlashcardProgress>;
        setProgress({
          masteredIds: Array.isArray(parsed.masteredIds) ? parsed.masteredIds : [],
          reviewIds: Array.isArray(parsed.reviewIds) ? parsed.reviewIds : [],
        });
        return;
      }
      setProgress({ masteredIds: [], reviewIds: [] });
    } catch {
      setProgress({ masteredIds: [], reviewIds: [] });
    }
  }, [storageKey]);

  const saveProgress = (next: FlashcardProgress) => {
    setProgress(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }
  };

  const orderedCards = useMemo(() => {
    if (!customOrder) return RUST_FLASHCARDS;
    const byId = new Map(RUST_FLASHCARDS.map((card) => [card.id, card]));
    return customOrder
      .map((id) => byId.get(id))
      .filter((c): c is RustFlashcard => Boolean(c));
  }, [customOrder]);

  const deck = useMemo(() => {
    return orderedCards.filter((card) => {
      if (categoryFilter !== 'All' && card.category !== categoryFilter) {
        return false;
      }
      if (kindFilter === 'Review') {
        return progress.reviewIds.includes(card.id);
      }
      if (kindFilter !== 'All' && card.kind !== kindFilter) {
        return false;
      }
      return true;
    });
  }, [orderedCards, categoryFilter, kindFilter, progress.reviewIds]);

  const safeIndex = deck.length > 0 ? Math.min(currentIndex, deck.length - 1) : 0;
  const currentCard = deck[safeIndex] || null;

  const handleFilterCategory = (next: CategoryFilter) => {
    setCategoryFilter(next);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const handleFilterKind = (next: KindFilter) => {
    setKindFilter(next);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const handleNext = () => {
    if (deck.length <= 1) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % deck.length);
  };

  const handlePrev = () => {
    if (deck.length <= 1) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + deck.length) % deck.length);
  };

  const handleShuffle = () => {
    const ids = RUST_FLASHCARDS.map((c) => c.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setCustomOrder(ids);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const handleResetDeck = () => {
    setCustomOrder(null);
    setCategoryFilter('All');
    setKindFilter('All');
    setCurrentIndex(0);
    setIsFlipped(false);
    saveProgress({ masteredIds: [], reviewIds: [] });
  };

  const markCardStatus = (cardId: string, status: 'mastered' | 'review') => {
    const masteredSet = new Set(progress.masteredIds);
    const reviewSet = new Set(progress.reviewIds);

    if (status === 'mastered') {
      masteredSet.add(cardId);
      reviewSet.delete(cardId);
    } else {
      reviewSet.add(cardId);
      masteredSet.delete(cardId);
    }

    saveProgress({
      masteredIds: Array.from(masteredSet),
      reviewIds: Array.from(reviewSet),
    });

    if (deck.length > 1) {
      setIsFlipped(false);
      setCurrentIndex((prev) => (prev + 1) % deck.length);
    }
  };

  const handleCopyCode = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  const masteredCount = RUST_FLASHCARDS.filter((c) =>
    progress.masteredIds.includes(c.id)
  ).length;
  const reviewCount = RUST_FLASHCARDS.filter((c) =>
    progress.reviewIds.includes(c.id)
  ).length;
  const masteryPct = Math.round((masteredCount / RUST_FLASHCARDS.length) * 100);

  return (
    <section
      id="flashcards"
      className="py-16 lg:py-24 border-b border-slate-200 bg-[#F4F6FA]"
    >
      <div className="max-w-6xl mx-auto px-6">
        {/* Header + Deck Progress */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-orange-700 mb-2">
              Terminology &amp; Syntax Flashcards
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900"
              style={{ textWrap: 'balance' }}
            >
              Quick flashcards to lock in core Rust ideas
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 mt-3">
              Flip each card to test yourself on everyday Rust terms and syntax, mark the ones
              that click, and keep tricky concepts in your review queue.
            </p>
          </div>

          <div className="p-4 rounded-2xl border border-slate-200 bg-white min-w-[270px] shrink-0 space-y-2">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-xs font-semibold text-slate-900">
                Deck Mastery
              </span>
              <span className="font-mono text-xs font-semibold text-emerald-700 tabular-nums">
                {masteredCount} / {RUST_FLASHCARDS.length} ({masteryPct}%)
              </span>
            </div>
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200/70">
              <div
                className="h-full bg-gradient-to-r from-orange-500 via-amber-500 to-emerald-500 transition-all duration-300"
                style={{ width: `${masteryPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono tabular-nums">
              <span>{reviewCount} to review</span>
              <button
                type="button"
                onClick={handleResetDeck}
                className="inline-flex items-center gap-1 font-sans font-medium text-slate-600 hover:text-slate-900"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>

        {/* Category + Kind Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/80 rounded-xl border border-slate-200">
            {(['All', ...FLASHCARD_CATEGORIES] as CategoryFilter[]).map((cat) => {
              const isActive = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleFilterCategory(cat)}
                  className={`px-3.5 py-2 min-h-[36px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat === 'All' ? 'All Topics' : cat}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 p-1 bg-slate-200/80 rounded-xl border border-slate-200">
              {(
                [
                  { id: 'All', label: 'All Cards' },
                  { id: 'Terminology', label: 'Terminology' },
                  { id: 'Syntax', label: 'Syntax' },
                  { id: 'Review', label: `Needs Review (${reviewCount})` },
                ] as { id: KindFilter; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleFilterKind(opt.id)}
                  className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    kindFilter === opt.id
                      ? 'bg-white text-sky-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleShuffle}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              <Shuffle className="w-3.5 h-3.5 text-orange-600" />
              <span>Shuffle</span>
            </button>
          </div>
        </div>

        {/* Main Two-Column Flashcard Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left / Main Interactive Flip Card */}
          <div className="lg:col-span-8 space-y-4">
            {currentCard ? (
              <>
                <motion.div
                  key={`${currentCard.id}-${isFlipped ? 'back' : 'front'}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className={`rounded-2xl border overflow-hidden shadow-xs min-h-[360px] flex flex-col justify-between transition-colors ${
                    isFlipped
                      ? 'bg-[#0F172A] border-slate-800 text-slate-100'
                      : 'bg-white border-slate-200 text-slate-900'
                  }`}
                >
                  <div
                    className={`h-1.5 w-full ${
                      isFlipped
                        ? 'bg-gradient-to-r from-sky-400 to-emerald-400'
                        : 'bg-gradient-to-r from-orange-500 to-amber-500'
                    }`}
                  />

                  {/* Card Header Row */}
                  <div className="px-6 pt-5 pb-3 flex items-center justify-between gap-4 border-b border-slate-200/15">
                    <div
                      className={`flex flex-wrap items-center gap-2 text-xs ${
                        isFlipped ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      <span
                        className={`font-semibold ${
                          isFlipped ? 'text-sky-300' : 'text-orange-700'
                        }`}
                      >
                        {currentCard.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{currentCard.kind}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        Card {safeIndex + 1} of {deck.length}
                      </span>
                    </div>

                    <span
                      className={`text-xs font-medium ${
                        progress.masteredIds.includes(currentCard.id)
                          ? isFlipped
                            ? 'text-emerald-300'
                            : 'text-emerald-700'
                          : progress.reviewIds.includes(currentCard.id)
                            ? isFlipped
                              ? 'text-amber-300'
                              : 'text-amber-700'
                            : isFlipped
                              ? 'text-slate-400'
                              : 'text-slate-500'
                      }`}
                    >
                      {progress.masteredIds.includes(currentCard.id)
                        ? 'Mastered'
                        : progress.reviewIds.includes(currentCard.id)
                          ? 'In review'
                          : isFlipped
                            ? 'Answer'
                            : 'Prompt'}
                    </span>
                  </div>

                  {/* Card Body */}
                  {!isFlipped ? (
                    <button
                      type="button"
                      onClick={() => setIsFlipped(true)}
                      className="flex-1 w-full text-left px-6 py-8 flex flex-col justify-center gap-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-orange-600"
                    >
                      <div className="space-y-3">
                        <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                          {currentCard.term}
                        </h3>
                        <p className="text-base sm:text-lg leading-relaxed text-slate-700 max-w-2xl">
                          {currentCard.prompt}
                        </p>
                      </div>

                      {currentCard.frontCode && (
                        <pre className="p-4 rounded-xl bg-[#0F1722] border border-slate-800 font-mono text-xs sm:text-sm text-sky-200 overflow-x-auto">
                          <code>{currentCard.frontCode}</code>
                        </pre>
                      )}
                    </button>
                  ) : (
                    <div className="flex-1 px-6 py-6 space-y-5">
                      <div className="space-y-2">
                        <h3 className="font-display text-xl font-bold text-white">
                          {currentCard.term}
                        </h3>
                        <p className="text-sm sm:text-base leading-relaxed text-slate-200">
                          {currentCard.answer}
                        </p>
                      </div>

                      <div className="rounded-xl overflow-hidden border border-slate-700 bg-[#0B111A]">
                        <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800">
                          <span className="text-[11px] font-mono text-slate-400">
                            Syntax Example
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyCode(currentCard.id, currentCard.codeExample)
                            }
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded transition-colors"
                          >
                            {copiedId === currentCard.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>
                        <pre className="p-4 font-mono text-xs leading-relaxed text-slate-100 overflow-x-auto">
                          <code>{currentCard.codeExample}</code>
                        </pre>
                      </div>

                      <div className="p-3.5 rounded-xl border border-slate-700/80 bg-slate-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <p className="text-xs leading-relaxed text-amber-200">
                          <span className="font-semibold text-amber-300">Memory hook: </span>
                          {currentCard.rememberTip}
                        </p>
                        <span className="inline-flex items-center gap-1.5 text-xs font-mono text-sky-300 whitespace-nowrap shrink-0">
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Book Ch. {currentCard.linkedChapter}</span>
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Card Footer Flip + Controls */}
                  <div
                    className={`px-6 py-4 border-t flex flex-wrap items-center justify-between gap-3 ${
                      isFlipped
                        ? 'border-slate-800 bg-[#131D31]'
                        : 'border-slate-100 bg-slate-50/80'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setIsFlipped((prev) => !prev)}
                      className={`inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                        isFlipped
                          ? 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
                          : 'bg-orange-600 hover:bg-orange-700 text-white'
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>{isFlipped ? 'Show Prompt' : 'Flip Card'}</span>
                    </button>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => markCardStatus(currentCard.id, 'review')}
                        className={`px-3.5 py-2 min-h-[38px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                          isFlipped
                            ? 'border-amber-500/50 bg-amber-950/40 text-amber-200 hover:bg-amber-900/60'
                            : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                        }`}
                      >
                        Practice Again
                      </button>
                      <button
                        type="button"
                        onClick={() => markCardStatus(currentCard.id, 'mastered')}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                          isFlipped
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Got It</span>
                      </button>
                    </div>
                  </div>
                </motion.div>

                {/* Prev / Next Navigation Row */}
                <div className="flex items-center justify-between gap-4 px-1">
                  <button
                    type="button"
                    onClick={handlePrev}
                    disabled={deck.length <= 1}
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous Card</span>
                  </button>

                  <span className="text-xs font-mono text-slate-500 tabular-nums">
                    {safeIndex + 1} / {deck.length}
                  </span>

                  <button
                    type="button"
                    onClick={handleNext}
                    disabled={deck.length <= 1}
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Next Card</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <div className="p-10 rounded-2xl border border-slate-200 bg-white text-center space-y-3">
                <p className="font-display text-lg font-bold text-slate-900">
                  No cards waiting in &ldquo;Needs Review&rdquo;
                </p>
                <p className="text-xs text-slate-600">
                  Mark any tricky card with Practice Again or switch back to All Cards to keep
                  studying.
                </p>
                <button
                  type="button"
                  onClick={() => handleFilterKind('All')}
                  className="px-4 py-2 min-h-[40px] text-xs font-medium text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors"
                >
                  Show All Cards
                </button>
              </div>
            )}
          </div>

          {/* Right Column: Quick Card Index */}
          <div className="lg:col-span-4 border border-slate-200 rounded-2xl bg-white overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-900">
                Deck Cards
              </span>
              <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                {deck.length} shown
              </span>
            </div>

            <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto">
              {deck.map((card, idx) => {
                const isActive = currentCard?.id === card.id;
                const isMastered = progress.masteredIds.includes(card.id);
                const isReview = progress.reviewIds.includes(card.id);

                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => {
                      setCurrentIndex(idx);
                      setIsFlipped(false);
                    }}
                    className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 transition-colors ${
                      isActive ? 'bg-orange-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0">
                      <p
                        className={`text-xs font-semibold truncate ${
                          isActive ? 'text-orange-800' : 'text-slate-900'
                        }`}
                      >
                        {card.term}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {card.category} · {card.kind}
                      </p>
                    </div>

                    <span
                      className={`text-[11px] font-medium shrink-0 ${
                        isMastered
                          ? 'text-emerald-700'
                          : isReview
                            ? 'text-amber-700'
                            : 'text-slate-400'
                      }`}
                    >
                      {isMastered ? 'Mastered' : isReview ? 'Review' : `#${idx + 1}`}
                    </span>
                  </button>
                );
              })}

              {deck.length === 0 && (
                <div className="p-6 text-center text-xs text-slate-500">
                  No cards match this filter.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
