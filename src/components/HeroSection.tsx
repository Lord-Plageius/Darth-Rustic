import { useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, Code2, Cpu, PlayCircle } from 'lucide-react';
import { ExerciseSource, HERO_MEDIA, HERO_METRICS } from '../data/portfolioData';

interface HeroSectionProps {
  onSelectExerciseTrack: (source: ExerciseSource) => void;
}

export function HeroSection({ onSelectExerciseTrack }: HeroSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const marqueeItems = [
    'Start from Zero · No Experience Needed',
    '12 Ordered Video Lectures',
    'Complete 21-Chapter Rust Book',
    'Video & Book Practice Exercises',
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

      <div className="relative max-w-6xl mx-auto px-6 pt-12 pb-10 lg:pt-16 lg:pb-14">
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
                Learn Rust step by step, through videos or the book.
              </h1>
              <p className="text-base leading-relaxed text-slate-300 max-w-xl mb-8">
                New to Rust? Pick your lane and start right away. Watch the 12 ordered video
                lectures, read all 21 chapters of the Rust Book in plain English, and practice
                with simple beginner exercises saved to your own private study path.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#videos"
                className="inline-flex items-center gap-2 px-4 py-3 min-h-[44px] text-sm font-medium text-white bg-orange-600 hover:bg-orange-500 rounded-lg transition-all duration-150 hover:-translate-y-0.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B111A] focus-visible:ring-orange-500"
              >
                <PlayCircle className="w-4 h-4" />
                <span>Watch Lectures 1–12</span>
              </a>
              <a
                href="#book"
                className="inline-flex items-center gap-2 px-4 py-3 min-h-[44px] text-sm font-medium text-slate-100 bg-slate-900/90 border border-slate-700 hover:border-sky-500/60 hover:bg-slate-800 rounded-lg transition-all duration-150 hover:-translate-y-0.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <BookOpen className="w-4 h-4 text-sky-400" />
                <span>Read the Book</span>
              </a>
              <button
                type="button"
                onClick={() => onSelectExerciseTrack('video')}
                className="inline-flex items-center gap-2 px-4 py-3 min-h-[44px] text-sm font-medium text-emerald-200 bg-emerald-950/50 border border-emerald-500/40 hover:bg-emerald-900/50 rounded-lg transition-all duration-150 hover:-translate-y-0.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <Code2 className="w-4 h-4 text-emerald-400" />
                <span>Practice Exercises</span>
              </button>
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
