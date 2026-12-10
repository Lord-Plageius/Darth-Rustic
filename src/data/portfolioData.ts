export type ProjectCategory =
  | 'All Works'
  | 'Instrumentation'
  | 'Storage & I/O'
  | 'Networking'
  | 'Tooling';

export interface ProjectBenchmark {
  metric: string;
  result: string;
  baseline: string;
}

export interface RustProject {
  id: string;
  title: string;
  category: Exclude<ProjectCategory, 'All Works'>;
  year: string;
  license: string;
  edition: string;
  accentTone: 'orange' | 'sky' | 'emerald' | 'amber';
  summary: string;
  architectureNote: string;
  imageUrl?: string;
  imageAlt?: string;
  crates: string[];
  featured?: boolean;
  benchmarks: ProjectBenchmark[];
  codeTitle: string;
  codeSnippet: string;
  repoSlug: string;
}

export interface FieldNote {
  id: string;
  index: string;
  title: string;
  topic: string;
  accentTone: 'orange' | 'sky' | 'emerald';
  readTime: string;
  published: string;
  excerpt: string;
  paragraphs: string[];
  codeTitle: string;
  codeSnippet: string;
}

export const HERO_MEDIA = {
  imageUrl: '/src/assets/images/hero_systems_studio_1796913353140.jpg',
  imageAlt: 'Precision anodized aluminum heatsink fins and matte copper thermal busbars in studio light',
  caption: 'ARM Cortex-M4 & Embedded Rust · ADC/DMA Instrumentation · Rust 2024 Edition',
};

export const HERO_METRICS = [
  {
    value: '21 Chapters',
    tone: 'orange' as const,
    label: 'Complete interactive Rust Book companion mapped to microprocessor lab coursework',
  },
  {
    value: '500 kS/s',
    tone: 'sky' as const,
    label: 'Zero-alloc DMA waveform acquisition rate on STM32 & Aurora DSP kernels',
  },
  {
    value: '0.18 ms',
    tone: 'emerald' as const,
    label: 'p99 point-lookup tail latency in FerricKV crash-safe flash logger',
  },
  {
    value: '24 Modules',
    tone: 'amber' as const,
    label: 'Hands-on Rust systems roadmap from ownership basics to MMIO & C FFI',
  },
];

export const RUST_PROJECTS: RustProject[] = [
  {
    id: 'aurora-dsp',
    title: 'Aurora DSP — Real-Time Oscilloscope & Signal Kernel',
    category: 'Instrumentation',
    year: '2026',
    license: 'MIT',
    edition: 'Rust 2024',
    accentTone: 'amber',
    featured: true,
    summary:
      'Allocation-free #[no_std] digital signal processing and ladder-filter instrumentation core targeting both ARM Cortex-M4F and WebAssembly AudioWorklets.',
    architectureNote:
      'Executes inside fixed-size stack ring buffers using fixed-point arithmetic and const-generic block sizes, guaranteeing deterministic interrupt-service-routine timing with zero heap pauses.',
    imageUrl: '/src/assets/images/project_wasm_audio_1796913353511.jpg',
    imageAlt: 'Brushed aluminum digital signal processing instrumentation module with crisp amber waveform readout',
    crates: ['embedded-hal', 'fixed', 'micromath', 'ringbuf', 'wasm-bindgen'],
    benchmarks: [
      { metric: 'ISR / Frame Budget', result: '0.24 ms / 2.67 ms', baseline: '1.40 ms (C float)' },
      { metric: 'Dynamic Heap Allocs', result: '0 allocs', baseline: 'GC / malloc jitter' },
      { metric: 'Firmware Footprint', result: '38 KB flash', baseline: '240 KB' },
    ],
    codeTitle: 'crates/dsp-core/src/filter.rs — Allocation-free signal block',
    codeSnippet: `#![no_std]

pub fn process_block<const N: usize>(
    state: &mut LadderFilter,
    samples: &mut [f32; N],
    cutoff_hz: f32,
) {
    let g = fast_tan_coeff(cutoff_hz, state.sample_rate);
    for sample in samples.iter_mut() {
        *sample = state.tick(*sample, g);
    }
}`,
    repoSlug: 'darth-rustic/aurora-dsp',
  },
  {
    id: 'ferrickv',
    title: 'FerricKV — Crash-Safe Embedded Telemetry Logger',
    category: 'Storage & I/O',
    year: '2026',
    license: 'Apache-2.0',
    edition: 'Rust 2024',
    accentTone: 'orange',
    summary:
      'Copy-on-write B+Tree storage engine backed by memory-mapped NVMe pages and CRC-32 write-ahead logging for long-running field sensor stations.',
    architectureNote:
      'Separates immutable snapshot readers from a single serialized writer using epoch-based reclamation. Borrowed slices tie directly to page guard lifetimes so callers never allocate on hot read paths.',
    imageUrl: '/src/assets/images/project_kv_engine_1796913353251.jpg',
    imageAlt: 'Isometric rendering of layered solid-state memory blocks and B-Tree storage cells',
    crates: ['memmap2', 'crc32fast', 'crossbeam-epoch', 'thiserror'],
    benchmarks: [
      { metric: 'Point Lookup (p99)', result: '0.18 ms', baseline: '0.64 ms (SQLite WAL)' },
      { metric: 'Sequential Write', result: '1.42 GB/s', baseline: '680 MB/s' },
      { metric: 'Zero-Copy Read Heap', result: '0 bytes', baseline: '256 B/lookup' },
    ],
    codeTitle: 'src/snapshot.rs — Lifetime-bound page guard read',
    codeSnippet: `pub struct PageGuard<'db> {
    frame: &'db [u8],
    epoch: EpochPin,
}

impl<'db> PageGuard<'db> {
    pub fn get_slice(&self, offset: usize, len: usize) -> Result<&[u8], StorageError> {
        self.frame
            .get(offset..offset + len)
            .ok_or(StorageError::CorruptBounds { offset, len })
    }
}`,
    repoSlug: 'darth-rustic/ferrickv',
  },
  {
    id: 'velox-proxy',
    title: 'Velox — Zero-Copy L7 Lab Telemetry Gateway',
    category: 'Networking',
    year: '2026',
    license: 'MIT',
    edition: 'Rust 2024',
    accentTone: 'sky',
    summary:
      'Work-stealing Tokio HTTP/2 and TCP ingress gateway utilizing vectored I/O, bounded backpressure channels, and lock-free routing tables for distributed sensor racks.',
    architectureNote:
      'Uses arc-swap for atomic routing table reloads without blocking active instrument streams, paired with strict connection-level semaphore budgets.',
    imageUrl: '/src/assets/images/project_async_proxy_1796913353852.jpg',
    imageAlt: 'Parallel fiber-optic data channels through a precision machined routing manifold',
    crates: ['tokio', 'hyper', 'arc-swap', 'bytes', 'rustls'],
    benchmarks: [
      { metric: 'Sustained Throughput', result: '410K req/s', baseline: '195K req/s' },
      { metric: 'Tail Latency (p99.9)', result: '1.12 ms', baseline: '4.80 ms' },
      { metric: 'RSS per 10K Conns', result: '48 MB', baseline: '164 MB' },
    ],
    codeTitle: 'src/router.rs — Lock-free hot reload with ArcSwap',
    codeSnippet: `pub async fn dispatch(
    State(routes): State<Arc<ArcSwap<RouteTable>>>,
    req: Request<Incoming>,
) -> Result<Response<BoxBody>, ProxyError> {
    let snapshot = routes.load();
    let target = snapshot
        .match_host(req.uri().host())
        .ok_or(ProxyError::UnknownUpstream)?;

    target.forward_vectored(req).await
}`,
    repoSlug: 'darth-rustic/velox-proxy',
  },
  {
    id: 'strata-prof',
    title: 'Strata — Terminal Flamegraph & Cycle Profiler',
    category: 'Tooling',
    year: '2025',
    license: 'Apache-2.0',
    edition: 'Rust 1.84',
    accentTone: 'emerald',
    summary:
      'Interactive TUI profiler parsing DWARF debug symbols and perf sample rings to surface hot lock contentions and CPU cycle bottlenecks in real time.',
    architectureNote:
      'Symbolizes collapsed stack frames across worker threads using Rayon and renders sub-millisecond differential flamegraphs in Ratatui.',
    imageUrl: '/src/assets/images/project_cli_profiler_1796913354134.jpg',
    imageAlt: 'Architectural sculpture of stepped slate and bronze strata representing a CPU call-stack flamegraph',
    crates: ['ratatui', 'gimli', 'object', 'rayon', 'clap'],
    benchmarks: [
      { metric: 'Symbolize 1M Samples', result: '340 ms', baseline: '2.9 s' },
      { metric: 'TUI Frame Time', result: '1.8 ms (60 fps)', baseline: '16 ms cap' },
      { metric: 'Peak Memory (500MB trace)', result: '118 MB', baseline: '940 MB' },
    ],
    codeTitle: 'src/symbolize.rs — Parallel DWARF frame resolution',
    codeSnippet: `pub fn resolve_stacks(
    samples: &[RawStack],
    resolver: &DwarfResolver<'_>,
) -> Vec<ResolvedFrame> {
    samples
        .par_iter()
        .flat_map_iter(|stack| resolver.symbolize_addrs(&stack.ips))
        .collect()
}`,
    repoSlug: 'darth-rustic/strata',
  },
  {
    id: 'stm-dma-scope',
    title: 'PulseDAQ — STM32 Type-State ADC & DMA Driver',
    category: 'Instrumentation',
    year: '2026',
    license: 'MIT',
    edition: 'Rust 2024',
    accentTone: 'sky',
    summary:
      'Bare-metal #[no_std] Cortex-M4 driver encoding ADC calibration, pin alternate-function modes, and ping-pong DMA ring transfers via PhantomData type-states.',
    architectureNote:
      'Prevents sampling an uncalibrated ADC or reading half-transferred DMA buffers at compile time, while using volatile MMIO registers inside audited unsafe blocks.',
    crates: ['cortex-m', 'embedded-hal', 'bbqueue', 'defmt'],
    benchmarks: [
      { metric: 'Continuous ADC Rate', result: '500 kS/s', baseline: '42 kS/s (polling)' },
      { metric: 'CPU Utilization @ 84 MHz', result: '6.4%', baseline: '78% (ISR per sample)' },
      { metric: 'Illegal State Cost', result: 'Compile error', baseline: 'Silent misread' },
    ],
    codeTitle: 'src/adc_fsm.rs — Compile-time calibrated ADC state',
    codeSnippet: `pub struct AdcChannel<State> {
    base_addr: usize,
    _state: core::marker::PhantomData<State>,
}

impl AdcChannel<Uncalibrated> {
    pub fn calibrate(self) -> AdcChannel<Calibrated> {
        // Trigger hardware self-calibration register & wait EOC
        AdcChannel { base_addr: self.base_addr, _state: core::marker::PhantomData }
    }
}`,
    repoSlug: 'darth-rustic/pulsedaq',
  },
  {
    id: 'ringbus',
    title: 'Ringbus — Lock-Free SPSC IPC Telemetry Queue',
    category: 'Storage & I/O',
    year: '2025',
    license: 'Apache-2.0',
    edition: 'Rust 1.84',
    accentTone: 'emerald',
    summary:
      'Cache-line-padded single-producer single-consumer ring buffer using Acquire/Release atomics and MaybeUninit slots for high-speed bus telemetry.',
    architectureNote:
      'Aligns head and tail atomic indices on separate 64-byte cache lines (#[repr(align(64))]) to eliminate false sharing across physical CPU cores.',
    crates: ['core::sync::atomic', 'loom', 'criterion'],
    benchmarks: [
      { metric: 'Message Throughput', result: '185M msgs/s', baseline: '22M msgs/s (Mutex)' },
      { metric: 'False Sharing Misses', result: '0.02%', baseline: '14.8%' },
      { metric: 'Loom Exhaustive Permutations', result: '100% pass', baseline: '—' },
    ],
    codeTitle: 'src/spsc.rs — Cache-padded atomic index pair',
    codeSnippet: `#[repr(align(64))]
struct CachePadded<T>(T);

pub struct RingHeader {
    write_idx: CachePadded<AtomicUsize>,
    read_idx: CachePadded<AtomicUsize>,
    capacity: usize,
}`,
    repoSlug: 'darth-rustic/ringbus',
  },
];

export const FIELD_NOTES: FieldNote[] = [
  {
    id: 'type-state-guards',
    index: '01',
    title: 'Encoding Microcontroller Pin Modes with Type-State',
    topic: 'Embedded Rust',
    accentTone: 'sky',
    readTime: '6 min read',
    published: 'Oct 2026',
    excerpt:
      'How zero-sized PhantomData markers stop you from writing to an input GPIO or sampling an uncalibrated ADC at compile time.',
    paragraphs: [
      'In traditional C firmware labs, configuring a microcontroller GPIO pin or SPI peripheral relies on calling setup functions in the right order and trusting comments. Reading an uninitialized ADC channel or driving an input pin silently fails or shorts hardware.',
      'By moving hardware mode into a generic type parameter backed by std::marker::PhantomData, methods like into_push_pull_output() consume self by value and return Pin<Output>. Move semantics make reusing the old unconfigured handle impossible.',
      'In PulseDAQ, separating AdcChannel<Uncalibrated> from AdcChannel<Calibrated> eliminated initialization-order mistakes across lab benches while compiling to zero extra bytes in flash.',
    ],
    codeTitle: 'Zero-sized hardware state transition',
    codeSnippet: `pub struct Uncalibrated;
pub struct Calibrated;

pub struct Adc<S> {
    reg_base: usize,
    _marker: core::marker::PhantomData<S>,
}

impl Adc<Uncalibrated> {
    pub fn run_self_calibration(self) -> Adc<Calibrated> {
        Adc { reg_base: self.reg_base, _marker: core::marker::PhantomData }
    }
}`,
  },
  {
    id: 'mutex-across-await',
    index: '02',
    title: 'Why Holding std::sync::MutexGuard Across .await Deadlocks Executors',
    topic: 'Async Rust',
    accentTone: 'orange',
    readTime: '5 min read',
    published: 'Aug 2026',
    excerpt:
      'Understanding why the compiler rejects non-Send guards across suspension points, and how to scope shared telemetry locks cleanly.',
    paragraphs: [
      'When an async function pauses at an .await point, the future state machine captures every live local variable across that suspension boundary. If a std::sync::MutexGuard stays in scope, the future becomes !Send because OS mutexes must unlock on the acquiring thread.',
      'Even in single-threaded embedded executors, holding a blocking lock across I/O stalls every concurrent sensor task and invites deadlocks if another task needs the same calibration table.',
      'The cleanest pattern is structural: wrap the lock inside a tight synchronous block that copies the needed snapshot, dropping the guard before awaiting UART or TCP I/O.',
    ],
    codeTitle: 'Scoping synchronous locks before awaiting',
    codeSnippet: `async fn publish_reading(state: &Arc<Mutex<CalibrationMap>>, ch: u8) -> Result<(), NetError> {
    let gain = {
        let guard = state.lock().expect("poisoned calibration map");
        guard.get(&ch).copied().unwrap_or(1.0)
    }; // MutexGuard dropped before .await

    send_calibrated_frame(ch, gain).await?;
    Ok(())
}`,
  },
  {
    id: 'zero-alloc-cow',
    index: '03',
    title: 'Zero-Allocation SCPI & Serial Parsing with Cow<\'a, str>',
    topic: 'Instrumentation',
    accentTone: 'emerald',
    readTime: '4 min read',
    published: 'Jun 2026',
    excerpt:
      'Borrowing untouched instrument frames on the 95% fast path while allocating only when escape sequences require normalization.',
    paragraphs: [
      'Host collectors parsing ASCII serial or SCPI oscilloscope commands face a trade-off: allocate String for every token, or return &str and break whenever a payload contains escaped characters.',
      'std::borrow::Cow<\'a, str> models both paths in one type. Clean tokens return Cow::Borrowed(&input[start..end]) with zero heap activity.',
      'Only when an escape sequence appears does the parser allocate an owned buffer, keeping high-rate bench logging allocation-free.',
    ],
    codeTitle: 'Fast-path borrowing with Cow',
    codeSnippet: `use std::borrow::Cow;

pub fn decode_scpi_token(raw: &str) -> Cow<'_, str> {
    if !raw.contains('\\') {
        return Cow::Borrowed(raw);
    }
    let mut owned = String::with_capacity(raw.len());
    let mut chars = raw.chars();
    while let Some(ch) = chars.next() {
        if ch == '\\' {
            if let Some(next) = chars.next() { owned.push(next); }
        } else {
            owned.push(ch);
        }
    }
    Cow::Owned(owned)
}`,
  },
];
