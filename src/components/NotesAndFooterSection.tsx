import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  ListChecks,
  Search,
  Send,
  X,
} from 'lucide-react';
import { FIELD_NOTES, FieldNote } from '../data/portfolioData';
import { BrandLogo } from './Header';

const NOTE_ACCENTS: Record<
  FieldNote['accentTone'],
  { bar: string; text: string; bg: string }
> = {
  sky: {
    bar: 'bg-sky-600',
    text: 'text-sky-700',
    bg: 'bg-sky-50/70',
  },
  orange: {
    bar: 'bg-orange-600',
    text: 'text-orange-700',
    bg: 'bg-orange-50/70',
  },
  emerald: {
    bar: 'bg-emerald-600',
    text: 'text-emerald-700',
    bg: 'bg-emerald-50/70',
  },
  amber: {
    bar: 'bg-amber-600',
    text: 'text-amber-700',
    bg: 'bg-amber-50/70',
  },
};

export function NotesSection() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeNoteId, setActiveNoteId] = useState<string>(FIELD_NOTES[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredNotes = useMemo(() => {
    if (!searchQuery.trim()) return FIELD_NOTES;
    const q = searchQuery.toLowerCase();
    return FIELD_NOTES.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.topic.toLowerCase().includes(q) ||
        n.excerpt.toLowerCase().includes(q) ||
        n.paragraphs.some((p) => p.toLowerCase().includes(q)) ||
        n.syntaxBreakdown.some(
          (s) =>
            s.syntax.toLowerCase().includes(q) ||
            s.meaning.toLowerCase().includes(q)
        )
    );
  }, [searchQuery]);

  const activeNote: FieldNote =
    FIELD_NOTES.find((n) => n.id === activeNoteId) || FIELD_NOTES[0];

  const activeIndex = FIELD_NOTES.findIndex((n) => n.id === activeNote.id);
  const tone = NOTE_ACCENTS[activeNote.accentTone];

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
    <section id="notes" className="py-12 lg:py-16 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-sky-700 mb-2">
              Detailed Beginner Study Notes · 6 Complete Guides
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900"
              style={{ textWrap: 'balance' }}
            >
              Every core Rust idea explained slowly, line by line
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 mt-3">
              Reading raw Rust code without a guide is tough for beginners. Pick any topic on the
              left to read the full plain-English lesson, symbol decoder table, line-by-line code
              walkthrough, and mistake-prevention tips right here.
            </p>
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notes or syntax (e.g. mut, Option)..."
              aria-label="Search study notes"
              className="w-full pl-9 pr-3 py-2 min-h-[42px] text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600 focus:bg-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Pane: Study Guide Index */}
          <div className="lg:col-span-4 border border-slate-200 rounded-2xl bg-slate-50/70 overflow-hidden lg:sticky lg:top-20">
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-100/70 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800">
                Study Guide Topics
              </span>
              <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                {filteredNotes.length} guides
              </span>
            </div>

            <div className="divide-y divide-slate-200/80">
              {filteredNotes.map((note) => {
                const isActive = note.id === activeNote.id;
                const itemTone = NOTE_ACCENTS[note.accentTone];
                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => setActiveNoteId(note.id)}
                    className={`w-full text-left px-4 py-3.5 flex items-start gap-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-600 ${
                      isActive ? 'bg-white' : 'hover:bg-white/70'
                    }`}
                  >
                    <span
                      className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                        isActive ? itemTone.bar : 'bg-slate-300'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500">
                        <span className="tabular-nums">Guide {note.index}</span>
                        <span>{note.readTime}</span>
                      </div>
                      <p
                        className={`text-sm font-medium leading-snug mt-0.5 ${
                          isActive ? 'text-slate-900 font-semibold' : 'text-slate-700'
                        }`}
                      >
                        {note.title}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-1">{note.topic}</p>
                    </div>
                  </button>
                );
              })}

              {filteredNotes.length === 0 && (
                <div className="p-6 text-center text-xs text-slate-500">
                  No guides match &ldquo;{searchQuery}&rdquo;.
                </div>
              )}
            </div>
          </div>

          {/* Right Pane: Full Inline Study Guide Reader */}
          <article className="lg:col-span-8 border border-slate-200 rounded-2xl bg-white overflow-hidden shadow-xs">
            <div className={`h-1.5 w-full ${tone.bar}`} />

            <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/60">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
                <span className={`font-mono font-semibold tabular-nums ${tone.text}`}>
                  Guide {activeNote.index} of {FIELD_NOTES.length}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-slate-700">{activeNote.topic}</span>
                <span aria-hidden="true">·</span>
                <span>{activeNote.readTime}</span>
              </div>
              <h3 className="font-display text-2xl font-bold tracking-tight text-slate-900">
                {activeNote.title}
              </h3>
              <p className="text-sm leading-relaxed text-slate-600 mt-2">
                {activeNote.excerpt}
              </p>
            </div>

            <div className="p-6 space-y-7">
              {/* Step-by-Step Plain English Explanation */}
              <div className="space-y-3.5">
                <div className="flex items-center gap-2 text-sm font-display font-bold text-slate-900">
                  <BookOpen className="w-4 h-4 text-sky-700 shrink-0" />
                  <h4>Plain-English Lesson</h4>
                </div>
                <div className="space-y-3">
                  {activeNote.paragraphs.map((para, idx) => (
                    <p
                      key={`${activeNote.id}-p-${idx}`}
                      className="text-sm sm:text-[15px] leading-relaxed text-slate-700"
                    >
                      {para}
                    </p>
                  ))}
                </div>
              </div>

              {/* Syntax Decoder Table */}
              <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50/70">
                <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-100/80">
                  <h4 className="text-xs font-semibold text-slate-900">
                    Syntax &amp; Keyword Decoder
                  </h4>
                </div>
                <div className="divide-y divide-slate-200/80">
                  {activeNote.syntaxBreakdown.map((item) => (
                    <div
                      key={item.syntax}
                      className="p-3.5 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 items-start"
                    >
                      <code className="md:col-span-5 text-xs font-mono text-slate-900 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 block overflow-x-auto">
                        {item.syntax}
                      </code>
                      <p className="md:col-span-7 text-xs sm:text-sm leading-relaxed text-slate-700">
                        {item.meaning}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Annotated Code Specimen + Line-by-Line Walkthrough */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-display font-bold text-slate-900">
                  <Code2 className="w-4 h-4 text-orange-600 shrink-0" />
                  <h4>Worked Code Example &amp; Line-by-Line Walkthrough</h4>
                </div>

                <div className="rounded-xl overflow-hidden border border-slate-200 bg-[#0F1722]">
                  <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800">
                    <span className="text-xs font-mono text-slate-300 truncate">
                      {activeNote.codeTitle}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(activeNote.id, activeNote.codeSnippet)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700 rounded transition-colors shrink-0"
                    >
                      {copiedId === activeNote.id ? (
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
                  <pre className="p-4 text-xs font-mono leading-relaxed text-slate-100 overflow-x-auto">
                    <code>{activeNote.codeSnippet}</code>
                  </pre>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-100/80">
                    <span className="text-xs font-semibold text-slate-800">
                      Every Line Explained
                    </span>
                  </div>
                  <div className="divide-y divide-slate-200/80">
                    {activeNote.codeWalkthrough.map((step, idx) => (
                      <div
                        key={`${activeNote.id}-walk-${idx}`}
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

              {/* Common Beginner Mistake */}
              <div className="p-5 rounded-xl border border-amber-200 bg-amber-50/60 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-900">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Common Mistake: {activeNote.commonMistake.title}</span>
                </div>
                <pre className="p-3.5 rounded-lg bg-[#0F1722] border border-slate-800 text-xs font-mono leading-relaxed text-amber-200 overflow-x-auto">
                  <code>{activeNote.commonMistake.wrongCode}</code>
                </pre>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-white border border-amber-200/80 space-y-1">
                    <p className="text-[11px] font-semibold text-amber-900">
                      Why it fails
                    </p>
                    <p className="text-xs leading-relaxed text-slate-700">
                      {activeNote.commonMistake.whyItFails}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-white border border-emerald-200 space-y-1">
                    <p className="text-[11px] font-semibold text-emerald-900">
                      How to fix it
                    </p>
                    <p className="text-xs leading-relaxed text-slate-700">
                      {activeNote.commonMistake.fix}
                    </p>
                  </div>
                </div>
              </div>

              {/* Key Rules Checklist */}
              <div className="p-5 rounded-xl border border-emerald-200 bg-emerald-50/50 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-900">
                  <ListChecks className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Quick Rules to Remember</span>
                </div>
                <ul className="space-y-2">
                  {activeNote.quickChecklist.map((rule, idx) => (
                    <li
                      key={`${activeNote.id}-rule-${idx}`}
                      className="flex items-start gap-2.5 text-xs sm:text-sm leading-relaxed text-slate-700"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Prev / Next Study Guide Navigation */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={activeIndex <= 0}
                  onClick={() =>
                    setActiveNoteId(FIELD_NOTES[Math.max(0, activeIndex - 1)].id)
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous Guide</span>
                </button>

                <button
                  type="button"
                  disabled={activeIndex >= FIELD_NOTES.length - 1}
                  onClick={() =>
                    setActiveNoteId(
                      FIELD_NOTES[Math.min(FIELD_NOTES.length - 1, activeIndex + 1)].id
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-medium text-white bg-orange-600 hover:bg-orange-700 rounded-lg disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Next Guide</span>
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

interface SiteFooterProps {
  contactOpen: boolean;
  onOpenContact: () => void;
  onCloseContact: () => void;
}

export function SiteFooter({
  contactOpen,
  onOpenContact,
  onCloseContact,
}: SiteFooterProps) {
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [inquiryTopic, setInquiryTopic] = useState(
    'Microprocessor & Embedded Rust Collaboration'
  );
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && contactOpen) {
        onCloseContact();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [contactOpen, onCloseContact]);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !senderEmail.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  const resetAndCloseContact = () => {
    setSubmitted(false);
    setSenderName('');
    setSenderEmail('');
    setMessage('');
    onCloseContact();
  };

  return (
    <>
      <footer className="bg-[#0B111A] text-slate-300 py-8 border-t border-slate-800">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrandLogo />
            <div>
              <p className="font-display text-base font-bold text-white">Darth Rustic</p>
              <p className="text-xs text-slate-400">
                Microprocessor Technology &amp; Instrumentation · University of Nairobi ·
                Beginner Rust Study Guide
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenContact}
            className="text-xs font-semibold text-orange-400 hover:text-orange-300 transition-colors whitespace-nowrap shrink-0"
          >
            Get in Touch
          </button>
        </div>
      </footer>

      {/* Contact / Inquiry Modal */}
      {contactOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-modal-title"
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          onClick={resetAndCloseContact}
        >
          <div
            className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3
                  id="contact-modal-title"
                  className="font-display text-lg font-bold text-slate-900"
                >
                  Start a Conversation
                </h3>
                <p className="text-xs text-slate-500">
                  Embedded Rust, UoN lab instrumentation, or study roadmap mentorship
                </p>
              </div>
              <button
                type="button"
                onClick={resetAndCloseContact}
                aria-label="Close contact dialog"
                className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submitted ? (
              <div className="p-8 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-700 mx-auto flex items-center justify-center">
                  <Check className="w-6 h-6" />
                </div>
                <h4 className="font-display text-lg font-bold text-slate-900">
                  Inquiry Recorded
                </h4>
                <p className="text-sm text-slate-600">
                  Thanks, {senderName}. Your note regarding{' '}
                  <span className="font-medium text-slate-900">{inquiryTopic}</span> has been
                  prepared for follow-up at{' '}
                  <span className="font-mono text-xs">{senderEmail}</span>.
                </p>
                <button
                  type="button"
                  onClick={resetAndCloseContact}
                  className="px-5 py-2.5 min-h-[44px] text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="p-6 space-y-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Wanjiku Kamau"
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600 focus:bg-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="student@students.uonbi.ac.ke"
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600 focus:bg-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-topic"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={inquiryTopic}
                    onChange={(e) => setInquiryTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600 focus:bg-white"
                  >
                    <option>Microprocessor &amp; Embedded Rust Collaboration</option>
                    <option>Lab Instrumentation Firmware Review</option>
                    <option>Rust Book &amp; Study Roadmap Guidance</option>
                    <option>Systems Engineering Opportunities</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share context about your microcontroller setup, lab project, or Rust study goals..."
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600 focus:bg-white"
                  />
                </div>
                <div className="pt-2 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={resetAndCloseContact}
                    className="px-4 py-2.5 min-h-[44px] text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send Message</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
