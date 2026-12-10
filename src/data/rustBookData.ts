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
    readMinutes: 10,
    summary:
      'Installing Rust on your computer, writing your very first "Hello, world!" program, and using Cargo to build and run projects easily.',
    sections: [
      {
        heading: '1.1 Installing Rust & Cargo',
        body: 'You install Rust with one tool called rustup. It gives you rustc (the translator that turns your code into a program) and Cargo (your friendly project helper).',
      },
      {
        heading: '1.2 Creating & Running a Project',
        body: 'Type "cargo new hello_lab" to create a folder with everything set up, then type "cargo run" to build and run your program in one step.',
      },
    ],
    instrumentationBridge:
      'Just like Arduino IDE or Keil compiles code before sending it to a microcontroller board, Cargo handles building your Rust code cleanly with one command.',
    codeTitle: 'src/main.rs — Your first Rust program',
    codeSnippet: `fn main() {
    println!("Hello, UoN Microprocessor Lab!");
}`,
    quiz: {
      question: 'Which command builds and runs your Rust project in one step?',
      options: ['cargo build', 'cargo run', 'cargo new', 'rustc --go'],
      correctIndex: 1,
      explanation: 'cargo run compiles your code (if needed) and immediately executes it.',
    },
  },
  {
    number: 2,
    part: 'Part I · Foundations (Ch 1–6)',
    title: 'Programming a Guessing Game',
    readMinutes: 12,
    summary:
      'Build a tiny number-guessing game to practice reading keyboard input, generating random numbers, and repeating guesses with a loop.',
    sections: [
      {
        heading: '2.1 Reading User Input',
        body: 'Learn how to create a changeable text box (let mut guess = String::new()) and read what the user types on the keyboard.',
      },
      {
        heading: '2.2 Comparing Numbers with match',
        body: 'Convert the typed text into a number and check if it is too small, too big, or just right using a clear match block.',
      },
    ],
    instrumentationBridge:
      'Reading text from the keyboard and turning it into a number is the exact same skill you use to read voltage values sent over a USB serial cable from a microcontroller.',
    codeTitle: 'src/main.rs — Checking a sensor threshold',
    codeSnippet: `let target = 50;
let reading = 45;

if reading < target {
    println!("Voltage is below target");
} else {
    println!("Voltage is at or above target");
}`,
    quiz: {
      question: 'Why do we write "let mut guess" instead of just "let guess" when reading input?',
      options: [
        'Because variables are locked by default, and "mut" lets the value change',
        'Because "mut" makes the program run faster',
        'Because Rust only allows numbers without "mut"',
        'Because "mut" prints the variable to the screen',
      ],
      correctIndex: 0,
      explanation: 'Adding "mut" tells Rust that you plan to change the variable later.',
    },
  },
  {
    number: 3,
    part: 'Part I · Foundations (Ch 1–6)',
    title: 'Common Programming Concepts',
    readMinutes: 15,
    summary:
      'The basic building blocks of every program: variables, numbers and text, writing your own functions, if/else decisions, and loops.',
    sections: [
      {
        heading: '3.1 Data Types & Functions',
        body: 'Meet whole numbers (like i32 and u8), decimals (f64), true/false booleans (bool), and how to group reusable steps into fn functions.',
      },
      {
        heading: '3.2 Decisions & Loops',
        body: 'Use if/else to make choices and loop, while, or for to repeat tasks—such as checking a sensor 10 times in a row.',
      },
    ],
    instrumentationBridge:
      'Microprocessors work with 8-bit (u8) and 16-bit (u16) numbers all the time. Rust lets you pick the exact number size you want right in your variable type.',
    codeTitle: 'src/main.rs — Repeating 5 readings with a for loop',
    codeSnippet: `fn main() {
    for sample in 1..=5 {
        println!("Taking sensor sample #{sample}");
    }
}`,
    quiz: {
      question: 'Which keyword is used to create a new function in Rust?',
      options: ['func', 'def', 'fn', 'function'],
      correctIndex: 2,
      explanation: 'Every function in Rust starts with "fn" followed by its name and parentheses.',
    },
  },
  {
    number: 4,
    part: 'Part I · Foundations (Ch 1–6)',
    title: 'Understanding Ownership',
    readMinutes: 18,
    summary:
      'Rust\'s famous superpower explained simply: every piece of data has one clear owner, and you can lend it out safely with "&" without copying it.',
    sections: [
      {
        heading: '4.1 One Owner at a Time',
        body: 'When a variable holding text goes out of its curly braces { }, Rust cleans up its memory automatically—no manual free() needed.',
      },
      {
        heading: '4.2 Borrowing with "&"',
        body: 'Instead of giving away data forever, pass "&data" so another function can read it and hand it right back when finished.',
      },
    ],
    instrumentationBridge:
      'Think of a physical multimeter on a lab bench: many students can look at the screen together (&read), or one student can turn the dial (&mut change), preventing chaos.',
    codeTitle: 'src/main.rs — Lending text with & instead of moving it',
    codeSnippet: `fn print_label(label: &str) {
    println!("Sensor: {label}");
}

fn main() {
    let name = String::from("Thermocouple");
    print_label(&name); // Lent safely, so we still own "name"
    println!("Still available: {name}");
}`,
    quiz: {
      question: 'What does putting "&" before a variable (like &name) let a function do?',
      options: [
        'Delete the variable immediately',
        'Borrow and read the value without taking ownership away',
        'Convert text into a number',
        'Lock the computer screen',
      ],
      correctIndex: 1,
      explanation: '& creates a reference (a borrow), so the original variable stays usable afterwards.',
    },
  },
  {
    number: 5,
    part: 'Part I · Foundations (Ch 1–6)',
    title: 'Using Structs to Structure Related Data',
    readMinutes: 14,
    summary:
      'Group related pieces of information together into one tidy custom container (called a struct) and attach helper actions to it.',
    sections: [
      {
        heading: '5.1 Creating a Struct',
        body: 'Instead of keeping separate variables for sensor_name, pin, and volts, bundle them neatly inside struct Sensor { ... }.',
      },
      {
        heading: '5.2 Adding Methods with impl',
        body: 'Use an impl block to give your struct its own dot-commands, like sensor.is_safe().',
      },
    ],
    instrumentationBridge:
      'Perfect for organizing each lab device—for example, a Motor or TemperatureSensor struct holding its pin number and latest reading.',
    codeTitle: 'src/main.rs — Grouping sensor details in a struct',
    codeSnippet: `struct Sensor {
    name: String,
    volts: f32,
}

impl Sensor {
    fn is_high(&self) -> bool {
        self.volts > 3.3
    }
}

fn main() {
    let s = Sensor { name: String::from("ADC0"), volts: 2.8 };
    println!("{} high? {}", s.name, s.is_high());
}`,
    quiz: {
      question: 'Which keyword lets you attach methods (dot functions) to a struct?',
      options: ['attach', 'impl', 'class', 'methods'],
      correctIndex: 1,
      explanation: 'An "impl StructName { ... }" block defines functions that belong to that struct.',
    },
  },
  {
    number: 6,
    part: 'Part I · Foundations (Ch 1–6)',
    title: 'Enums and Pattern Matching',
    readMinutes: 15,
    summary:
      'Represent a fixed list of choices cleanly (like On/Off or Red/Yellow/Green) and handle "missing values" safely using Option.',
    sections: [
      {
        heading: '6.1 Choices with enum',
        body: 'An enum lists every valid option a value can be, so you never accidentally pass a spelling mistake or invalid number.',
      },
      {
        heading: '6.2 Checking Every Case with match',
        body: 'Rust\'s match checks that you handled every single choice—if you forget one, Rust kindly tells you before the program runs.',
      },
    ],
    instrumentationBridge:
      'Great for traffic lights, LED modes, or motor states: Stop, Forward, Reverse—where only one state can be active at a time.',
    codeTitle: 'src/main.rs — Modeling LED states with an enum',
    codeSnippet: `enum LedMode {
    Off,
    Solid,
    Blink,
}

fn describe(mode: LedMode) {
    match mode {
        LedMode::Off => println!("LED is dark"),
        LedMode::Solid => println!("LED stays lit"),
        LedMode::Blink => println!("LED flashes every second"),
    }
}`,
    quiz: {
      question: 'What happens if you forget one of an enum\'s choices inside a match block?',
      options: [
        'The program crashes when it runs',
        'Rust warns you at compile time and refuses to build until all cases are handled',
        'It picks the first case automatically',
        'Nothing happens',
      ],
      correctIndex: 1,
      explanation: 'Exhaustive matching guarantees you never forget an edge case.',
    },
  },
  {
    number: 7,
    part: 'Part II · Organization & Generics (Ch 7–10)',
    title: 'Packages, Crates, and Modules',
    readMinutes: 14,
    summary:
      'How to split growing programs across multiple tidy files and folders instead of squeezing everything into one giant main.rs.',
    sections: [
      {
        heading: '7.1 Organizing with mod',
        body: 'Use "mod sensors;" to group sensor code in its own file, keeping your main.rs short and easy to read.',
      },
      {
        heading: '7.2 Sharing with pub',
        body: 'Items in a module are private by default; add "pub" when you want another file to use a function or struct.',
      },
    ],
    instrumentationBridge:
      'Helps keep your microcontroller project clean: one file for display code, one for temperature reading, and main.rs tying them together.',
    codeTitle: 'src/main.rs — Calling a function from another module',
    codeSnippet: `mod display {
    pub fn show_ready() {
        println!("Screen ready!");
    }
}

fn main() {
    display::show_ready();
}`,
    quiz: {
      question: 'Which keyword makes a function inside a module visible to other files?',
      options: ['open', 'export', 'pub', 'share'],
      correctIndex: 2,
      explanation: '"pub" stands for public, letting other modules call that item.',
    },
  },
  {
    number: 8,
    part: 'Part II · Organization & Generics (Ch 7–10)',
    title: 'Common Collections',
    readMinutes: 16,
    summary:
      'Storing lists of changing length with Vec (vectors), working smoothly with String text, and looking up key-value pairs in HashMap.',
    sections: [
      {
        heading: '8.1 Dynamic Lists with Vec<T>',
        body: 'A Vec grows automatically as you push new numbers into it—handy when you don\'t know beforehand how many items you will collect.',
      },
      {
        heading: '8.2 Lookup Tables with HashMap',
        body: 'Pair names with values—like mapping "Room A" to 23.5°C—so you can look up values by name in an instant.',
      },
    ],
    instrumentationBridge:
      'Collect a list of ADC readings into a Vec<u16> during an experiment, or map pin names like "PA5" to their current voltage.',
    codeTitle: 'src/main.rs — Storing readings in a Vec',
    codeSnippet: `fn main() {
    let mut readings = Vec::new();
    readings.push(102);
    readings.push(108);
    readings.push(105);

    println!("Collected {} readings", readings.len());
}`,
    quiz: {
      question: 'Which collection lets you store a list of values that can grow as you add items?',
      options: ['Vec', 'Tuple', 'bool', 'char'],
      correctIndex: 0,
      explanation: 'Vec (Vector) is Rust\'s resizable list type.',
    },
  },
  {
    number: 9,
    part: 'Part II · Organization & Generics (Ch 7–10)',
    title: 'Error Handling',
    readMinutes: 15,
    summary:
      'What to do when files are missing or inputs are wrong: using Result (Ok or Err) so your program handles mistakes gracefully instead of crashing.',
    sections: [
      {
        heading: '9.1 Ok vs Err with Result',
        body: 'Actions that might fail return Result: Ok(value) if everything worked, or Err(message) if something went wrong.',
      },
      {
        heading: '9.2 The Shortcut "?" Operator',
        body: 'Instead of writing match everywhere, put "?" at the end of a risky call to pass any error upward cleanly.',
      },
    ],
    instrumentationBridge:
      'If a sensor wire is loose during a lab test, Result lets your program print "Check sensor cable" instead of freezing silently.',
    codeTitle: 'src/main.rs — Checking a safe division helper',
    codeSnippet: `fn safe_divide(a: f32, b: f32) -> Result<f32, &'static str> {
    if b == 0.0 {
        Err("Cannot divide by zero")
    } else {
        Ok(a / b)
    }
}`,
    quiz: {
      question: 'What are the two variants inside Rust\'s Result type?',
      options: ['True and False', 'Some and None', 'Ok and Err', 'Pass and Fail'],
      correctIndex: 2,
      explanation: 'Result<T, E> is always either Ok(value) or Err(error).',
    },
  },
  {
    number: 10,
    part: 'Part II · Organization & Generics (Ch 7–10)',
    title: 'Generic Types, Traits, and Lifetimes',
    readMinutes: 20,
    summary:
      'Avoid copy-pasting the same function for different types, define shared abilities with Traits, and understand how Rust checks reference lifetimes.',
    sections: [
      {
        heading: '10.1 Reusable Code with Generics & Traits',
        body: 'Generics (<T>) let one function work on integers or decimals, while Traits describe shared actions like "Printable" or "Readable".',
      },
      {
        heading: '10.2 What Lifetimes Mean Simply',
        body: 'Lifetimes (\'a) are just labels proving a borrowed reference does not outlive the original data it points to.',
      },
    ],
    instrumentationBridge:
      'In embedded Rust, a "Sensor" trait lets you read temperature, light, or humidity boards using the exact same "read_value()" command.',
    codeTitle: 'src/main.rs — A simple shared Trait',
    codeSnippet: `trait Printable {
    fn show(&self);
}

struct Alert;
impl Printable for Alert {
    fn show(&self) {
        println!("Threshold reached!");
    }
}`,
    quiz: {
      question: 'In Rust, what is a Trait most similar to?',
      options: [
        'A loop counter',
        'A shared checklist of abilities/methods that different types can implement',
        'A math operator',
        'A file folder',
      ],
      correctIndex: 1,
      explanation: 'Traits define common behavior that any struct can implement.',
    },
  },
  {
    number: 11,
    part: 'Part III · Tooling & Functional Rust (Ch 11–14)',
    title: 'Writing Automated Tests',
    readMinutes: 12,
    summary:
      'Write quick built-in checks with #[test] and run "cargo test" to verify your math and logic stay bug-free as you edit code.',
    sections: [
      {
        heading: '11.1 Your First #[test] Function',
        body: 'Use assert_eq!(actual, expected) inside a #[test] function to double-check formulas automatically.',
      },
      {
        heading: '11.2 Fast Feedback with cargo test',
        body: 'Every time you change a formula, run "cargo test" to confirm all your checks still pass in under a second.',
      },
    ],
    instrumentationBridge:
      'Test your ADC-to-Celsius conversion math on your laptop before uploading code to a physical microcontroller.',
    codeTitle: 'src/lib.rs — Testing a voltage conversion formula',
    codeSnippet: `fn to_millivolts(volts: f32) -> u32 {
    (volts * 1000.0) as u32
}

#[test]
fn converts_3v3_correctly() {
    assert_eq!(to_millivolts(3.3), 3300);
}`,
    quiz: {
      question: 'Which command runs all tests in your Rust project?',
      options: ['cargo check', 'cargo verify', 'cargo test', 'cargo run --check'],
      correctIndex: 2,
      explanation: 'cargo test compiles and executes every #[test] function in your project.',
    },
  },
  {
    number: 12,
    part: 'Part III · Tooling & Functional Rust (Ch 11–14)',
    title: 'An I/O Project: Building a Command Line Program',
    readMinutes: 16,
    summary:
      'Put everything learned so far into one complete mini-app: a terminal tool (minigrep) that searches for words inside a text file.',
    sections: [
      {
        heading: '12.1 Reading Command-Line Arguments',
        body: 'Read words typed after "cargo run -- word file.txt" using std::env::args().',
      },
      {
        heading: '12.2 Reading a Text File',
        body: 'Load a whole text file into a String with std::fs::read_to_string and search matching lines.',
      },
    ],
    instrumentationBridge:
      'Great practice for building a quick tool that searches a saved lab CSV log for lines marked "ERROR" or "OVERTEMP".',
    codeTitle: 'src/main.rs — Reading a saved text file',
    codeSnippet: `use std::fs;

fn main() {
    if let Ok(contents) = fs::read_to_string("notes.txt") {
        println!("Loaded {} characters", contents.len());
    }
}`,
    quiz: {
      question: 'Which standard library function reads an entire text file into a String?',
      options: ['fs::open_text', 'fs::read_to_string', 'io::load_file', 'str::from_file'],
      correctIndex: 1,
      explanation: 'std::fs::read_to_string("path") returns Result<String, io::Error>.',
    },
  },
  {
    number: 13,
    part: 'Part III · Tooling & Functional Rust (Ch 11–14)',
    title: 'Functional Language Features: Iterators and Closures',
    readMinutes: 16,
    summary:
      'Write shorter, cleaner list processing using small inline functions (closures) and step-by-step item chains (iterators).',
    sections: [
      {
        heading: '13.1 Mini Inline Functions (Closures)',
        body: 'A closure like |x| x * 2 is a tiny unnamed function you can pass directly into .map() or .filter().',
      },
      {
        heading: '13.2 Filtering & Transforming Lists',
        body: 'Chain .iter().filter(...).sum() to pick out matching readings and add them up in two readable lines.',
      },
    ],
    instrumentationBridge:
      'Filter out negative noise spikes from an array of sensor readings and compute the average in one clean pipeline.',
    codeTitle: 'src/main.rs — Keeping only valid readings above zero',
    codeSnippet: `fn main() {
    let raw = [12, -5, 18, 22, -1];
    let valid: Vec<i32> = raw.into_iter().filter(|&x| x > 0).collect();
    println!("Valid readings: {:?}", valid);
}`,
    quiz: {
      question: 'What does |x| x + 1 represent in Rust?',
      options: [
        'A bitwise OR comparison',
        'A closure (a short inline function taking x and returning x + 1)',
        'A comment line',
        'An array slice',
      ],
      correctIndex: 1,
      explanation: 'Vertical bars |arg| define parameters for a Rust closure.',
    },
  },
  {
    number: 14,
    part: 'Part III · Tooling & Functional Rust (Ch 11–14)',
    title: 'More About Cargo and Crates.io',
    readMinutes: 12,
    summary:
      'Discover community packages on crates.io, write helpful documentation comments (///), and optimize your final program with --release.',
    sections: [
      {
        heading: '14.1 Debug vs Release Mode',
        body: 'Normal "cargo run" builds fast for testing; "cargo run --release" makes your finished program run at full top speed.',
      },
      {
        heading: '14.2 Doc Comments (///)',
        body: 'Triple-slash comments turn automatically into a clean HTML handbook for your project when you run "cargo doc --open".',
      },
    ],
    instrumentationBridge:
      'Adding "rand", "serialport", or "embedded-hal" from crates.io saves weeks of writing low-level boilerplate from scratch.',
    codeTitle: 'src/lib.rs — Writing a clean doc comment',
    codeSnippet: `/// Converts Celsius to Kelvin.
pub fn to_kelvin(celsius: f32) -> f32 {
    celsius + 273.15
}`,
    quiz: {
      question: 'Which flag tells Cargo to optimize your program for maximum speed?',
      options: ['--fast', '--release', '--turbo', '--opt'],
      correctIndex: 1,
      explanation: 'cargo build --release enables full compiler optimizations.',
    },
  },
  {
    number: 15,
    part: 'Part IV · Memory, Concurrency & OOP (Ch 15–17)',
    title: 'Smart Pointers',
    readMinutes: 18,
    summary:
      'Special wrapper boxes like Box<T> and Rc<T> for cases where data needs to live on the heap or be shared by more than one owner.',
    sections: [
      {
        heading: '15.1 Box<T> for Heap Storage',
        body: 'Box::new(value) puts data on the heap and keeps a tiny pointer on the stack—helpful for large data or tree structures.',
      },
      {
        heading: '15.2 Shared Ownership with Rc<T>',
        body: 'Rc stands for Reference Counted: it counts how many parts of your program hold a value and cleans it up when the last one finishes.',
      },
    ],
    instrumentationBridge:
      'Think of Box as placing a heavy lab instrument on a bench (heap) while holding a small claim ticket (pointer) in your pocket (stack).',
    codeTitle: 'src/main.rs — Putting a value inside a Box',
    codeSnippet: `fn main() {
    let boxed_value = Box::new(42);
    println!("Value inside box: {boxed_value}");
}`,
    quiz: {
      question: 'When is Box<T> most commonly used by beginners?',
      options: [
        'To store a simple integer like 5 on the stack',
        'To store data on the heap or build recursive types like trees',
        'To replace println!',
        'To turn off all compiler checks',
      ],
      correctIndex: 1,
      explanation: 'Box<T> allocates data on the heap and owns a single pointer to it.',
    },
  },
  {
    number: 16,
    part: 'Part IV · Memory, Concurrency & OOP (Ch 15–17)',
    title: 'Fearless Concurrency',
    readMinutes: 18,
    summary:
      'Run two tasks at the same time using threads, pass messages safely through channels, and share data cleanly with Mutex.',
    sections: [
      {
        heading: '16.1 Running Tasks in Parallel',
        body: 'std::thread::spawn starts a second worker thread so your program can do two jobs at once without freezing.',
      },
      {
        heading: '16.2 Sending Messages with Channels',
        body: 'A channel works like a conveyor belt: one thread sends readings in (tx.send), and the main thread receives them out (rx.recv).',
      },
    ],
    instrumentationBridge:
      'One thread can listen continuously to a microcontroller serial port while another thread updates charts or saves to disk.',
    codeTitle: 'src/main.rs — Sending a number from a worker thread',
    codeSnippet: `use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();
    thread::spawn(move || {
        tx.send(1024).unwrap();
    });
    println!("Received: {}", rx.recv().unwrap());
}`,
    quiz: {
      question: 'What does a channel (mpsc::channel) allow two threads to do safely?',
      options: [
        'Share one unguarded raw pointer',
        'Send data ownership from one thread to another without race bugs',
        'Slow down the CPU',
        'Skip main()',
      ],
      correctIndex: 1,
      explanation: 'Message passing moves values cleanly between threads.',
    },
  },
  {
    number: 17,
    part: 'Part IV · Memory, Concurrency & OOP (Ch 15–17)',
    title: 'Fundamentals of Async Programming',
    readMinutes: 18,
    summary:
      'Wait for slow things (like network replies or timers) without wasting CPU time using async and .await.',
    sections: [
      {
        heading: '17.1 What async and .await Do',
        body: 'Marking a function async lets it pause politely at .await while waiting for data, so other tasks can run in the meantime.',
      },
      {
        heading: '17.2 Waiting on Multiple Tasks',
        body: 'Async tools let a single lightweight program juggle timers, buttons, and network sockets smoothly.',
      },
    ],
    instrumentationBridge:
      'On modern microcontrollers, async Rust lets one loop blink an LED every 500 ms while reading a temperature sensor every 2 seconds without messy timer flags.',
    codeTitle: 'src/main.rs — Basic async function signature',
    codeSnippet: `async fn read_sensor_later() -> u16 {
    // Wait for measurement, then return reading
    3120
}`,
    quiz: {
      question: 'What keyword pauses inside an async function until a task finishes?',
      options: ['.wait', '.pause', '.await', '.sleep'],
      correctIndex: 2,
      explanation: '.await suspends the current async function without blocking other async tasks.',
    },
  },
  {
    number: 18,
    part: 'Part V · Patterns, Unsafe & Server (Ch 18–21)',
    title: 'Object-Oriented Programming Features',
    readMinutes: 14,
    summary:
      'How Rust achieves clean code reuse and flexible lists of different devices using structs, private fields, and Trait Objects (dyn Trait).',
    sections: [
      {
        heading: '18.1 Hiding Details (Encapsulation)',
        body: 'Keep internal fields private inside a struct and expose safe methods so callers cannot put your object in a broken state.',
      },
      {
        heading: '18.2 Mixing Different Types with dyn Trait',
        body: 'Use Vec<Box<dyn Sensor>> when you want one list that holds both a thermometer and a pressure gauge.',
      },
    ],
    instrumentationBridge:
      'Lets a lab dashboard store several different sensor brands in a single list and call .read_unit() on each one.',
    codeTitle: 'src/main.rs — A common interface for different sensors',
    codeSnippet: `trait Sensor {
    fn label(&self) -> &str;
}

struct TempSensor;
impl Sensor for TempSensor {
    fn label(&self) -> &str { "Temperature (C)" }
}`,
    quiz: {
      question: 'What does Box<dyn Sensor> allow you to put in a single Vec?',
      options: [
        'Only integers',
        'Different struct types as long as they all implement the Sensor trait',
        'Uncompiled text files',
        'Only private functions',
      ],
      correctIndex: 1,
      explanation: 'Trait objects (dyn Trait) let a collection hold mixed types sharing a common trait.',
    },
  },
  {
    number: 19,
    part: 'Part V · Patterns, Unsafe & Server (Ch 18–21)',
    title: 'Patterns and Matching',
    readMinutes: 14,
    summary:
      'Unpack values cleanly out of tuples, structs, and ranges (like 0..=100) using match, if let, and destructuring.',
    sections: [
      {
        heading: '19.1 Unpacking Structs & Tuples',
        body: 'Write let (x, y) = point; to pull two values out of a pair in one short line.',
      },
      {
        heading: '19.2 Matching Number Ranges',
        body: 'Check ranges directly inside match, like 0..=30 => "Cold", 31..=70 => "Warm".',
      },
    ],
    instrumentationBridge:
      'Super clean for turning raw ADC voltage numbers into clear status messages like Low Battery, Normal, or Overvoltage.',
    codeTitle: 'src/main.rs — Matching voltage ranges cleanly',
    codeSnippet: `fn voltage_status(mv: u16) -> &'static str {
    match mv {
        0..=2999 => "Low",
        3000..=3600 => "Nominal",
        _ => "Too High",
    }
}`,
    quiz: {
      question: 'What does the underscore "_" arm at the bottom of a match block do?',
      options: [
        'Deletes the variable',
        'Catches every remaining value not matched above it',
        'Creates a syntax error',
        'Pauses the loop',
      ],
      correctIndex: 1,
      explanation: '"_" is the wildcard pattern that matches anything else.',
    },
  },
  {
    number: 20,
    part: 'Part V · Patterns, Unsafe & Server (Ch 18–21)',
    title: 'Advanced Features',
    readMinutes: 18,
    summary:
      'A gentle peek under the hood: what "unsafe" means when talking directly to hardware addresses or C code, plus handy helper macros.',
    sections: [
      {
        heading: '20.1 Why "unsafe" Exists',
        body: 'Normal Rust protects you 100%, but talking to a physical hardware chip address requires telling Rust "trust me on this 3-line block" using unsafe { ... }.',
      },
      {
        heading: '20.2 Talking to C Libraries & Macros',
        body: 'Rust can call existing C code cleanly and use macros like println! or vec! to save typing.',
      },
    ],
    instrumentationBridge:
      'When you program microcontrollers directly without a library, hardware pins live at fixed memory numbers—you wrap that tiny unsafe step inside a safe Rust function.',
    codeTitle: 'src/main.rs — Keeping unsafe tiny and documented',
    codeSnippet: `fn read_hardware_flag(ptr: *const u32) -> u32 {
    // Only use unsafe when you know the hardware address is valid
    unsafe { core::ptr::read_volatile(ptr) }
}`,
    quiz: {
      question: 'Why does Rust even have an "unsafe" keyword?',
      options: [
        'Because Rust hates safety',
        'To allow low-level tasks like reading fixed hardware addresses or calling C code while keeping the rest of your program checked',
        'To disable println!',
        'To make integers larger',
      ],
      correctIndex: 1,
      explanation: 'unsafe unlocks low-level hardware/C operations inside tiny, isolated blocks.',
    },
  },
  {
    number: 21,
    part: 'Part V · Patterns, Unsafe & Server (Ch 18–21)',
    title: 'Final Project: Multithreaded Web Server',
    readMinutes: 20,
    summary:
      'Your capstone build from the book: create a real mini web server in Rust that listens on a port and answers multiple browser requests smoothly.',
    sections: [
      {
        heading: '21.1 Listening for Connections',
        body: 'Use TcpListener::bind("127.0.0.1:7878") to accept incoming browser requests and send back a simple HTML page.',
      },
      {
        heading: '21.2 Handling Multiple Visitors with a ThreadPool',
        body: 'Reuse a small team of worker threads so multiple people can load your page at once without slowing each other down.',
      },
    ],
    instrumentationBridge:
      'The exact blueprint for hosting a live webpage on a Raspberry Pi or lab PC that displays real-time temperature and voltage readings.',
    codeTitle: 'src/main.rs — Accepting a local web connection',
    codeSnippet: `use std::net::TcpListener;

fn main() {
    let listener = TcpListener::bind("127.0.0.1:7878").unwrap();
    for stream in listener.incoming() {
        let _stream = stream.unwrap();
        println!("Browser connected!");
    }
}`,
    quiz: {
      question: 'Why does the final server project use a ThreadPool of fixed worker threads?',
      options: [
        'To handle multiple requests concurrently without creating unlimited threads',
        'To delete old HTML files',
        'To make the server single-threaded',
        'To avoid using TCP',
      ],
      correctIndex: 0,
      explanation: 'A ThreadPool reuses a fixed number of workers cleanly and safely.',
    },
  },
];
