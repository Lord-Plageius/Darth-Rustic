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
    title: 'First Steps with Rust',
    subtitle: 'Installing Cargo, variables, loops, decisions, and your very first tests',
    targetOutcome: 'Feel comfortable writing and running small Rust programs in your terminal.',
  },
  {
    id: 'phase-2',
    index: '02',
    title: 'How Rust Manages Memory',
    subtitle: 'Understanding ownership, borrowing with "&", lists (Vec), and Option/Result',
    targetOutcome: 'Read compiler hints calmly and lend variables without copying everything.',
  },
  {
    id: 'phase-3',
    index: '03',
    title: 'Organizing Code with Structs & Traits',
    subtitle: 'Custom data containers, modules across files, and shared behavior',
    targetOutcome: 'Model lab sensors and instruments cleanly across tidy project files.',
  },
  {
    id: 'phase-4',
    index: '04',
    title: 'Doing Multiple Things Safely',
    subtitle: 'Threads, channels, sharing a Mutex, and gentle async/await basics',
    targetOutcome: 'Read sensors and update displays or logs at the same time without crashes.',
  },
  {
    id: 'phase-5',
    index: '05',
    title: 'Microprocessors & Hardware Labs',
    subtitle: 'Talking to pins, small unsafe wrappers, C libraries, and simple profiling',
    targetOutcome: 'Connect your Rust knowledge directly to UoN microprocessor lab boards.',
  },
];

export const INITIAL_ROADMAP_TOPICS: RoadmapTopic[] = [
  // Phase 1
  {
    id: 'cargo-workspaces',
    phaseId: 'phase-1',
    code: '1.1',
    title: 'Install Rust & Run "Hello, world!" with Cargo',
    hours: 2,
    concepts: ['rustup', 'cargo new', 'cargo run'],
    objective: 'Install Rust and create your first working project folder in two terminal commands.',
    productionWhy: 'Cargo handles compiling, formatting, and downloading packages so you never fight Makefiles.',
    resource: 'The Rust Book — Chapter 1',
    practiceDrill: 'Run "cargo new hello_uon" and print your name and course title.',
    codeSnippet: `fn main() {
    println!("Hello from Microprocessor Lab!");
}`,
  },
  {
    id: 'enums-pattern-matching',
    phaseId: 'phase-1',
    code: '1.2',
    title: 'Variables, "mut", Numbers & Loops',
    hours: 3,
    concepts: ['let vs let mut', 'u16 / f32', 'for loops'],
    objective: 'Know when to add "mut" so a variable can change, and repeat steps with a clean for loop.',
    productionWhy: 'Microprocessor values use exact sizes like u8 and u16; Rust stops accidental changes automatically.',
    resource: 'The Rust Book — Chapters 2 & 3',
    practiceDrill: 'Write a 5-step loop that adds 100 mV each step and prints the total.',
    codeSnippet: `fn main() {
    let mut millivolts: u16 = 0;
    for step in 1..=5 {
        millivolts += 100;
        println!("Step {step}: {millivolts} mV");
    }
}`,
  },
  {
    id: 'error-architecture',
    phaseId: 'phase-1',
    code: '1.3',
    title: 'Choices with Enums & Safe Results',
    hours: 3,
    concepts: ['enum', 'match', 'Option / Result'],
    objective: 'List fixed choices with enum and check every case safely using match.',
    productionWhy: 'Replaces confusing magic numbers (like -1 or 999) with clear, readable words.',
    resource: 'The Rust Book — Chapters 6 & 9',
    practiceDrill: 'Create a Light enum (Red, Yellow, Green) and print what each color means.',
    codeSnippet: `enum Light { Red, Yellow, Green }

fn action(signal: Light) {
    match signal {
        Light::Red => println!("Stop"),
        Light::Yellow => println!("Ready"),
        Light::Green => println!("Go"),
    }
}`,
  },
  {
    id: 'testing-criterion',
    phaseId: 'phase-1',
    code: '1.4',
    title: 'Check Your Math with Simple Tests',
    hours: 2,
    concepts: ['#[test]', 'assert_eq!', 'cargo test'],
    objective: 'Write a 3-line test to make sure your formulas always give the right answer.',
    productionWhy: 'Lets you check sensor math on your laptop in one second before flashing hardware.',
    resource: 'The Rust Book — Chapter 11',
    practiceDrill: 'Write a function that doubles a voltage and verify it with assert_eq!.',
    codeSnippet: `fn double(v: u16) -> u16 { v * 2 }

#[test]
fn check_double() {
    assert_eq!(double(5), 10);
}`,
  },

  // Phase 2
  {
    id: 'move-copy-layout',
    phaseId: 'phase-2',
    code: '2.1',
    title: 'Copying Numbers vs Moving Text',
    hours: 3,
    concepts: ['Copy numbers', 'Moving String', 'Automatic cleanup'],
    objective: 'See why small numbers copy automatically while larger text transfers to one owner at a time.',
    productionWhy: 'This is how Rust prevents memory leaks without needing a slow garbage collector.',
    resource: 'The Rust Book — Chapter 4.1',
    practiceDrill: 'Try assigning one String to another and read the helpful compiler hint if you print the old one.',
    codeSnippet: `let a = 10;
let b = a; // Numbers copy easily!

let text1 = String::from("Lab");
let text2 = text1.clone(); // Use .clone() if you need two copies`,
  },
  {
    id: 'borrow-checker-nll',
    phaseId: 'phase-2',
    code: '2.2',
    title: 'Borrowing Safely with "&" and "&mut"',
    hours: 4,
    concepts: ['&read', '&mut edit', 'Sharing rules'],
    objective: 'Lend a variable to a function with "&" so it can read it and hand it back.',
    productionWhy: 'Stops two parts of your program from accidentally changing the same data at the same time.',
    resource: 'The Rust Book — Chapter 4.2',
    practiceDrill: 'Write a function taking &String to count how many letters are inside without taking ownership.',
    codeSnippet: `fn print_len(word: &String) {
    println!("Length is {}", word.len());
}

fn main() {
    let label = String::from("ADC_CH1");
    print_len(&label); // Still yours after!
}`,
  },
  {
    id: 'lifetimes-elision',
    phaseId: 'phase-2',
    code: '2.3',
    title: 'String Slices (&str) & Simple Lifetimes',
    hours: 3,
    concepts: ['&str views', 'Array slices &[u8]', 'Valid references'],
    objective: 'Look at part of a string or array without copying any bytes.',
    productionWhy: 'Handy for grabbing the first 4 characters of a serial message quickly.',
    resource: 'The Rust Book — Chapters 4.3 & 10.3',
    practiceDrill: 'Take a slice &readings[0..3] from an array of 6 numbers and print it.',
    codeSnippet: `let msg = String::from("TEMP:24C");
let tag = &msg[0..4]; // Just points to "TEMP"
println!("Tag: {tag}");`,
  },
  {
    id: 'smart-pointers',
    phaseId: 'phase-2',
    code: '2.4',
    title: 'Lists (Vec) & Dictionaries (HashMap)',
    hours: 3,
    concepts: ['Vec::new()', '.push()', 'HashMap'],
    objective: 'Store growing lists of readings in a Vec and look up names in a HashMap.',
    productionWhy: 'Used in almost every Rust program for collecting logs and mapping pin labels.',
    resource: 'The Rust Book — Chapter 8',
    practiceDrill: 'Create a Vec<u16>, push 4 numbers into it, and loop over them with "for n in &list".',
    codeSnippet: `let mut volts = vec![3300, 3290, 3310];
volts.push(3305);
for v in &volts {
    println!("{v} mV");
}`,
  },
  {
    id: 'iterators-closures',
    phaseId: 'phase-2',
    code: '2.5',
    title: 'Short Loops with Iterators (.map & .filter)',
    hours: 3,
    concepts: ['.iter()', '.filter()', '.sum()'],
    objective: 'Filter and add up lists in a few clean lines instead of writing long manual loops.',
    productionWhy: 'Makes cleaning up noisy sensor readings super short and bug-free.',
    resource: 'The Rust Book — Chapter 13',
    practiceDrill: 'Use .iter().filter(|&&x| x > 10) on an array of numbers.',
    codeSnippet: `let nums = [5, 12, 8, 20];
let total: i32 = nums.iter().filter(|&&x| x > 10).sum();
println!("Sum above 10: {total}");`,
  },

  // Phase 3
  {
    id: 'static-dynamic-dispatch',
    phaseId: 'phase-3',
    code: '3.1',
    title: 'Grouping Data in Structs & Methods',
    hours: 3,
    concepts: ['struct', 'impl', '&self'],
    objective: 'Bundle related fields into one clean struct and give it helper methods.',
    productionWhy: 'Keeps sensor data, calibration numbers, and pin numbers neatly together.',
    resource: 'The Rust Book — Chapter 5',
    practiceDrill: 'Create a Battery struct with millivolts and a method is_low(&self) -> bool.',
    codeSnippet: `struct Battery { mv: u16 }

impl Battery {
    fn is_low(&self) -> bool { self.mv < 3200 }
}`,
  },
  {
    id: 'associated-types-blanket',
    phaseId: 'phase-3',
    code: '3.2',
    title: 'Sharing Abilities with Traits',
    hours: 4,
    concepts: ['trait', 'impl Trait for Struct', 'Shared functions'],
    objective: 'Define a shared trait so different structs can answer the same method name.',
    productionWhy: 'Lets your dashboard read from two completely different sensor types the same way.',
    resource: 'The Rust Book — Chapter 10.2',
    practiceDrill: 'Make a ReadValue trait and implement it on TempSensor and LightSensor.',
    codeSnippet: `trait ReadValue {
    fn read(&self) -> f32;
}

struct TempSensor;
impl ReadValue for TempSensor {
    fn read(&self) -> f32 { 25.4 }
}`,
  },
  {
    id: 'type-state-pattern',
    phaseId: 'phase-3',
    code: '3.3',
    title: 'Splitting Code Across Files (Modules)',
    hours: 3,
    concepts: ['mod', 'pub', 'use'],
    objective: 'Organize bigger programs into tidy separate files instead of one huge file.',
    productionWhy: 'Makes team lab projects much easier to read and share.',
    resource: 'The Rust Book — Chapter 7',
    practiceDrill: 'Move one helper function into src/helpers.rs and call it from src/main.rs.',
    codeSnippet: `// In src/main.rs
mod helpers;

fn main() {
    helpers::greet();
}`,
  },
  {
    id: 'macros-metaprogramming',
    phaseId: 'phase-3',
    code: '3.4',
    title: 'Using Community Packages from Crates.io',
    hours: 3,
    concepts: ['Cargo.toml', 'cargo add', 'crates.io'],
    objective: 'Add helpful open-source packages (like rand or serde) using "cargo add".',
    productionWhy: 'Saves hours by reusing tested libraries built by the Rust community.',
    resource: 'The Rust Book — Chapters 2 & 14',
    practiceDrill: 'Run "cargo add rand" in a test project and print a random number from 1 to 10.',
    codeSnippet: `// After running: cargo add rand
// You can generate test values easily for simulations!`,
  },

  // Phase 4
  {
    id: 'send-sync-threads',
    phaseId: 'phase-4',
    code: '4.1',
    title: 'Running Two Tasks at Once with Threads',
    hours: 4,
    concepts: ['thread::spawn', 'join()', 'Parallel work'],
    objective: 'Start a background worker thread and wait for it to finish cleanly.',
    productionWhy: 'Lets your app listen to hardware and update the screen simultaneously.',
    resource: 'The Rust Book — Chapter 16.1',
    practiceDrill: 'Spawn a thread that prints 1..=3 while the main thread prints A..=C.',
    codeSnippet: `use std::thread;

let handle = thread::spawn(|| {
    println!("Hello from worker thread!");
});
handle.join().unwrap();`,
  },
  {
    id: 'atomics-memory-ordering',
    phaseId: 'phase-4',
    code: '4.2',
    title: 'Sending Data Between Threads with Channels',
    hours: 4,
    concepts: ['mpsc::channel', 'tx.send()', 'rx.recv()'],
    objective: 'Pass sensor readings safely from one thread to another using a channel.',
    productionWhy: 'No shared-memory bugs because ownership moves cleanly down the channel.',
    resource: 'The Rust Book — Chapter 16.2',
    practiceDrill: 'Send three text messages from a spawned thread and print them in main.',
    codeSnippet: `use std::sync::mpsc;
let (tx, rx) = mpsc::channel();
tx.send("Sample ready").unwrap();
println!("{}", rx.recv().unwrap());`,
  },
  {
    id: 'futures-pin-waker',
    phaseId: 'phase-4',
    code: '4.3',
    title: 'Sharing One Variable Safely with Arc & Mutex',
    hours: 4,
    concepts: ['Mutex::new', 'Arc::clone', '.lock()'],
    objective: 'Use a lock (Mutex) so two threads take turns updating a shared counter without overwriting each other.',
    productionWhy: 'Prevents scrambled numbers when multiple tasks log into one total.',
    resource: 'The Rust Book — Chapter 16.3',
    practiceDrill: 'Wrap a counter u32 in Mutex::new(0), lock it, add 1, and print the result.',
    codeSnippet: `use std::sync::Mutex;

let counter = Mutex::new(0);
{
    let mut num = counter.lock().unwrap();
    *num += 1;
}`,
  },
  {
    id: 'tokio-patterns',
    phaseId: 'phase-4',
    code: '4.4',
    title: 'Waiting Without Freezing (async / .await)',
    hours: 4,
    concepts: ['async fn', '.await', 'Non-blocking timers'],
    objective: 'Understand how async functions pause while waiting for timers or network replies.',
    productionWhy: 'Lets a microcontroller or server juggle several waiting tasks at once.',
    resource: 'The Rust Book — Chapter 17',
    practiceDrill: 'Read Chapter 17 and trace how .await lets another task run during a delay.',
    codeSnippet: `async fn wait_for_button() {
    println!("Checking button without blocking other tasks...");
}`,
  },
  {
    id: 'backpressure-queues',
    phaseId: 'phase-4',
    code: '4.5',
    title: 'Build a Simple Local TCP Server',
    hours: 4,
    concepts: ['TcpListener', 'Incoming connections', 'Localhost'],
    objective: 'Open a local network port and print a message whenever a browser connects.',
    productionWhy: 'Lets you view live lab sensor stats in a browser on your laptop.',
    resource: 'The Rust Book — Chapter 21',
    practiceDrill: 'Bind 127.0.0.1:7878 and open http://127.0.0.1:7878 in your browser.',
    codeSnippet: `use std::net::TcpListener;

let listener = TcpListener::bind("127.0.0.1:7878").unwrap();
println!("Listening on port 7878!");`,
  },

  // Phase 5
  {
    id: 'raw-pointers-stacked-borrows',
    phaseId: 'phase-5',
    code: '5.1',
    title: 'Bitwise Math & Hardware Masks (<<, &, |)',
    hours: 3,
    concepts: ['Bit shifting', 'Setting a bit', 'Clearing a bit'],
    objective: 'Turn individual register bits on or off using &, |, and << in Rust.',
    productionWhy: 'Microprocessor datasheets configure pins, timers, and ADCs using single bits.',
    resource: 'UoN Microprocessor Notes + Book Ch. 3',
    practiceDrill: 'Set bit 3 of a u8 variable to 1 using "reg |= 1 << 3".',
    codeSnippet: `let mut reg: u8 = 0b0000_0000;
reg |= 1 << 3; // Turn ON bit 3 (0b0000_1000)
println!("Register: {reg:#010b}");`,
  },
  {
    id: 'unsafe-boundaries',
    phaseId: 'phase-5',
    code: '5.2',
    title: 'What "unsafe" Blocks Do for Hardware',
    hours: 3,
    concepts: ['unsafe { ... }', 'Small safe wrappers', 'Comments'],
    objective: 'Understand why reading a raw chip address needs an unsafe block wrapped inside a normal safe function.',
    productionWhy: 'Keeps 99% of your firmware checked by Rust while still talking directly to silicon.',
    resource: 'The Rust Book — Chapter 20.1',
    practiceDrill: 'Read Chapter 20.1 and list the 5 things unsafe unlocks.',
    codeSnippet: `fn read_chip_id(addr: *const u32) -> u32 {
    // Safe wrapper around one small hardware read
    unsafe { core::ptr::read_volatile(addr) }
}`,
  },
  {
    id: 'c-ffi-bindgen',
    phaseId: 'phase-5',
    code: '5.3',
    title: 'Calling C Functions from Rust (FFI Basics)',
    hours: 3,
    concepts: ['extern "C"', 'Sharing libraries', 'Interop'],
    objective: 'See how Rust can call existing C driver functions cleanly when needed.',
    productionWhy: 'Useful when a lab board only provides a C vendor helper file.',
    resource: 'The Rust Book — Chapter 20.1 (FFI)',
    practiceDrill: 'Look at an extern "C" example calling C\'s abs(-5) function.',
    codeSnippet: `unsafe extern "C" {
    fn abs(input: i32) -> i32;
}

fn main() {
    unsafe { println!("Absolute value of -3 is {}", abs(-3)); }
}`,
  },
  {
    id: 'nostd-allocators',
    phaseId: 'phase-5',
    code: '5.4',
    title: 'Running Rust Without an OS (#![no_std])',
    hours: 4,
    concepts: ['#![no_std]', 'core library', 'Microcontrollers'],
    objective: 'Learn why microcontroller Rust uses #![no_std] when there is no Windows or Linux.',
    productionWhy: 'Gives you all of Rust\'s safety features directly on bare-metal chips like STM32 or ESP32.',
    resource: 'The Embedded Rust Book — Intro',
    practiceDrill: 'Check which types come from "core" (u16, Option, Result) vs "std" (Vec, File).',
    codeSnippet: `#![no_std]
// Works right on a microcontroller with zero operating system!`,
  },
  {
    id: 'miri-flamegraphs',
    phaseId: 'phase-5',
    code: '5.5',
    title: 'Reading Serial Data from a Lab Board',
    hours: 4,
    concepts: ['UART / USB serial', 'Text lines', 'Logging'],
    objective: 'Read temperature or voltage lines sent by an Arduino/STM32 into a Rust program on your laptop.',
    productionWhy: 'Connects your physical UoN lab circuit to live graphing or file logging.',
    resource: 'serialport crate docs',
    practiceDrill: 'Split a sample string "V=3.28,T=24.1" by comma and print each value.',
    codeSnippet: `let line = "V=3.28,T=24.1";
for part in line.split(',') {
    println!("Reading -> {part}");
}`,
  },
  {
    id: 'production-observability',
    phaseId: 'phase-5',
    code: '5.6',
    title: 'Helpful Warnings with cargo clippy',
    hours: 2,
    concepts: ['cargo clippy', 'cargo fmt', 'Clean style'],
    objective: 'Use Rust\'s built-in coach (clippy) and auto-formatter (fmt) to polish your code automatically.',
    productionWhy: 'Clippy teaches you cleaner, simpler Rust patterns every single time you run it.',
    resource: 'Rust Clippy Docs',
    practiceDrill: 'Run "cargo fmt" and "cargo clippy" on any mini project you built.',
    codeSnippet: `$ cargo fmt
$ cargo clippy`,
  },
];
