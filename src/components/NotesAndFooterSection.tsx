import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, Send, X } from 'lucide-react';
import { FIELD_NOTES, FieldNote } from '../data/portfolioData';

interface NotesAndFooterSectionProps {
  contactOpen: boolean;
  onOpenContact: () => void;
  onCloseContact: () => void;
}

const NOTE_ACCENTS: Record<FieldNote['accentTone'], { bar: string; link: string }> = {
  sky: { bar: 'bg-sky-600', link: 'text-sky-700 hover:text-sky-800' },
  orange: { bar: 'bg-orange-600', link: 'text-orange-700 hover:text-orange-800' },
  emerald: { bar: 'bg-emerald-600', link: 'text-emerald-700 hover:text-emerald-800' },
};

export function NotesAndFooterSection({
  contactOpen,
  onOpenContact,
  onCloseContact,
}: NotesAndFooterSectionProps) {
  const [activeNote, setActiveNote] = useState<FieldNote | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [inquiryTopic, setInquiryTopic] = useState(
    'Microprocessor & Embedded Rust Collaboration'
  );
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeNote) setActiveNote(null);
        if (contactOpen) onCloseContact();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeNote, contactOpen, onCloseContact]);

  const handleCopy = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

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
      <section id="notes" className="py-16 lg:py-24 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6">
          <div className="max-w-xl mb-10">
            <p className="text-xs font-medium text-sky-700 mb-2">
              06. Beginner Cheat Sheets
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900"
              style={{ textWrap: 'balance' }}
            >
              Three core ideas that make Rust click
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FIELD_NOTES.map((note) => {
              const tone = NOTE_ACCENTS[note.accentTone];
              return (
                <article
                  key={note.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 overflow-hidden flex flex-col justify-between hover:bg-white hover:shadow-xs transition-all"
                >
                  <div className={`h-1 w-full ${tone.bar}`} />
                  <div className="p-6 flex-1 flex flex-col justify-between gap-6">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
                        <span className="font-mono tabular-nums">{note.index}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-slate-700">{note.topic}</span>
                        <span aria-hidden="true">·</span>
                        <span>{note.readTime}</span>
                      </div>
                      <h3 className="font-display text-lg font-bold tracking-tight text-slate-900 mb-2.5">
                        <button
                          type="button"
                          onClick={() => setActiveNote(note)}
                          className="text-left hover:text-orange-700 transition-colors focus-visible:outline-none focus-visible:underline"
                        >
                          {note.title}
                        </button>
                      </h3>
                      <p className="text-sm leading-relaxed text-slate-600">{note.excerpt}</p>
                    </div>

                    <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-xs">
                      <span className="text-slate-500">{note.published}</span>
                      <button
                        type="button"
                        onClick={() => setActiveNote(note)}
                        className={`inline-flex items-center gap-1 font-semibold whitespace-nowrap ${tone.link}`}
                      >
                        <span>Read Note</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Deep Obsidian Editorial Footer */}
      <footer className="bg-[#0B111A] text-slate-300 py-10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-display text-base font-bold text-white">Darth Rustic</p>
            <p className="text-xs text-slate-400 mt-1">
              Microprocessor Technology &amp; Instrumentation · University of Nairobi · Rust
              Study Monograph
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-300">
            <a href="#exercises" className="hover:text-white transition-colors">
              Exercises
            </a>
            <a href="#book" className="hover:text-white transition-colors">
              The Book
            </a>
            <a href="#videos" className="hover:text-white transition-colors">
              Videos
            </a>
            <a href="#roadmap" className="hover:text-white transition-colors">
              Roadmap
            </a>
            <a href="#concepts" className="hover:text-white transition-colors">
              Memory Lab
            </a>
            <button
              type="button"
              onClick={onOpenContact}
              className="text-orange-400 hover:text-orange-300 font-semibold transition-colors"
            >
              Get in Touch
            </button>
          </div>
        </div>
      </footer>

      {/* Field Note Monograph Modal */}
      {activeNote && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="note-modal-title"
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          onClick={() => setActiveNote(null)}
        >
          <div
            className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs text-slate-500">
                  {activeNote.index} · {activeNote.topic} · {activeNote.readTime} ·{' '}
                  {activeNote.published}
                </p>
                <h3
                  id="note-modal-title"
                  className="font-display text-lg font-bold text-slate-900 truncate"
                >
                  {activeNote.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveNote(null)}
                aria-label="Close note"
                className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {activeNote.paragraphs.map((para, idx) => (
                <p key={idx} className="text-sm sm:text-base leading-relaxed text-slate-700">
                  {para}
                </p>
              ))}

              <div className="rounded-xl overflow-hidden border border-slate-200 bg-[#0F1722]">
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800">
                  <span className="text-xs font-mono text-slate-300">
                    {activeNote.codeTitle}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(activeNote.id, activeNote.codeSnippet)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-200 hover:text-white bg-slate-800 rounded transition-colors"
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
            </div>
          </div>
        </div>
      )}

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
