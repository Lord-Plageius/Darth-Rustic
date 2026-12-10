export type ProjectCategory =
  | 'All Works'
  | 'Microprocessors'
  | 'Data Logging'
  | 'Networking'
  | 'Study Tools';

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
  caption: 'Beginner-Friendly Rust · Microprocessor Labs · Step-by-Step Book Guide',
};

export const HERO_METRICS = [
  {
    value: '21 Chapters',
    tone: 'orange' as const,
    label: 'The whole Rust Book broken into short, beginner-friendly lessons and quizzes',
  },
  {
    value: '6 Projects',
    tone: 'sky' as const,
    label: 'Simple sensor, signal, and terminal practice builds to learn from',
  },
  {
    value: '24 Steps',
    tone: 'emerald' as const,
    label: 'Guided checklist starting from printing "Hello, world!" to hardware labs',
  },
  {
    value: 'Private Path',
    tone: 'amber' as const,
    label: 'Each student signs in to track only their own chapters, notes, and pace',
  },
];

export const RUST_PROJECTS: RustProject[] = [
  {
    id: 'aurora-dsp',
    title: 'Tone & Signal Lab — Simple Audio Wave Generator',
    category: 'Microprocessors',
    year: '2026',
    license: 'MIT',
    edition: 'Rust 2024',
    accentTone: 'amber',
    featured: true,
    summary:
      'A starter digital signal project that generates clean sound waves and smooths noisy sensor readings using simple loops and basic math.',
    architectureNote:
      'Built with plain arrays and simple for-loops so beginners can see how sound and sensor signals are processed one sample at a time without needing complex memory setup.',
    imageUrl: '/src/assets/images/project_wasm_audio_1796913353511.jpg',
    imageAlt: 'Brushed aluminum digital signal processing module with crisp amber waveform display',
    crates: ['micromath', 'fixed'],
    benchmarks: [
      { metric: 'Update Speed', result: '0.24 ms', baseline: 'Smooth real-time' },
      { metric: 'Extra Memory Used', result: '0 bytes', baseline: 'Fixed array only' },
      { metric: 'Difficulty Level', result: 'Beginner', baseline: 'Ch. 3 & 5 concepts' },
    ],
    codeTitle: 'src/filter.rs — Smoothing noisy sensor readings',
    codeSnippet: `pub fn average_samples(samples: &[f32]) -> f32 {
    let mut total = 0.0;
    for &value in samples {
        total += value;
    }
    total / samples.len() as f32
}`,
    repoSlug: 'darth-rustic/tone-signal-lab',
  },
  {
    id: 'ferrickv',
    title: 'SensorLog — Simple Temperature & Voltage Saver',
    category: 'Data Logging',
    year: '2026',
    license: 'Apache-2.0',
    edition: 'Rust 2024',
    accentTone: 'orange',
    summary:
      'A clean data logger that saves timestamped lab readings (like voltage and temperature) to a file safely without losing data if power drops.',
    architectureNote:
      'Uses Rust Result types to check if a file opened cleanly and warns you right away if a disk write fails—great practice for Chapter 9 error handling.',
    imageUrl: '/src/assets/images/project_kv_engine_1796913353251.jpg',
    imageAlt: 'Isometric rendering of layered solid-state memory blocks and structured storage cells',
    crates: ['std::fs', 'serde'],
    benchmarks: [
      { metric: 'Read Speed', result: '0.18 ms', baseline: 'Instant lookup' },
      { metric: 'Crash Safety', result: 'Verified', baseline: 'Checks every write' },
      { metric: 'Difficulty Level', result: 'Beginner+', baseline: 'Ch. 8 & 9 concepts' },
    ],
    codeTitle: 'src/logger.rs — Saving one sensor reading safely',
    codeSnippet: `use std::fs::OpenOptions;
use std::io::Write;

pub fn save_reading(millivolts: u16) -> std::io::Result<()> {
    let mut file = OpenOptions::new().create(true).append(true).open("lab.txt")?;
    writeln!(file, "reading_mv={millivolts}")
}`,
    repoSlug: 'darth-rustic/sensor-log',
  },
  {
    id: 'velox-proxy',
    title: 'LabBridge — Local Sensor Telemetry Forwarder',
    category: 'Networking',
    year: '2026',
    license: 'MIT',
    edition: 'Rust 2024',
    accentTone: 'sky',
    summary:
      'A lightweight network tool that listens for microcontroller readings over TCP and forwards them to a dashboard on your laptop.',
    architectureNote:
      'Starts with standard library TcpListener (covered in Chapter 21 of the book) so you can understand sockets before learning async libraries.',
    imageUrl: '/src/assets/images/project_async_proxy_1796913353852.jpg',
    imageAlt: 'Parallel fiber-optic data channels through a precision machined routing manifold',
    crates: ['std::net', 'tokio'],
    benchmarks: [
      { metric: 'Response Time', result: '1.1 ms', baseline: 'Local Wi-Fi / LAN' },
      { metric: 'Memory Footprint', result: 'Low (48 MB)', baseline: 'Light on laptop' },
      { metric: 'Difficulty Level', result: 'Intermediate', baseline: 'Ch. 16 & 21 concepts' },
    ],
    codeTitle: 'src/server.rs — Accepting a lab board connection',
    codeSnippet: `use std::net::TcpListener;

pub fn wait_for_board() -> std::io::Result<()> {
    let listener = TcpListener::bind("127.0.0.1:7878")?;
    for stream in listener.incoming() {
        let _conn = stream?;
        println!("Microcontroller connected!");
    }
    Ok(())
}`,
    repoSlug: 'darth-rustic/lab-bridge',
  },
  {
    id: 'strata-prof',
    title: 'SpeedCheck — Friendly Program Timer & Profiler',
    category: 'Study Tools',
    year: '2025',
    license: 'Apache-2.0',
    edition: 'Rust 1.84',
    accentTone: 'emerald',
    summary:
      'A terminal tool that measures how many milliseconds each step of your Rust program takes so you can spot slow loops early.',
    architectureNote:
      'Wraps std::time::Instant around your functions and prints an easy-to-read summary table right in your terminal.',
    imageUrl: '/src/assets/images/project_cli_profiler_1796913354134.jpg',
    imageAlt: 'Architectural sculpture of stepped slate and bronze strata representing timing layers',
    crates: ['std::time', 'clap'],
    benchmarks: [
      { metric: 'Timing Precision', result: 'Nanoseconds', baseline: 'std::time::Instant' },
      { metric: 'Setup Time', result: '2 lines', baseline: 'Drop-in helper' },
      { metric: 'Difficulty Level', result: 'Beginner', baseline: 'Ch. 12 CLI concepts' },
    ],
    codeTitle: 'src/timer.rs — Measuring how fast a function runs',
    codeSnippet: `use std::time::Instant;

pub fn time_step<F: FnOnce()>(label: &str, work: F) {
    let start = Instant::now();
    work();
    println!("{label} finished in {:?}", start.elapsed());
}`,
    repoSlug: 'darth-rustic/speed-check',
  },
  {
    id: 'stm-dma-scope',
    title: 'Blink & Read — Beginner Microcontroller Starter',
    category: 'Microprocessors',
    year: '2026',
    license: 'MIT',
    edition: 'Rust 2024',
    accentTone: 'sky',
    summary:
      'A clean starter template for blinking an LED and checking a push-button or voltage pin on a microcontroller without confusing setup steps.',
    architectureNote:
      'Uses readable helper functions like turn_on() and read_pin() so UoN microprocessor students can focus on hardware logic first.',
    crates: ['embedded-hal', 'cortex-m'],
    benchmarks: [
      { metric: 'Sample Speed', result: '1,000 Hz', baseline: '1 ms loop' },
      { metric: 'Setup Mistakes', result: 'Caught early', baseline: 'Checked by Rust' },
      { metric: 'Difficulty Level', result: 'Beginner', baseline: 'Ch. 5 & 6 enums' },
    ],
    codeTitle: 'src/gpio.rs — Simple LED state helper',
    codeSnippet: `pub enum LedState {
    On,
    Off,
}

pub fn toggle(current: LedState) -> LedState {
    match current {
        LedState::On => LedState::Off,
        LedState::Off => LedState::On,
    }
}`,
    repoSlug: 'darth-rustic/blink-and-read',
  },
  {
    id: 'ringbus',
    title: 'SampleQueue — Fixed-Size Sensor History Buffer',
    category: 'Data Logging',
    year: '2025',
    license: 'Apache-2.0',
    edition: 'Rust 1.84',
    accentTone: 'emerald',
    summary:
      'A simple circular buffer that keeps the newest 100 sensor readings in memory and overwrites the oldest reading automatically when full.',
    architectureNote:
      'Great for learning arrays, indexing, and modulo wrap-around (%) without needing advanced unsafe code.',
    crates: ['std::collections::VecDeque'],
    benchmarks: [
      { metric: 'History Capacity', result: '100 samples', baseline: 'Fixed memory' },
      { metric: 'Push Time', result: 'Constant O(1)', baseline: 'Never resizes' },
      { metric: 'Difficulty Level', result: 'Beginner', baseline: 'Ch. 8 collections' },
    ],
    codeTitle: 'src/history.rs — Keeping the latest N readings',
    codeSnippet: `use std::collections::VecDeque;

pub fn push_reading(history: &mut VecDeque<u16>, value: u16, max_len: usize) {
    if history.len() == max_len {
        history.pop_front();
    }
    history.push_back(value);
}`,
    repoSlug: 'darth-rustic/sample-queue',
  },
];

export const FIELD_NOTES: FieldNote[] = [
  {
    id: 'type-state-guards',
    index: '01',
    title: 'Variables & "mut": Why Rust Locks Values by Default',
    topic: 'First Steps',
    accentTone: 'sky',
    readTime: '3 min read',
    published: 'Beginner Guide',
    excerpt:
      'In Python or C, any variable can change anywhere. Learn why making variables unchangeable unless you write "mut" saves you from accidental bugs.',
    paragraphs: [
      'When you write let voltage = 5; in Rust, that variable cannot be changed later. If you try to write voltage = 3;, Rust stops you and reminds you right away.',
      'Whenever you actually want a value to change—like a loop counter or a sensor reading that updates—you simply add the word mut: let mut voltage = 5;.',
      'This small habit makes reading code much easier: you immediately know which values stay constant (like a pin number) and which values change (like a live measurement).',
    ],
    codeTitle: 'Constant vs changeable variables',
    codeSnippet: `fn main() {
    let sensor_pin = 4;      // Never changes
    let mut reading = 0;     // Allowed to change

    reading = 1024;
    println!("Pin {sensor_pin} read: {reading}");
}`,
  },
  {
    id: 'mutex-across-await',
    index: '02',
    title: 'How Option<T> Prevents "Null" Crashes Forever',
    topic: 'Safe Values',
    accentTone: 'orange',
    readTime: '4 min read',
    published: 'Beginner Guide',
    excerpt:
      'Many languages crash with NullPointerException when a value is missing. Rust uses Some(value) and None so you never forget to check.',
    paragraphs: [
      'Suppose a temperature sensor has not sent a reading yet. In C, a function might return -1 or NULL, and if you forget to check it, your program crashes or shows -1°C by mistake.',
      'Rust has no null! Instead, a missing value uses Option: either Some(24.5) when a number exists, or None when nothing arrived yet.',
      'Rust forces you to handle both Some and None using match or if let before you can use the number inside—catching bugs before your code even runs.',
    ],
    codeTitle: 'Checking safely with if let',
    codeSnippet: `fn show_temp(maybe_temp: Option<f32>) {
    if let Some(temp) = maybe_temp {
        println!("Temperature is {temp} C");
    } else {
        println!("No sensor reading yet");
    }
}`,
  },
  {
    id: 'zero-alloc-cow',
    index: '03',
    title: 'Handling Errors Calmly with Result and "?"',
    topic: 'Error Handling',
    accentTone: 'emerald',
    readTime: '4 min read',
    published: 'Beginner Guide',
    excerpt:
      'Learn the difference between Ok(value) and Err(reason), and how the tiny "?" symbol keeps error-checking clean and readable.',
    paragraphs: [
      'Hardware cables get unplugged, files go missing, and users type letters instead of numbers. Rust represents anything that might fail with Result: either Ok(answer) or Err(problem).',
      'Instead of writing huge nested if-else blocks after every step, you can put a question mark ? at the end of a call. If it works, you get the value; if it fails, your function politely returns the error.',
      'Once you understand Option and Result, 80% of everyday Rust code will feel natural and easy to read!',
    ],
    codeTitle: 'Clean error checking with ?',
    codeSnippet: `fn parse_millivolts(text: &str) -> Result<u16, std::num::ParseIntError> {
    let number: u16 = text.trim().parse()?;
    Ok(number)
}`,
  },
];
