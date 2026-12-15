import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  CheckCircle2,
  Copy,
  FileCode2,
  FlaskConical,
  Lightbulb,
  Loader2,
  Play,
  RotateCcw,
  Sparkles,
  Terminal,
  Trash2,
  XCircle,
} from 'lucide-react';
import { SANDBOX_PRESETS, SandboxPreset } from '../data/sandboxPresets';
import { useLearningPath } from '../context/LearningPathContext';

interface PlaygroundExecuteResponse {
  success: boolean;
  exitDetail?: string;
  stdout: string;
  stderr: string;
  error?: string;
}

interface PlaygroundFormatResponse {
  success: boolean;
  code: string;
  stderr?: string;
  error?: string;
}

interface SavedSnippet {
  id: string;
  name: string;
  code: string;
  savedAt: string;
}

interface BeginnerHint {
  title: string;
  advice: string;
}

function getBeginnerCompilerHint(stderr: string): BeginnerHint | null {
  if (!stderr) return null;

  if (stderr.includes('cannot assign twice to immutable variable')) {
    return {
      title: 'Variable is locked by default',
      advice:
        'In Rust, variables created with "let" cannot change. Add "mut" right after "let" (for example: "let mut x = 0;") to allow updates.',
    };
  }
  if (stderr.includes('borrow of moved value') || stderr.includes('use of moved value')) {
    return {
      title: 'Value was moved to a new owner',
      advice:
        'A heap value like String or Vec moved earlier and can no longer be used from the old variable. Pass a reference (&value) instead of moving it, or call .clone().',
    };
  }
  if (
    stderr.includes('mismatched types') &&
    stderr.includes('implicitly returns `()`')
  ) {
    return {
      title: 'Check for an extra semicolon on your return line',
      advice:
        'Adding ";" at the end of a function’s last line turns it into an empty statement (). Remove the semicolon on the value you want the function to return.',
    };
  }
  if (stderr.includes('mismatched types')) {
    return {
      title: 'Types do not match',
      advice:
        'Rust checks exact number and data types (such as u16 vs f32, or &str vs String). Check the expected type in the message or convert explicitly with "as f32".',
    };
  }
  if (stderr.includes('`main` function not found')) {
    return {
      title: 'Missing fn main()',
      advice:
        'Every runnable Rust program needs a "fn main() { ... }" entry point, or switch to "Run Tests" if you only wrote #[test] functions.',
    };
  }
  if (stderr.includes('cannot find value') || stderr.includes('cannot find function')) {
    return {
      title: 'Name not found in this scope',
      advice:
        'Double-check spelling, capitalization, and whether the variable or function was defined inside the same { } block.',
    };
  }
  if (stderr.includes('expected `;`')) {
    return {
      title: 'Missing semicolon',
      advice:
        'Rust statements inside a block usually end with ";". Check the line right above where the arrow points.',
    };
  }
  if (stderr.includes('non-exhaustive patterns')) {
    return {
      title: 'Unhandled enum option in match',
      advice:
        'Rust makes sure every enum choice is covered in a match block. Add the missing variant arm (or "_ => ...") so all cases are handled.',
    };
  }

  return null;
}

const BLANK_SCRATCHPAD_CODE = `fn greet(name: &str) {
    println!("Hello, {name}! Welcome to the Rust Sandbox.");
}

fn main() {
    greet("Darth Rustic");
}`;

export function SandboxSection() {
  const { user } = useLearningPath();
  const draftStorageKey = `darth_rustic_sandbox_draft_v1_${user?.uid || 'guest'}`;
  const snippetsStorageKey = `darth_rustic_sandbox_snippets_v1_${user?.uid || 'guest'}`;

  const [activePresetId, setActivePresetId] = useState<string>(SANDBOX_PRESETS[0].id);
  const [code, setCode] = useState<string>(SANDBOX_PRESETS[0].code);
  const [savedSnippets, setSavedSnippets] = useState<SavedSnippet[]>([]);
  const [snippetName, setSnippetName] = useState('');
  const [showSaveBox, setShowSaveBox] = useState(false);

  const [isRunning, setIsRunning] = useState(false);
  const [isFormatting, setIsFormatting] = useState(false);
  const [lastRunMode, setLastRunMode] = useState<'code' | 'tests'>('code');
  const [durationMs, setDurationMs] = useState<number | null>(null);
  const [result, setResult] = useState<PlaygroundExecuteResponse | null>(null);
  const [networkError, setNetworkError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showRawCompiler, setShowRawCompiler] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const gutterRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const savedDraft = localStorage.getItem(draftStorageKey);
      if (savedDraft) {
        const parsed = JSON.parse(savedDraft) as {
          presetId?: string;
          code?: string;
        };
        if (typeof parsed.code === 'string' && parsed.code.length > 0) {
          setCode(parsed.code);
        }
        if (typeof parsed.presetId === 'string') {
          setActivePresetId(parsed.presetId);
        }
      }
    } catch {
      // Ignore draft restore errors
    }

    try {
      const rawSnippets = localStorage.getItem(snippetsStorageKey);
      if (rawSnippets) {
        const parsed = JSON.parse(rawSnippets) as SavedSnippet[];
        if (Array.isArray(parsed)) {
          setSavedSnippets(parsed);
          return;
        }
      }
      setSavedSnippets([]);
    } catch {
      setSavedSnippets([]);
    }
  }, [draftStorageKey, snippetsStorageKey]);

  const updateCode = (nextCode: string, nextPresetId = activePresetId) => {
    setCode(nextCode);
    setActivePresetId(nextPresetId);
    try {
      localStorage.setItem(
        draftStorageKey,
        JSON.stringify({ presetId: nextPresetId, code: nextCode })
      );
    } catch {
      // Ignore storage quota issues
    }
  };

  const activePreset: SandboxPreset | null =
    SANDBOX_PRESETS.find((p) => p.id === activePresetId) || null;

  const lineNumbers = useMemo(() => {
    const count = Math.max(12, code.split('\n').length);
    return Array.from({ length: count }, (_, idx) => idx + 1);
  }, [code]);

  const beginnerHint = useMemo(() => {
    if (!result || result.success) return null;
    return getBeginnerCompilerHint(result.stderr);
  }, [result]);

  const handleSelectPreset = (preset: SandboxPreset) => {
    updateCode(preset.code, preset.id);
    setResult(null);
    setNetworkError(null);
    setShowRawCompiler(false);
  };

  const handleBlankScratchpad = () => {
    updateCode(BLANK_SCRATCHPAD_CODE, 'scratchpad');
    setResult(null);
    setNetworkError(null);
    setShowRawCompiler(false);
  };

  const handleResetPreset = () => {
    if (activePreset) {
      updateCode(activePreset.code, activePreset.id);
    } else {
      updateCode(BLANK_SCRATCHPAD_CODE, 'scratchpad');
    }
    setResult(null);
    setNetworkError(null);
  };

  const handleExecute = async (runTests: boolean) => {
    if (!code.trim() || isRunning) return;
    setIsRunning(true);
    setLastRunMode(runTests ? 'tests' : 'code');
    setNetworkError(null);
    const startedAt = performance.now();

    try {
      const res = await fetch('https://play.rust-lang.org/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channel: 'stable',
          mode: 'debug',
          edition: '2021',
          crateType: 'bin',
          tests: runTests,
          code,
          backtrace: false,
        }),
      });

      const data = (await res.json()) as PlaygroundExecuteResponse;
      setDurationMs(Math.round(performance.now() - startedAt));

      if (!res.ok || data.error) {
        setNetworkError(data.error || `Compiler service returned HTTP ${res.status}.`);
        setResult(null);
      } else {
        setResult(data);
        setShowRawCompiler(!data.success);
      }
    } catch {
      setNetworkError(
        'Could not reach the Rust compiler service right now. Check your internet connection and try again.'
      );
      setResult(null);
    } finally {
      setIsRunning(false);
    }
  };

  const handleFormat = async () => {
    if (!code.trim() || isFormatting) return;
    setIsFormatting(true);
    setNetworkError(null);

    try {
      const res = await fetch('https://play.rust-lang.org/format', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          edition: '2021',
        }),
      });
      const data = (await res.json()) as PlaygroundFormatResponse;
      if (res.ok && data.success && typeof data.code === 'string') {
        updateCode(data.code);
      } else if (data.stderr) {
        setNetworkError('Fix syntax errors first so rustfmt can format your code cleanly.');
      }
    } catch {
      setNetworkError('Unable to reach rustfmt right now.');
    } finally {
      setIsFormatting(false);
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleSaveSnippet = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = snippetName.trim();
    if (!trimmed || !code.trim()) return;
    const entry: SavedSnippet = {
      id: `snip_${Date.now()}`,
      name: trimmed,
      code,
      savedAt: new Date().toISOString().slice(0, 10),
    };
    const next = [entry, ...savedSnippets].slice(0, 12);
    setSavedSnippets(next);
    try {
      localStorage.setItem(snippetsStorageKey, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }
    setSnippetName('');
    setShowSaveBox(false);
  };

  const handleDeleteSnippet = (id: string) => {
    const next = savedSnippets.filter((s) => s.id !== id);
    setSavedSnippets(next);
    try {
      localStorage.setItem(snippetsStorageKey, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      void handleExecute(Boolean(activePreset?.defaultTestMode));
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const nextValue = `${code.slice(0, start)}    ${code.slice(end)}`;
      updateCode(nextValue);
      window.requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = start + 4;
          textareaRef.current.selectionEnd = start + 4;
        }
      });
    }
  };

  const handleEditorScroll = () => {
    if (textareaRef.current && gutterRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  return (
    <section id="sandbox" className="py-12 lg:py-16 bg-[#F4F6FA]">
      <div className="max-w-6xl mx-auto px-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-orange-700 mb-2">
              Browser Rust Code Sandbox · Real Rust Compiler
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900"
              style={{ textWrap: 'balance' }}
            >
              Type, run, and test Rust functions right here
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 mt-3">
              No setup needed. Pick one of the beginner templates below or write your own function,
              then click Run Code (or Run Tests for <code className="font-mono text-xs">#[test]</code>{' '}
              checks) to compile and see real output with plain-English compiler hints.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowSaveBox((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <BookmarkPlus className="w-3.5 h-3.5 text-sky-700" />
              <span>Save Snippet ({savedSnippets.length})</span>
            </button>

            <button
              type="button"
              onClick={handleBlankScratchpad}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                activePresetId === 'scratchpad'
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              <FileCode2 className="w-3.5 h-3.5" />
              <span>Blank Scratchpad</span>
            </button>
          </div>
        </div>

        {/* Starter Template Selector */}
        <div className="flex flex-wrap items-center gap-2 p-1.5 bg-white border border-slate-200 rounded-2xl">
          {SANDBOX_PRESETS.map((preset) => {
            const isActive = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                className={`px-3 py-2 min-h-[36px] text-xs font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-orange-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Optional Save / Saved Snippets Drawer */}
        {showSaveBox && (
          <div className="p-5 rounded-2xl border border-slate-200 bg-white space-y-4">
            <form
              onSubmit={handleSaveSnippet}
              className="flex flex-col sm:flex-row sm:items-end gap-3"
            >
              <div className="flex-1">
                <label
                  htmlFor="sandbox-snippet-name"
                  className="block text-xs font-semibold text-slate-800 mb-1"
                >
                  Save current code to your personal snippets
                </label>
                <input
                  id="sandbox-snippet-name"
                  type="text"
                  required
                  value={snippetName}
                  onChange={(e) => setSnippetName(e.target.value)}
                  placeholder="e.g. Lab 2 Voltage Divider Function"
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600 focus:bg-white"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 min-h-[36px] text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Save Locally
              </button>
            </form>

            {savedSnippets.length > 0 && (
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  Your Saved Snippets
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {savedSnippets.map((snip) => (
                    <div
                      key={snip.id}
                      className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-2"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          updateCode(snip.code, 'scratchpad');
                          setResult(null);
                        }}
                        className="text-left min-w-0 flex-1"
                      >
                        <p className="text-xs font-semibold text-slate-900 truncate hover:text-orange-700">
                          {snip.name}
                        </p>
                        <p className="text-[11px] font-mono text-slate-500">
                          {snip.savedAt}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSnippet(snip.id)}
                        aria-label={`Delete ${snip.name}`}
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Active Preset Context Strip */}
        {activePreset && (
          <div className="p-4 rounded-2xl border border-slate-200 bg-white flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                {activePreset.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                {activePreset.description}
              </p>
            </div>
            <div className="flex items-start gap-2 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200/80 text-xs text-amber-900 max-w-md shrink-0">
              <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>{activePreset.hint}</span>
            </div>
          </div>
        )}

        {/* Main Split Workspace: Editor + Output Console */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Pane: Interactive Code Editor */}
          <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-slate-800 bg-[#0F1722] flex flex-col shadow-sm">
            {/* Editor Toolbar */}
            <div className="px-4 py-3 border-b border-slate-800 bg-[#151F30] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
                <Terminal className="w-4 h-4 text-orange-400" />
                <span>src/main.rs</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={isFormatting}
                  onClick={() => void handleFormat()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                  <span>{isFormatting ? 'Formatting...' : 'Format'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleCopyCode()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors whitespace-nowrap"
                >
                  {copied ? (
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

                <button
                  type="button"
                  onClick={handleResetPreset}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Line Numbers + Editable Code Area */}
            <div className="relative flex flex-1 min-h-[380px] max-h-[520px] bg-[#0B111A]">
              <div
                ref={gutterRef}
                aria-hidden="true"
                className="w-11 py-4 pr-2.5 text-right font-mono text-xs leading-6 text-slate-600 select-none overflow-hidden bg-[#0D1420] border-r border-slate-800/80 shrink-0 tabular-nums"
              >
                {lineNumbers.map((num) => (
                  <div key={num}>{num}</div>
                ))}
              </div>

              <textarea
                ref={textareaRef}
                value={code}
                onChange={(e) => updateCode(e.target.value)}
                onKeyDown={handleEditorKeyDown}
                onScroll={handleEditorScroll}
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                autoCorrect="off"
                aria-label="Rust sandbox code editor"
                className="flex-1 w-full h-full min-h-[380px] p-4 font-mono text-xs sm:text-[13px] leading-6 text-slate-100 bg-transparent resize-none focus:outline-none overflow-auto"
              />
            </div>

            {/* Action Footer */}
            <div className="px-4 py-3 border-t border-slate-800 bg-[#151F30] flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] font-mono text-slate-400">
                Tip: Tab indents · Ctrl/Cmd + Enter runs
              </span>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={isRunning}
                  onClick={() => void handleExecute(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-semibold text-sky-200 hover:text-white bg-sky-950/70 hover:bg-sky-900 border border-sky-500/40 rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <FlaskConical className="w-3.5 h-3.5" />
                  <span>Run Tests</span>
                </button>

                <button
                  type="button"
                  disabled={isRunning}
                  onClick={() => void handleExecute(false)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] text-xs font-semibold text-white bg-orange-600 hover:bg-orange-500 rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  {isRunning ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Running...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Run Code</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Right Pane: Execution Output & Beginner Error Helper */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col shadow-xs">
            <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-900">
                  Output Console
                </span>
                {result && (
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                      result.success ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {result.success ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          {lastRunMode === 'tests' ? 'Tests Passed' : 'Compiled & Ran'}
                        </span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Needs a Fix</span>
                      </>
                    )}
                  </span>
                )}
              </div>

              {durationMs !== null && !isRunning && (
                <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                  {durationMs} ms
                </span>
              )}
            </div>

            <div className="p-5 flex-1 flex flex-col gap-4 overflow-y-auto">
              {isRunning && (
                <div className="flex-1 flex flex-col items-center justify-center py-12 text-center space-y-3">
                  <Loader2 className="w-7 h-7 text-orange-600 animate-spin" />
                  <p className="text-xs font-medium text-slate-700">
                    Compiling with rustc and running your code...
                  </p>
                </div>
              )}

              {!isRunning && networkError && (
                <div className="p-4 rounded-xl border border-red-200 bg-red-50 text-xs leading-relaxed text-red-900">
                  {networkError}
                </div>
              )}

              {!isRunning && !result && !networkError && (
                <div className="flex-1 flex flex-col items-center justify-center py-12 text-center space-y-2.5">
                  <Terminal className="w-8 h-8 text-slate-300" />
                  <p className="text-sm font-semibold text-slate-800">
                    Ready to run your Rust code
                  </p>
                  <p className="text-xs leading-relaxed text-slate-500 max-w-xs">
                    Edit any function on the left and press Run Code (or Run Tests for #[test]
                    functions) to see real output here.
                  </p>
                </div>
              )}

              {!isRunning && result && (
                <>
                  {/* Plain-English Beginner Error Hint */}
                  {beginnerHint && (
                    <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/80 space-y-1.5">
                      <div className="flex items-center gap-2 text-xs font-semibold text-amber-900">
                        <Lightbulb className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>Beginner Tip: {beginnerHint.title}</span>
                      </div>
                      <p className="text-xs leading-relaxed text-slate-700">
                        {beginnerHint.advice}
                      </p>
                    </div>
                  )}

                  {/* Standard Output */}
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Program Output
                    </p>
                    <pre className="p-4 rounded-xl bg-[#0B111A] border border-slate-800 font-mono text-xs leading-relaxed text-emerald-300 overflow-x-auto min-h-[110px] whitespace-pre-wrap">
                      {result.stdout.trim().length > 0
                        ? result.stdout
                        : result.success
                          ? '(Program finished with no printed output)'
                          : '(No output because compilation failed — check the compiler details below)'}
                    </pre>
                  </div>

                  {/* Compiler Details (stderr) */}
                  {result.stderr.trim().length > 0 && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                          Compiler Messages
                        </p>
                        <button
                          type="button"
                          onClick={() => setShowRawCompiler((prev) => !prev)}
                          className="text-[11px] font-medium text-sky-700 hover:text-sky-800"
                        >
                          {showRawCompiler ? 'Hide details' : 'Show compiler details'}
                        </button>
                      </div>
                      {showRawCompiler && (
                        <pre
                          className={`p-4 rounded-xl border font-mono text-[11px] leading-relaxed overflow-x-auto whitespace-pre-wrap ${
                            result.success
                              ? 'bg-slate-50 border-slate-200 text-slate-600'
                              : 'bg-red-950/95 border-red-900 text-red-100'
                          }`}
                        >
                          {result.stderr}
                        </pre>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
