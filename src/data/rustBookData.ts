export interface BookQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface BookSectionItem {
  heading: string;
  body: string;
}

export interface RustBookChapter {
  number: number;
  part: string;
  title: string;
  readMinutes: number;
  summary: string;
  sections: BookSectionItem[];
  instrumentationBridge: string;
  codeTitle: string;
  codeSnippet: string;
  quiz: BookQuiz;
}

export const BOOK_PARTS = [
  'Part I · Foundations (Ch 1–6)',
  'Part II · Organization & Generics (Ch 7–10)',
  'Part III · Tooling & Functional Rust (Ch 11–14)',
  'Part IV · Memory, Concurrency & OOP (Ch 15–17)',
  'Part V · Patterns, Unsafe & Server (Ch 18–21)',
] as const;

export const RUST_BOOK_CHAPTERS: RustBookChapter[] = [
  {
    number: 1,
    part: 'Part I · Foundations (Ch 1–6)',
    title: 'Getting Started',
    readMinutes: 12,
    summary:
      'Installing rustup, compiling with rustc, and managing builds, dependencies, and cross-compilation targets through Cargo.',
    sections: [
      {
        heading: '1.1 Toolchain Management with rustup',
        body: 'rustup manages stable, beta, and nightly compilers alongside cross-compilation targets such as thumbv7em-none-eabihf for ARM Cortex-M4 microcontrollers.',
      },
      {
        heading: '1.2 Cargo as Build System & Package Manager',
        body: 'Cargo.toml declares crate metadata and dependencies, while Cargo.lock pins exact transitive hashes for reproducible builds across lab workstations.',
      },
    ],
    instrumentationBridge:
      'In UoN microprocessor labs, rustup target add thumbv7em-none-eabihf lets you compile the exact same Rust toolchain straight to STM32 or Cortex-M development boards.',
    codeTitle: 'Cargo.toml — Embedded & host toolchain manifest',
    codeSnippet: `[package]
name = "adc_logger"
version = "0.1.0"
edition = "2024"

[profile.release]
opt-level = "s"
lto = true`,
    quiz: {
      question: 'Which command checks compilation errors quickly without emitting a final machine binary?',
      options: ['cargo build --release', 'cargo check', 'cargo lock', 'rustc --dry'],
      correctIndex: 1,
      explanation: 'cargo check runs type checking and borrow checking without codegen, making lab iteration much faster.',
    },
  },
  {
    number: 2,
    part: 'Part I · Foundations (Ch 1–6)',
    title: 'Programming a Guessing Game',
    readMinutes: 15,
    summary:
      'A hands-on tour introducing let bindings, mutability, external crates, Result handling, Ordering comparisons, and loop control.',
    sections: [
      {
        heading: '2.1 Handling Fallible Input with Result',
        body: 'Reading stdin returns io::Result<usize>, forcing explicit handling via expect() or match before parsed values enter program logic.',
      },
      {
        heading: '2.2 Pattern Matching & Shadowing',
        body: 'Shadowing reuses a variable name (let guess: u32 = ...) when converting raw string buffers into validated numeric types.',
      },
    ],
    instrumentationBridge:
      'Mirrors reading raw ASCII or byte frames from a UART serial instrument monitor, parsing them safely into calibrated u16 voltage counts, and looping on invalid checksums.',
    codeTitle: 'src/main.rs — Safe parsing loop with Ordering',
    codeSnippet: `use std::cmp::Ordering;

fn check_threshold(reading_mv: u16, target_mv: u16) -> &'static str {
    match reading_mv.cmp(&target_mv) {
        Ordering::Less => "UNDER_VOLTAGE",
        Ordering::Greater => "OVER_VOLTAGE",
        Ordering::Equal => "NOMINAL",
    }
}`,
    quiz: {
      question: 'Why does Rust allow shadowing a variable name like let guess: u32 = guess.trim().parse()?;',
      options: [
        'It mutates the old String in place into an integer',
        'It creates a new binding with a new type while keeping the readable name',
        'It disables the borrow checker for that scope',
        'It leaks the previous variable on the heap',
      ],
      correctIndex: 1,
      explanation: 'Shadowing creates a fresh binding with its own type without needing awkward names like guess_str and guess_num.',
    },
  },
  {
    number: 3,
    part: 'Part I · Foundations (Ch 1–6)',
    title: 'Common Programming Concepts',
    readMinutes: 18,
    summary:
      'Immutability by default, fixed-width integer and floating-point types, overflow semantics, expressions vs statements, and control flow.',
    sections: [
      {
        heading: '3.1 Fixed-Width Numeric Precision',
        body: 'Rust distinguishes u8, i16, u32, usize, and f32/f64 explicitly, with wrapping_add, saturating_sub, and checked_mul for deterministic arithmetic.',
      },
      {
        heading: '3.2 Expression-Oriented Blocks',
        body: 'if, loop, and { ... } blocks evaluate to values, letting conditional hardware register masks assign cleanly without mutable temporaries.',
      },
    ],
    instrumentationBridge:
      'Microprocessor registers are exact 8-, 16-, or 32-bit widths. Explicit u16/u32 types and saturating_add prevent silent integer wraparound in DAC output waveforms.',
    codeTitle: 'src/dac.rs — Saturating 12-bit DAC clamping',
    codeSnippet: `const DAC_MAX_12BIT: u16 = 4095;

pub fn scale_dac_code(raw: u16, offset: u16) -> u16 {
    raw.saturating_add(offset).min(DAC_MAX_12BIT)
}`,
    quiz: {
      question: 'In debug builds, what happens if a u8 variable holding 255 executes x += 1?',
      options: [
        'It silently wraps to 0',
        'It promotes automatically to u16',
        'It panics on integer overflow',
        'It produces a compiler warning and saturates at 255',
      ],
      correctIndex: 2,
      explanation: 'Debug builds check for overflow and panic; use wrapping_add or saturating_add when wrap/clamp behavior is intentional.',
    },
  },
  {
    number: 4,
    part: 'Part I · Foundations (Ch 1–6)',
    title: 'Understanding Ownership',
    readMinutes: 22,
    summary:
      'The core memory safety pillar: unique ownership, move vs Copy semantics, immutable/mutable borrowing rules, and string/array slices.',
    sections: [
      {
        heading: '4.1 Stack vs Heap & RAII Drop',
        body: 'Every value has a single owner. When that owner leaves scope, Rust inserts drop() deterministically—no garbage collector and no manual free().',
      },
      {
        heading: '4.2 References, Borrowing & Slices',
        body: 'You may hold either any number of shared immutable references (&T) OR one exclusive mutable reference (&mut T), and slices (&[u8]) reference sub-ranges without copying.',
      },
    ],
    instrumentationBridge:
      'Guarantees that two interrupt handlers or driver modules cannot mutate the same DMA ADC buffer simultaneously, eliminating subtle hardware race bugs at compile time.',
    codeTitle: 'src/buffer.rs — Zero-copy slice windowing',
    codeSnippet: `pub fn packet_payload(frame: &[u8]) -> Option<&[u8]> {
    if frame.len() < 4 { return None; }
    Some(&frame[2..frame.len() - 2])
}`,
    quiz: {
      question: 'Which rule does the Rust borrow checker enforce at any given point in execution?',
      options: [
        'Unlimited &mut T references if they are in the same function',
        'Either multiple &T references OR one &mut T reference, never both simultaneously',
        'Only heap-allocated types can be borrowed',
        'Slices always clone the underlying bytes',
      ],
      correctIndex: 1,
      explanation: 'Aliasing XOR Mutability prevents dangling pointers and data races statically.',
    },
  },
  {
    number: 5,
    part: 'Part I · Foundations (Ch 1–6)',
    title: 'Using Structs to Structure Related Data',
    readMinutes: 16,
    summary:
      'Defining named structs, tuple structs, unit-like structs, field init shorthand, and attaching methods and associated functions via impl blocks.',
    sections: [
      {
        heading: '5.1 Struct Layout & Ownership',
        body: 'Structs bundle sensor readings, timestamps, and calibration constants cleanly; #[derive(Debug, Clone, Copy)] opts into formatting and bitwise copying.',
      },
      {
        heading: '5.2 Methods (&self, &mut self, self)',
        body: 'Methods distinguish read-only inspection (&self), in-place hardware calibration (&mut self), and ownership-consuming state transitions (self).',
      },
    ],
    instrumentationBridge:
      'Ideal for modeling physical transducers (thermocouples, strain gauges, ultrasonic rangefinders) with clear calibration offsets and read/reset methods.',
    codeTitle: 'src/sensor.rs — Calibrated transducer struct',
    codeSnippet: `#[derive(Debug, Clone, Copy)]
pub struct Thermistor {
    beta_k: f32,
    r0_ohms: f32,
}

impl Thermistor {
    pub fn new(beta_k: f32, r0_ohms: f32) -> Self {
        Self { beta_k, r0_ohms }
    }

    pub fn kelvin_from_ohms(&self, r_measured: f32) -> f32 {
        let inv_t = (1.0 / 298.15) + (r_measured / self.r0_ohms).ln() / self.beta_k;
        1.0 / inv_t
    }
}`,
    quiz: {
      question: 'When should a struct method take self by value instead of &mut self?',
      options: [
        'Whenever you want to print a field',
        'When the method consumes the struct or transforms it into a new state type',
        'Always, because references are slower than moves',
        'Only for tuple structs',
      ],
      correctIndex: 1,
      explanation: 'Taking self transfers ownership so the caller cannot reuse an old handle after closing or transitioning state.',
    },
  },
  {
    number: 6,
    part: 'Part I · Foundations (Ch 1–6)',
    title: 'Enums and Pattern Matching',
    readMinutes: 18,
    summary:
      'Algebraic sum types where each variant holds distinct payloads, Option<T> replacing null pointers, exhaustive match arms, and if let / let-else.',
    sections: [
      {
        heading: '6.1 Eliminating Null with Option<T>',
        body: 'Hardware reads that can time out or yield no sample return Option<Sample> instead of sentinel values like -1 or 0xFFFF.',
      },
      {
        heading: '6.2 Exhaustive State Machines',
        body: 'Every match expression must cover all enum variants, ensuring a newly added fault state cannot go unhandled anywhere in the codebase.',
      },
    ],
    instrumentationBridge:
      'Models Finite State Machines (FSMs) for lab instruments cleanly: Idle, Sampling { channel: u8 }, Triggered { timestamp_us: u64 }, or Fault(BusError).',
    codeTitle: 'src/fsm.rs — Instrument trigger state machine',
    codeSnippet: `pub enum TriggerState {
    Armed { threshold_mv: u16 },
    Captured { peak_mv: u16, sample_idx: usize },
    Overrange,
}

pub fn describe(state: &TriggerState) -> &'static str {
    match state {
        TriggerState::Armed { .. } => "Waiting for rising edge",
        TriggerState::Captured { .. } => "Waveform latched",
        TriggerState::Overrange => "Input rail saturated",
    }
}`,
    quiz: {
      question: 'What advantage does Option<u16> have over returning -1 or 0xFFFF to signal "missing sample"?',
      options: [
        'Option<u16> uses zero bytes in memory',
        'The compiler forces callers to handle None before accessing the u16 value',
        'Option<u16> automatically retries failed hardware reads',
        'It allows floating point values inside integers',
      ],
      correctIndex: 1,
      explanation: 'You cannot accidentally perform arithmetic on an Option<u16> without unwrapping or matching the None case.',
    },
  },
  {
    number: 7,
    part: 'Part II · Organization & Generics (Ch 7–10)',
    title: 'Packages, Crates, and Modules',
    readMinutes: 16,
    summary:
      'Scaling code cleanly across library and binary crates, visibility boundaries (pub, pub(crate)), module trees, and re-exports with pub use.',
    sections: [
      {
        heading: '7.1 Module Privacy by Default',
        body: 'Items in Rust are private to their parent module unless marked pub, letting driver authors hide raw register addresses behind safe public APIs.',
      },
      {
        heading: '7.2 Separating lib.rs from main.rs',
        body: 'Keeping core algorithms in src/lib.rs makes them testable across integration tests and reusable between firmware and desktop host tools.',
      },
    ],
    instrumentationBridge:
      'Lets you separate hardware-agnostic signal processing (FFT, IIR filters, CRC-16) into a shared crate tested on PC while a thin binary crate flashes to the MCU.',
    codeTitle: 'src/lib.rs — Clean public facade with pub use',
    codeSnippet: `mod registers;
pub mod spi_bus;

pub use spi_bus::{SpiConfig, SpiMode};`,
    quiz: {
      question: 'What is the default visibility of functions and structs inside a Rust module?',
      options: ['Public to the entire workspace', 'Public to the crate', 'Private to the current module and its descendants', 'Protected to sibling modules'],
      correctIndex: 2,
      explanation: 'Everything is private by default; descendant modules can inspect parent items, while parents only see pub items.',
    },
  },
  {
    number: 8,
    part: 'Part II · Organization & Generics (Ch 7–10)',
    title: 'Common Collections',
    readMinutes: 18,
    summary:
      'Heap-allocated dynamic collections: Vec<T> contiguous buffers, UTF-8 String internals, and HashMap<K, V> entry APIs.',
    sections: [
      {
        heading: '8.1 Vec<T> Capacity & Memory Layout',
        body: 'Vec stores contiguous elements on the heap—using Vec::with_capacity avoids repeated reallocations when logging fixed bursts of telemetry.',
      },
      {
        heading: '8.2 UTF-8 String Indexing vs Bytes',
        body: 'Rust forbids O(1) indexing into String by integer because UTF-8 characters vary from 1 to 4 bytes; iterate with .chars() or .bytes() explicitly.',
      },
    ],
    instrumentationBridge:
      'On desktop host collectors receiving bursts from an FPGA or microcontroller over USB, Vec::with_capacity(4096) + HashMap::entry() aggregates channel histograms without churn.',
    codeTitle: 'src/hist.rs — Frequency counting with Entry API',
    codeSnippet: `use std::collections::HashMap;

pub fn bin_samples(samples: &[u16], bin_width: u16) -> HashMap<u16, usize> {
    let mut bins = HashMap::new();
    for &s in samples {
        *bins.entry(s / bin_width).or_insert(0) += 1;
    }
    bins
}`,
    quiz: {
      question: 'Why does Rust reject indexing a String with s[0]?',
      options: [
        'Strings are stored on disk, not in RAM',
        'UTF-8 characters have variable byte lengths, so byte index 0 could split a multi-byte scalar value',
        'Strings are immutable forever',
        'Index notation is reserved for HashMaps',
      ],
      correctIndex: 1,
      explanation: 'Rust makes the distinction between bytes, Unicode scalar values (.chars()), and grapheme clusters explicit.',
    },
  },
  {
    number: 9,
    part: 'Part II · Organization & Generics (Ch 7–10)',
    title: 'Error Handling',
    readMinutes: 18,
    summary:
      'Distinguishing unrecoverable bugs (panic!) from recoverable failures (Result<T, E>), propagating errors cleanly with ?, and designing custom error types.',
    sections: [
      {
        heading: '9.1 Recoverable Result<T, E> & the ? Operator',
        body: 'The ? operator returns Err(e.into()) early on failure while unwrapping Ok(val), keeping happy-path hardware initialization readable.',
      },
      {
        heading: '9.2 When to Panic vs Return Err',
        body: 'Reserve panic! for violated internal invariants or impossible states; use Result for noisy serial lines, I2C NACKs, and user input.',
      },
    ],
    instrumentationBridge:
      'An I2C sensor failing to acknowledge an address on a breadboard is a recoverable Result::Err(BusError::Nack), allowing your firmware to retry or alarm cleanly.',
    codeTitle: 'src/i2c.rs — Ergonomic error propagation with ?',
    codeSnippet: `pub enum BusError { Nack, Timeout }

pub fn read_temp_reg(bus: &mut dyn I2cBus, addr: u8) -> Result<i16, BusError> {
    let mut buf = [0u8; 2];
    bus.write_read(addr, &[0x00], &mut buf)?;
    Ok(i16::from_be_bytes(buf))
}`,
    quiz: {
      question: 'What does the ? operator do when applied to an Err(e) value inside a function returning Result?',
      options: [
        'Logs e to stderr and continues execution',
        'Converts e via From::from and returns Err(e) immediately from the function',
        'Aborts the OS process',
        'Retries the expression three times',
      ],
      correctIndex: 1,
      explanation: '? performs early return with automatic error conversion via the From trait.',
    },
  },
  {
    number: 10,
    part: 'Part II · Organization & Generics (Ch 7–10)',
    title: 'Generic Types, Traits, and Lifetimes',
    readMinutes: 24,
    summary:
      'Zero-cost polymorphism through monomorphized generics, shared behavior contracts with traits, trait bounds, and lifetime annotations connecting references.',
    sections: [
      {
        heading: '10.1 Monomorphization (Zero Runtime Overhead)',
        body: 'The compiler generates specialized machine code for each concrete type passed to a generic function, yielding C-like speed with high-level abstraction.',
      },
      {
        heading: '10.2 Traits as Hardware Abstraction Layers',
        body: 'Traits like embedded_hal::digital::OutputPin allow a driver crate to toggle GPIO pins across STM32, RP2040, or mock test harnesses identically.',
      },
      {
        heading: '10.3 Lifetime Parameters (\'a)',
        body: 'Lifetimes never extend how long data lives; they prove to the compiler that a returned reference cannot outlive the borrowed input.',
      },
    ],
    instrumentationBridge:
      'This chapter is the foundation of Rust\'s embedded-hal ecosystem: write a single BMP280 barometer driver generic over I2C + Delay traits and run it on any MCU.',
    codeTitle: 'src/driver.rs — Generic driver over HAL trait',
    codeSnippet: `pub trait AdcChannel {
    fn read_counts(&mut self) -> u16;
}

pub fn oversample_16x<A: AdcChannel>(adc: &mut A) -> u16 {
    let mut sum: u32 = 0;
    for _ in 0..16 {
        sum += adc.read_counts() as u32;
    }
    (sum / 16) as u16
}`,
    quiz: {
      question: 'What is the runtime cost of calling a generic function <T: AdcChannel> in Rust?',
      options: [
        'A virtual method table lookup on every call',
        'Zero—monomorphization compiles a dedicated version for each concrete type',
        'Dynamic heap allocation for the trait wrapper',
        'Garbage collection pause during dispatch',
      ],
      correctIndex: 1,
      explanation: 'Static dispatch via generics is monomorphized at compile time and can even be inlined by LLVM.',
    },
  },
  {
    number: 11,
    part: 'Part III · Tooling & Functional Rust (Ch 11–14)',
    title: 'Writing Automated Tests',
    readMinutes: 15,
    summary:
      'Unit tests with #[cfg(test)], asserting panics with #[should_panic], Result-returning tests, and public API integration tests.',
    sections: [
      {
        heading: '11.1 Unit vs Integration Test Organization',
        body: 'Unit tests live alongside private helpers inside #[cfg(test)] mod tests, while tests/*.rs verify the public crate contract.',
      },
      {
        heading: '11.2 Hardware-Free Driver Verification',
        body: 'By implementing mock I2C/SPI traits in tests, you can verify register bitfields and CRC logic on your laptop before touching physical hardware.',
      },
    ],
    instrumentationBridge:
      'Crucial for lab reliability: test Two\'s Complement signed sensor decoding (e.g., -40°C to +125°C) across edge bit patterns in milliseconds.',
    codeTitle: 'src/lib.rs — Unit testing signed ADC conversion',
    codeSnippet: `#[cfg(test)]
mod tests {
    #[test]
    fn negative_12bit_twos_complement() {
        let raw_12bit: u16 = 0xFFF; // -1 in 12-bit signed
        let signed = ((raw_12bit << 4) as i16) >> 4;
        assert_eq!(signed, -1);
    }
}`,
    quiz: {
      question: 'Why are unit test modules annotated with #[cfg(test)]?',
      options: [
        'To execute tests in parallel on GPU cores',
        'So test code is only compiled during cargo test and stripped from release/firmware builds',
        'To disable integer overflow checks',
        'To export private functions publicly',
      ],
      correctIndex: 1,
      explanation: '#[cfg(test)] ensures zero test bloat ends up in production or flash-constrained microcontroller binaries.',
    },
  },
  {
    number: 12,
    part: 'Part III · Tooling & Functional Rust (Ch 11–14)',
    title: 'An I/O Project: Building a Command Line Program',
    readMinutes: 20,
    summary:
      'Building minigrep from scratch: parsing CLI arguments, reading files, extracting testable library logic, and writing errors to stderr.',
    sections: [
      {
        heading: '12.1 Separation of Concerns',
        body: 'Keep main.rs thin for CLI argument parsing and exit codes, delegating search and filtering logic to lib.rs.',
      },
      {
        heading: '12.2 Standard Output vs Standard Error',
        body: 'Emit machine-readable data to stdout (println!) and human diagnostics to stderr (eprintln!) so pipelines stay composable.',
      },
    ],
    instrumentationBridge:
      'Directly translates to writing a host-side CSV/binary telemetry analyzer that filters captured oscilloscope or logic-analyzer logs from stdin/files.',
    codeTitle: 'src/lib.rs — Filtering log lines with lifetimes',
    codeSnippet: `pub fn filter_faults<'a>(query: &str, log: &'a str) -> Vec<&'a str> {
    log.lines().filter(|line| line.contains(query)).collect()
}`,
    quiz: {
      question: 'Why should CLI tools print error diagnostics with eprintln! instead of println!?',
      options: [
        'eprintln! is faster in release mode',
        'So errors go to stderr and do not corrupt structured output piped from stdout',
        'println! cannot format String types',
        'eprintln! automatically exits with code 1',
      ],
      correctIndex: 1,
      explanation: 'Separating stdout (data) and stderr (diagnostics) preserves Unix pipe composability.',
    },
  },
  {
    number: 13,
    part: 'Part III · Tooling & Functional Rust (Ch 11–14)',
    title: 'Functional Language Features: Iterators and Closures',
    readMinutes: 20,
    summary:
      'Closures capturing environment by reference, mutable reference, or move (Fn, FnMut, FnOnce), plus lazy zero-cost iterator pipelines.',
    sections: [
      {
        heading: '13.1 Closure Capture Modes',
        body: 'The compiler infers the least restrictive capture mode automatically; add move when passing closures into threads or interrupt callbacks.',
      },
      {
        heading: '13.2 Lazy Iterator Fusion',
        body: 'Adapters like .map(), .filter(), and .windows() perform zero work until consumed by .sum() or .collect(), compiling into tight loops.',
      },
    ],
    instrumentationBridge:
      'Compute moving-average filters, RMS voltage, or peak-to-peak amplitude across raw ADC buffers in one single-pass iterator chain without heap allocations.',
    codeTitle: 'src/dsp.rs — Zero-alloc RMS calculation',
    codeSnippet: `pub fn rms_voltage(samples: &[f32]) -> f32 {
    if samples.is_empty() { return 0.0; }
    let mean_sq = samples.iter().map(|&x| x * x).sum::<f32>() / samples.len() as f32;
    mean_sq.sqrt()
}`,
    quiz: {
      question: 'Which closure trait can be called at most once because it consumes a captured value?',
      options: ['Fn', 'FnMut', 'FnOnce', 'CopyFn'],
      correctIndex: 2,
      explanation: 'Every closure implements FnOnce; closures that move captured values out of their body only implement FnOnce.',
    },
  },
  {
    number: 14,
    part: 'Part III · Tooling & Functional Rust (Ch 11–14)',
    title: 'More About Cargo and Crates.io',
    readMinutes: 14,
    summary:
      'Tuning release optimization profiles, writing runnable doc-tests in /// comments, structuring multi-crate Cargo workspaces, and publishing crates.',
    sections: [
      {
        heading: '14.1 Doc-Tests as Living Specifications',
        body: 'Code blocks in /// documentation comments are compiled and executed by cargo test, keeping API examples accurate forever.',
      },
      {
        heading: '14.2 Cargo Workspaces',
        body: 'Manage firmware, shared protocol codecs, and desktop plotting GUIs in one unified workspace sharing a single target/ directory.',
      },
    ],
    instrumentationBridge:
      'When documenting lab instrumentation protocols (e.g., Modbus CRC-16 helpers), doc-tests prove your datasheet example frames compute the exact expected checksum.',
    codeTitle: 'src/crc.rs — Verified doc-test example',
    codeSnippet: `/// Computes an 8-bit XOR frame checksum.
///
/// \`\`\`
/// assert_eq!(lab_proto::xor_checksum(&[0xAA, 0x05]), 0xAF);
/// \`\`\`
pub fn xor_checksum(bytes: &[u8]) -> u8 {
    bytes.iter().fold(0u8, |acc, &b| acc ^ b)
}`,
    quiz: {
      question: 'What happens when you run cargo test on a library crate containing /// doc-comment code blocks?',
      options: [
        'Doc comments are ignored unless --doc-only is passed',
        'Cargo compiles and executes the doc-comment examples as tests',
        'Cargo only checks syntax without running assertions',
        'Doc-tests only run on crates.io servers',
      ],
      correctIndex: 1,
      explanation: 'cargo test compiles and runs unit tests, integration tests, and doc-tests automatically.',
    },
  },
  {
    number: 15,
    part: 'Part IV · Memory, Concurrency & OOP (Ch 15–17)',
    title: 'Smart Pointers',
    readMinutes: 22,
    summary:
      'Box<T> heap allocation and recursive types, Deref/Drop traits, Rc<T> reference counting, RefCell<T> runtime borrow checking, and Weak<T> cycle prevention.',
    sections: [
      {
        heading: '15.1 Deref Coercion & RAII Drop',
        body: 'Implementing Deref lets smart pointers behave ergonomically as &T, while Drop runs deterministic cleanup when leaving scope.',
      },
      {
        heading: '15.2 Interior Mutability with RefCell<T>',
        body: 'RefCell moves borrow-checking from compile time to runtime, panicking if two mutable borrows overlap—useful for mock objects and graph nodes.',
      },
    ],
    instrumentationBridge:
      'Recursive ASTs for SCPI instrument command parsers rely on Box<Expr>, while RAII Drop guards ensure chip-select (CS) pins automatically de-assert even on early error return.',
    codeTitle: 'src/spi_guard.rs — RAII Chip-Select guard via Drop',
    codeSnippet: `pub struct CsGuard<'a, P: OutputPin> {
    pin: &'a mut P,
}

impl<'a, P: OutputPin> Drop for CsGuard<'a, P> {
    fn drop(&mut self) {
        self.pin.set_high(); // Always releases SPI bus on scope exit
    }
}`,
    quiz: {
      question: 'What happens if a RefCell<T> already has an active borrow_mut() and another borrow() is requested?',
      options: [
        'The compiler rejects the program at build time',
        'It blocks the thread until the first borrow ends',
        'It panics at runtime',
        'It silently clones the inner value',
      ],
      correctIndex: 2,
      explanation: 'RefCell enforces Rust\'s borrowing rules at runtime and panics on violation.',
    },
  },
  {
    number: 16,
    part: 'Part IV · Memory, Concurrency & OOP (Ch 15–17)',
    title: 'Fearless Concurrency',
    readMinutes: 22,
    summary:
      'OS threads with std::thread::spawn, message passing via mpsc channels, shared state with Arc<Mutex<T>>, and the Send and Sync marker traits.',
    sections: [
      {
        heading: '16.1 Message Passing vs Shared State',
        body: 'Channels transfer ownership of sample frames cleanly from an acquisition thread to a disk/UI thread without shared locks.',
      },
      {
        heading: '16.2 Send & Sync Guarantees',
        body: 'Send allows ownership transfer across threads; Sync allows shared references (&T) across threads. Rc<T> is !Send, preventing non-atomic race bugs.',
      },
    ],
    instrumentationBridge:
      'In multi-threaded data acquisition software, a high-priority serial reader thread pushes frames over an mpsc::sync_channel to a plotting & CSV writer thread.',
    codeTitle: 'src/daq.rs — Producer/consumer acquisition channel',
    codeSnippet: `use std::sync::mpsc;
use std::thread;

pub fn start_pipeline() -> mpsc::Receiver<Vec<u16>> {
    let (tx, rx) = mpsc::sync_channel(64);
    thread::spawn(move || {
        let _ = tx.send(vec![2048, 2051, 2049]);
    });
    rx
}`,
    quiz: {
      question: 'Why does the compiler reject sending an Rc<T> across thread::spawn?',
      options: [
        'Rc<T> uses non-atomic reference count increments and does not implement Send',
        'Rc<T> only works with integers',
        'thread::spawn only accepts Mutex<T>',
        'Rc<T> cannot be cloned',
      ],
      correctIndex: 0,
      explanation: 'Non-atomic refcounts would cause data races across threads; use Arc<T> (Atomic Reference Counted) instead.',
    },
  },
  {
    number: 17,
    part: 'Part IV · Memory, Concurrency & OOP (Ch 15–17)',
    title: 'Fundamentals of Async Programming',
    readMinutes: 22,
    summary:
      'Cooperative multitasking with async/await, Futures and Poll state machines, running concurrent tasks with join!/select!, and async streams.',
    sections: [
      {
        heading: '17.1 Futures Are Lazy State Machines',
        body: 'Calling an async fn does not execute it; it returns an impl Future state machine that advances only when polled by an executor.',
      },
      {
        heading: '17.2 Concurrency Without OS Thread Overhead',
        body: 'select! races multiple I/O futures (e.g., UART packet arrival vs watchdog timeout) deterministically on a single thread or embedded Embassy executor.',
      },
    ],
    instrumentationBridge:
      'Embedded Rust frameworks like Embassy bring async/await directly onto bare-metal Cortex-M microcontrollers, replacing brittle interrupt flag spaghetti with clean async tasks.',
    codeTitle: 'src/async_bus.rs — Timeout racing with async future',
    codeSnippet: `pub async fn read_with_deadline<F, T, E>(io_fut: F, timeout_fut: impl core::future::Future<Output = ()>) -> Option<T>
where
    F: core::future::Future<Output = Result<T, E>>,
{
    // Conceptual race: returns None if timeout_fut completes first
    let _ = (io_fut, timeout_fut);
    None
}`,
    quiz: {
      question: 'What happens if you call an async function in Rust without .await-ing it or spawning it on an executor?',
      options: [
        'It immediately starts running on a background thread',
        'Nothing executes because Futures in Rust are lazy until polled',
        'It blocks the current thread until completion',
        'It triggers a runtime panic',
      ],
      correctIndex: 1,
      explanation: 'Rust emits a must_use warning if an unpolled Future is discarded.',
    },
  },
  {
    number: 18,
    part: 'Part V · Patterns, Unsafe & Server (Ch 18–21)',
    title: 'Object-Oriented Programming Features',
    readMinutes: 16,
    summary:
      'Encapsulation via modules, dynamic dispatch with trait objects (Box<dyn Trait>), and encoding state transitions explicitly in the type system.',
    sections: [
      {
        heading: '18.1 Trait Objects & Fat Pointers',
        body: 'dyn Trait pairs a data pointer with a vtable pointer, letting heterogeneous sensors (Thermocouple, PressureGauge) sit in one Vec<Box<dyn Sensor>>.',
      },
      {
        heading: '18.2 State Pattern vs Type-State',
        body: 'While OOP uses trait objects for runtime state swaps, Rust often prefers compile-time type-state transitions for zero runtime cost.',
      },
    ],
    instrumentationBridge:
      'Allows a lab bench dashboard to poll a mixed rack of heterogeneous GPIB/USB instruments implementing a common InstrumentProbe trait.',
    codeTitle: 'src/rack.rs — Heterogeneous instrument rack',
    codeSnippet: `pub trait InstrumentProbe {
    fn sample_si(&mut self) -> f64;
}

pub fn poll_rack(probes: &mut [Box<dyn InstrumentProbe>]) -> Vec<f64> {
    probes.iter_mut().map(|p| p.sample_si()).collect()
}`,
    quiz: {
      question: 'What two pointers make up a &dyn Trait fat pointer?',
      options: [
        'Stack pointer and heap capacity',
        'Pointer to the concrete data instance and pointer to its trait vtable',
        'Reference count and mutex lock bit',
        'Slice start and slice length',
      ],
      correctIndex: 1,
      explanation: 'The vtable allows dynamic dispatch of trait methods at runtime.',
    },
  },
  {
    number: 19,
    part: 'Part V · Patterns, Unsafe & Server (Ch 18–21)',
    title: 'Patterns and Matching',
    readMinutes: 16,
    summary:
      'Refutable vs irrefutable patterns, destructuring nested structs and tuples, range patterns (0..=4095), @ bindings, and match guards.',
    sections: [
      {
        heading: '19.1 Destructuring & @ Bindings',
        body: 'Capture a matched range value into a binding using val @ 3800..=4095 while simultaneously validating bounds.',
      },
      {
        heading: '19.2 Match Guards',
        body: 'Attach arbitrary boolean predicates (case if status & 0x80 != 0) directly to match arms for concise bitflag decoding.',
      },
    ],
    instrumentationBridge:
      'Cleanly decodes hardware status registers and ADC voltage windows in one expressive match block without nested if-else chains.',
    codeTitle: 'src/status_reg.rs — Range & @ binding register decode',
    codeSnippet: `pub fn classify_adc(counts: u16) -> &'static str {
    match counts {
        0..=99 => "GROUND_FAULT",
        mv @ 100..=3900 => if mv > 3300 { "HIGH_NOMINAL" } else { "NOMINAL" },
        3901..=4095 => "SATURATION_WARNING",
        _ => "INVALID_12BIT",
    }
}`,
    quiz: {
      question: 'Which pattern category is required for let x = ... statements?',
      options: [
        'Refutable patterns like Some(v)',
        'Irrefutable patterns that match any possible value of the type',
        'Range patterns with guards',
        'Macro patterns only',
      ],
      correctIndex: 1,
      explanation: 'let bindings cannot fail to match, so they require irrefutable patterns; use if let or let-else for refutable ones.',
    },
  },
  {
    number: 20,
    part: 'Part V · Patterns, Unsafe & Server (Ch 18–21)',
    title: 'Advanced Features',
    readMinutes: 24,
    summary:
      'The five superpowers of unsafe Rust, FFI with extern "C", advanced trait associated types and supertraits, newtypes, and declarative/procedural macros.',
    sections: [
      {
        heading: '20.1 Five Unsafe Superpowers',
        body: 'Dereferencing raw pointers, calling unsafe functions, accessing mutable statics, implementing unsafe traits, and reading union fields.',
      },
      {
        heading: '20.2 Memory-Mapped Register Access',
        body: 'On bare-metal microprocessors, peripherals are accessed via volatile reads/writes to fixed physical addresses inside tightly audited unsafe wrappers.',
      },
    ],
    instrumentationBridge:
      'Essential for writing Peripheral Access Crates (PACs), calling vendor C CMSIS-DSP libraries over FFI, and reading memory-mapped GPIO/Timer registers safely.',
    codeTitle: 'src/mmio.rs — Safe wrapper over volatile MMIO register',
    codeSnippet: `pub struct Reg32 {
    addr: *mut u32,
}

impl Reg32 {
    /// # Safety
    /// Caller must supply a valid, 4-byte aligned MMIO register address.
    pub const unsafe fn from_addr(addr: usize) -> Self {
        Self { addr: addr as *mut u32 }
    }

    pub fn read(&self) -> u32 {
        // SAFETY: Address validity guaranteed at construction.
        unsafe { core::ptr::read_volatile(self.addr) }
    }
}`,
    quiz: {
      question: 'Does marking a block unsafe { ... } turn off Rust\'s borrow checker?',
      options: [
        'Yes, all safety checks are disabled inside unsafe',
        'No—the borrow checker remains fully active; unsafe only enables the 5 extra operations',
        'Only for heap allocations',
        'Only in #[no_std] crates',
      ],
      correctIndex: 1,
      explanation: 'Normal references inside an unsafe block are still borrow-checked; unsafe only permits raw pointer dereferences and FFI/volatile ops.',
    },
  },
  {
    number: 21,
    part: 'Part V · Patterns, Unsafe & Server (Ch 18–21)',
    title: 'Final Project: Multithreaded Web Server',
    readMinutes: 24,
    summary:
      'Synthesizing TcpListener, ThreadPool design, Arc<Mutex<mpsc::Receiver<Job>>>, FnOnce trait bounds, and graceful Drop shutdown.',
    sections: [
      {
        heading: '21.1 Fixed-Size Worker ThreadPool',
        body: 'Pre-spawning N worker threads prevents unbounded thread creation under request floods and shares one synchronized job queue.',
      },
      {
        heading: '21.2 Graceful Shutdown via Drop',
        body: 'Dropping the sender closes the channel cleanly so each worker finishes its active job and joins before the server exits.',
      },
    ],
    instrumentationBridge:
      'Serves as the blueprint for an embedded or Raspberry Pi lab telemetry gateway streaming live sensor measurements over HTTP/TCP while shutting down cleanly without corrupting logs.',
    codeTitle: 'src/pool.rs — ThreadPool worker dispatch signature',
    codeSnippet: `type Job = Box<dyn FnOnce() + Send + 'static>;

pub struct ThreadPool {
    sender: Option<std::sync::mpsc::Sender<Job>>,
}

impl ThreadPool {
    pub fn execute<F: FnOnce() + Send + 'static>(&self, f: F) {
        if let Some(tx) = &self.sender {
            let _ = tx.send(Box::new(f));
        }
    }
}`,
    quiz: {
      question: 'Why does ThreadPool::execute require F: FnOnce() + Send + \'static?',
      options: [
        'So the closure can be cloned multiple times',
        'Because the job runs once, moves to another thread (Send), and contains no short-lived stack borrows (\'static)',
        'Because TcpStream is not Sync',
        'To force dynamic heap reallocation on every byte',
      ],
      correctIndex: 1,
      explanation: 'Each closure runs once on an arbitrary worker thread whose lifetime is independent of the caller\'s stack frame.',
    },
  },
];
