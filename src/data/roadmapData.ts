export type ConfidenceLevel = 'learning' | 'practiced' | 'mastered';

export interface RoadmapTopic {
  id: string;
  phaseId: string;
  code: string;
  title: string;
  hours: number;
  concepts: string[];
  objective: string;
  productionWhy: string;
  resource: string;
  practiceDrill: string;
  codeSnippet: string;
  isCustom?: boolean;
}

export interface RoadmapPhase {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  targetOutcome: string;
}

export const ROADMAP_PHASES: RoadmapPhase[] = [
  {
    id: 'phase-1',
    index: '01',
    title: 'Foundations & Tooling',
    subtitle: 'Cargo, algebraic data types, deterministic error handling, and benchmark harnesses',
    targetOutcome: 'Ship well-structured CLI crates with zero clippy warnings and criterion benchmarks.',
  },
  {
    id: 'phase-2',
    index: '02',
    title: 'Ownership, Borrowing & Lifetimes',
    subtitle: 'Move semantics, borrow checker rules, lifetime elision, and smart pointers',
    targetOutcome: 'Reason fluidly about stack vs heap layout and zero-copy borrowed APIs.',
  },
  {
    id: 'phase-3',
    index: '03',
    title: 'Traits, Generics & Type-State',
    subtitle: 'Monomorphization, trait objects, associated types, and declarative/proc macros',
    targetOutcome: 'Encode domain invariants directly into types so invalid states fail to compile.',
  },
  {
    id: 'phase-4',
    index: '04',
    title: 'Concurrency & Async Runtimes',
    subtitle: 'Send/Sync bounds, atomics, Pin/Waker futures, and Tokio backpressure patterns',
    targetOutcome: 'Design deadlock-free multi-threaded services with bounded memory under load.',
  },
  {
    id: 'phase-5',
    index: '05',
    title: 'Systems, FFI & Unsafe Invariants',
    subtitle: 'Raw pointers, Stacked Borrows, C FFI, no_std targets, and Miri/flamegraph profiling',
    targetOutcome: 'Wrap minimal unsafe primitives in sound safe abstractions verified with Miri.',
  },
];

export const INITIAL_ROADMAP_TOPICS: RoadmapTopic[] = [
  // Phase 1
  {
    id: 'cargo-workspaces',
    phaseId: 'phase-1',
    code: '1.1',
    title: 'Cargo Workspaces, Profiles & Feature Flags',
    hours: 4,
    concepts: ['workspace.dependencies', 'additive features', 'LTO & codegen-units'],
    objective: 'Structure multi-crate repositories with shared dependency versions and clean feature gates.',
    productionWhy: 'Prevents dependency version drift and allows core #[no_std] libraries to remain decoupled from CLI or server binaries.',
    resource: 'The Cargo Book — Workspaces & Features',
    practiceDrill: 'Split a single binary project into crates/core (library) and crates/cli (binary) sharing workspace lints.',
    codeSnippet: `[workspace]
members = ["crates/core", "crates/cli"]
resolver = "2"

[workspace.lints.rust]
unsafe_op_in_unsafe_fn = "deny"`,
  },
  {
    id: 'enums-pattern-matching',
    phaseId: 'phase-1',
    code: '1.2',
    title: 'Algebraic Data Types & Exhaustive Matching',
    hours: 5,
    concepts: ['tagged unions', 'Option / Result combinators', 'let-else'],
    objective: 'Model domain states with enums carrying variant-specific data and match exhaustively.',
    productionWhy: 'Eliminates null pointer dereferences and forces every new protocol state to be handled at every call site.',
    resource: 'The Rust Programming Language Ch. 6',
    practiceDrill: 'Write a JSON token parser using enums and let-else without unwrap().',
    codeSnippet: `enum Frame {
    Data { stream_id: u32, payload: Vec<u8> },
    Ping(u64),
    GoAway { code: u16 },
}

fn handle(frame: Frame) {
    let Frame::Data { stream_id, payload } = frame else { return };
    println!("stream {stream_id}: {} bytes", payload.len());
}`,
  },
  {
    id: 'error-architecture',
    phaseId: 'phase-1',
    code: '1.3',
    title: 'Error Architecture: thiserror vs anyhow',
    hours: 4,
    concepts: ['std::error::Error', '#[from] conversions', 'context chains'],
    objective: 'Design typed library errors for callers to match on, and contextual error reports at application boundaries.',
    productionWhy: 'Lets downstream libraries inspect exact failure variants while giving operators clean backtraces in logs.',
    resource: 'Rust Design Patterns — Error Handling',
    practiceDrill: 'Create a StorageError enum with thiserror and wrap I/O failures with file-path context.',
    codeSnippet: `#[derive(Debug, thiserror::Error)]
pub enum ConfigError {
    #[error("failed reading config file {path}")]
    Io { path: String, #[source] source: std::io::Error },
    #[error("port {0} is out of valid range")]
    InvalidPort(u16),
}`,
  },
  {
    id: 'testing-criterion',
    phaseId: 'phase-1',
    code: '1.4',
    title: 'Unit Tests, Doc-Tests & Criterion Benchmarks',
    hours: 5,
    concepts: ['#[cfg(test)]', 'property testing', 'criterion::black_box'],
    objective: 'Build repeatable test suites and statistically sound microbenchmarks that defeat dead-code elimination.',
    productionWhy: 'Catches performance regressions before merge and keeps README code examples compiled in CI.',
    resource: 'Criterion.rs User Guide',
    practiceDrill: 'Benchmark Vec::with_capacity vs unallocated push across 10,000 items using criterion.',
    codeSnippet: `fn bench_alloc(c: &mut criterion::Criterion) {
    c.bench_function("vec_prealloc_10k", |b| {
        b.iter(|| {
            let mut v = Vec::with_capacity(10_000);
            for i in 0..10_000 { v.push(criterion::black_box(i)); }
            v
        });
    });
}`,
  },

  // Phase 2
  {
    id: 'move-copy-layout',
    phaseId: 'phase-2',
    code: '2.1',
    title: 'Stack Frames, Heap Buffers & Move Semantics',
    hours: 6,
    concepts: ['Copy vs Move', 'Drop order', 'size_of::<T>()'],
    objective: 'Trace byte-for-byte what happens on stack vs heap when values are moved, cloned, or dropped.',
    productionWhy: 'Explains why Rust needs no garbage collector and how RAII deterministically closes sockets and files.',
    resource: 'The Rustonomicon — Ownership & Drops',
    practiceDrill: 'Inspect std::mem::size_of for String, Vec<u8>, Option<&u64>, and Box<dyn Trait>.',
    codeSnippet: `let s1 = String::from("ferrum"); // 24-byte stack header -> heap buffer
let s2 = s1; // shallow bitwise copy of ptr/len/cap; s1 invalidated
// println!("{s1}"); // E0382: borrow of moved value`,
  },
  {
    id: 'borrow-checker-nll',
    phaseId: 'phase-2',
    code: '2.2',
    title: 'Aliasing XOR Mutability & Non-Lexical Lifetimes',
    hours: 6,
    concepts: ['&T vs &mut T', 'NLL regions', 'reborrowing'],
    objective: 'Internalize why Rust forbids simultaneous shared and exclusive references and how NLL ends borrows at last use.',
    productionWhy: 'Prevents iterator invalidation and data races at compile time without runtime reference checks.',
    resource: 'Jon Gjengset — Rust for Rustaceans Ch. 1',
    practiceDrill: 'Refactor a struct method taking &mut self into split-field borrows so callers can mutate disjoint fields.',
    codeSnippet: `let mut buf = vec![10, 20, 30];
let first = &buf[0];
println!("{first}"); // last use of shared borrow
buf.push(40);        // NLL allows &mut borrow immediately after`,
  },
  {
    id: 'lifetimes-elision',
    phaseId: 'phase-2',
    code: '2.3',
    title: 'Generic Lifetimes, Elision & Variance',
    hours: 7,
    concepts: ['\'a parameters', 'elision rules', '\'static bounds'],
    objective: 'Connect output reference lifetimes to input borrows and understand covariance vs invariance.',
    productionWhy: 'Unlocks zero-copy parsers, iterators, and database page guards without cloning strings.',
    resource: 'Common Rust Lifetime Misconceptions (pretzelhammer)',
    practiceDrill: 'Write a StrSplit<\'haystack, \'delim> iterator yielding borrowed &\'haystack str slices.',
    codeSnippet: `pub struct LineParser<'a> {
    remaining: &'a str,
}

impl<'a> LineParser<'a> {
    pub fn next_line(&mut self) -> Option<&'a str> {
        let (head, tail) = self.remaining.split_once('\n')?;
        self.remaining = tail;
        Some(head)
    }
}`,
  },
  {
    id: 'smart-pointers',
    phaseId: 'phase-2',
    code: '2.4',
    title: 'Smart Pointers: Box, Rc, Arc, Cell & RefCell',
    hours: 6,
    concepts: ['Deref coercion', 'interior mutability', 'Weak cycles'],
    objective: 'Select the lowest-overhead ownership primitive when shared ownership or interior mutation is required.',
    productionWhy: 'Avoids reaching for Arc<Mutex<T>> everywhere when Cell, Borrowed slices, or Rc suffice.',
    resource: 'The Rust Programming Language Ch. 15',
    practiceDrill: 'Build a small parent-child tree using Rc<RefCell<Node>> and Weak<RefCell<Node>> with zero memory leaks.',
    codeSnippet: `use std::cell::Cell;

struct Metrics {
    cache_hits: Cell<u64>, // Copy value mutated through &self
}

impl Metrics {
    fn record_hit(&self) {
        self.cache_hits.set(self.cache_hits.get() + 1);
    }
}`,
  },
  {
    id: 'iterators-closures',
    phaseId: 'phase-2',
    code: '2.5',
    title: 'Zero-Cost Iterators & Fn / FnMut / FnOnce',
    hours: 5,
    concepts: ['Iterator fusion', 'closure capture modes', 'FromIterator'],
    objective: 'Chain lazy iterator adapters that compile down to tight bounds-check-free loops.',
    productionWhy: 'Replaces intermediate Vec allocations with single-pass streaming pipelines.',
    resource: 'The Rust Programming Language Ch. 13',
    practiceDrill: 'Implement a custom Iterator with size_hint() and fold() specialization.',
    codeSnippet: `let checksum: u64 = packets
    .iter()
    .filter(|p| p.is_valid())
    .map(|p| p.payload_len as u64)
    .sum();`,
  },

  // Phase 3
  {
    id: 'static-dynamic-dispatch',
    phaseId: 'phase-3',
    code: '3.1',
    title: 'Static vs Dynamic Dispatch (impl Trait vs dyn Trait)',
    hours: 6,
    concepts: ['monomorphization', 'vtables', 'dyn compatibility'],
    objective: 'Weigh binary size and compile times against vtable indirection and heterogeneous collections.',
    productionWhy: 'Keeps hot inner loops inlined while allowing plugin registries and middleware stacks to stay flexible.',
    resource: 'Crust of Rust: Dispatch and Fat Pointers',
    practiceDrill: 'Convert a generic storage backend into a Box<dyn StorageEngine> plugin trait and measure compile times.',
    codeSnippet: `pub trait Compressor: Send + Sync {
    fn compress(&self, input: &[u8]) -> Vec<u8>;
}

// Dynamic dispatch via fat pointer (data ptr + vtable ptr)
pub fn register(codecs: &mut Vec<Box<dyn Compressor>>, c: Box<dyn Compressor>) {
    codecs.push(c);
}`,
  },
  {
    id: 'associated-types-blanket',
    phaseId: 'phase-3',
    code: '3.2',
    title: 'Associated Types, Blanket Impls & Orphan Rules',
    hours: 5,
    concepts: ['type Output', 'Newtype wrapper', 'extension traits'],
    objective: 'Decide when a trait needs generic parameters vs associated types, and bypass orphan rules cleanly with newtypes.',
    productionWhy: 'Produces ergonomic library traits like Iterator and Tower Service without turbofish clutter.',
    resource: 'Rust for Rustaceans Ch. 2 — Types',
    practiceDrill: 'Write an extension trait SliceExt implemented for all [T] where T: Ord.',
    codeSnippet: `pub trait Service<Request> {
    type Response;
    type Error;
    fn call(&mut self, req: Request) -> Result<Self::Response, Self::Error>;
}`,
  },
  {
    id: 'type-state-pattern',
    phaseId: 'phase-3',
    code: '3.3',
    title: 'Type-State & Builder Patterns for API Safety',
    hours: 5,
    concepts: ['PhantomData<S>', 'zero-sized states', 'sealed traits'],
    objective: 'Encode state machine transitions into type parameters so illegal method sequences cannot compile.',
    productionWhy: 'Makes misconfigured clients, uncommitted transactions, and unverified tokens impossible at compile time.',
    resource: 'Cliffle — The Typestate Pattern in Rust',
    practiceDrill: 'Model a Connection<Disconnected> -> Connection<Connected> -> Connection<Authenticated> client.',
    codeSnippet: `pub struct Client<State> {
    fd: i32,
    _state: core::marker::PhantomData<State>,
}
// Only Client<Ready> exposes send_frame()`,
  },
  {
    id: 'macros-metaprogramming',
    phaseId: 'phase-3',
    code: '3.4',
    title: 'Declarative (macro_rules!) & Derive Proc Macros',
    hours: 7,
    concepts: ['hygiene', 'TT munchers', 'syn / quote'],
    objective: 'Eliminate repetitive boilerplate with hygienic declarative macros and inspect ASTs with syn.',
    productionWhy: 'Powers serde, clap, and tokio::select! while keeping generated code type-checked by rustc.',
    resource: 'The Little Book of Rust Macros',
    practiceDrill: 'Build a macro_rules! helper that generates From<Error> impls and a tiny #[derive(Describe)] macro.',
    codeSnippet: `macro_rules! count_items {
    () => { 0usize };
    ($head:expr $(, $tail:expr)*) => { 1usize + count_items!($($tail),*) };
}`,
  },

  // Phase 4
  {
    id: 'send-sync-threads',
    phaseId: 'phase-4',
    code: '4.1',
    title: 'Send, Sync & Thread-Safe Shared State',
    hours: 6,
    concepts: ['Send vs Sync markers', 'scoped threads', 'RwLock vs Mutex'],
    objective: 'Understand how marker traits prove thread safety across thread::scope and Arc boundaries.',
    productionWhy: 'Guarantees freedom from data races across multi-core pipelines.',
    resource: 'Rust Atomics and Locks Ch. 1 (Mara Bos)',
    practiceDrill: 'Process chunks of a slice in parallel using std::thread::scope without Arc.',
    codeSnippet: `let mut scores = [10, 20, 30, 40];
std::thread::scope(|s| {
    let (left, right) = scores.split_at_mut(2);
    s.spawn(|| left.iter_mut().for_each(|x| *x *= 2));
    s.spawn(|| right.iter_mut().for_each(|x| *x += 5));
});`,
  },
  {
    id: 'atomics-memory-ordering',
    phaseId: 'phase-4',
    code: '4.2',
    title: 'Atomics, Memory Ordering & Lock-Free Primitives',
    hours: 8,
    concepts: ['Relaxed', 'Acquire / Release', 'SeqCst & compare_exchange'],
    objective: 'Establish happens-before edges between threads using Acquire/Release loads and stores.',
    productionWhy: 'Critical for low-latency metrics, ring buffers, and epoch reclamation without OS mutex contention.',
    resource: 'Rust Atomics and Locks Ch. 3',
    practiceDrill: 'Implement a basic SpinLock<T> and test its concurrent interleavings with loom.',
    codeSnippet: `ready.store(true, Ordering::Release);
// Another thread:
if ready.load(Ordering::Acquire) {
    // All writes before Release are guaranteed visible here
}`,
  },
  {
    id: 'futures-pin-waker',
    phaseId: 'phase-4',
    code: '4.3',
    title: 'Futures, Pin<T>, Poll & Waker Internals',
    hours: 8,
    concepts: ['Future::poll', 'self-referential structs', 'Unpin'],
    objective: 'Demystify what async/await desugars into and why Pin prevents moving self-referential futures in memory.',
    productionWhy: 'Essential when implementing custom AsyncRead/AsyncWrite streams or debugging Pin projection errors.',
    resource: 'Crust of Rust: async/await & Pinning',
    practiceDrill: 'Write a manual DelayFuture implementing Future<Output = ()> with a background timer thread calling Waker::wake().',
    codeSnippet: `impl Future for YieldNow {
    type Output = ();
    fn poll(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<()> {
        if self.yielded { Poll::Ready(()) } else {
            self.yielded = true;
            cx.waker().wake_by_ref();
            Poll::Pending
        }
    }
}`,
  },
  {
    id: 'tokio-patterns',
    phaseId: 'phase-4',
    code: '4.4',
    title: 'Tokio Runtime, Cancellation Safety & Graceful Shutdown',
    hours: 7,
    concepts: ['select! cancellation', 'CancellationToken', 'spawn_blocking'],
    objective: 'Prevent dropped futures inside tokio::select! from losing buffered bytes and coordinate clean shutdowns.',
    productionWhy: 'Separates toy async demos from resilient production servers that drain in-flight requests cleanly.',
    resource: 'Tokio Docs — Graceful Shutdown & Select',
    practiceDrill: 'Build an echo server with CancellationToken and WaitGroup draining active connections on SIGINT.',
    codeSnippet: `tokio::select! {
    _ = shutdown.cancelled() => break,
    res = listener.accept() => {
        let (socket, _) = res?;
        tokio::spawn(handle_conn(socket, shutdown.clone()));
    }
}`,
  },
  {
    id: 'backpressure-queues',
    phaseId: 'phase-4',
    code: '4.5',
    title: 'Bounded Channels, Semaphores & Backpressure',
    hours: 5,
    concepts: ['mpsc::channel(cap)', 'Semaphore permits', 'actor pattern'],
    objective: 'Bound memory growth under traffic spikes by propagating backpressure from slow consumers to producers.',
    productionWhy: 'Unbounded queues turn transient downstream slowdowns into catastrophic out-of-memory crashes.',
    resource: 'Alice Ryhl — Actors with Tokio',
    practiceDrill: 'Rate-limit concurrent outbound HTTP tasks using tokio::sync::Semaphore::acquire_owned.',
    codeSnippet: `let permit = semaphore.clone().acquire_owned().await?;
tokio::spawn(async move {
    let _permit = permit; // released automatically when task completes
    process_job().await;
});`,
  },

  // Phase 5
  {
    id: 'raw-pointers-stacked-borrows',
    phaseId: 'phase-5',
    code: '5.1',
    title: 'Raw Pointers, MaybeUninit & Stacked Borrows',
    hours: 8,
    concepts: ['*const / *mut', 'ptr::read / write', 'provenance'],
    objective: 'Navigate aliasing rules for raw pointers and initialize buffers without invoking undefined behavior.',
    productionWhy: 'Necessary for custom collections, arena allocators, and DMA/MMIO hardware buffers.',
    resource: 'The Rustonomicon — Uninitialized Memory',
    practiceDrill: 'Initialize an array of [MaybeUninit<String>; 8] safely and verify under cargo miri test.',
    codeSnippet: `let mut slot: MaybeUninit<u64> = MaybeUninit::uninit();
slot.write(42);
// SAFETY: slot was initialized on the line above.
let val = unsafe { slot.assume_init() };`,
  },
  {
    id: 'unsafe-boundaries',
    phaseId: 'phase-5',
    code: '5.2',
    title: 'Sound Unsafe Abstractions & SAFETY Proofs',
    hours: 6,
    concepts: ['safety invariants', 'validity invariants', 'module privacy'],
    objective: 'Contain unsafe blocks inside minimal private modules whose invariants cannot be broken by safe callers.',
    productionWhy: 'Ensures safe Rust callers can never trigger UB regardless of input sequence.',
    resource: 'Rustonomicon — Working with Unsafe',
    practiceDrill: 'Audit a custom slice SplitMut helper and document every precondition in // SAFETY: comments.',
    codeSnippet: `pub fn split_two_mut<T>(slice: &mut [T], mid: usize) -> (&mut [T], &mut [T]) {
    assert!(mid <= slice.len());
    let ptr = slice.as_mut_ptr();
    // SAFETY: mid <= len guarantees both sub-slices are in bounds and disjoint.
    unsafe {
        (core::slice::from_raw_parts_mut(ptr, mid),
         core::slice::from_raw_parts_mut(ptr.add(mid), slice.len() - mid))
    }
}`,
  },
  {
    id: 'c-ffi-bindgen',
    phaseId: 'phase-5',
    code: '5.3',
    title: 'C FFI, #[repr(C)] & bindgen Interop',
    hours: 6,
    concepts: ['extern "C"', 'CString / CStr', 'catch_unwind'],
    objective: 'Expose safe Rust libraries to C/Python and consume C system libraries without leaking panics across FFI.',
    productionWhy: 'Lets Rust integrate incrementally into existing C/C++ engines, OS kernels, and Node/Python bindings.',
    resource: 'The Rustonomicon — FFI',
    practiceDrill: 'Write a tiny Rust crate compiled as cdylib exporting an opaque handle create/process/free C API.',
    codeSnippet: `#[repr(C)]
pub struct PacketHeader {
    pub magic: u32,
    pub length: u16,
}

#[no_mangle]
pub extern "C" fn checksum_u32(ptr: *const u8, len: usize) -> u32 {
    if ptr.is_null() { return 0; }
    let bytes = unsafe { core::slice::from_raw_parts(ptr, len) };
    bytes.iter().fold(0u32, |acc, &b| acc.wrapping_add(b as u32))
}`,
  },
  {
    id: 'nostd-allocators',
    phaseId: 'phase-5',
    code: '5.4',
    title: '#[no_std] Targets & Custom Global Allocators',
    hours: 6,
    concepts: ['GlobalAlloc', 'bump arena', 'wasm32 / embedded'],
    objective: 'Build deterministic kernels with no OS dependency and measure allocations via custom GlobalAlloc wrappers.',
    productionWhy: 'Required for WebAssembly DSP kernels, microcontrollers, and bootloaders.',
    resource: 'The Embedded Rust Book — A no_std Environment',
    practiceDrill: 'Write a CountingAllocator wrapping System that asserts zero heap allocations inside a hot loop.',
    codeSnippet: `struct CountingAlloc;
unsafe impl GlobalAlloc for CountingAlloc {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        ALLOC_COUNT.fetch_add(1, Ordering::Relaxed);
        System.alloc(layout)
    }
    unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
        System.dealloc(ptr, layout);
    }
}`,
  },
  {
    id: 'miri-flamegraphs',
    phaseId: 'phase-5',
    code: '5.5',
    title: 'Miri UB Verification, perf & Flamegraphs',
    hours: 5,
    concepts: ['cargo miri test', 'cargo-flamegraph', 'cargo-asm'],
    objective: 'Verify unsafe code with Miri interpreter checks and inspect generated assembly and CPU flamegraphs.',
    productionWhy: 'Turns intuition into measured proof—both for memory soundness and cache-friendly machine code.',
    resource: 'The Rust Performance Book (nnethercote)',
    practiceDrill: 'Run cargo miri test on your ring buffer and inspect cargo asm output for SIMD vectorization.',
    codeSnippet: `$ cargo +nightly miri test
$ cargo flamegraph --bench throughput
$ cargo asm --lib ferrickv::crc::checksum_block`,
  },
  {
    id: 'production-observability',
    phaseId: 'phase-5',
    code: '5.6',
    title: 'Structured Tracing, Metrics & Release Hardening',
    hours: 5,
    concepts: ['tracing spans', 'tokio-console', 'cargo-deny / audit'],
    objective: 'Instrument async spans cleanly across task boundaries and audit transitive crate licenses and advisories.',
    productionWhy: 'Essential operational hygiene before shipping Rust services into production clusters.',
    resource: 'Zero To Production In Rust Ch. 4',
    practiceDrill: 'Add #[tracing::instrument] spans to an async pipeline and run cargo deny check.',
    codeSnippet: `#[tracing::instrument(skip(payload), fields(bytes = payload.len()))]
pub async fn ingest_frame(stream_id: u32, payload: &[u8]) -> Result<(), IngestError> {
    tracing::info!("validating incoming frame");
    Ok(())
}`,
  },
];
