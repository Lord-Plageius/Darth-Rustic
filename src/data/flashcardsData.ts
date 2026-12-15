export type FlashcardCategory =
  | 'Basics'
  | 'Ownership'
  | 'Types & Safety'
  | 'Cargo & Flow';

export type FlashcardKind = 'Terminology' | 'Syntax';

export interface RustFlashcard {
  id: string;
  term: string;
  category: FlashcardCategory;
  kind: FlashcardKind;
  prompt: string;
  frontCode?: string;
  answer: string;
  codeExample: string;
  rememberTip: string;
  linkedChapter: number;
}

export const FLASHCARD_CATEGORIES: FlashcardCategory[] = [
  'Basics',
  'Ownership',
  'Types & Safety',
  'Cargo & Flow',
];

export const RUST_FLASHCARDS: RustFlashcard[] = [
  {
    id: 'fc-let-mut',
    term: 'let vs let mut',
    category: 'Basics',
    kind: 'Syntax',
    prompt: 'What is the difference between declaring a variable with let versus let mut?',
    frontCode: `let pin = 4;\nlet mut count = 0;`,
    answer:
      'Variables created with let are immutable (locked) by default so they cannot change accidentally. Adding mut lets you update the value later.',
    codeExample: `let sensor_pin = 4;      // Fixed value
let mut samples = 0;     // Can change
samples += 1;            // Works because of mut`,
    rememberTip: 'Default to let; only add mut when the number actually needs to change.',
    linkedChapter: 3,
  },
  {
    id: 'fc-println-macro',
    term: 'println!(...)',
    category: 'Basics',
    kind: 'Syntax',
    prompt: 'Why does println! have an exclamation mark ! at the end?',
    frontCode: `println!("Voltage: {volts} V");`,
    answer:
      'The exclamation mark means println! is a Rust macro, not a normal function. Macros can check your format string and accept any number of arguments at compile time.',
    codeExample: `let temp = 24.5;
let unit = "C";
println!("Reading: {temp} {unit}");`,
    rememberTip: 'Whenever you see a ! after a name like println! or vec!, think "macro".',
    linkedChapter: 1,
  },
  {
    id: 'fc-shadowing',
    term: 'Shadowing',
    category: 'Basics',
    kind: 'Terminology',
    prompt: 'What does "shadowing" a variable mean in Rust?',
    frontCode: `let input = "42";\nlet input: u32 = input.trim().parse().unwrap();`,
    answer:
      'Shadowing lets you declare a new variable with the exact same name using let, often changing its type (for example, turning text "42" into the number 42).',
    codeExample: `let raw = " 1024 ";
let raw = raw.trim();          // still &str
let raw: u16 = raw.parse().unwrap(); // now a u16 number`,
    rememberTip: 'Unlike mut, shadowing with let can change the variable’s data type.',
    linkedChapter: 3,
  },
  {
    id: 'fc-expression-return',
    term: 'Expression Without Semicolon',
    category: 'Basics',
    kind: 'Syntax',
    prompt: 'Why is there no semicolon on the last line of many Rust functions?',
    frontCode: `fn double(x: i32) -> i32 {\n    x * 2\n}`,
    answer:
      'In Rust, a line without a trailing semicolon is an expression that produces a value—so placing it at the end of a function automatically returns that value.',
    codeExample: `fn to_mv(volts: u16) -> u16 {
    volts * 1000 // No semicolon -> returns this result!
}`,
    rememberTip: 'Adding a ; turns an expression into a statement that returns nothing ().',
    linkedChapter: 3,
  },
  {
    id: 'fc-ownership',
    term: 'Ownership',
    category: 'Ownership',
    kind: 'Terminology',
    prompt: 'What is Rust’s single golden rule of Ownership?',
    answer:
      'Every value in Rust has exactly one owner variable at a time. When that owner goes out of scope (at the closing }), Rust frees the memory automatically.',
    codeExample: `{
    let name = String::from("UoN Lab");
    println!("{name}");
} // name goes out of scope here -> memory cleaned up`,
    rememberTip: 'One owner per value means no manual free() and no garbage collector pauses.',
    linkedChapter: 4,
  },
  {
    id: 'fc-move',
    term: 'Move Semantics',
    category: 'Ownership',
    kind: 'Terminology',
    prompt: 'What happens when you assign a String variable a to another variable b?',
    frontCode: `let a = String::from("PWM");\nlet b = a;`,
    answer:
      'For heap-allocated data like String, ownership moves from a to b. After the move, a is no longer valid so Rust prevents two variables from freeing the same memory twice.',
    codeExample: `let a = String::from("PWM");
let b = a;
// println!("{a}"); // Error: a was moved to b
println!("{b}");    // Valid! b is the new owner`,
    rememberTip: 'Simple numbers like i32 are cheap to copy, while Strings move unless you .clone().',
    linkedChapter: 4,
  },
  {
    id: 'fc-borrow-shared',
    term: 'Immutable Borrow (&T)',
    category: 'Ownership',
    kind: 'Syntax',
    prompt: 'What does putting & in front of a variable do when passing it to a function?',
    frontCode: `fn print_id(id: &String) { ... }\nprint_id(&board_id);`,
    answer:
      '& creates a read-only reference (a borrow). The function can read the value without taking ownership, so the caller can keep using the original variable afterward.',
    codeExample: `fn show(label: &str) {
    println!("Sensor: {label}");
}
let s = String::from("ADC-0");
show(&s);
println!("Still mine: {s}");`,
    rememberTip: 'Think of &T as letting someone read your textbook without keeping it.',
    linkedChapter: 4,
  },
  {
    id: 'fc-borrow-mut',
    term: 'Mutable Borrow (&mut T)',
    category: 'Ownership',
    kind: 'Syntax',
    prompt: 'What rule protects &mut references from data races?',
    frontCode: `fn reset(val: &mut u16) {\n    *val = 0;\n}`,
    answer:
      'You can have only ONE active mutable reference (&mut) to a variable at a time, and no other shared (&) readers while it is being edited.',
    codeExample: `let mut reading = 512;
let r = &mut reading;
*r += 10; // Dereference *r to update the number
println!("{reading}");`,
    rememberTip: 'Many readers (&) OR one writer (&mut) — never both at the same moment.',
    linkedChapter: 4,
  },
  {
    id: 'fc-struct-impl',
    term: 'struct & impl',
    category: 'Types & Safety',
    kind: 'Syntax',
    prompt: 'How do you bundle related fields together and attach methods to them in Rust?',
    frontCode: `struct Pin { num: u8 }\nimpl Pin { ... }`,
    answer:
      'struct defines the data fields of a custom type, and an impl ("implementation") block attaches functions and &self methods to that struct.',
    codeExample: `struct Sensor { pin: u8, volts: f32 }

impl Sensor {
    fn is_high(&self) -> bool {
        self.volts > 3.0
    }
}`,
    rememberTip: 'Use struct for the shape of your data, and impl for what it can do.',
    linkedChapter: 5,
  },
  {
    id: 'fc-enum',
    term: 'enum (Variants)',
    category: 'Types & Safety',
    kind: 'Terminology',
    prompt: 'When should you choose an enum instead of a struct?',
    frontCode: `enum LedMode { Off, Solid, Blink(u32) }`,
    answer:
      'Use an enum when a value can be one of several distinct possibilities—and each variant can even carry its own extra data, like Blink(500).',
    codeExample: `enum Signal {
    Idle,
    Voltage(f32),
}
let s = Signal::Voltage(3.3);`,
    rememberTip: 'struct = A AND B; enum = A OR B (one variant at a time).',
    linkedChapter: 6,
  },
  {
    id: 'fc-option',
    term: 'Option<T>',
    category: 'Types & Safety',
    kind: 'Terminology',
    prompt: 'How does Rust represent a value that might be missing without using null?',
    frontCode: `enum Option<T> {\n    Some(T),\n    None,\n}`,
    answer:
      'Option<T> is either Some(value) when data exists or None when nothing is present. Rust makes you handle the None case before reading the inner value.',
    codeExample: `let maybe_temp: Option<f32> = Some(26.4);
if let Some(t) = maybe_temp {
    println!("Temp: {t} C");
}`,
    rememberTip: 'Rust has zero null pointers—Option<T> makes "missing" explicit and safe.',
    linkedChapter: 6,
  },
  {
    id: 'fc-result-question',
    term: 'Result<T, E> & ?',
    category: 'Types & Safety',
    kind: 'Syntax',
    prompt: 'What do Ok(val), Err(e), and the ? operator do?',
    frontCode: `let n: u16 = text.trim().parse()?;`,
    answer:
      'Result<T, E> represents an operation that can succeed (Ok) or fail (Err). Putting ? at the end unwraps Ok automatically or returns Err early to the caller.',
    codeExample: `fn read_num(s: &str) -> Result<u16, std::num::ParseIntError> {
    let n = s.trim().parse()?; // Returns Err early if invalid
    Ok(n)
}`,
    rememberTip: 'Use Option when a value might be absent; use Result when something might fail.',
    linkedChapter: 9,
  },
  {
    id: 'fc-match',
    term: 'match Expression',
    category: 'Cargo & Flow',
    kind: 'Syntax',
    prompt: 'What makes match safer than a typical switch statement in C?',
    frontCode: `match status {\n    Ok(v) => ...,\n    Err(e) => ...,\n}`,
    answer:
      'match must be exhaustive: the Rust compiler checks that you have handled every single possible variant or value, so no case is ever forgotten.',
    codeExample: `let code = 200;
match code {
    200 => println!("Sensor OK"),
    404 => println!("Port not found"),
    _ => println!("Other code: {code}"), // _ catches everything else
}`,
    rememberTip: 'Use _ as a catch-all arm only when you intentionally want a default.',
    linkedChapter: 6,
  },
  {
    id: 'fc-cargo',
    term: 'Cargo & Cargo.toml',
    category: 'Cargo & Flow',
    kind: 'Terminology',
    prompt: 'What role do Cargo and Cargo.toml play in every Rust project?',
    answer:
      'Cargo is Rust’s built-in project builder, test runner, and package manager. Cargo.toml is the manifest file listing your project name, Rust edition, and libraries (crates).',
    codeExample: `cargo new my_lab    # Create a new project folder
cargo check         # Fast check for compiler errors
cargo run           # Compile and run src/main.rs
cargo test          # Run automated tests`,
    rememberTip: 'Run cargo check often while learning—it is faster than a full build.',
    linkedChapter: 1,
  },
  {
    id: 'fc-vec',
    term: 'Vec<T> (Vector)',
    category: 'Cargo & Flow',
    kind: 'Syntax',
    prompt: 'How do you create a growable list of values of the same type in Rust?',
    frontCode: `let mut log = vec![10, 20];\nlog.push(30);`,
    answer:
      'Vec<T> is a dynamically sized list stored on the heap. Unlike fixed arrays [T; N], you can push new items onto a mutable Vec at runtime.',
    codeExample: `let mut voltages = vec![3.1, 3.3];
voltages.push(3.2);
for v in &voltages {
    println!("{v} V");
}`,
    rememberTip: 'Iterate with &voltages so the loop borrows the list instead of consuming it.',
    linkedChapter: 8,
  },
  {
    id: 'fc-trait',
    term: 'Trait',
    category: 'Cargo & Flow',
    kind: 'Terminology',
    prompt: 'What is a trait in Rust, and how is it similar to an interface?',
    frontCode: `#[derive(Debug)]\nstruct Reading(u16);`,
    answer:
      'A trait defines shared behavior that different types can implement (for example, Debug lets a type print with {:?}, and Display formats it for users).',
    codeExample: `trait Summarize {
    fn label(&self) -> String;
}
// #[derive(Debug)] auto-implements the Debug trait!`,
    rememberTip: 'Think of traits as "capabilities" a type promises to support.',
    linkedChapter: 10,
  },
];
