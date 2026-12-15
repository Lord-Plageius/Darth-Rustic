import { RUST_BOOK_CHAPTERS } from './rustBookData';

export interface SelfAssessmentQuestion {
  id: string;
  chapterNumber: number;
  chapterTitle: string;
  part: string;
  difficulty: 'First Step' | 'Beginner' | 'Applied';
  question: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface ExtraChapterQuestion {
  chapterNumber: number;
  difficulty: 'First Step' | 'Beginner' | 'Applied';
  question: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const EXTRA_CHAPTER_QUESTIONS: ExtraChapterQuestion[] = [
  {
    chapterNumber: 1,
    difficulty: 'First Step',
    question: 'Which Cargo command checks your code for errors quickly without taking time to build an executable file?',
    options: ['cargo check', 'cargo format', 'cargo install', 'cargo clean'],
    correctIndex: 0,
    explanation:
      'cargo check runs the compiler type and borrow checks very fast without generating the final binary, making it ideal while editing code.',
  },
  {
    chapterNumber: 2,
    difficulty: 'First Step',
    question: 'Why does io::stdin().read_line(&mut guess) need "&mut guess" instead of just "guess"?',
    codeSnippet: `let mut guess = String::new();
io::stdin().read_line(&mut guess).expect("Failed to read");`,
    options: [
      'So read_line can borrow and modify guess in place without taking ownership away',
      'Because Rust requires every function argument to start with &mut',
      'So read_line deletes guess after the user presses Enter',
      'To turn guess from a String into a u32 number automatically',
    ],
    correctIndex: 0,
    explanation:
      'Passing &mut guess gives read_line permission to write the user’s typed text directly into your existing String while letting main() keep owning it.',
  },
  {
    chapterNumber: 3,
    difficulty: 'First Step',
    question: 'What happens when you try to compile this function?',
    codeSnippet: `fn add_five(x: i32) -> i32 {
    x + 5;
}`,
    options: [
      'It compiles and returns x + 5',
      'Compile error: the semicolon turns x + 5; into a statement returning () instead of i32',
      'It compiles and returns 0 by default',
      'Runtime panic because x is not marked mut',
    ],
    correctIndex: 1,
    explanation:
      'In Rust, removing the semicolon makes "x + 5" an expression that returns a value. Adding ";" turns it into a statement returning empty unit ().',
  },
  {
    chapterNumber: 4,
    difficulty: 'Beginner',
    question: 'Look at the snippet below. Why does the second println! fail to compile?',
    codeSnippet: `let s1 = String::from("Pin-4");
let s2 = s1;
println!("{s1}");`,
    options: [
      'Because String values Move ownership to s2, leaving s1 uninitialized',
      'Because println! can only print numbers, not text',
      'Because s1 was not declared with let mut',
      'Because s2 needs an & in front of s1',
    ],
    correctIndex: 0,
    explanation:
      'Heap-backed types like String transfer ownership (Move) on assignment so memory is never freed twice. Use s2, borrow with &s1, or call s1.clone() if you need two copies.',
  },
  {
    chapterNumber: 5,
    difficulty: 'Beginner',
    question: 'Inside an impl block, when should a method take "&self" instead of "&mut self"?',
    options: [
      'When the method only reads fields and does not need to change them',
      'Whenever the struct has more than two fields',
      'Only when the method returns a String',
      'When you want the method to destroy the struct afterward',
    ],
    correctIndex: 0,
    explanation:
      '&self borrows the struct read-only so any caller can inspect it safely; &mut self is only needed when the method edits fields inside the struct.',
  },
  {
    chapterNumber: 6,
    difficulty: 'Beginner',
    question: 'What does "if let Some(val) = maybe_reading" let you do more cleanly than a full match?',
    codeSnippet: `if let Some(mv) = reading {
    println!("Read: {mv} mV");
}`,
    options: [
      'Handle only the Some(mv) case without writing boilerplate for None when you want to skip None',
      'Bypass Rust’s type checker completely',
      'Automatically convert None into 0',
      'Run the block in a background thread',
    ],
    correctIndex: 0,
    explanation:
      'if let is clean shorthand for a match where you only care about matching one pattern (like Some(mv)) and optionally adding an else block.',
  },
  {
    chapterNumber: 7,
    difficulty: 'Beginner',
    question: 'In Rust modules, what is the default visibility of functions inside a "mod sensors { ... }" block?',
    options: [
      'Private to the sensors module unless marked with "pub"',
      'Public to every file in the crate automatically',
      'Public only if the function name is capitalized',
      'Readable everywhere in main.rs without "pub"',
    ],
    correctIndex: 0,
    explanation:
      'Everything inside a module is private by default so internal helper details stay hidden; add "pub fn" to expose functions outside the module.',
  },
  {
    chapterNumber: 8,
    difficulty: 'Beginner',
    question: 'What is the safest way to look up element 5 in a Vec<i32> when you are not sure the vector has 6 items?',
    options: [
      'samples.get(5), which returns Option<&i32> (Some or None)',
      'samples[5], which returns -1 if missing',
      'samples.first(5)',
      'samples.len(5)',
    ],
    correctIndex: 0,
    explanation:
      'samples[5] panics (crashes) if index 5 is out of bounds, whereas samples.get(5) returns None cleanly so your program can handle missing elements.',
  },
  {
    chapterNumber: 9,
    difficulty: 'Beginner',
    question: 'When does placing "?" at the end of a call like "text.parse()?" work?',
    options: [
      'Inside a function whose own return type is Result (or Option)',
      'Inside any function, even one returning nothing ()',
      'Only inside unsafe blocks',
      'Only inside for loops',
    ],
    correctIndex: 0,
    explanation:
      'The ? operator returns Err (or None) upward from the enclosing function, so that function itself must return a compatible Result or Option.',
  },
  {
    chapterNumber: 10,
    difficulty: 'Applied',
    question: 'Why does Rust use lifetimes (like <\'a>) on functions that return references borrowed from inputs?',
    options: [
      'To prove the returned reference never outlives the data it points to',
      'To keep heap memory allocated forever without dropping it',
      'To make variables mutable across threads',
      'To automatically clone every String passed into the function',
    ],
    correctIndex: 0,
    explanation:
      'Lifetimes let the compiler verify at compile time that any returned reference stays valid as long as the caller uses it, preventing dangling pointers.',
  },
  {
    chapterNumber: 11,
    difficulty: 'First Step',
    question: 'Which command runs all functions marked with #[test] in your Cargo project?',
    options: ['cargo test', 'cargo check --tests', 'cargo run --debug', 'cargo verify'],
    correctIndex: 0,
    explanation:
      'cargo test compiles your crate in test mode and runs every #[test] function, reporting pass/fail summaries.',
  },
  {
    chapterNumber: 12,
    difficulty: 'Beginner',
    question: 'Why did Chapter 12 move logic out of main.rs into src/lib.rs?',
    options: [
      'So core functions are small, independent of terminal setup, and easy to unit test with cargo test',
      'Because main.rs cannot exceed 20 lines of Rust code',
      'Because Cargo refuses to read files from main.rs',
      'To make println! run faster',
    ],
    correctIndex: 0,
    explanation:
      'Keeping main.rs thin (parsing args and printing errors) and putting logic in lib.rs makes your code modular and directly testable.',
  },
  {
    chapterNumber: 13,
    difficulty: 'Applied',
    question: 'What does this iterator pipeline produce?',
    codeSnippet: `let nums = vec![1, 2, 3, 4];
let doubled: Vec<i32> = nums.iter().map(|n| n * 2).collect();`,
    options: [
      'vec![2, 4, 6, 8]',
      'vec![1, 2, 3, 4]',
      'An error because iter() does not consume nums',
      'A single integer 20',
    ],
    correctIndex: 0,
    explanation:
      '.iter() borrows each number, .map(|n| n * 2) doubles each item, and .collect() gathers the transformed values into a new Vec<i32>.',
  },
  {
    chapterNumber: 14,
    difficulty: 'Beginner',
    question: 'What is the main advantage of running "cargo run --release" when measuring real program speed?',
    options: [
      'It enables full compiler optimizations, making programs dramatically faster than debug builds',
      'It skips type checking so compilation finishes instantly',
      'It automatically uploads your crate to crates.io',
      'It disables all safety checks including Result handling',
    ],
    correctIndex: 0,
    explanation:
      'Debug builds prioritize fast compilation and extra overflow checks; --release turns on full LLVM optimizations for production speed.',
  },
  {
    chapterNumber: 15,
    difficulty: 'Applied',
    question: 'When would a beginner reach for Box<T> instead of keeping T directly on the stack?',
    options: [
      'When you need heap allocation for a recursive type or a trait object (Box<dyn Trait>) whose exact size is unknown at compile time',
      'Every time you create a u8 or bool variable',
      'When you want to share one value mutably across multiple OS threads',
      'To skip implementing Drop',
    ],
    correctIndex: 0,
    explanation:
      'Box<T> puts T on the heap behind a fixed-size pointer on the stack, which solves recursive types and lets you store trait objects cleanly.',
  },
  {
    chapterNumber: 16,
    difficulty: 'Applied',
    question: 'Why does "let mut guard = counter.lock().unwrap();" prevent two threads from corrupting a shared counter?',
    options: [
      'Mutex only grants the lock to one thread at a time and automatically unlocks when guard goes out of scope',
      'Mutex makes a secret copy of counter for every thread',
      'Mutex pauses all CPU cores permanently',
      'Mutex converts the counter into an immutable constant',
    ],
    correctIndex: 0,
    explanation:
      'Rust ties access to the data directly to the MutexGuard returned by .lock(), and Drop releases the lock automatically—no forgotten unlock() bugs.',
  },
  {
    chapterNumber: 17,
    difficulty: 'Applied',
    question: 'If you call an async function like "read_sensor()" WITHOUT adding ".await", what happens?',
    options: [
      'It returns an unstarted Future and does not actually execute the async work yet',
      'It blocks the entire CPU until the sensor finishes',
      'It runs automatically on a new OS thread',
      'It panics immediately at runtime',
    ],
    correctIndex: 0,
    explanation:
      'In Rust, Futures are lazy. Calling an async fn builds the Future value, and ".await" drives it forward until it completes.',
  },
  {
    chapterNumber: 18,
    difficulty: 'Applied',
    question: 'Which approach lets a single Vec hold different sensor structs that all implement a Sensor trait?',
    options: [
      'Vec<Box<dyn Sensor>> using dynamic dispatch (trait objects)',
      'Vec<Sensor> without Box or dyn',
      'Vec<impl Sensor>',
      'A plain tuple of fixed types',
    ],
    correctIndex: 0,
    explanation:
      'Because different structs can have different sizes in memory, putting them behind Box<dyn Sensor> gives every element a uniform pointer size.',
  },
  {
    chapterNumber: 19,
    difficulty: 'Beginner',
    question: 'Which statement explains why "let Some(x) = maybe_val;" fails to compile without "else"?',
    options: [
      'Plain let requires an irrefutable pattern that always matches, whereas Some(x) fails to match None',
      'Some(x) cannot bind variables in Rust',
      'let statements cannot appear inside main()',
      'maybe_val must be wrapped in Result instead',
    ],
    correctIndex: 0,
    explanation:
      'Plain let bindings must match every possible value. Patterns that can fail (refutable patterns) belong in if let, while let, match, or let-else.',
  },
  {
    chapterNumber: 20,
    difficulty: 'Applied',
    question: 'What does an "unsafe { ... }" block actually turn off in Rust?',
    options: [
      'Only five specific extra powers (like raw pointer dereferencing and calling unsafe fn); normal borrow checking still applies to regular references',
      'All type checking and borrow checking across the entire file',
      'Compiler optimizations',
      'Cargo dependency resolution',
    ],
    correctIndex: 0,
    explanation:
      'unsafe does not disable Rust’s safety rules globally—it simply allows five low-level operations inside that small block so safe wrappers can be built around them.',
  },
  {
    chapterNumber: 21,
    difficulty: 'Applied',
    question: 'In Chapter 21’s multithreaded web server, why does ThreadPool use a fixed number of worker threads instead of thread::spawn per request?',
    options: [
      'To cap RAM and CPU usage so a sudden burst of traffic cannot exhaust system resources',
      'Because Rust only allows four threads per program',
      'Because TcpListener cannot accept connections without a pool',
      'So every request shares the exact same mutable variable without a Mutex',
    ],
    correctIndex: 0,
    explanation:
      'A bounded ThreadPool reuses a fixed set of workers fed via a channel, keeping server memory predictable under heavy load.',
  },
];

export const SELF_ASSESSMENT_QUESTIONS: SelfAssessmentQuestion[] = [
  ...RUST_BOOK_CHAPTERS.map((ch) => ({
    id: `ch-${ch.number}-core`,
    chapterNumber: ch.number,
    chapterTitle: ch.title,
    part: ch.part,
    difficulty: (ch.number <= 4
      ? 'First Step'
      : ch.number <= 12
        ? 'Beginner'
        : 'Applied') as SelfAssessmentQuestion['difficulty'],
    question: ch.quiz.question,
    options: ch.quiz.options,
    correctIndex: ch.quiz.correctIndex,
    explanation: ch.quiz.explanation,
  })),
  ...EXTRA_CHAPTER_QUESTIONS.map((extra) => {
    const ch = RUST_BOOK_CHAPTERS.find((c) => c.number === extra.chapterNumber)!;
    return {
      id: `ch-${extra.chapterNumber}-applied`,
      chapterNumber: extra.chapterNumber,
      chapterTitle: ch.title,
      part: ch.part,
      difficulty: extra.difficulty,
      question: extra.question,
      codeSnippet: extra.codeSnippet,
      options: extra.options,
      correctIndex: extra.correctIndex,
      explanation: extra.explanation,
    };
  }),
].sort((a, b) => a.chapterNumber - b.chapterNumber);
