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

export interface CodeWalkthroughItem {
  line: string;
  explanation: string;
}

export interface BookCommonMistake {
  title: string;
  wrongCode: string;
  whyItFails: string;
  fix: string;
}

export interface RustBookChapter {
  number: number;
  part: string;
  title: string;
  readMinutes: number;
  summary: string;
  sections: BookSectionItem[];
  codeTitle: string;
  codeSnippet: string;
  codeWalkthrough: CodeWalkthroughItem[];
  commonMistake: BookCommonMistake;
  keyTakeaways: string[];
  instrumentationBridge: string;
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
      'Chapter 1 gets Rust running on your computer from zero. You install the Rust toolchain with rustup, write your very first program in src/main.rs, and learn how Cargo creates, checks, and runs projects with one command.',
    sections: [
      {
        heading: '1.1 Installing Rust with rustup',
        body: 'Rust is managed by a single installer called rustup. Instead of hunting for separate downloads, rustup installs both rustc (the compiler that translates your Rust text into fast machine code) and Cargo (the project manager). Running "rustup update" later keeps everything current automatically.',
      },
      {
        heading: '1.2 How Every Rust Program Starts: fn main()',
        body: 'Every runnable Rust program starts executing inside a special function named main. The word fn means "function", the empty parentheses () mean it takes no inputs, and the curly braces { } wrap the instructions that run from top to bottom.',
      },
      {
        heading: '1.3 Printing Text with the println! Macro',
        body: 'Notice the exclamation mark at the end of println!. In Rust, a ! means you are calling a macro rather than a regular function. Macros expand into safe code at compile time and check your placeholders before the program even starts.',
      },
      {
        heading: '1.4 Creating & Running Projects with Cargo',
        body: 'Real projects use Cargo instead of running rustc by hand. Typing "cargo new my_lab" generates a clean folder with Cargo.toml (your settings file) and src/main.rs (your source file). Inside that folder, "cargo check" quickly looks for errors and "cargo run" builds and executes your program.',
      },
    ],
    codeTitle: 'src/main.rs — Your first Rust program',
    codeSnippet: `fn main() {
    let lab = "UoN Microprocessor Lab";
    println!("Hello from {lab}!");
}`,
    codeWalkthrough: [
      {
        line: 'fn main() {',
        explanation: 'Starts the main entry function where your program always begins running.',
      },
      {
        line: 'let lab = "UoN Microprocessor Lab";',
        explanation: 'Stores a piece of text inside a named label called lab. The semicolon ends the instruction.',
      },
      {
        line: 'println!("Hello from {lab}!");',
        explanation: 'Prints the sentence to your terminal and automatically fills {lab} with the text stored in lab.',
      },
      {
        line: '}',
        explanation: 'Closes the main function and ends the program cleanly.',
      },
    ],
    commonMistake: {
      title: 'Forgetting the exclamation mark on println!',
      wrongCode: 'println("Hello!");',
      whyItFails: 'Without the !, Rust looks for a regular function named println, which does not exist.',
      fix: 'Always write println!("Hello!"); with the ! and a semicolon at the end.',
    },
    keyTakeaways: [
      'Use rustup to install and update Rust tools.',
      'Use cargo new to start projects, cargo check to test for typos fast, and cargo run to execute.',
      'Every executable begins in fn main() and ends statements with semicolons.',
    ],
    instrumentationBridge:
      'Think of Cargo like a much cleaner Arduino IDE or Keil uVision build system: Cargo.toml lists which microcontroller board libraries you want, and one command compiles everything reproducibly.',
    quiz: {
      question: 'Which command builds and runs your Rust project in one step?',
      options: ['cargo build', 'cargo run', 'cargo new', 'rustc --go'],
      correctIndex: 1,
      explanation: 'cargo run compiles your code (if changed) and immediately executes the binary.',
    },
  },
  {
    number: 2,
    part: 'Part I · Foundations (Ch 1–6)',
    title: 'Programming a Guessing Game',
    readMinutes: 16,
    summary:
      'Chapter 2 walks you through building a complete interactive terminal game from scratch. By building one real program early, you naturally meet mutable variables, reading user input, Result error checks, loops, and match comparisons.',
    sections: [
      {
        heading: '2.1 Bringing Tools In with "use"',
        body: 'Rust keeps your program lean by including only core features by default. To read keyboard input, you write "use std::io;" at the top of the file—short for "bring in the input/output module from the standard library (std)".',
      },
      {
        heading: '2.2 Why Input Needs a Mutable String',
        body: 'Variables in Rust cannot change unless you add mut. Because typing on a keyboard fills an empty text buffer with new letters, we create "let mut guess = String::new();". String::new() builds a brand-new empty growable string waiting to hold the player’s typed guess.',
      },
      {
        heading: '2.3 Turning Typed Text into a Number (.trim().parse())',
        body: 'When a user presses Enter, the keyboard input includes an invisible newline character ("42\\n"). Calling .trim() strips whitespace and newlines, and .parse() converts "42" into an integer. Because someone might type "hello" instead of a number, parse() returns a Result so you handle mistakes safely instead of crashing.',
      },
      {
        heading: '2.4 Repeating and Comparing with loop & match',
        body: 'A loop { ... } block repeats forever until a break statement runs. Inside the loop, match compares guess.cmp(&secret) against three outcomes—Ordering::Less, Ordering::Greater, or Ordering::Equal—printing a hint or breaking out when the user wins.',
      },
    ],
    codeTitle: 'src/main.rs — Reading & checking a sensor threshold',
    codeSnippet: `use std::cmp::Ordering;

fn main() {
    let target = 50;
    let reading = 45;

    match reading.cmp(&target) {
        Ordering::Less => println!("Voltage is below target"),
        Ordering::Greater => println!("Voltage is above target"),
        Ordering::Equal => println!("Exact match!"),
    }
}`,
    codeWalkthrough: [
      {
        line: 'use std::cmp::Ordering;',
        explanation: 'Imports the Ordering enum (Less, Greater, Equal) from Rust’s standard comparison library.',
      },
      {
        line: 'let target = 50; let reading = 45;',
        explanation: 'Sets two immutable numbers to compare against each other.',
      },
      {
        line: 'match reading.cmp(&target) {',
        explanation: 'Compares reading with a borrowed reference (&target) and branches on all 3 possible outcomes.',
      },
      {
        line: 'Ordering::Equal => println!("Exact match!"),',
        explanation: 'Each "arm" runs the code after => when that exact comparison outcome matches.',
      },
    ],
    commonMistake: {
      title: 'Parsing user input without trimming the newline',
      wrongCode: 'let num: u32 = input.parse().unwrap();',
      whyItFails: 'Keyboard input ends with "\\n" (Enter), which parse() rejects as a non-digit character.',
      fix: 'Call input.trim().parse() first and handle Err gracefully with match instead of panicking.',
    },
    keyTakeaways: [
      'Use "let mut" whenever a variable’s contents will be overwritten or appended.',
      'Always .trim() keyboard or serial text before calling .parse().',
      'match forces you to cover every possible outcome (Less, Greater, Equal).',
    ],
    instrumentationBridge:
      'Reading text lines from stdin and parsing them into numbers with error checking is the exact same workflow used when reading ASCII telemetry sent over a USB-UART serial port from an STM32 or Arduino.',
    quiz: {
      question: 'Why do we write "let mut guess" instead of just "let guess" when reading input?',
      options: [
        'Because variables are locked by default, and "mut" lets the value change',
        'Because "mut" makes the program run faster',
        'Because Rust only allows numbers without "mut"',
        'Because "mut" prints the variable to the screen',
      ],
      correctIndex: 0,
      explanation: 'Adding "mut" gives Rust permission to modify the variable’s value later.',
    },
  },
  {
    number: 3,
    part: 'Part I · Foundations (Ch 1–6)',
    title: 'Common Programming Concepts',
    readMinutes: 18,
    summary:
      'Chapter 3 teaches the universal building blocks found in every programming language—variables, mutability, shadowing, numeric and compound data types, reusable functions with return values, and loops.',
    sections: [
      {
        heading: '3.1 Variables, mut, const, and Shadowing',
        body: 'Normal variables (let x = 5;) cannot be reassigned. Adding mut (let mut x = 5;) allows updates while keeping the same type. Constants (const MAX_VOLTS: f64 = 5.0;) never change and require a type label. Shadowing lets you write "let x = x + 1;" with let again—creating a brand-new variable with the same name, even changing its type from text to a number.',
      },
      {
        heading: '3.2 Scalar Types (Integers, Floats, Booleans, Characters)',
        body: 'Rust has signed integers (i8 to i128, default i32) that allow negatives, and unsigned integers (u8 to u128) for values 0 and up—like u8 for a single byte (0–255). Decimal numbers use f64 or f32, true/false flags use bool, and single Unicode symbols use char in single quotes (\'A\').',
      },
      {
        heading: '3.3 Compound Types (Tuples & Fixed Arrays)',
        body: 'A tuple groups mixed types in parentheses, like (24.5, "C", true). An array holds a fixed count of identical types in square brackets, like [10, 20, 30]. Arrays have fixed length known at compile time and live fast on the stack.',
      },
      {
        heading: '3.4 Functions, Expressions, and Control Flow',
        body: 'Every function parameter must state its type: fn convert(c: f64) -> f64. Notice statements end with ; and return nothing, whereas an expression has NO semicolon and returns a value automatically! For decisions use if/else, and for repetition use loop, while, or for x in 1..=5.',
      },
    ],
    codeTitle: 'src/main.rs — Converting temperature with a helper function',
    codeSnippet: `fn to_fahrenheit(celsius: f64) -> f64 {
    (celsius * 1.8) + 32.0
}

fn main() {
    let readings = [22.0, 25.0, 28.5];
    for temp in readings {
        let f = to_fahrenheit(temp);
        println!("{temp} C = {f:.1} F");
    }
}`,
    codeWalkthrough: [
      {
        line: 'fn to_fahrenheit(celsius: f64) -> f64 {',
        explanation: 'Declares a function taking one 64-bit decimal named celsius and returning an f64 (-> f64).',
      },
      {
        line: '(celsius * 1.8) + 32.0',
        explanation: 'No semicolon at the end! That makes it a return expression—the answer is sent straight back to the caller.',
      },
      {
        line: 'let readings = [22.0, 25.0, 28.5];',
        explanation: 'Creates a fixed 3-item array of decimal temperatures.',
      },
      {
        line: 'for temp in readings { ... }',
        explanation: 'Safely visits every item in the array one by one without manual index counters that could go out of bounds.',
      },
    ],
    commonMistake: {
      title: 'Putting a semicolon on the return line of a function',
      wrongCode: 'fn add_one(x: i32) -> i32 {\n    x + 1;\n}',
      whyItFails: 'The trailing semicolon turns "x + 1;" into a statement that returns empty (), conflicting with "-> i32".',
      fix: 'Remove the semicolon on the final line: "x + 1".',
    },
    keyTakeaways: [
      'Unsigned types (u8, u16, u32) hold non-negative hardware values cleanly.',
      'Function parameters and return types (-> Type) must always be explicitly written.',
      'A trailing line without a semicolon returns its value from a block or function.',
    ],
    instrumentationBridge:
      'Microcontroller hardware registers are always fixed-width integers: an 8-bit GPIO port is a u8, a 12-bit ADC sample fits in a u16, and a 32-bit timer counter is a u32.',
    quiz: {
      question: 'Which Rust type stores a single unsigned 8-bit number (0 to 255)?',
      options: ['i8', 'u8', 'f32', 'bool'],
      correctIndex: 1,
      explanation: 'u8 stands for unsigned 8-bit integer, representing values 0 through 255.',
    },
  },
  {
    number: 4,
    part: 'Part I · Foundations (Ch 1–6)',
    title: 'Understanding Ownership',
    readMinutes: 22,
    summary:
      'Chapter 4 is the heart of Rust. Instead of making you manually free memory like C (risking crashes) or pausing your program with a garbage collector like Java/Python, Rust tracks who "owns" each piece of memory at compile time.',
    sections: [
      {
        heading: '4.1 Stack vs. Heap Memory (Why Ownership Exists)',
        body: 'The stack is super fast and holds fixed-size values (like i32 numbers) in neat layers. The heap holds flexible data that can grow or shrink at runtime (like String text). Heap memory must be cleaned up once—never zero times (a leak) and never twice (a double-free crash).',
      },
      {
        heading: '4.2 The Three Ownership Rules & Move Semantics',
        body: '1) Every value has one owner variable. 2) There can only be one owner at a time. 3) When the owner leaves its { } scope, Rust drops the memory immediately. So if you write "let s2 = s1;" for a String, ownership MOVES to s2, and Rust stops you from accidentally using s1 afterward.',
      },
      {
        heading: '4.3 Borrowing Without Moving (& and &mut)',
        body: 'Moving ownership into every helper function would be exhausting. Instead, pass a reference using &: "print_it(&s1)". That lets the function borrow s1 temporarily to read it without taking ownership! If the function needs to edit the value, pass a mutable borrow "&mut s1".',
      },
      {
        heading: '4.4 The Borrow Rules & String Slices (&str)',
        body: 'To stop data races, Rust enforces one simple rule: at any moment, you can have EITHER many read-only borrows (&) OR one single mutable borrow (&mut)—never both at once. Slices (&text[0..4]) let you borrow a window into part of a String or array without copying bytes.',
      },
    ],
    codeTitle: 'src/main.rs — Borrowing a sensor label safely',
    codeSnippet: `fn print_label(label: &str) {
    println!("Reading from: {label}");
}

fn append_unit(label: &mut String) {
    label.push_str(" (mV)");
}

fn main() {
    let mut name = String::from("Pin A0");
    append_unit(&mut name);
    print_label(&name);
}`,
    codeWalkthrough: [
      {
        line: 'fn print_label(label: &str) {',
        explanation: 'Accepts a borrowed read-only string slice (&str) so ownership stays with the caller.',
      },
      {
        line: 'fn append_unit(label: &mut String) {',
        explanation: 'Accepts an exclusive editable borrow (&mut String) so it can append text to the caller’s String.',
      },
      {
        line: 'let mut name = String::from("Pin A0");',
        explanation: 'Creates a heap-allocated String owned by name. Marked mut because we plan to edit it.',
      },
      {
        line: 'append_unit(&mut name); print_label(&name);',
        explanation: 'First borrows mutably to edit, finishes that borrow, then borrows immutably to print—safe and clean!',
      },
    ],
    commonMistake: {
      title: 'Using a String after moving it into a function',
      wrongCode: 'let s = String::from("ADC");\ntake_ownership(s);\nprintln!("{s}");',
      whyItFails: 'Passing s by value moved ownership into take_ownership(), where s was dropped at the end of that function.',
      fix: 'Change the parameter to &str or &String and call borrow_it(&s) instead.',
    },
    keyTakeaways: [
      'Every heap value has a single owner and is freed automatically when that owner goes out of scope.',
      'Use & to lend read-only access and &mut to lend exclusive edit access.',
      'Slices (&str, &[T]) point to a section of data with zero extra memory copying.',
    ],
    instrumentationBridge:
      'In embedded systems, a UART or ADC driver cannot let two tasks overwrite the same hardware buffer simultaneously. Rust’s &mut rule guarantees exclusive buffer access at compile time!',
    quiz: {
      question: 'At the exact same moment in code, how many &mut references to one variable can exist?',
      options: ['Unlimited', 'At most two', 'Only one', 'Zero'],
      correctIndex: 2,
      explanation: 'Rust allows only one active mutable reference (&mut) at a time to prevent conflicting writes.',
    },
  },
  {
    number: 5,
    part: 'Part I · Foundations (Ch 1–6)',
    title: 'Using Structs to Structure Related Data',
    readMinutes: 16,
    summary:
      'Chapter 5 shows how to group related pieces of data under one meaningful custom type using structs, and how to attach clean methods to those structs using impl blocks.',
    sections: [
      {
        heading: '5.1 Defining and Creating Structs',
        body: 'Instead of passing four loose variables (pin, voltage, active, label) everywhere, you define a struct—a blueprint naming each field and its type. When creating one, Rust requires you to fill in every single field so half-initialized objects never exist.',
      },
      {
        heading: '5.2 Struct Update Syntax & Tuple Structs',
        body: 'When making a copy with one field changed, struct update syntax (..other) fills in the remaining fields automatically. Tuple structs like "struct Millivolts(u16);" wrap a single number in a distinct type so you never accidentally pass raw seconds into a function expecting millivolts!',
      },
      {
        heading: '5.3 Attaching Methods with impl and &self',
        body: 'An impl ("implementation") block holds functions belonging to your struct. Methods take &self as their first parameter (borrowing the struct instance) and are called with dot syntax like sensor.is_high(). Methods needing to edit fields take &mut self.',
      },
      {
        heading: '5.4 Associated Functions (Constructors like ::new)',
        body: 'Functions inside impl that do NOT take self are called associated functions—most commonly constructors like Sensor::new(4). You call them with double colons (::) to build new instances cleanly.',
      },
    ],
    codeTitle: 'src/main.rs — Grouping sensor data in a struct',
    codeSnippet: `struct Sensor {
    pin: u8,
    millivolts: u16,
}

impl Sensor {
    fn new(pin: u8, millivolts: u16) -> Self {
        Self { pin, millivolts }
    }

    fn is_high(&self) -> bool {
        self.millivolts > 2500
    }
}

fn main() {
    let s = Sensor::new(4, 3300);
    println!("Pin {} high? {}", s.pin, s.is_high());
}`,
    codeWalkthrough: [
      {
        line: 'struct Sensor { pin: u8, millivolts: u16 }',
        explanation: 'Defines a custom blueprint called Sensor with two named fields.',
      },
      {
        line: 'impl Sensor {',
        explanation: 'Opens an implementation block where all functions for Sensor live.',
      },
      {
        line: 'fn new(pin: u8, millivolts: u16) -> Self {',
        explanation: 'Associated constructor (no self parameter). Self is shorthand for Sensor.',
      },
      {
        line: 'fn is_high(&self) -> bool {',
        explanation: 'A method borrowing &self so you can inspect s.is_high() without moving s.',
      },
    ],
    commonMistake: {
      title: 'Trying to modify a struct field inside an &self method',
      wrongCode: 'fn reset(&self) { self.millivolts = 0; }',
      whyItFails: '&self is a read-only borrow, so Rust forbids changing fields through it.',
      fix: 'Use &mut self instead and declare the struct variable with let mut.',
    },
    keyTakeaways: [
      'Structs group related fields into one clear, self-documenting type.',
      'Use impl blocks to attach &self methods and ::new constructors.',
      'Tuple structs prevent unit mix-ups (like Millivolts vs Celsius) at zero runtime cost.',
    ],
    instrumentationBridge:
      'Representing an ADC channel, calibration offset, or UART configuration in a Sensor struct keeps your hardware driver code readable and makes passing pins between functions effortless.',
    quiz: {
      question: 'Which keyword is used to attach methods like .area() or .is_high() to a struct?',
      options: ['class', 'impl', 'method', 'attach'],
      correctIndex: 1,
      explanation: 'impl blocks hold all methods and associated functions belonging to a struct or enum.',
    },
  },
  {
    number: 6,
    part: 'Part I · Foundations (Ch 1–6)',
    title: 'Enums and Pattern Matching',
    readMinutes: 18,
    summary:
      'Chapter 6 introduces enums (types that can be one of several choices) and match (a compiler-checked branching tool). You also meet Option<T>, Rust’s safe replacement for null.',
    sections: [
      {
        heading: '6.1 Modeling Choices with Enums',
        body: 'Whereas a struct holds field A AND field B, an enum represents choice A OR choice B. Even better, Rust enum variants can carry different data inside each choice: for example, Idle (no data), Reading(u16) (a number), or Fault(String) (an error message).',
      },
      {
        heading: '6.2 Option<T> — Why Rust Has No "null"',
        body: 'In C or Java, forgetting to check for NULL causes sudden crashes. Rust eliminates null completely and gives you Option<T>, an enum with two variants: Some(value) when data is present, and None when it is missing. You cannot unwrap the value without acknowledging None.',
      },
      {
        heading: '6.3 Exhaustive Checking with match',
        body: 'A match expression compares a value against every variant pattern. Rust checks at compile time that you did not miss a single case! If you add a third state to an enum later, the compiler points directly to every match block you need to update.',
      },
      {
        heading: '6.4 Concise Checking with "if let"',
        body: 'Sometimes you only care about one variant (such as "if there is Some(temp), print it") and want to ignore all others. Instead of writing a full match with "_ => ()", you can write the crisp shortcut: "if let Some(temp) = maybe_temp { ... }".',
      },
    ],
    codeTitle: 'src/main.rs — Safely handling a sensor state with match',
    codeSnippet: `enum SensorStatus {
    Ready(u16),
    Disconnected,
}

fn check(status: SensorStatus) {
    match status {
        SensorStatus::Ready(mv) => println!("Voltage: {mv} mV"),
        SensorStatus::Disconnected => println!("Check sensor cable!"),
    }
}`,
    codeWalkthrough: [
      {
        line: 'enum SensorStatus { Ready(u16), Disconnected }',
        explanation: 'Creates a type that is either Ready (carrying a u16 reading) or Disconnected.',
      },
      {
        line: 'match status {',
        explanation: 'Inspects which variant status holds and forces handling of all variants.',
      },
      {
        line: 'SensorStatus::Ready(mv) => ...',
        explanation: 'Unpacks the u16 number stored inside Ready into a temporary variable named mv.',
      },
      {
        line: 'SensorStatus::Disconnected => ...',
        explanation: 'Handles the disconnected state safely with zero risk of reading garbage data.',
      },
    ],
    commonMistake: {
      title: 'Leaving out a match arm without a wildcard "_"',
      wrongCode: 'match status {\n    SensorStatus::Ready(v) => println!("{v}"),\n}',
      whyItFails: 'match must be exhaustive; forgetting Disconnected is a compile-time error.',
      fix: 'Add the missing variant arm (or "_ => ()" when intentionally ignoring remaining cases).',
    },
    keyTakeaways: [
      'Enums model mutually exclusive states and can attach custom data to each variant.',
      'Option<T> (Some / None) replaces null so missing values are always handled safely.',
      'Use match for full branching and "if let" when matching just one case.',
    ],
    instrumentationBridge:
      'Hardware state machines (Idle, Sampling, Transmitting, Fault) map naturally to Rust enums—preventing invalid states like "transmitting while still disconnected".',
    quiz: {
      question: 'Which two variants make up Rust’s built-in Option<T> enum?',
      options: ['True and False', 'Ok and Err', 'Some(T) and None', 'Valid and Null'],
      correctIndex: 2,
      explanation: 'Option<T> is either Some(T) when a value exists or None when it is absent.',
    },
  },
  {
    number: 7,
    part: 'Part II · Organization & Generics (Ch 7–10)',
    title: 'Packages, Crates, and Modules',
    readMinutes: 14,
    summary:
      'Chapter 7 explains how to organize growing Rust projects cleanly across multiple files and folders instead of stuffing thousands of lines into src/main.rs.',
    sections: [
      {
        heading: '7.1 Packages, Crates, and Cargo.toml',
        body: 'A crate is the unit Rust compiles—either a runnable binary crate (src/main.rs) or a reusable library crate (src/lib.rs). A package is a folder with Cargo.toml that bundles one or more crates together.',
      },
      {
        heading: '7.2 Splitting Code into Modules with "mod"',
        body: 'Using "mod sensors;" inside src/main.rs tells Rust to look for src/sensors.rs (or src/sensors/mod.rs). Inside a module, functions are private by default so internal helper details stay hidden unless you intentionally expose them.',
      },
      {
        heading: '7.3 Making Items Visible with "pub"',
        body: 'Everything in Rust is private to its module by default. Placing pub in front of a function, struct, or field (pub fn read_adc()) lets other files call it. Note that making a struct pub still keeps its fields private unless you mark each field pub too.',
      },
      {
        heading: '7.4 Shorter Paths with "use" and "super"',
        body: 'Writing crate::sensors::adc::read() repeatedly gets long. Writing "use crate::sensors::adc;" brings adc into scope cleanly. Inside child modules, super:: lets you reference items in the parent module.',
      },
    ],
    codeTitle: 'src/lib.rs — Organizing a clean sensor module',
    codeSnippet: `pub mod adc {
    pub fn read_millivolts() -> u16 {
        3300
    }
}

pub fn print_supply() {
    let mv = crate::adc::read_millivolts();
    println!("Supply: {mv} mV");
}`,
    codeWalkthrough: [
      {
        line: 'pub mod adc {',
        explanation: 'Declares a public submodule named adc so outside code can access it.',
      },
      {
        line: 'pub fn read_millivolts() -> u16 {',
        explanation: 'Marks the function pub so callers outside mod adc are allowed to call it.',
      },
      {
        line: 'crate::adc::read_millivolts()',
        explanation: 'Calls the function using an absolute path starting from the root of the crate.',
      },
    ],
    commonMistake: {
      title: 'Forgetting "pub" on a function inside a module',
      wrongCode: 'mod math { fn add(a: i32, b: i32) -> i32 { a + b } }',
      whyItFails: 'All items inside a module are private by default, so main() cannot see add().',
      fix: 'Add pub before fn: "pub fn add(...)".',
    },
    keyTakeaways: [
      'Everything in a module is private by default; opt in to sharing with pub.',
      'Split large programs into src/lib.rs + submodules for clean organization.',
      'Use "use" statements to keep module paths concise and readable.',
    ],
    instrumentationBridge:
      'Keep your hardware drivers organized cleanly in separate modules—such as mod uart, mod adc, and mod pwm—so lab partners can work on different sensors without tangled code.',
    quiz: {
      question: 'By default in Rust, items inside a module are:',
      options: ['Public to everyone', 'Private to the module', 'Global constants', 'Read-only'],
      correctIndex: 1,
      explanation: 'Rust modules encapsulate code by making everything private unless marked with pub.',
    },
  },
  {
    number: 8,
    part: 'Part II · Organization & Generics (Ch 7–10)',
    title: 'Common Collections',
    readMinutes: 18,
    summary:
      'Chapter 8 covers the three growable heap collections you will use every day in Rust: Vec<T> (lists), String (UTF-8 text), and HashMap<K, V> (key-value lookup tables).',
    sections: [
      {
        heading: '8.1 Vectors (Vec<T>) — Growable Lists',
        body: 'Unlike fixed arrays, a Vec<T> can grow or shrink at runtime using .push() and .pop(). Create one with vec![1, 2, 3] or Vec::new(). To read an element safely without risking an out-of-bounds panic, use .get(index), which returns an Option!',
      },
      {
        heading: '8.2 Strings vs. &str Slices',
        body: 'Beginners often wonder why Rust has both String and &str. String is an owned, editable UTF-8 text buffer on the heap (great when building or changing text). &str is a lightweight read-only slice pointing to text (like string literals "hello").',
      },
      {
        heading: '8.3 Looping Over Collections Safely',
        body: 'Use "for item in &my_vec" to borrow each element cleanly without destroying the vector, or "for item in &mut my_vec" if you want to modify each element in place (using *item += 1;).',
      },
      {
        heading: '8.4 HashMaps (HashMap<K, V>) for Fast Lookups',
        body: 'A HashMap maps unique keys to values, like sensor names ("temp") to pin numbers (4). Use map.insert(k, v) to add entries and map.get(&k) to look them up safely (returning Option<&V>).',
      },
    ],
    codeTitle: 'src/main.rs — Storing & averaging readings in a Vec',
    codeSnippet: `use std::collections::HashMap;

fn main() {
    let mut samples = vec![3290, 3310, 3300];
    samples.push(3305);

    let mut pins = HashMap::new();
    pins.insert("temp", 4);
    println!("Temp pin: {:?}, count: {}", pins.get("temp"), samples.len());
}`,
    codeWalkthrough: [
      {
        line: 'let mut samples = vec![3290, 3310, 3300];',
        explanation: 'Creates a mutable vector (growable list) initialized with 3 millivolt samples.',
      },
      {
        line: 'samples.push(3305);',
        explanation: 'Appends a 4th reading to the end of the vector.',
      },
      {
        line: 'let mut pins = HashMap::new();',
        explanation: 'Creates an empty key-value lookup table.',
      },
      {
        line: 'pins.get("temp")',
        explanation: 'Safely looks up "temp", returning Option<&i32> (Some(&4)) instead of crashing if missing.',
      },
    ],
    commonMistake: {
      title: 'Indexing a Vec directly when the index might not exist',
      wrongCode: 'let v = vec![10, 20];\nlet x = v[5];',
      whyItFails: 'Direct bracket indexing panics and crashes the program if the index is out of bounds.',
      fix: 'Use v.get(5) and match or if let on the returned Option.',
    },
    keyTakeaways: [
      'Use Vec<T> when you need a growable list of same-typed items.',
      'Prefer .get(i) over [i] whenever an index might be out of range.',
      'HashMap<K, V> gives fast dictionary lookups and returns Option on .get().',
    ],
    instrumentationBridge:
      'Store batches of sensor readings in a Vec<u16> for smoothing/averaging, and map human-friendly channel names ("LM35_TEMP", "LDR_LIGHT") to hardware pin numbers using a HashMap.',
    quiz: {
      question: 'Which method on a Vec<T> returns an Option<&T> instead of panicking on an out-of-bounds index?',
      options: ['.at(i)', '.get(i)', '.fetch(i)', '.read(i)'],
      correctIndex: 1,
      explanation: 'v.get(index) returns Some(&item) if valid or None if out of bounds.',
    },
  },
  {
    number: 9,
    part: 'Part II · Organization & Generics (Ch 7–10)',
    title: 'Error Handling',
    readMinutes: 17,
    summary:
      'Chapter 9 teaches Rust’s two-tier approach to errors: panic! for bugs that cannot recover, and Result<T, E> (paired with the ? operator) for expected issues like missing files or unplugged cables.',
    sections: [
      {
        heading: '9.1 Unrecoverable Errors with panic!',
        body: 'Calling panic!("bad state") stops the program immediately and prints where things broke. Use panics only for impossible bugs or prototype checks—never for normal problems like a user typing wrong text.',
      },
      {
        heading: '9.2 Recoverable Errors with Result<T, E>',
        body: 'Operations that can fail—opening a file, connecting to a serial port, parsing text—return Result<T, E>. It has two variants: Ok(success_value) and Err(error_details). Rust makes you inspect Result so failures are never silently ignored.',
      },
      {
        heading: '9.3 Shortcuts: unwrap(), expect(), and Why to Be Careful',
        body: '.unwrap() grabs the Ok value or panics if Err. .expect("custom note") does the same with a clearer failure message. Both are handy while learning or writing tests, but real apps should handle Err gracefully with match.',
      },
      {
        heading: '9.4 Propagating Errors Cleanly with the "?" Operator',
        body: 'Writing nested match blocks after every function call gets verbose. Placing a ? at the end of a Result-returning expression automatically unwraps Ok(value) if it succeeded, OR returns Err(e) straight out of your function if it failed!',
      },
    ],
    codeTitle: 'src/main.rs — Parsing voltage safely with Result and ?',
    codeSnippet: `use std::num::ParseIntError;

fn parse_mv(raw: &str) -> Result<u16, ParseIntError> {
    let mv: u16 = raw.trim().parse()?;
    Ok(mv)
}

fn main() {
    match parse_mv("3300") {
        Ok(v) => println!("Parsed {v} mV"),
        Err(e) => println!("Invalid reading: {e}"),
    }
}`,
    codeWalkthrough: [
      {
        line: 'fn parse_mv(raw: &str) -> Result<u16, ParseIntError> {',
        explanation: 'Promises to return either Ok(u16) on success or Err(ParseIntError) on failure.',
      },
      {
        line: 'let mv: u16 = raw.trim().parse()?;',
        explanation: 'The ? checks parse(). If Ok, mv receives the number; if Err, parse_mv returns that error immediately.',
      },
      {
        line: 'Ok(mv)',
        explanation: 'Wraps the valid number inside Ok(...) because the return type is Result.',
      },
    ],
    commonMistake: {
      title: 'Using ? inside a main() function that returns ()',
      wrongCode: 'fn main() {\n    let f = std::fs::read_to_string("a.txt")?;\n}',
      whyItFails: 'The ? operator can only return an Err early if the enclosing function returns a Result or Option.',
      fix: 'Handle the Result with match/unwrap_or, or change main to return Result<(), Box<dyn std::error::Error>>.',
    },
    keyTakeaways: [
      'Result<T, E> forces explicit handling of Ok and Err.',
      'Prefer match, unwrap_or, or ? over .unwrap() in real applications.',
      'The ? operator keeps error-checking code flat, short, and readable.',
    ],
    instrumentationBridge:
      'Physical lab instruments experience noise, timeouts, and loose wires. Returning Result allows your program to log a retry warning and stay running instead of crashing mid-experiment.',
    quiz: {
      question: 'What does placing "?" after a Result-returning expression do when the result is Err(e)?',
      options: [
        'It ignores the error and continues',
        'It crashes with panic!',
        'It returns Err(e) early from the current function',
        'It retries the line 3 times',
      ],
      correctIndex: 2,
      explanation: 'The ? operator propagates the Err(e) immediately back to the caller of the function.',
    },
  },
  {
    number: 10,
    part: 'Part II · Organization & Generics (Ch 7–10)',
    title: 'Generic Types, Traits, and Lifetimes',
    readMinutes: 20,
    summary:
      'Chapter 10 shows how to write flexible, zero-duplication code: generics (<T>) let one function work on many types, traits define shared capabilities, and lifetimes tell the compiler how long references stay valid.',
    sections: [
      {
        heading: '10.1 Generics (<T>) — Write Once, Use with Any Type',
        body: 'Instead of writing largest_i32() and largest_f64() separately, a generic function like fn first<T>(list: &[T]) -> Option<&T> uses a placeholder type T. Rust compiles specialized machine code for each type you actually use—zero slowdown!',
      },
      {
        heading: '10.2 Traits — Shared Capabilities Across Types',
        body: 'A trait is like a contract or interface listing methods a type promises to provide. For instance, if both TemperatureSensor and PressureSensor implement a trait called ReadSensor, you can write one display function that works with any T: ReadSensor.',
      },
      {
        heading: '10.3 Default Trait Implementations & #[derive(...)]',
        body: 'Traits can provide default method bodies, and Rust’s #[derive(Debug, Clone, PartialEq)] attribute automatically generates common traits for your structs so you can print them with {:?} or compare them with ==.',
      },
      {
        heading: '10.4 Lifetimes (\'a) — Making References Safe',
        body: 'Every reference has a lifetime—the stretch of code where it stays valid. Most of the time Rust infers lifetimes automatically, so you never write them! You only annotate \'a when a function takes two references and returns one, telling Rust the output lives as long as the inputs.',
      },
    ],
    codeTitle: 'src/main.rs — Shared SensorRead trait for multiple probes',
    codeSnippet: `trait SensorRead {
    fn unit(&self) -> &str;
    fn read(&self) -> f32;
}

struct TempProbe { celsius: f32 }

impl SensorRead for TempProbe {
    fn unit(&self) -> &str { "C" }
    fn read(&self) -> f32 { self.celsius }
}

fn show<T: SensorRead>(sensor: &T) {
    println!("Value: {} {}", sensor.read(), sensor.unit());
}`,
    codeWalkthrough: [
      {
        line: 'trait SensorRead { fn unit(&self) -> &str; fn read(&self) -> f32; }',
        explanation: 'Defines a shared capability contract that any sensor struct can implement.',
      },
      {
        line: 'impl SensorRead for TempProbe {',
        explanation: 'Fulfills the SensorRead contract specifically for TempProbe.',
      },
      {
        line: 'fn show<T: SensorRead>(sensor: &T) {',
        explanation: 'Generic function accepting ANY type T that implements SensorRead.',
      },
    ],
    commonMistake: {
      title: 'Using operators like > or println!("{:?}") on an unconstrained generic T',
      wrongCode: 'fn print_any<T>(item: T) { println!("{item:?}"); }',
      whyItFails: 'Not every possible type T implements Debug, so Rust asks you to promise it.',
      fix: 'Add a trait bound: fn print_any<T: std::fmt::Debug>(item: T).',
    },
    keyTakeaways: [
      'Generics (<T>) eliminate duplicate code without runtime cost.',
      'Traits define shared behavior; use trait bounds (T: MyTrait) to require capabilities.',
      'Lifetimes ensure borrowed references never outlive the data they point to.',
    ],
    instrumentationBridge:
      'In embedded Rust, the embedded-hal crate uses traits like OutputPin and DelayNs so your sensor code works identically on STM32, ESP32, or Raspberry Pi Pico without rewriting logic.',
    quiz: {
      question: 'What is the purpose of a trait bound like <T: SensorRead>?',
      options: [
        'It limits T to numbers only',
        'It guarantees T implements the SensorRead methods',
        'It allocates T on the heap',
        'It makes T mutable',
      ],
      correctIndex: 1,
      explanation: 'A trait bound constrains generic type T so you can safely call SensorRead methods on it.',
    },
  },
  {
    number: 11,
    part: 'Part III · Tooling & Functional Rust (Ch 11–14)',
    title: 'Writing Automated Tests',
    readMinutes: 14,
    summary:
      'Chapter 11 shows how Rust builds unit and integration testing right into Cargo—letting you verify math formulas and edge cases with one command: cargo test.',
    sections: [
      {
        heading: '11.1 Creating Your First #[test] Function',
        body: 'Any function marked with #[test] becomes a test case. When you run "cargo test", Rust runs every test function and reports pass/fail clearly. No external test library needed!',
      },
      {
        heading: '11.2 Checking Expectations with assert! & assert_eq!',
        body: 'Use assert!(condition) to verify true/false checks, assert_eq!(left, right) to confirm two values match (printing both values if they differ!), and assert_ne!(a, b) to verify they are different.',
      },
      {
        heading: '11.3 Testing Error Conditions with #[should_panic]',
        body: 'Sometimes you want to prove your code catches bad inputs (like dividing by zero or invalid calibration ranges). Adding #[should_panic] verifies the test passes only when the function panics as expected.',
      },
      {
        heading: '11.4 Unit Tests vs. Integration Tests',
        body: 'Unit tests live inside a #[cfg(test)] mod tests block at the bottom of your source file and can test private functions. Integration tests live in a separate tests/ folder and test your library’s public API from the outside.',
      },
    ],
    codeTitle: 'src/lib.rs — Testing a sensor conversion formula',
    codeSnippet: `pub fn adc_to_mv(raw: u16) -> u32 {
    (raw as u32 * 3300) / 4095
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn midpoint_adc_is_about_half_supply() {
        assert_eq!(adc_to_mv(4095), 3300);
        assert_eq!(adc_to_mv(0), 0);
    }
}`,
    codeWalkthrough: [
      {
        line: '#[cfg(test)]',
        explanation: 'Tells Cargo to compile this test module only during "cargo test", keeping final binaries small.',
      },
      {
        line: 'use super::*;',
        explanation: 'Imports all functions from the parent file (like adc_to_mv) into the test module.',
      },
      {
        line: '#[test]',
        explanation: 'Marks the function so "cargo test" runs it automatically.',
      },
      {
        line: 'assert_eq!(adc_to_mv(4095), 3300);',
        explanation: 'Verifies full-scale 12-bit ADC (4095) equals 3300 mV.',
      },
    ],
    commonMistake: {
      title: 'Comparing floating-point numbers with exact assert_eq!',
      wrongCode: 'assert_eq!(0.1 + 0.2, 0.3);',
      whyItFails: 'Binary floats have tiny rounding errors (0.30000000000000004).',
      fix: 'Check difference within a tolerance: assert!((val - 0.3).abs() < 1e-6).',
    },
    keyTakeaways: [
      'Mark test functions with #[test] and run them all via cargo test.',
      'Use assert_eq! and assert! for clear failure diagnostics.',
      '#[cfg(test)] keeps test code out of production release builds.',
    ],
    instrumentationBridge:
      'Unit-test your sensor scaling math (like converting raw 12-bit ADC integers into millivolts or °C) on your laptop in milliseconds before flashing a real microcontroller.',
    quiz: {
      question: 'Which command compiles and runs all #[test] functions in your Cargo project?',
      options: ['cargo check', 'cargo verify', 'cargo test', 'cargo run --test'],
      correctIndex: 2,
      explanation: 'cargo test compiles tests and executes every #[test] function with a pass/fail summary.',
    },
  },
  {
    number: 12,
    part: 'Part III · Tooling & Functional Rust (Ch 11–14)',
    title: 'An I/O Project: Building a Command Line Program',
    readMinutes: 20,
    summary:
      'Chapter 12 brings everything from Part I & II together by building a mini version of grep—a real command-line tool that reads terminal arguments, opens a text file, searches lines, and stays cleanly testable.',
    sections: [
      {
        heading: '12.1 Reading Command-Line Arguments',
        body: 'std::env::args().collect() gathers the words you typed after "cargo run -- word file.txt" into a Vec<String>. Index 0 is the program path, index 1 is the search word, and index 2 is the filename.',
      },
      {
        heading: '12.2 Reading Files with std::fs::read_to_string',
        body: 'The standard library makes opening and reading small text files one call: fs::read_to_string(path)? loads the entire file into a String or returns a Result error if the file is missing.',
      },
      {
        heading: '12.3 Separating Logic from main.rs into lib.rs',
        body: 'Instead of keeping everything inside main(), Chapter 12 shows an essential engineering habit: keep argument/error setup in main(), and put your Config struct and search() function in src/lib.rs so you can unit-test them cleanly.',
      },
      {
        heading: '12.4 Printing Errors to stderr (eprintln!)',
        body: 'Normal output goes to stdout via println!, while errors go to stderr via eprintln!. That way, if a user saves program output into a file ("my_tool > out.txt"), error warnings still show visibly in the terminal!',
      },
    ],
    codeTitle: 'src/lib.rs — Searching lines cleanly',
    codeSnippet: `pub fn search<'a>(query: &str, contents: &'a str) -> Vec<&'a str> {
    let mut matches = Vec::new();
    for line in contents.lines() {
        if line.contains(query) {
            matches.push(line);
        }
    }
    matches
}`,
    codeWalkthrough: [
      {
        line: 'pub fn search<\'a>(query: &str, contents: &\'a str) -> Vec<&\'a str>',
        explanation: 'The \'a lifetime tells Rust that returned line slices come from contents, not query.',
      },
      {
        line: 'contents.lines()',
        explanation: 'Splits text cleanly line by line across Windows (\\r\\n) and Linux/Mac (\\n).',
      },
      {
        line: 'if line.contains(query)',
        explanation: 'Checks if the current line contains the requested substring without copying text.',
      },
    ],
    commonMistake: {
      title: 'Assuming args[1] always exists without checking length',
      wrongCode: 'let query = &args[1];',
      whyItFails: 'If a user runs your program with no arguments, indexing args[1] panics immediately.',
      fix: 'Check if args.len() < 3 and return an Err("not enough arguments") message.',
    },
    keyTakeaways: [
      'Collect terminal flags using std::env::args().collect().',
      'Move core logic into src/lib.rs so it is easy to read and unit-test.',
      'Use eprintln! for error messages so they do not pollute stdout output.',
    ],
    instrumentationBridge:
      'Build a quick CLI log scanner to filter thousands of lines of recorded serial/CSV lab data for "FAULT" or "OVERTEMP" timestamps in seconds.',
    quiz: {
      question: 'Why does Chapter 12 recommend using eprintln! instead of println! for error messages?',
      options: [
        'eprintln! prints in red automatically',
        'eprintln! writes to standard error (stderr) so redirected output files stay clean',
        'println! cannot print Result errors',
        'eprintln! is faster than println!',
      ],
      correctIndex: 1,
      explanation: 'Writing errors to stderr keeps normal output (stdout) clean when piping or saving to files.',
    },
  },
  {
    number: 13,
    part: 'Part III · Tooling & Functional Rust (Ch 11–14)',
    title: 'Functional Language Features: Iterators and Closures',
    readMinutes: 17,
    summary:
      'Chapter 13 introduces closures (short inline anonymous functions you can pass as values) and iterators (clean data pipelines like .filter() and .map() that run just as fast as hand-written C loops).',
    sections: [
      {
        heading: '13.1 Closures — Inline Functions That Capture Context',
        body: 'A closure looks like "|x| x + 1" instead of "fn add(x: i32) -> i32". Unlike regular functions, closures can read variables from the surrounding scope automatically—perfect for quick callbacks or custom sorting rules.',
      },
      {
        heading: '13.2 The Three Closure Traits (Fn, FnMut, FnOnce)',
        body: 'Depending on how a closure uses outside variables, Rust classifies it as FnOnce (consumes them, runs once), FnMut (modifies them), or Fn (only reads them, can run anytime). Rust picks the right one for you automatically.',
      },
      {
        heading: '13.3 Iterators Are Lazy Until Consumed',
        body: 'Calling v.iter().map(|x| x * 2) does zero work by itself—it just builds a recipe. Work happens only when a consumer like .collect(), .sum(), or a for loop pulls values through the pipeline.',
      },
      {
        heading: '13.4 Zero-Cost Abstractions',
        body: 'You might worry that chaining .iter().filter().map().sum() is slower than a manual while loop. In Rust, the compiler optimizes iterator chains down to the exact same fast machine instructions as a manual loop.',
      },
    ],
    codeTitle: 'src/main.rs — Filtering & scaling sensor samples cleanly',
    codeSnippet: `fn main() {
    let raw_adc = vec![100, 420, 4090, 512];

    let valid_mv: Vec<u32> = raw_adc
        .iter()
        .filter(|&&v| v > 200 && v < 4000)
        .map(|&v| (v as u32 * 3300) / 4095)
        .collect();

    println!("Valid readings (mV): {valid_mv:?}");
}`,
    codeWalkthrough: [
      {
        line: '.iter()',
        explanation: 'Creates a read-only iterator borrowing each item in raw_adc without destroying raw_adc.',
      },
      {
        line: '.filter(|&&v| v > 200 && v < 4000)',
        explanation: 'Keeps only readings inside the healthy sensor range, using a closure.',
      },
      {
        line: '.map(|&v| (v as u32 * 3300) / 4095)',
        explanation: 'Converts each surviving raw ADC integer into millivolts.',
      },
      {
        line: '.collect()',
        explanation: 'Drives the lazy pipeline and gathers the converted numbers into a new Vec<u32>.',
      },
    ],
    commonMistake: {
      title: 'Forgetting to consume an iterator with .collect() or a loop',
      wrongCode: 'nums.iter().map(|x| println!("{x}"));',
      whyItFails: 'Iterators are lazy; .map() never executes unless consumed.',
      fix: 'Use a for loop for side effects like printing, or call .collect()/.for_each().',
    },
    keyTakeaways: [
      'Closures (|args| body) are concise inline functions that capture local variables.',
      'Iterators are lazy—nothing runs until .collect(), .sum(), or a loop consumes them.',
      'Chained iterators compile down to zero-overhead machine code.',
    ],
    instrumentationBridge:
      'Use .iter().filter().map() pipelines to strip out faulty sensor spikes (like 0 or 4095 rails) and convert remaining readings to engineering units cleanly in 4 lines.',
    quiz: {
      question: 'When does an iterator adapter like .map(|x| x * 2) actually run its calculations?',
      options: [
        'Immediately on the line where .map() is written',
        'Only when a consuming method like .collect() or a loop pulls items from it',
        'Only in release mode',
        'Inside a separate background thread',
      ],
      correctIndex: 1,
      explanation: 'Iterators in Rust are lazy and only execute when consumed by methods like .collect() or .sum().',
    },
  },
  {
    number: 14,
    part: 'Part III · Tooling & Functional Rust (Ch 11–14)',
    title: 'More About Cargo and Crates.io',
    readMinutes: 14,
    summary:
      'Chapter 14 unlocks Cargo’s deeper features: debug vs. release builds, writing documentation comments that run as tests, and organizing multi-crate Cargo workspaces.',
    sections: [
      {
        heading: '14.1 Debug vs. Release Profiles',
        body: 'Plain "cargo build" compiles quickly with extra debug info (dev profile), which runs slower. Adding "--release" turns on full speed optimizations (opt-level = 3) for final timing tests or hardware flashing.',
      },
      {
        heading: '14.2 Doc Comments (///) and Doctests',
        body: 'Comments with three slashes (///) right above a public function become clean HTML documentation when you run "cargo doc --open". Better yet, any code block inside /// comments is automatically executed by "cargo test" so docs never go stale!',
      },
      {
        heading: '14.3 Sharing Code on Crates.io & pub use',
        body: 'Crates.io is Rust’s central package registry. When writing libraries, "pub use internal::Sensor;" lets you re-export deeply nested types straight from the top of your crate for friendlier imports.',
      },
      {
        heading: '14.4 Cargo Workspaces for Multi-Part Projects',
        body: 'If your project has both microcontroller firmware and a laptop viewer app, a Cargo workspace lets both share one Cargo.lock and one shared library crate without copying code between folders.',
      },
    ],
    codeTitle: 'src/lib.rs — Documenting & testing a helper with ///',
    codeSnippet: `/// Converts Celsius to Kelvin.
///
/// # Examples
/// \`\`\`
/// assert_eq!(my_crate::c_to_k(0.0), 273.15);
/// \`\`\`
pub fn c_to_k(celsius: f64) -> f64 {
    celsius + 273.15
}`,
    codeWalkthrough: [
      {
        line: '/// Converts Celsius to Kelvin.',
        explanation: 'Three-slash doc comment included in generated HTML docs via cargo doc --open.',
      },
      {
        line: '/// assert_eq!(my_crate::c_to_k(0.0), 273.15);',
        explanation: 'Code inside backticks is automatically compiled and tested whenever you run cargo test!',
      },
    ],
    commonMistake: {
      title: 'Benchmarking speed without "--release"',
      wrongCode: 'cargo run',
      whyItFails: 'Debug builds omit optimizations and include overflow checks, making loops look 10x slower.',
      fix: 'Always pass --release when measuring execution time or flashing microcontrollers.',
    },
    keyTakeaways: [
      'Use cargo build --release for optimized, fast binaries.',
      'Write /// doc comments with examples—cargo test verifies them automatically.',
      'Cargo workspaces connect shared code cleanly across firmware and desktop apps.',
    ],
    instrumentationBridge:
      'Put shared packet definitions (CRC check, sensor structs) in one workspace crate used by both your embedded firmware and your laptop telemetry logger.',
    quiz: {
      question: 'Which command builds your project with full compiler speed optimizations enabled?',
      options: ['cargo build --fast', 'cargo build --release', 'cargo optimize', 'cargo run --debug'],
      correctIndex: 1,
      explanation: 'The --release flag switches Cargo from the unoptimized dev profile to the optimized release profile.',
    },
  },
  {
    number: 15,
    part: 'Part IV · Memory, Concurrency & OOP (Ch 15–17)',
    title: 'Smart Pointers',
    readMinutes: 19,
    summary:
      'Chapter 15 explains smart pointers—special structs that act like references (&) while also owning data or counting how many parts of your program share it: Box<T>, Rc<T>, and RefCell<T>.',
    sections: [
      {
        heading: '15.1 Box<T> — Putting Single Values on the Heap',
        body: 'Box::new(value) stores a value on the heap and keeps a tiny pointer to it on the stack. You use Box<T> when you have a very large struct you do not want to copy around, a recursive type (like a tree node), or trait objects.',
      },
      {
        heading: '15.2 Drop & Deref — Automatic Cleanup & "*"',
        body: 'Smart pointers implement two key traits: Deref lets them behave just like normal & references, and Drop runs custom cleanup code automatically the instant the value leaves scope (like closing a hardware handle or file).',
      },
      {
        heading: '15.3 Rc<T> — Shared Ownership (Reference Counting)',
        body: 'Sometimes one piece of read-only config data needs multiple owners—for example, three UI charts reading the same sensor metadata. Rc::clone(&data) increments a counter instead of copying memory; the data is freed only when the last owner drops.',
      },
      {
        heading: '15.4 RefCell<T> — Checked Mutation at Runtime',
        body: 'While Rust normally checks borrowing rules at compile time, RefCell<T> checks them at runtime—letting you safely mutate data inside an immutable wrapper as long as only one borrow_mut() is active at a time.',
      },
    ],
    codeTitle: 'src/main.rs — Heap boxing and shared Rc owners',
    codeSnippet: `use std::rc::Rc;

fn main() {
    let boxed = Box::new(1024);
    println!("Boxed value: {boxed}");

    let shared_cal = Rc::new(String::from("Cal-2026"));
    let copy_a = Rc::clone(&shared_cal);
    let copy_b = Rc::clone(&shared_cal);
    println!("Owners: {}, text: {copy_a} / {copy_b}", Rc::strong_count(&shared_cal));
}`,
    codeWalkthrough: [
      {
        line: 'let boxed = Box::new(1024);',
        explanation: 'Allocates 1024 on the heap and owns it through a stack pointer.',
      },
      {
        line: 'let shared_cal = Rc::new(...);',
        explanation: 'Wraps the String in a Reference-Counted smart pointer so multiple owners can share it.',
      },
      {
        line: 'Rc::clone(&shared_cal)',
        explanation: 'Does NOT copy the text—just bumps the owner count from 1 to 2 (fast!).',
      },
    ],
    commonMistake: {
      title: 'Calling borrow_mut() twice on the same RefCell at the same time',
      wrongCode: 'let a = cell.borrow_mut();\nlet b = cell.borrow_mut();',
      whyItFails: 'RefCell enforces Rust’s single-mutable-borrow rule at runtime and panics on overlap.',
      fix: 'Let the first borrow guard drop (finish its { } scope) before calling borrow_mut() again.',
    },
    keyTakeaways: [
      'Box<T> gives single ownership of heap-allocated data.',
      'Rc<T> enables multiple read-only owners on a single thread via reference counting.',
      'Drop runs automatically at scope exit so resources (files, ports) never leak.',
    ],
    instrumentationBridge:
      'RAII via the Drop trait guarantees that if an instrument session ends early due to an error, GPIO pins or serial locks are cleanly released automatically.',
    quiz: {
      question: 'What does Rc::clone(&x) do?',
      options: [
        'Deep-copies every byte on the heap',
        'Increments the reference count so another owner shares the same heap data',
        'Moves ownership and invalidates x',
        'Sends data to another CPU thread',
      ],
      correctIndex: 1,
      explanation: 'Rc::clone only increments the reference counter—no heap data is duplicated.',
    },
  },
  {
    number: 16,
    part: 'Part IV · Memory, Concurrency & OOP (Ch 15–17)',
    title: 'Fearless Concurrency',
    readMinutes: 19,
    summary:
      'Chapter 16 shows why Rust calls multitasking "fearless": the same ownership and borrow rules that prevent memory bugs also catch data races between threads at compile time.',
    sections: [
      {
        heading: '16.1 Spawning Threads with thread::spawn',
        body: 'Use std::thread::spawn(|| { ... }) to run work on a separate OS thread—like reading a slow sensor in the background while your screen stays responsive. Remember to call .join().unwrap() if you want the main thread to wait for it to finish.',
      },
      {
        heading: '16.2 Moving Data into Threads with "move"',
        body: 'Because a spawned thread might outlive the function that started it, Rust refuses to let a thread borrow local variables casually. Adding the "move" keyword (thread::spawn(move || ...)) transfers ownership cleanly into the thread.',
      },
      {
        heading: '16.3 Sending Messages Safely with Channels (mpsc)',
        body: 'Go’s famous motto applies in Rust too: share memory by communicating! mpsc::channel() creates a sender (tx) and receiver (rx). Sending a reading through tx.send(val) transfers ownership smoothly to the receiver thread.',
      },
      {
        heading: '16.4 Sharing Mutable State with Arc<Mutex<T>>',
        body: 'When two threads truly must update the same counter or log, wrap it in Mutex<T> (so only one thread locks and edits at a time) inside Arc<T> (thread-safe Atomic Reference Counting).',
      },
    ],
    codeTitle: 'src/main.rs — Sending sensor readings between threads',
    codeSnippet: `use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();

    thread::spawn(move || {
        tx.send(3300).unwrap();
    });

    let reading = rx.recv().unwrap();
    println!("Received from worker thread: {reading} mV");
}`,
    codeWalkthrough: [
      {
        line: 'let (tx, rx) = mpsc::channel();',
        explanation: 'Creates a multi-producer, single-consumer channel with transmitter tx and receiver rx.',
      },
      {
        line: 'thread::spawn(move || {',
        explanation: 'Starts a new thread and moves ownership of tx safely inside it.',
      },
      {
        line: 'tx.send(3300).unwrap();',
        explanation: 'Pushes 3300 across the thread boundary.',
      },
      {
        line: 'let reading = rx.recv().unwrap();',
        explanation: 'Waits on the main thread until the message arrives from the background thread.',
      },
    ],
    commonMistake: {
      title: 'Trying to share plain Rc<T> across threads',
      wrongCode: 'let r = Rc::new(5);\nthread::spawn(move || println!("{r}"));',
      whyItFails: 'Rc<T> uses a non-atomic counter that is unsafe across CPU cores.',
      fix: 'Use Arc<T> (Atomic Reference Counted) whenever multiple threads share ownership.',
    },
    keyTakeaways: [
      'Use "move" closures to transfer owned values cleanly into spawned threads.',
      'Prefer mpsc channels to stream data from sensor threads to display threads.',
      'Use Arc<Mutex<T>> when multiple threads need synchronized shared state.',
    ],
    instrumentationBridge:
      'Run a dedicated high-priority reader thread pulling bytes from a USB serial or SPI port and streaming them over an mpsc channel to a UI or CSV writer thread without dropping packets.',
    quiz: {
      question: 'Which smart pointer is the thread-safe version of Rc<T> for sharing across threads?',
      options: ['Box<T>', 'RefCell<T>', 'Arc<T>', 'Cell<T>'],
      correctIndex: 2,
      explanation: 'Arc<T> (Atomically Reference Counted) updates its owner count safely across multiple CPU threads.',
    },
  },
  {
    number: 17,
    part: 'Part IV · Memory, Concurrency & OOP (Ch 15–17)',
    title: 'Fundamentals of Async Programming',
    readMinutes: 18,
    summary:
      'Chapter 17 (added in the latest Rust Book!) explains async/await—how a single thread can juggle hundreds of timers, network requests, or sensor ports by pausing cleanly whenever waiting for hardware.',
    sections: [
      {
        heading: '17.1 Threads vs. Async Tasks (Why Both Exist)',
        body: 'OS threads are great for heavy CPU math across cores, while async tasks shine when your code spends most of its time waiting (for network replies, timers, or slow sensors). Async lets thousands of waiting tasks share just one or a few threads.',
      },
      {
        heading: '17.2 How "async fn" and ".await" Work',
        body: 'Adding async before fn makes it return a Future—a promise of work that has not started yet. Calling ".await" pauses that task politely until the result is ready, letting other tasks run during the wait.',
      },
      {
        heading: '17.3 Running Futures Concurrently (join / select)',
        body: 'If you .await Task A then .await Task B, they run one after another. Using join!(task_a, task_b) runs both at the same time—like sampling Temperature and Humidity concurrently!',
      },
      {
        heading: '17.4 Streams — Async Iterators Over Time',
        body: 'While a Future produces one value eventually, a Stream yields a sequence of values over time—such as a live stream of incoming button presses or periodic ADC ticks.',
      },
    ],
    codeTitle: 'src/main.rs — Waiting concurrently with async & .await',
    codeSnippet: `async fn read_sensor(name: &str) -> u16 {
    // Pretend this waits for I2C response...
    3300
}

async fn sample_pair() {
    let v = read_sensor("Bus-A").await;
    println!("Async reading: {v} mV");
}`,
    codeWalkthrough: [
      {
        line: 'async fn read_sensor(name: &str) -> u16 {',
        explanation: 'Marks the function asynchronous; calling it returns a Future<Output = u16>.',
      },
      {
        line: 'let v = read_sensor("Bus-A").await;',
        explanation: 'Polls the Future until it finishes, yielding control to other tasks if hardware isn’t ready yet.',
      },
    ],
    commonMistake: {
      title: 'Calling an async function without ".await"',
      wrongCode: 'read_sensor("Bus-A");',
      whyItFails: 'Futures in Rust are lazy—calling an async fn without .await creates the Future and immediately throws it away without running it!',
      fix: 'Always append .await (or pass the Future to join!/spawn).',
    },
    keyTakeaways: [
      'Futures do nothing until awaited or spawned onto an async runtime.',
      'Use .await to pause cleanly without blocking the whole CPU thread.',
      'Embedded Rust uses async frameworks like Embassy to multitask with tiny RAM.',
    ],
    instrumentationBridge:
      'Modern embedded Rust frameworks like Embassy use async/await directly on microcontrollers so you can blink an LED, poll I2C sensors, and answer USB commands on one tiny chip with zero OS.',
    quiz: {
      question: 'What happens if you call an async function in Rust and forget to put ".await" on it?',
      options: [
        'It runs synchronously anyway',
        'Nothing runs—the returned Future is unused and dropped',
        'It creates a new OS thread automatically',
        'It panics at runtime',
      ],
      correctIndex: 1,
      explanation: 'Rust Futures are lazy and do not execute until polled via .await or an executor.',
    },
  },
  {
    number: 18,
    part: 'Part IV · Memory, Concurrency & OOP (Ch 15–17)',
    title: 'Object-Oriented Programming Features',
    readMinutes: 15,
    summary:
      'Chapter 18 compares Rust to classic OOP languages like Java or Python—showing how encapsulation works via pub, and how trait objects (dyn Trait) allow lists containing mixed types.',
    sections: [
      {
        heading: '18.1 Encapsulation Without Classes',
        body: 'Rust does not have a "class" keyword, yet it provides full encapsulation: keep struct fields private and expose only public impl methods so internal invariants (like keeping an average cached correctly) cannot be broken from outside.',
      },
      {
        heading: '18.2 Polymorphism via Trait Objects (Box<dyn Trait>)',
        body: 'A Vec<TempSensor> can only hold TempSensors. To store mixed sensor types in one list—say TempSensor AND VoltageSensor together—use trait objects: Vec<Box<dyn Sensor>> ("a list of anything implementing Sensor").',
      },
      {
        heading: '18.3 Static Dispatch vs. Dynamic Dispatch',
        body: 'Generics (<T: Sensor>) are resolved at compile time (fastest, zero overhead). Trait objects (dyn Sensor) look up the method at runtime via a tiny pointer table—giving flexibility when types vary dynamically.',
      },
      {
        heading: '18.4 Encoding State Machines in Types',
        body: 'Rather than tracking states with brittle boolean flags, Rust encourages distinct structs or enums per state so invalid transitions (like reading a closed port) become impossible to compile.',
      },
    ],
    codeTitle: 'src/main.rs — Storing mixed devices in one list',
    codeSnippet: `trait Device {
    fn status(&self) -> &str;
}

struct Led;
impl Device for Led { fn status(&self) -> &str { "LED ON" } }

struct Buzzer;
impl Device for Buzzer { fn status(&self) -> &str { "Buzzer Ready" } }

fn main() {
    let devices: Vec<Box<dyn Device>> = vec![Box::new(Led), Box::new(Buzzer)];
    for d in devices {
        println!("{}", d.status());
    }
}`,
    codeWalkthrough: [
      {
        line: 'trait Device { fn status(&self) -> &str; }',
        explanation: 'Defines the common capability shared by different hardware components.',
      },
      {
        line: 'Vec<Box<dyn Device>>',
        explanation: 'A single vector holding boxed trait objects of different concrete types (Led and Buzzer).',
      },
      {
        line: 'd.status()',
        explanation: 'Calls each device’s specific status() implementation cleanly inside one loop.',
      },
    ],
    commonMistake: {
      title: 'Writing Vec<dyn Device> without Box or &',
      wrongCode: 'let list: Vec<dyn Device> = vec![];',
      whyItFails: 'Different implementations (Led vs Buzzer) have different byte sizes, so Rust must store them behind a pointer like Box<dyn Device>.',
      fix: 'Wrap dyn Trait in Box<dyn Device> or &dyn Device.',
    },
    keyTakeaways: [
      'Rust uses structs + traits + impl instead of classes and inheritance.',
      'Use Box<dyn Trait> when you need a collection of mixed types sharing one behavior.',
      'Prefer generics (<T: Trait>) for top speed and dyn Trait when you need mixed runtime collections.',
    ],
    instrumentationBridge:
      'Managing a dashboard list of mixed lab instruments (Oscilloscope, PowerSupply, Multimeter) under one Vec<Box<dyn Instrument>> lets you poll every connected device in one clean loop.',
    quiz: {
      question: 'Why must "dyn Trait" be placed inside Box<dyn Trait> or behind "&dyn Trait"?',
      options: [
        'Because trait objects have unknown size at compile time',
        'Because Rust forbids traits inside vectors',
        'Because Box makes the trait mutable',
        'Because dyn requires Option<T>',
      ],
      correctIndex: 0,
      explanation: 'Concrete types implementing the trait can differ in size, so a fixed-size pointer (Box or &) is required.',
    },
  },
  {
    number: 19,
    part: 'Part V · Patterns, Unsafe & Server (Ch 18–21)',
    title: 'Patterns and Matching',
    readMinutes: 16,
    summary:
      'Chapter 19 reveals that pattern matching shows up almost everywhere in Rust—not just in match, but also in let bindings, function parameters, while let loops, and struct destructuring.',
    sections: [
      {
        heading: '19.1 Where Patterns Live (let, if let, while let, for)',
        body: 'Even writing "let (x, y) = (10, 20);" is pattern matching! You can unpack tuples directly in for loops ("for (idx, val) in list.iter().enumerate()") and loop with "while let Some(item) = stack.pop()".',
      },
      {
        heading: '19.2 Refutable vs. Irrefutable Patterns',
        body: 'An irrefutable pattern ALWAYS matches (like "let x = 5;"). A refutable pattern might NOT match (like "Some(x)" when the value could be None). That is why "if let" accepts refutable patterns while plain "let" rejects them.',
      },
      {
        heading: '19.3 Destructuring Structs, Ranges & Match Guards',
        body: 'You can unpack struct fields right inside match arms ("Point { x, y: 0 } => ..."), match numeric ranges ("0..=100 => ..."), and add extra "if" checks called match guards ("Some(v) if v > 3300 => ...").',
      },
      {
        heading: '19.4 Binding Values with "@" While Testing Ranges',
        body: 'Using "val @ 3000..=3600 => ..." checks that a voltage falls in the safe 3.0–3.6V range AND saves the exact number into val at the same time.',
      },
    ],
    codeTitle: 'src/main.rs — Range & guard matching on voltage levels',
    codeSnippet: `fn classify_voltage(mv: u16) {
    match mv {
        0 => println!("Powered off"),
        1..=2999 => println!("Undervoltage warning: {mv} mV"),
        v @ 3000..=3600 => println!("Nominal 3.3V rail: {v} mV"),
        _ => println!("Overvoltage fault: {mv} mV!"),
    }
}`,
    codeWalkthrough: [
      {
        line: '1..=2999 => ...',
        explanation: 'Inclusive range pattern matching any integer from 1 up to and including 2999.',
      },
      {
        line: 'v @ 3000..=3600 => ...',
        explanation: 'Tests that mv is between 3000 and 3600 while binding the matched value to v.',
      },
      {
        line: '_ => ...',
        explanation: 'Wildcard arm catching everything above 3600 without needing a variable name.',
      },
    ],
    commonMistake: {
      title: 'Trying to use a refutable pattern in a plain "let" statement',
      wrongCode: 'let Some(x) = maybe_reading;',
      whyItFails: 'Plain let cannot handle the None case if maybe_reading happens to be None.',
      fix: 'Use "if let Some(x) = maybe_reading { ... }" or "let Some(x) = ... else { return; };".',
    },
    keyTakeaways: [
      'Patterns unpack tuples, structs, enums, and numeric ranges cleanly.',
      'Use match guards (if condition) and @ bindings for expressive checks.',
      'let-else and if-let handle optional values without deep nesting.',
    ],
    instrumentationBridge:
      'Match incoming microcontroller command frames and voltage ranges cleanly in one readable table instead of tangled nested if/else chains.',
    quiz: {
      question: 'Which operator lets you bind a matched value to a name while also checking a range like 3000..=3600?',
      options: ['@', '&', '->', '::'],
      correctIndex: 0,
      explanation: 'The @ binding syntax (v @ 3000..=3600) tests the pattern and captures the matched number in v.',
    },
  },
  {
    number: 20,
    part: 'Part V · Patterns, Unsafe & Server (Ch 18–21)',
    title: 'Advanced Features',
    readMinutes: 18,
    summary:
      'Chapter 20 peeks under the hood at Rust’s advanced tools—especially unsafe Rust, which is how embedded developers talk directly to raw memory-mapped hardware registers safely wrapped inside clean APIs.',
    sections: [
      {
        heading: '20.1 What "unsafe" Actually Does (and Doesn’t) Turn Off',
        body: 'Using an unsafe { ... } block does NOT turn off the borrow checker! It strictly unlocks 5 specific powers: dereferencing raw pointers (*const T / *mut T), calling unsafe functions (like C code), accessing mutable static globals, implementing unsafe traits, and reading unions.',
      },
      {
        heading: '20.2 Wrapping Unsafe Hardware Access Inside Safe Functions',
        body: 'In real Rust engineering, you keep unsafe blocks tiny and carefully verified, then wrap them inside safe functions. That way, 99% of your program stays 100% memory-safe while still touching raw hardware addresses!',
      },
      {
        heading: '20.3 Calling C Libraries (FFI) with extern "C"',
        body: 'Because microcontrollers often come with vendor C drivers, Rust lets you declare "extern \"C\"" bindings so Rust can call C functions (and C can call Rust) smoothly.',
      },
      {
        heading: '20.4 Type Aliases, Newtypes & Macros',
        body: 'Type aliases ("type Millivolts = u16;") make signatures clearer, and declarative macros (macro_rules!) help generate repetitive boilerplate cleanly at compile time.',
      },
    ],
    codeTitle: 'src/main.rs — Safely wrapping a raw register read',
    codeSnippet: `/// Reads a memory-mapped hardware address wrapped safely.
fn read_register_demo() -> u32 {
    let fake_hw_reg: u32 = 0x00FF_1234;
    let ptr: *const u32 = &fake_hw_reg;

    // SAFETY: ptr comes from a valid local u32 reference right above.
    unsafe { *ptr }
}

fn main() {
    println!("Register hex: 0x{:08X}", read_register_demo());
}`,
    codeWalkthrough: [
      {
        line: 'let ptr: *const u32 = &fake_hw_reg;',
        explanation: 'Creates a raw pointer (unlike &u32, raw pointers can point to fixed hardware addresses).',
      },
      {
        line: '// SAFETY: ...',
        explanation: 'Good Rust practice: always write a comment explaining WHY an unsafe block is guaranteed safe.',
      },
      {
        line: 'unsafe { *ptr }',
        explanation: 'Dereferencing a raw pointer requires an unsafe block because Rust cannot verify raw addresses on its own.',
      },
    ],
    commonMistake: {
      title: 'Creating a raw pointer to an arbitrary address without volatile reads on real hardware',
      wrongCode: 'unsafe { *(0x4002_0014 as *const u32) }',
      whyItFails: 'The compiler might optimize away repeated reads of normal pointers, missing changing hardware pins.',
      fix: 'For real MMIO hardware registers, use core::ptr::read_volatile / write_volatile (or a PAC crate).',
    },
    keyTakeaways: [
      'unsafe unlocks 5 explicit low-level abilities while keeping normal Rust checks active.',
      'Wrap tiny unsafe blocks inside safe public functions with // SAFETY: comments.',
      'Real hardware drivers use read_volatile / write_volatile or generated PAC crates.',
    ],
    instrumentationBridge:
      'Every microcontroller Peripheral Access Crate (PAC) uses tiny unsafe volatile reads under the hood to give your UoN lab code safe, strongly typed GPIO and timer methods.',
    quiz: {
      question: 'Does an "unsafe { ... }" block turn off Rust’s borrow checker for regular references inside it?',
      options: [
        'Yes, all safety checks are disabled',
        'No, the borrow checker still applies; unsafe only grants 5 specific low-level powers',
        'Only in debug builds',
        'Only for Strings',
      ],
      correctIndex: 1,
      explanation: 'unsafe keeps the borrow checker active and only permits raw pointer dereferencing, calling unsafe fns, etc.',
    },
  },
  {
    number: 21,
    part: 'Part V · Patterns, Unsafe & Server (Ch 18–21)',
    title: 'Final Project: Multithreaded Web Server',
    readMinutes: 22,
    summary:
      'Chapter 21 ties the whole Rust Book together by building a real HTTP web server from scratch—listening on TCP sockets, parsing incoming requests, serving HTML, and handling multiple visitors concurrently with a custom ThreadPool.',
    sections: [
      {
        heading: '21.1 Listening on a TCP Port with TcpListener',
        body: 'TcpListener::bind("127.0.0.1:7878") opens a local network socket on your laptop. Calling listener.incoming() yields a stream of incoming browser connections one after another.',
      },
      {
        heading: '21.2 Reading Requests & Sending HTTP Responses',
        body: 'Wrapping the TCP stream in BufReader lets you inspect the browser’s HTTP request line ("GET / HTTP/1.1"), read an HTML file from disk, and reply with "HTTP/1.1 200 OK\\r\\nContent-Length: ...\\r\\n\\r\\n" plus the HTML body.',
      },
      {
        heading: '21.3 Why a Single Thread Blocks & Building a ThreadPool',
        body: 'If one slow browser request sleeps for 5 seconds, every other visitor gets stuck waiting! Instead of spawning unlimited threads (which could crash RAM), Chapter 21 builds a fixed-size ThreadPool of 4 workers pulling jobs off a shared Mutex<mpsc::Receiver>.',
      },
      {
        heading: '21.4 Graceful Shutdown Using Drop',
        body: 'Implementing Drop for ThreadPool closes the job channel cleanly and waits (.join()) for every worker thread to finish its current task before the server exits—zero cut-off responses!',
      },
    ],
    codeTitle: 'src/main.rs — Minimal local TCP greeting server',
    codeSnippet: `use std::io::Write;
use std::net::TcpListener;

fn main() -> std::io::Result<()> {
    let listener = TcpListener::bind("127.0.0.1:7878")?;
    for stream in listener.incoming().take(2) {
        let mut conn = stream?;
        let body = "<h1>UoN Rust Lab Server</h1>";
        let resp = format!("HTTP/1.1 200 OK\\r\\nContent-Length: {}\\r\\n\\r\\n{body}", body.len());
        conn.write_all(resp.as_bytes())?;
    }
    Ok(())
}`,
    codeWalkthrough: [
      {
        line: 'let listener = TcpListener::bind("127.0.0.1:7878")?;',
        explanation: 'Opens port 7878 on localhost, using ? to return an error cleanly if the port is busy.',
      },
      {
        line: 'for stream in listener.incoming().take(2) {',
        explanation: 'Accepts up to 2 incoming connections cleanly before shutting down.',
      },
      {
        line: 'conn.write_all(resp.as_bytes())?;',
        explanation: 'Sends the raw HTTP status line, Content-Length header, and HTML body back to the browser.',
      },
    ],
    commonMistake: {
      title: 'Spawning an unbounded thread::spawn for every single TCP connection',
      wrongCode: 'for s in listener.incoming() { thread::spawn(|| handle(s?)); }',
      whyItFails: 'A flood of requests can spawn thousands of OS threads and exhaust system memory.',
      fix: 'Use a fixed ThreadPool (with Arc<Mutex<Receiver>>) or an async runtime like Tokio.',
    },
    keyTakeaways: [
      'TcpListener + BufReader + Write handle raw HTTP over TCP with standard library tools.',
      'A ThreadPool bounds concurrency safely using channels, Arc<Mutex<...>>, and closures.',
      'Implementing Drop guarantees graceful shutdown when the server exits.',
    ],
    instrumentationBridge:
      'Serve live local dashboards directly from your lab PC by pairing a simple TCP/HTTP server with a background thread collecting real-time readings from your microcontroller.',
    quiz: {
      question: 'Why does Chapter 21 build a fixed-size ThreadPool instead of calling thread::spawn() for every single connection?',
      options: [
        'Because thread::spawn() only works on Linux',
        'To cap total active threads and prevent memory exhaustion under heavy traffic',
        'Because TcpListener requires exactly 4 threads',
        'To avoid using Result',
      ],
      correctIndex: 1,
      explanation: 'A bounded ThreadPool prevents denial-of-service memory spikes by reusing a fixed number of worker threads.',
    },
  },
];
