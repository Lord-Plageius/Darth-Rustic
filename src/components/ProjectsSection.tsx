import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, Terminal, X } from 'lucide-react';
import {
  ProjectCategory,
  RUST_PROJECTS,
  RustProject,
} from '../data/portfolioData';

const CATEGORIES: ProjectCategory[] = [
  'All Works',
  'Instrumentation',
  'Storage & I/O',
  'Networking',
  'Tooling',
];

const ACCENT_STYLES: Record<
  RustProject['accentTone'],
  { text: string; bar: string }
> = {
  orange: { text: 'text-orange-700 hover:text-orange-800', bar: 'bg-orange-600' },
  sky: { text: 'text-sky-700 hover:text-sky-800', bar: 'bg-sky-600' },
  emerald: { text: 'text-emerald-700 hover:text-emerald-800', bar: 'bg-emerald-600' },
  amber: { text: 'text-amber-700 hover:text-amber-800', bar: 'bg-amber-600' },
};

export function ProjectsSection() {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All Works');
  const [selectedProject, setSelectedProject] = useState<RustProject | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredProjects =
    activeCategory === 'All Works'
      ? RUST_PROJECTS
      : RUST_PROJECTS.filter((p) => p.category === activeCategory);

  useEffect(() => {
    if (!selectedProject) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedProject(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedProject]);

  const handleCopyCode = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard fallback ignored silently
    }
  };

  return (
    <section id="projects" className="py-16 lg:py-24 border-b border-slate-200 bg-[#F4F6FA]">
      <div className="max-w-6xl mx-auto px-6">
        {/* Section Header & Segmented Category Filter */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-sky-700 mb-2">
              01. Instrumentation &amp; Systems Portfolio
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900"
              style={{ textWrap: 'balance' }}
            >
              Production crates &amp; microprocessor builds
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/75 rounded-xl border border-slate-200 self-start"
          >
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`px-3.5 py-2 min-h-[40px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project, idx) => {
            const isFeatured =
              activeCategory === 'All Works' && idx === 0 && project.featured;
            const hasImage = Boolean(project.imageUrl) && !brokenImages[project.id];
            const accent = ACCENT_STYLES[project.accentTone];

            return (
              <article
                key={project.id}
                className={`group bg-white border border-slate-200/90 rounded-2xl overflow-hidden flex flex-col justify-between shadow-xs transition-transform duration-200 hover:-translate-y-0.5 ${
                  isFeatured ? 'md:col-span-2 lg:col-span-2' : 'col-span-1'
                }`}
              >
                {/* Top subtle chromatic rule matching category tone */}
                <div className={`h-1 w-full ${accent.bar}`} />

                {/* Media or Architectural Code Frame */}
                {project.imageUrl ? (
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    aria-label={`Inspect case study for ${project.title}`}
                    className={`relative w-full overflow-hidden bg-slate-100 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-orange-600 ${
                      isFeatured ? 'aspect-[16/9]' : 'aspect-[4/3]'
                    }`}
                  >
                    {hasImage ? (
                      <img
                        src={project.imageUrl}
                        alt={project.imageAlt || project.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenImages((prev) => ({ ...prev, [project.id]: true }))
                        }
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 p-6 text-center">
                        <Terminal className="w-8 h-8 text-orange-700 mb-2" />
                        <p className="font-display text-base font-semibold text-slate-800">
                          {project.title}
                        </p>
                      </div>
                    )}
                  </button>
                ) : (
                  /* Secondary code-signature frame for slots 5 & 6 */
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    aria-label={`Inspect case study for ${project.title}`}
                    className="w-full aspect-[4/3] bg-[#0F1722] p-5 flex flex-col justify-between text-left overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500"
                  >
                    <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                      <span className="truncate">{project.codeTitle}</span>
                      <span className="text-sky-400 shrink-0 ml-2">{project.edition}</span>
                    </div>
                    <pre className="font-mono text-[11px] leading-relaxed text-slate-200 overflow-hidden whitespace-pre-wrap line-clamp-6 my-2">
                      {project.codeSnippet}
                    </pre>
                    <div className="flex items-center justify-between text-xs font-mono text-slate-400 pt-2 border-t border-slate-800">
                      <span>{project.benchmarks[0]?.metric}</span>
                      <span className="text-emerald-400 tabular-nums">
                        {project.benchmarks[0]?.result}
                      </span>
                    </div>
                  </button>
                )}

                {/* Card Body — Zero-Pill Metadata Discipline */}
                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
                      <span className="font-medium text-slate-700">{project.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{project.year}</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.license}</span>
                    </div>

                    <h3 className="font-display text-xl font-bold tracking-tight text-slate-900 mb-2">
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="text-left hover:text-orange-700 transition-colors focus-visible:outline-none focus-visible:underline"
                      >
                        {project.title}
                      </button>
                    </h3>

                    <p className="text-sm leading-relaxed text-slate-600">
                      {project.summary}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                    <p className="text-xs font-mono text-slate-500 truncate">
                      {project.crates.join(' · ')}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 min-h-[36px] px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 rounded ${accent.text}`}
                    >
                      <span>Case Study</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Case Study Lightbox / Detail Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs text-slate-500 truncate">
                  {selectedProject.category} · {selectedProject.edition} ·{' '}
                  {selectedProject.repoSlug}
                </p>
                <h3
                  id="project-modal-title"
                  className="font-display text-lg sm:text-xl font-bold text-slate-900 truncate"
                >
                  {selectedProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close case study"
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {selectedProject.imageUrl && !brokenImages[selectedProject.id] && (
                <div className="aspect-[16/9] w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                  <img
                    src={selectedProject.imageUrl}
                    alt={selectedProject.imageAlt || selectedProject.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-7 space-y-3">
                  <h4 className="font-display text-sm font-semibold text-slate-900">
                    Architecture &amp; Hardware Model
                  </h4>
                  <p className="text-sm leading-relaxed text-slate-600">
                    {selectedProject.summary}
                  </p>
                  <p className="text-sm leading-relaxed text-slate-600">
                    {selectedProject.architectureNote}
                  </p>
                  <p className="text-xs font-mono text-slate-500 pt-1">
                    Crates: {selectedProject.crates.join(' · ')}
                  </p>
                </div>

                <div className="md:col-span-5">
                  <h4 className="font-display text-sm font-semibold text-slate-900 mb-3">
                    Measured Benchmarks
                  </h4>
                  <div className="border border-slate-200 rounded-xl overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                        <tr>
                          <th className="py-2.5 px-3 font-medium">Metric</th>
                          <th className="py-2.5 px-3 font-medium">Result</th>
                          <th className="py-2.5 px-3 font-medium">Baseline</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {selectedProject.benchmarks.map((row) => (
                          <tr key={row.metric}>
                            <td className="py-2.5 px-3 text-slate-700">{row.metric}</td>
                            <td className="py-2.5 px-3 font-mono font-semibold text-emerald-700 tabular-nums">
                              {row.result}
                            </td>
                            <td className="py-2.5 px-3 font-mono text-slate-500 tabular-nums">
                              {row.baseline}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Code Excerpt */}
              <div className="rounded-xl overflow-hidden border border-slate-200 bg-[#0F1722]">
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800">
                  <span className="text-xs font-mono text-slate-300 truncate">
                    {selectedProject.codeTitle}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyCode(selectedProject.id, selectedProject.codeSnippet)
                    }
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700 rounded transition-colors whitespace-nowrap shrink-0"
                  >
                    {copiedId === selectedProject.id ? (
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
                  <code>{selectedProject.codeSnippet}</code>
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
