import { useState } from 'react';
import { motion } from 'motion/react';
import { Cpu } from 'lucide-react';
import { HERO_MEDIA, HERO_METRICS } from '../data/portfolioData';

export function HeroSection() {
  const [imgFailed, setImgFailed] = useState(false);

  const marqueeItems = [
    'Start from Zero · No Experience Needed',
    '12 Ordered Video Lectures',
    'Complete 21-Chapter Rust Book',
    '16 Syntax & Terminology Flashcards',
    'Detailed Beginner Study Notes',
    'University of Nairobi · Microprocessor Tech & Instrumentation',
  ];

  const toneClasses = {
    orange: 'text-orange-400',
    sky: 'text-sky-400',
    emerald: 'text-emerald-400',
    amber: 'text-amber-400',
  };

  return (
    <section
      id="top"
      className="relative bg-[#0B111A] text-slate-100 border-b border-slate-800 overflow-hidden"
    >
      {/* Subtle architectural grid & directional ambient color washes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(rgba(148, 163, 184, 0.35) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-24 w-[28rem] h-[28rem] rounded-full bg-orange-600/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-12 right-0 w-[26rem] h-[26rem] rounded-full bg-sky-500/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 left-1/3 w-72 h-72 rounded-full bg-emerald-500/10 blur-3xl"
      />

      <div className="relative max-w-6xl mx-auto px-6 pt-12 pb-12 lg:pt-16 lg:pb-16">
        {/* Split-Screen Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28 }}
            className="lg:col-span-6 flex flex-col justify-between py-2"
          >
            <div>
              <p className="text-xs font-medium text-sky-300 tracking-wide mb-5">
                Beginner Rust Guide · B.Sc. Microprocessor Technology &amp; Instrumentation (UoN)
              </p>
              <h1
                className="font-display font-bold tracking-tight text-white leading-[1.08] mb-6"
                style={{
                  fontSize: 'clamp(2.2rem, 3.8vw, 3.4rem)',
                  textWrap: 'balance',
                }}
              >
                Learn Rust step by step, one focused tab at a time.
              </h1>
              <p className="text-base leading-relaxed text-slate-300 max-w-xl mb-6">
                New to Rust? Every section has its own dedicated workspace in the top bar—so you
                can focus cleanly on exercises, read the full 21-chapter book in plain English,
                watch all 12 video lectures, practice flashcards, or review detailed study notes
                without distractions.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-slate-800 bg-[#111927]/90 space-y-2">
              <p className="text-xs font-semibold text-orange-400">
                How to use this workspace
              </p>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-300">
                Use the top navigation buttons above to switch directly between{' '}
                <span className="text-white font-medium">Exercises</span>,{' '}
                <span className="text-white font-medium">The Book</span>,{' '}
                <span className="text-white font-medium">Quiz</span>,{' '}
                <span className="text-white font-medium">Sandbox</span>,{' '}
                <span className="text-white font-medium">Videos</span>,{' '}
                <span className="text-white font-medium">Roadmap</span>,{' '}
                <span className="text-white font-medium">Memory Lab</span>,{' '}
                <span className="text-white font-medium">Flashcards</span>, and{' '}
                <span className="text-white font-medium">Notes</span>.
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.06 }}
            className="lg:col-span-6"
          >
            <div className="relative w-full min-h-[320px] lg:h-full rounded-2xl overflow-hidden border border-slate-700/80 bg-slate-900">
              {!imgFailed ? (
                <img
                  src={HERO_MEDIA.imageUrl}
                  alt={HERO_MEDIA.imageAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full lg:h-full object-cover"
                />
              ) : (
                <div className="w-full h-full min-h-[320px] flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8 text-center">
                  <Cpu className="w-10 h-10 text-orange-400 mb-3" />
                  <p className="font-display text-lg font-semibold text-white">
                    Darth Rustic · Beginner Learning Lab
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    University of Nairobi · Microprocessor Tech &amp; Instrumentation
                  </p>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-6 pt-16">
                <p className="text-xs font-mono text-slate-200 tracking-tight">
                  {HERO_MEDIA.caption}
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width 4-Column Proof Metrics Strip */}
        <div className="mt-10 pt-8 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {HERO_METRICS.map((item) => (
            <div key={item.value} className="space-y-1.5">
              <div
                className={`font-display text-2xl sm:text-3xl font-bold tracking-tight tabular-nums ${toneClasses[item.tone]}`}
              >
                {item.value}
              </div>
              <p className="text-xs leading-relaxed text-slate-300">{item.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Subtle Section Divider Marquee Ribbon */}
      <div className="relative border-t border-slate-800 bg-[#101826] overflow-hidden py-3">
        <div className="animate-marquee text-xs font-medium text-slate-400 tracking-wide">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-6 px-3 whitespace-nowrap">
              {marqueeItems.map((label) => (
                <span key={`${dup}-${label}`} className="inline-flex items-center gap-6">
                  <span>{label}</span>
                  <span aria-hidden="true" className="text-sky-500/60">
                    ·
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
