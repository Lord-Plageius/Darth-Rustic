export type ExerciseSource = 'all' | 'video' | 'book';

export interface BeginnerExercise {
  id: string;
  source: 'video' | 'book';
  sourceLabel: string;
  title: string;
  duration: string;
  difficulty: 'First Step' | 'Beginner';
  accentTone: 'orange' | 'sky' | 'emerald' | 'amber';
  summary: string;
  goal: string;
  steps: string[];
  linkedChapter?: number;
  linkedLectureId?: string;
  linkedLectureNum?: number;
  starterTitle: string;
  starterCode: string;
  solutionCode: string;
  expectedOutput: string;
}

export interface SyntaxItem {
  syntax: string;
  meaning: string;
}

export interface NoteWalkthroughLine {
  line: string;
  explanation: string;
}

export interface NoteMistake {
  title: string;
  wrongCode: string;
  whyItFails: string;
  fix: string;
}

export interface FieldNote {
  id: string;
  index: string;
  title: string;
  topic: string;
  accentTone: 'orange' | 'sky' | 'emerald' | 'amber';
  readTime: string;
  published: string;
  excerpt: string;
  paragraphs: string[];
  syntaxBreakdown: SyntaxItem[];
  codeTitle: string;
  codeSnippet: string;
  codeWalkthrough: NoteWalkthroughLine[];
  commonMistake: NoteMistake;
  quickChecklist: string[];
}

export const HERO_MEDIA = {
  imageUrl: '/src/assets/images/hero_systems_studio_1796913353140.jpg',
  imageAlt:
    'Precision anodized aluminum heatsink fins and matte copper thermal busbars in studio light',
  caption: 'Beginner-Friendly Rust · 12 Video Lectures · 21 Book Chapters · Guided Exercises',
};

export const HERO_METRICS = [
  {
    value: '12 Lectures',
    tone: 'sky' as const,
    label: 'Video lessons ordered from Lecture 1 to 12 with quick watch tracking',
  },
  {
    value: '21 Chapters',
    tone: 'orange' as const,
    label: 'The complete Rust Book explained in plain English with line-by-line walkthroughs',
  },
  {
    value: '8 Exercises',
    tone: 'emerald' as const,
    label: 'Small practice drills paired directly with your video lessons or the book',
  },
  {
    value: 'Private Path',
    tone: 'amber' as const,
    label: 'Sign in so only your own chapters, notes, and study progress are saved',
  },
];

export const BEGINNER_EXERCISES: BeginnerExercise[] = [
  {
    id: 'vid-ex-1',
    source: 'video',
    sourceLabel: 'Video Lectures 1–3',
    title: 'Hello Rust & Your First Cargo Print',
    duration: '10 min',
    difficulty: 'First Step',
    accentTone: 'orange',
    summary:
      'Create a brand-new Rust project with Cargo and print your name, course, and a friendly welcome line.',
    goal: 'Practice running cargo new, editing src/main.rs, and printing formatted text with println!.',
    steps: [
      'Open your terminal and run: cargo new hello_uon && cd hello_uon',
      'Replace main() in src/main.rs with your own name and course greeting.',
      'Run cargo run and verify your greeting prints cleanly.',
    ],
    linkedLectureId: 'lec-01',
    linkedLectureNum: 1,
    linkedChapter: 1,
    starterTitle: 'src/main.rs — Lecture 1 starter',
    starterCode: `fn main() {
    let student = "Darth Rustic";
    let lab_room = 104;
    // TODO: Print your greeting using {student} and {lab_room}
    println!("Hello, Rust!");
}`,
    solutionCode: `fn main() {
    let student = "Darth Rustic";
    let lab_room = 104;
    println!("Welcome {student}! Ready for Lab {lab_room}.");
}`,
    expectedOutput: 'Welcome Darth Rustic! Ready for Lab 104.',
  },
  {
    id: 'vid-ex-2',
    source: 'video',
    sourceLabel: 'Video Lectures 4–6',
    title: 'Locked vs Changeable Sensor Values',
    duration: '15 min',
    difficulty: 'First Step',
    accentTone: 'sky',
    summary:
      'See why Rust locks variables by default and use mut to update a counter inside a simple loop.',
    goal: 'Understand let vs let mut and repeat work safely using a for loop.',
    steps: [
      'Keep max_voltage unchangeable with let so nobody edits it by mistake.',
      'Add mut to reading_count so it can increase from 1 to 3 inside a loop.',
      'Print each step clearly using println!.',
    ],
    linkedLectureId: 'lec-04',
    linkedLectureNum: 4,
    linkedChapter: 3,
    starterTitle: 'src/main.rs — Variables & loops drill',
    starterCode: `fn main() {
    let max_voltage = 5;
    let reading_count = 0; // Hint: make this changeable!

    for step in 1..=3 {
        // reading_count += 1;
        println!("Step {step} checked (max {max_voltage}V)");
    }
}`,
    solutionCode: `fn main() {
    let max_voltage = 5;
    let mut reading_count = 0;

    for step in 1..=3 {
        reading_count += 1;
        println!("Reading #{reading_count}: Step {step} (max {max_voltage}V)");
    }
}`,
    expectedOutput: `Reading #1: Step 1 (max 5V)
Reading #2: Step 2 (max 5V)
Reading #3: Step 3 (max 5V)`,
  },
  {
    id: 'vid-ex-3',
    source: 'video',
    sourceLabel: 'Video Lectures 7–9',
    title: 'Borrow a Label Without Losing It',
    duration: '20 min',
    difficulty: 'Beginner',
    accentTone: 'emerald',
    summary:
      'Fix a classic beginner ownership mistake by letting a helper function borrow (&String) instead of taking ownership.',
    goal: 'Learn how & passes a read-only peek so you can keep using your variable afterward.',
    steps: [
      'Notice how passing sensor_name directly moves it out of main().',
      'Change the function parameter to label: &String and pass &sensor_name.',
      'Confirm you can print sensor_name a second time in main().',
    ],
    linkedLectureId: 'lec-07',
    linkedLectureNum: 7,
    linkedChapter: 4,
    starterTitle: 'src/main.rs — Borrowing practice',
    starterCode: `fn show_label(label: String) {
    println!("Active sensor: {label}");
}

fn main() {
    let sensor_name = String::from("Temp-Probe-A");
    show_label(sensor_name);
    // Fix show_label so this line compiles too!
    // println!("Still available: {sensor_name}");
}`,
    solutionCode: `fn show_label(label: &String) {
    println!("Active sensor: {label}");
}

fn main() {
    let sensor_name = String::from("Temp-Probe-A");
    show_label(&sensor_name);
    println!("Still available: {sensor_name}");
}`,
    expectedOutput: `Active sensor: Temp-Probe-A
Still available: Temp-Probe-A`,
  },
  {
    id: 'vid-ex-4',
    source: 'video',
    sourceLabel: 'Video Lectures 10–12',
    title: 'Button States with Enum & Match',
    duration: '20 min',
    difficulty: 'Beginner',
    accentTone: 'amber',
    summary:
      'Model a push button with two clear states and let match guide what your program prints for each one.',
    goal: 'Combine an enum with match so Rust guarantees every case is handled.',
    steps: [
      'Create an enum named ButtonState with Pressed and Released.',
      'Write a describe_button function using match on ButtonState.',
      'Test both Pressed and Released inside main().',
    ],
    linkedLectureId: 'lec-10',
    linkedLectureNum: 10,
    linkedChapter: 6,
    starterTitle: 'src/main.rs — Enum & match drill',
    starterCode: `enum ButtonState {
    Pressed,
    Released,
}

fn describe_button(state: ButtonState) {
    // TODO: Use match to print a message for each state
}

fn main() {
    describe_button(ButtonState::Pressed);
}`,
    solutionCode: `enum ButtonState {
    Pressed,
    Released,
}

fn describe_button(state: ButtonState) {
    match state {
        ButtonState::Pressed => println!("LED ON: Button is pressed!"),
        ButtonState::Released => println!("LED OFF: Button released."),
    }
}

fn main() {
    describe_button(ButtonState::Pressed);
    describe_button(ButtonState::Released);
}`,
    expectedOutput: `LED ON: Button is pressed!
LED OFF: Button released.`,
  },
  {
    id: 'book-ex-1',
    source: 'book',
    sourceLabel: 'Rust Book · Ch. 3',
    title: 'Celsius to Fahrenheit Converter',
    duration: '15 min',
    difficulty: 'First Step',
    accentTone: 'orange',
    summary:
      'One of the official Chapter 3 exercises from the Rust Book: write a reusable function to convert temperatures.',
    goal: 'Practice writing functions with parameters, return types (-> f64), and decimal math.',
    steps: [
      'Write fn to_fahrenheit(celsius: f64) -> f64 using (celsius * 1.8) + 32.0.',
      'Notice the final expression has no semicolon so Rust returns it automatically.',
      'Call your function with 25.0 (room temperature) and print the result.',
    ],
    linkedChapter: 3,
    linkedLectureId: 'lec-03',
    linkedLectureNum: 3,
    starterTitle: 'src/main.rs — Book Ch. 3 exercise',
    starterCode: `fn to_fahrenheit(celsius: f64) -> f64 {
    // TODO: Return (celsius * 1.8) + 32.0
    0.0
}

fn main() {
    let room_c = 25.0;
    println!("{room_c} C = {} F", to_fahrenheit(room_c));
}`,
    solutionCode: `fn to_fahrenheit(celsius: f64) -> f64 {
    (celsius * 1.8) + 32.0
}

fn main() {
    let room_c = 25.0;
    println!("{room_c} C = {:.1} F", to_fahrenheit(room_c));
}`,
    expectedOutput: '25 C = 77.0 F',
  },
  {
    id: 'book-ex-2',
    source: 'book',
    sourceLabel: 'Rust Book · Ch. 4',
    title: 'First Word Slice Helper',
    duration: '20 min',
    difficulty: 'Beginner',
    accentTone: 'sky',
    summary:
      'From Chapter 4 of the Rust Book: grab the first word of a sentence using a string slice (&str) without copying text.',
    goal: 'Learn how slices point cleanly to part of an existing string.',
    steps: [
      'Loop over text.as_bytes().iter().enumerate() to find the first space byte (b\' \').',
      'Return &text[0..i] when a space is found, or &text[..] if there are no spaces.',
      'Test it with "READ PIN4" to extract "READ".',
    ],
    linkedChapter: 4,
    linkedLectureId: 'lec-06',
    linkedLectureNum: 6,
    starterTitle: 'src/main.rs — Book Ch. 4 slice drill',
    starterCode: `fn first_word(text: &str) -> &str {
    for (i, &byte) in text.as_bytes().iter().enumerate() {
        if byte == b' ' {
            return &text[0..i];
        }
    }
    text
}

fn main() {
    let cmd = "READ PIN4";
    println!("Command: {}", first_word(cmd));
}`,
    solutionCode: `fn first_word(text: &str) -> &str {
    for (i, &byte) in text.as_bytes().iter().enumerate() {
        if byte == b' ' {
            return &text[0..i];
        }
    }
    text
}

fn main() {
    let cmd = "READ PIN4";
    println!("Command: {}", first_word(cmd));
}`,
    expectedOutput: 'Command: READ',
  },
  {
    id: 'book-ex-3',
    source: 'book',
    sourceLabel: 'Rust Book · Ch. 5',
    title: 'Board Dimensions & Area Struct',
    duration: '20 min',
    difficulty: 'Beginner',
    accentTone: 'emerald',
    summary:
      'Build the classic Chapter 5 Rectangle struct with an area() method to measure circuit board footprints.',
    goal: 'Group width and height inside a struct and attach a method using impl.',
    steps: [
      'Define struct Board { width_mm: u32, height_mm: u32 }.',
      'Add impl Board with fn area(&self) -> u32.',
      'Create a 68 x 53 mm board and print its area in square millimeters.',
    ],
    linkedChapter: 5,
    linkedLectureId: 'lec-08',
    linkedLectureNum: 8,
    starterTitle: 'src/main.rs — Book Ch. 5 struct exercise',
    starterCode: `struct Board {
    width_mm: u32,
    height_mm: u32,
}

impl Board {
    fn area(&self) -> u32 {
        // TODO: multiply width_mm and height_mm
        0
    }
}

fn main() {
    let uno = Board { width_mm: 68, height_mm: 53 };
    println!("Board footprint: {} mm^2", uno.area());
}`,
    solutionCode: `struct Board {
    width_mm: u32,
    height_mm: u32,
}

impl Board {
    fn area(&self) -> u32 {
        self.width_mm * self.height_mm
    }
}

fn main() {
    let uno = Board { width_mm: 68, height_mm: 53 };
    println!("Board footprint: {} mm^2", uno.area());
}`,
    expectedOutput: 'Board footprint: 3604 mm^2',
  },
  {
    id: 'book-ex-4',
    source: 'book',
    sourceLabel: 'Rust Book · Ch. 8 & 9',
    title: 'Average Readings List & Safe Parse',
    duration: '25 min',
    difficulty: 'Beginner',
    accentTone: 'amber',
    summary:
      'Combine Chapter 8 Vectors and Chapter 9 Result handling to store sample numbers and average them without crashing.',
    goal: 'Store a growable list in Vec<f32> and safely handle empty lists or bad number text.',
    steps: [
      'Push 3 voltage samples into vec![3.2, 3.3, 3.4].',
      'Sum them with a for loop and divide by samples.len() as f32.',
      'Try parsing "3300" using .parse::<u16>() with match to handle Ok / Err.',
    ],
    linkedChapter: 8,
    linkedLectureId: 'lec-11',
    linkedLectureNum: 11,
    starterTitle: 'src/main.rs — Book Ch. 8 & 9 exercise',
    starterCode: `fn main() {
    let samples = vec![3.2_f32, 3.3, 3.4];
    let mut sum = 0.0;
    for &v in &samples {
        sum += v;
    }
    let avg = sum / samples.len() as f32;
    println!("Average: {avg:.2} V");
}`,
    solutionCode: `fn main() {
    let samples = vec![3.2_f32, 3.3, 3.4];
    let mut sum = 0.0;
    for &v in &samples {
        sum += v;
    }
    let avg = sum / samples.len() as f32;
    println!("Average: {avg:.2} V");

    match "3300".parse::<u16>() {
        Ok(mv) => println!("Parsed: {mv} mV"),
        Err(_) => println!("Not a valid millivolt reading"),
    }
}`,
    expectedOutput: `Average: 3.30 V
Parsed: 3300 mV`,
  },
];

export const FIELD_NOTES: FieldNote[] = [
  {
    id: 'variables-mut-types',
    index: '01',
    title: 'Variables, Data Types & "mut": Why Rust Locks Values by Default',
    topic: 'Foundations · Ch. 3',
    accentTone: 'sky',
    readTime: '6 min read',
    published: 'Study Guide 01',
    excerpt:
      'Understand why Rust variables cannot change unless you write "mut", how number types like u16 and f32 work, and why expressions do not end with a semicolon.',
    paragraphs: [
      'In Python, C, or JavaScript, almost every variable you create can be overwritten anywhere later in the function. That flexibility often causes quiet bugs—for example, accidentally overwriting a calibration constant or a pin number partway through a long lab script.',
      'Rust takes the opposite approach: every variable created with "let" is locked (immutable) by default. When you write "let sensor_pin = 4;", Rust guarantees nothing in your code will silently change sensor_pin later. If you try to assign a new number to it, the compiler stops right away and tells you.',
      'Whenever a value genuinely needs to change over time—such as a loop counter, a running total, or the latest ADC voltage reading—you opt in explicitly by adding the keyword "mut": "let mut reading = 0;". Just by glancing at the word "mut", anyone reading your code immediately sees which values are fixed hardware facts and which ones move.',
      'Rust also asks you to be clear about number sizes, which is a huge advantage in Microprocessor & Instrumentation work. Unsigned integers ("u8", "u16", "u32") store only zero and positive numbers—perfect for pin IDs (u8), 12-bit ADC counts up to 4095 (u16), or millisecond timestamps (u32). Signed integers ("i32") allow negative numbers, while floating-point types ("f32", "f64") hold decimals like 3.31 volts.',
      'Finally, Rust has a neat rule for returning answers from functions: the last line of a function WITHOUT a semicolon is automatically returned. If you accidentally add a semicolon at the end of that final math formula, Rust treats it as an action that returns nothing instead of your calculated number.',
    ],
    syntaxBreakdown: [
      {
        syntax: 'let x = 5;',
        meaning: 'Creates a locked (immutable) variable x holding 5. It cannot be reassigned.',
      },
      {
        syntax: 'let mut y = 0;',
        meaning: 'Creates a changeable (mutable) variable y so you can update y = 10 later.',
      },
      {
        syntax: 'const MAX_V: f32 = 3.3;',
        meaning: 'A compile-time constant that NEVER changes and always requires an explicit type.',
      },
      {
        syntax: 'u8 / u16 / i32 / f32',
        meaning: 'Exact number sizes: 8-bit unsigned, 16-bit unsigned, 32-bit signed, 32-bit decimal.',
      },
      {
        syntax: 'fn scale(raw: u16) -> f32',
        meaning: 'Declares a function taking a u16 input and returning an f32 result.',
      },
    ],
    codeTitle: 'Constant settings vs live readings + return expression',
    codeSnippet: `const MAX_ADC: f32 = 4095.0;

fn raw_to_volts(raw: u16) -> f32 {
    (raw as f32 / MAX_ADC) * 3.3
}

fn main() {
    let sensor_pin: u8 = 4;
    let mut latest_raw: u16 = 0;

    latest_raw = 2048;
    let volts = raw_to_volts(latest_raw);
    println!("Pin {sensor_pin} -> {volts:.2} V");
}`,
    codeWalkthrough: [
      {
        line: 'const MAX_ADC: f32 = 4095.0;',
        explanation: 'Defines a permanent decimal constant for a 12-bit ADC maximum count.',
      },
      {
        line: 'fn raw_to_volts(raw: u16) -> f32 {',
        explanation: 'Starts a helper function expecting a u16 reading and promising an f32 voltage back.',
      },
      {
        line: '(raw as f32 / MAX_ADC) * 3.3',
        explanation: 'Converts raw into a decimal using "as f32", computes the voltage, and has NO semicolon so it returns.',
      },
      {
        line: 'let sensor_pin: u8 = 4;',
        explanation: 'Locks the pin number to 4 using a tiny 8-bit unsigned integer.',
      },
      {
        line: 'let mut latest_raw: u16 = 0;',
        explanation: 'Adds "mut" so latest_raw is allowed to change when a new measurement arrives.',
      },
      {
        line: 'println!("Pin {sensor_pin} -> {volts:.2} V");',
        explanation: 'Formats the output cleanly to two decimal places using {:.2}.',
      },
    ],
    commonMistake: {
      title: 'Adding a semicolon on a return expression or forgetting mut',
      wrongCode: `fn double_mv(mv: u16) -> u16 {
    mv * 2;
}`,
      whyItFails:
        'Because there is a semicolon after "mv * 2;", Rust turns that line into a statement that returns nothing (the unit type ()), even though the signature promised -> u16.',
      fix: 'Remove the semicolon on the final expression: write "mv * 2" (with no ";") or write "return mv * 2;".',
    },
    quickChecklist: [
      'Default to "let" for everything; only add "mut" when the value genuinely needs to update.',
      'Choose explicit sizes like u8 or u16 for hardware registers and sensor counts.',
      'Use "as f32" when converting an integer into a decimal before dividing.',
      'Leave the semicolon OFF the last line of a function when returning a value.',
    ],
  },
  {
    id: 'ownership-stack-heap',
    index: '02',
    title: 'Ownership, Stack vs Heap & Moves: Memory Safety Without a Garbage Collector',
    topic: 'Core Memory · Ch. 4',
    accentTone: 'orange',
    readTime: '7 min read',
    published: 'Study Guide 02',
    excerpt:
      'Learn the single mental model behind Rust ownership: why simple numbers copy cheaply, why growable Strings move from one owner to another, and how Rust frees memory automatically.',
    paragraphs: [
      'In C, you have to call malloc() to reserve heap memory and remember to call free() later. Forget once and memory leaks; call free() twice and your program crashes. In Python or Java, a background Garbage Collector pauses periodically to clean up unused objects—which can cause unpredictable timing glitches on microcontrollers.',
      'Rust solves this without a Garbage Collector using three simple Ownership rules checked while compiling: (1) Every value in Rust has one owner variable. (2) There can only be one owner at a time. (3) When the owner goes out of scope (reaches the closing "}"), Rust automatically frees the memory right there.',
      'To understand how values behave, picture two storage areas in RAM. The Stack stores fixed-size data like integers (u16), booleans (bool), and small arrays. Copying a u16 is instant and safe, so simple numbers implement the "Copy" trait—assigning "let b = a;" gives you two independent numbers.',
      'The Heap stores data whose size can grow or shrink, such as a dynamic "String" or a "Vec<u16>" list of readings. On the stack sits a tiny 3-part receipt (pointer to heap bytes, length, capacity). If Rust silently copied that receipt when you wrote "let b = a;", both variables would try to free the same heap bytes at "}"—a dangerous double-free bug.',
      'Instead, Rust performs a "Move": assigning "let b = a;" hands ownership of the String to "b" and marks "a" as empty so you cannot accidentally use "a" afterward. If you genuinely want two separate heap copies, you ask explicitly by calling "a.clone()".',
    ],
    syntaxBreakdown: [
      {
        syntax: 'let b = a; (for u16, bool, f32)',
        meaning: 'Copies the fixed-size stack value. Both a and b remain usable.',
      },
      {
        syntax: 'let b = a; (for String, Vec<T>)',
        meaning: 'Moves ownership from a to b. Using a afterward causes a compile error.',
      },
      {
        syntax: 'let b = a.clone();',
        meaning: 'Explicitly duplicates heap bytes so both a and b own separate copies.',
      },
      {
        syntax: '{ ... } (scope block)',
        meaning: 'When execution reaches the closing brace }, Rust immediately drops owned values.',
      },
    ],
    codeTitle: 'Stack Copy vs Heap Move and explicit .clone()',
    codeSnippet: `fn main() {
    let pin: u8 = 7;
    let backup_pin = pin; // Copy: u8 lives on the stack
    println!("Pins: {pin} and {backup_pin}");

    let label = String::from("UART-TX");
    let copied_label = label.clone(); // Explicit deep copy
    let moved_label = label;          // Ownership moves here!

    println!("Moved: {moved_label}, Cloned: {copied_label}");
}`,
    codeWalkthrough: [
      {
        line: 'let backup_pin = pin;',
        explanation: 'u8 is a fixed 1-byte stack number, so Rust copies it automatically.',
      },
      {
        line: 'let label = String::from("UART-TX");',
        explanation: 'Allocates growable text on the heap, owned by label.',
      },
      {
        line: 'let copied_label = label.clone();',
        explanation: 'Creates a second, independent String in RAM before label is moved.',
      },
      {
        line: 'let moved_label = label;',
        explanation: 'Transfers ownership of the original String to moved_label; label is now invalid.',
      },
      {
        line: 'println!("Moved: {moved_label}, Cloned: {copied_label}");',
        explanation: 'Both moved_label and copied_label are valid; label can no longer be printed.',
      },
    ],
    commonMistake: {
      title: 'Using a String after passing it into a function by value',
      wrongCode: `fn log_name(name: String) {
    println!("{name}");
}
fn main() {
    let device = String::from("BMP280");
    log_name(device);
    println!("Done with {device}"); // Error: borrow of moved value
}`,
      whyItFails:
        'log_name took full ownership of "device" and dropped it when log_name finished, so main() no longer owns it.',
      fix: 'Have log_name borrow instead of owning: change the parameter to "name: &str" or "name: &String" and call "log_name(&device)".',
    },
    quickChecklist: [
      'Fixed-size primitives (i32, u8, f32, bool, char) are Copy—they never lose ownership on assignment.',
      'Heap types (String, Vec) Move on assignment or when passed to functions without "&".',
      'Always ask: "Does this function need to own the data, or just read it?" Usually it only needs to borrow (&).',
      'Use .clone() only when you intentionally want two separate heap copies.',
    ],
  },
  {
    id: 'borrowing-references',
    index: '03',
    title: 'Borrowing & References (&T and &mut T): Sharing Without Breaking Anything',
    topic: 'Core Memory · Ch. 4',
    accentTone: 'emerald',
    readTime: '6 min read',
    published: 'Study Guide 03',
    excerpt:
      'Think of "&" as lending a book to classmates: many people can read it at the same time, or one person can edit it alone—never both simultaneously.',
    paragraphs: [
      'Moving ownership into every helper function would be exhausting—you would have to return every String back out just to keep using it. Instead, Rust lets you lend access to a value without giving up ownership. That is called Borrowing, and you write it with an ampersand (&).',
      'There are two kinds of borrows. A shared reference ("&T") gives read-only access: the borrower can inspect or print the value, but cannot change it. A mutable reference ("&mut T") gives exclusive read-and-write access so the borrower can modify the original data in place.',
      'Rust enforces one golden rule so data never gets scrambled: at any single moment, you can have EITHER (A) any number of shared readers ("&T"), OR (B) exactly ONE mutable writer ("&mut T")—never both at the same time.',
      'Think of a lab whiteboard. Ten students can read the circuit diagram on the board simultaneously (&T) because nobody is erasing anything. But if someone needs to erase and rewrite the diagram (&mut T), everybody else pauses until the writer puts the marker down.',
      'String slices ("&str") are a special, beginner-friendly kind of shared reference that points to any piece of text (either a hardcoded string literal like "Pin 4" or a slice inside a String). Using "&str" for function inputs makes your functions accept both String references and text literals effortlessly.',
    ],
    syntaxBreakdown: [
      {
        syntax: '&value / &T',
        meaning: 'Creates a read-only borrow (shared reference). Multiple readers allowed at once.',
      },
      {
        syntax: '&mut value / &mut T',
        meaning: 'Creates an exclusive read-write borrow. Original variable must be declared "let mut".',
      },
      {
        syntax: '*ref_val += 1;',
        meaning: 'Dereferences (&mut) with * to change the actual number behind the reference.',
      },
      {
        syntax: '&str',
        meaning: 'A borrowed string slice—the standard type for read-only text parameters.',
      },
    ],
    codeTitle: 'Lending read-only (&) vs exclusive edit (&mut) access',
    codeSnippet: `fn print_packet(packet: &str) {
    println!("Packet preview: {packet}");
}

fn append_checksum(packet: &mut String) {
    packet.push_str(":OK");
}

fn main() {
    let mut frame = String::from("TEMP=24.8");
    print_packet(&frame);         // Shared read borrow ends right here
    append_checksum(&mut frame);  // Exclusive write borrow is now safe
    print_packet(&frame);
}`,
    codeWalkthrough: [
      {
        line: 'fn print_packet(packet: &str) {',
        explanation: 'Accepts a borrowed text slice (&str) without taking ownership.',
      },
      {
        line: 'fn append_checksum(packet: &mut String) {',
        explanation: 'Requests exclusive write permission so it can modify the caller\'s String.',
      },
      {
        line: 'let mut frame = String::from("TEMP=24.8");',
        explanation: 'Marks frame with "mut" because we plan to lend a &mut borrow later.',
      },
      {
        line: 'print_packet(&frame);',
        explanation: 'Lends frame read-only; as soon as this call finishes, the borrow ends.',
      },
      {
        line: 'append_checksum(&mut frame);',
        explanation: 'Lends exclusive write access to add ":OK" directly onto frame.',
      },
    ],
    commonMistake: {
      title: 'Holding a &reader while trying to take a &mut writer',
      wrongCode: `let mut list = vec![10, 20];
let first = &list[0];     // shared read borrow starts
list.push(30);            // tries to take &mut list while first is still used!
println!("First: {first}");`,
      whyItFails:
        'Pushing 30 might move the Vec to a bigger spot in RAM, leaving "first" pointing at freed memory. Rust blocks the push while "first" is still needed.',
      fix: 'Finish printing or using "first" BEFORE calling list.push(30), or copy the number out first ("let first = list[0];").',
    },
    quickChecklist: [
      'Prefer "&str" over "&String" for read-only string parameters in functions.',
      'A borrow ends automatically after the last line that uses that reference.',
      'You can have 100 "&T" readers at once, or 1 "&mut T" writer—never both overlapping.',
      'Remember that the owner variable itself must be "let mut" before you can take "&mut".',
    ],
  },
  {
    id: 'structs-enums-match',
    index: '04',
    title: 'Structs, Methods (impl), Enums & match: Modeling Real Hardware Clearly',
    topic: 'Data Modeling · Ch. 5–6',
    accentTone: 'amber',
    readTime: '7 min read',
    published: 'Study Guide 04',
    excerpt:
      'Bundle related fields together with struct, attach behaviors with impl, represent strict state choices with enum, and handle every case safely with match.',
    paragraphs: [
      'Instead of passing five separate variables ("sensor_id", "pin", "voltage", "active") into every function, Rust lets you bundle related fields into a single custom type called a "struct". Each field has a clear name and type, making your code read like a specification sheet.',
      'To attach helper functions directly onto a struct, you open an "impl" block. Functions inside "impl" that take "&self" as their first parameter are called methods—meaning you can call "probe.is_safe()" with dot notation instead of writing a separate standalone function.',
      'While a struct means "AND" (a Sensor has an id AND a pin AND a voltage), an "enum" means "OR" (a LedState is On OR Off OR Blinking). Enums are even more powerful in Rust because each choice can carry its own matching data—for example, "Error(u8)" carrying an error code.',
      'To inspect an enum, Rust gives you "match". Think of "match" as a supercharged switch statement that NEVER forgets a case. If your enum has three variants and you only handle two arms in "match", the compiler refuses to compile until you handle the third.',
      'This combination—structs for bundled measurements, enums for exact states, and exhaustive "match" blocks—eliminates entire categories of state-machine bugs common in C firmware.',
    ],
    syntaxBreakdown: [
      {
        syntax: 'struct Reading { pin: u8, mv: u16 }',
        meaning: 'Defines a grouped data type with named fields.',
      },
      {
        syntax: 'impl Reading { fn volts(&self) -> f32 ... }',
        meaning: 'Attaches methods to Reading; "&self" borrows the struct read-only.',
      },
      {
        syntax: 'enum Mode { Idle, Sampling(u16) }',
        meaning: 'Defines mutually exclusive states; Sampling also holds a u16 interval.',
      },
      {
        syntax: 'match mode { Mode::Idle => ..., ... }',
        meaning: 'Checks every enum variant and unpacks any attached data safely.',
      },
    ],
    codeTitle: 'Combining struct, impl, enum, and exhaustive match',
    codeSnippet: `struct Channel {
    pin: u8,
    millivolts: u16,
}

impl Channel {
    fn is_over_limit(&self) -> bool {
        self.millivolts > 3300
    }
}

enum RelayAction {
    KeepClosed,
    TripFault(u8),
}

fn run_action(action: RelayAction) {
    match action {
        RelayAction::KeepClosed => println!("Relay: normal operation"),
        RelayAction::TripFault(pin) => println!("ALERT: Tripped relay on pin {pin}!"),
    }
}

fn main() {
    let ch = Channel { pin: 2, millivolts: 3450 };
    let action = if ch.is_over_limit() {
        RelayAction::TripFault(ch.pin)
    } else {
        RelayAction::KeepClosed
    };
    run_action(action);
}`,
    codeWalkthrough: [
      {
        line: 'struct Channel { pin: u8, millivolts: u16 }',
        explanation: 'Groups pin number and millivolt reading into one clean Channel record.',
      },
      {
        line: 'fn is_over_limit(&self) -> bool {',
        explanation: 'Borrows the Channel (&self) and returns true if voltage exceeds 3300 mV.',
      },
      {
        line: 'enum RelayAction { KeepClosed, TripFault(u8) }',
        explanation: 'Models two mutually exclusive relay decisions; TripFault carries the pin number.',
      },
      {
        line: 'RelayAction::TripFault(pin) => ...',
        explanation: 'Unpacks the stored pin number right inside the match arm.',
      },
    ],
    commonMistake: {
      title: 'Forgetting a variant inside match or missing &self in impl',
      wrongCode: `enum Light { Red, Yellow, Green }
fn msg(l: Light) {
    match l {
        Light::Red => println!("Stop"),
        Light::Green => println!("Go"),
    }
}`,
      whyItFails:
        'Light::Yellow was not handled. Unlike C switch statements that silently skip missing cases, Rust requires every possible variant to be covered.',
      fix: 'Add an arm for Light::Yellow => println!("Ready"), or use "_ => ..." as a catch-all arm only when appropriate.',
    },
    quickChecklist: [
      'Use struct when multiple fields always belong together ("AND").',
      'Use enum when a value can only be one state out of a fixed list ("OR").',
      'Use &self in impl methods to read fields, and &mut self only if the method modifies them.',
      'Let match force you to handle every single enum case so nothing slips through.',
    ],
  },
  {
    id: 'option-no-null',
    index: '05',
    title: 'Option<T>: Why Rust Has No "null" and Forces You to Check Missing Values',
    topic: 'Safe Values · Ch. 6 & 8',
    accentTone: 'orange',
    readTime: '6 min read',
    published: 'Study Guide 05',
    excerpt:
      'Stop using magic numbers like -1 or null pointers when a sensor has no reading yet. Learn how Some(value), None, if let, and unwrap_or keep every missing case explicit.',
    paragraphs: [
      'In many programming languages, almost any variable can secretly be "null" (nothing there). If you forget to check for null before reading a value, your program crashes at runtime—sometimes hours after deployment on a real device.',
      'In C embedded code, programmers often use a magic number like -1 or 0 to mean "sensor not ready yet." That is risky too: what if -1 is actually a valid cold temperature or a downstream function treats -1 as real data?',
      'Rust removes null completely. Whenever something might be missing—a packet that has not arrived, a search in a list, or an uncalibrated sensor—Rust uses the built-in enum "Option<T>". It has only two variants: "Some(value)" when data exists, and "None" when nothing is there.',
      'Crucially, you cannot do math directly on an "Option<f32>" as if it were a plain "f32". Rust makes you open the Option box first using "match", "if let Some(x) = ...", or a safe fallback helper like ".unwrap_or(0.0)".',
      'Once you unwrap the value cleanly inside "Some(temp)", Rust knows for certain "temp" is a real f32—never null—and all remaining code stays clean and bug-free.',
    ],
    syntaxBreakdown: [
      {
        syntax: 'Option<f32>',
        meaning: 'Type representing either Some(decimal_number) or None.',
      },
      {
        syntax: 'if let Some(v) = reading { ... }',
        meaning: 'Runs the block only when reading contains Some(v); ignores None safely.',
      },
      {
        syntax: 'reading.unwrap_or(0.0)',
        meaning: 'Extracts the inner value if Some, or returns 0.0 safely if None.',
      },
      {
        syntax: 'reading.unwrap()',
        meaning: 'Panics (crashes) if None! Avoid in real apps; prefer match, if let, or unwrap_or.',
      },
    ],
    codeTitle: 'Safe missing-value handling with Option<f32>',
    codeSnippet: `fn read_optional_sensor(connected: bool) -> Option<f32> {
    if connected {
        Some(26.4)
    } else {
        None
    }
}

fn main() {
    let maybe_temp = read_optional_sensor(false);

    if let Some(temp) = maybe_temp {
        println!("Measured: {temp} C");
    } else {
        println!("Sensor offline: waiting for connection...");
    }

    let safe_display = maybe_temp.unwrap_or(0.0);
    println!("Fallback display value: {safe_display} C");
}`,
    codeWalkthrough: [
      {
        line: 'fn read_optional_sensor(connected: bool) -> Option<f32> {',
        explanation: 'Tells callers upfront that this function might return a number OR None.',
      },
      {
        line: 'Some(26.4) / None',
        explanation: 'Wraps an existing measurement in Some(...) or explicitly returns None.',
      },
      {
        line: 'if let Some(temp) = maybe_temp {',
        explanation: 'Shorthand for match when you only care about doing work on Some(temp) and else.',
      },
      {
        line: 'maybe_temp.unwrap_or(0.0)',
        explanation: 'Safely supplies a default 0.0 if maybe_temp is None—never panics.',
      },
    ],
    commonMistake: {
      title: 'Trying to add or print an Option<i32> directly without opening it',
      wrongCode: `let reading: Option<i32> = Some(50);
let doubled = reading * 2;`,
      whyItFails:
        'reading is an Option<i32> (a box that might be empty), not a raw i32 integer. You cannot multiply a box by 2.',
      fix: 'Unwrap safely first: "let doubled = reading.unwrap_or(0) * 2;" or handle it with "if let Some(val) = reading".',
    },
    quickChecklist: [
      'Read Option<T> aloud as "maybe a T, or nothing (None)".',
      'Use "if let Some(x) = opt" for clean single-branch checks.',
      'Use ".unwrap_or(default)" when a fallback value makes sense.',
      'Avoid ".unwrap()" outside quick tests—handle None explicitly instead.',
    ],
  },
  {
    id: 'result-error-handling',
    index: '06',
    title: 'Result<T, E> and the "?" Operator: Handling Failures Calmly',
    topic: 'Error Handling · Ch. 9',
    accentTone: 'emerald',
    readTime: '7 min read',
    published: 'Study Guide 06',
    excerpt:
      'Separate Option (value missing) from Result (operation failed with a reason), and see how the single "?" character propagates errors cleanly.',
    paragraphs: [
      'Hardware cables get unplugged, config files can be missing, and serial ports sometimes receive corrupted text instead of numbers. While Option<T> simply says "there is nothing here," real operations need to explain WHY something failed. That is what "Result<T, E>" is for.',
      '"Result<T, E>" is another built-in enum with two variants: "Ok(answer)" carrying the success value of type T, and "Err(problem)" carrying an error value of type E describing what went wrong.',
      'Whenever you call a function that returns a Result—like ".parse::<u16>()" to turn text into a number, or "std::fs::read_to_string(...)" to read a file—Rust prevents you from ignoring the error. You must inspect whether it was Ok or Err.',
      'If you write many steps in a row, writing full "match" blocks after every single line gets repetitive. Inside any function that itself returns a Result, you can put a question mark "?" at the end of a call.',
      'The "?" operator acts like an automatic safety gate: if the call returned Ok(val), it unwraps "val" so your code keeps running smoothly; if the call returned Err(e), your function stops immediately and passes that Err(e) up to the caller.',
    ],
    syntaxBreakdown: [
      {
        syntax: 'Result<u16, String>',
        meaning: 'Either Ok(u16_number) on success, or Err(reason_text) on failure.',
      },
      {
        syntax: 'match res { Ok(v) => ..., Err(e) => ... }',
        meaning: 'Handles both success and failure outcomes explicitly.',
      },
      {
        syntax: 'let n: u16 = text.parse()?;',
        meaning: 'Unwraps Ok(n) or returns the Err early from the current function.',
      },
      {
        syntax: 'Ok(final_value)',
        meaning: 'Wraps your final answer in Ok(...) at the end of a Result-returning function.',
      },
    ],
    codeTitle: 'Propagating parse errors cleanly with Result and "?"',
    codeSnippet: `fn parse_millivolts(raw_text: &str) -> Result<u16, String> {
    let trimmed = raw_text.trim();
    let mv: u16 = trimmed
        .parse()
        .map_err(|_| format!("'{trimmed}' is not a valid positive number"))?;

    if mv > 5000 {
        return Err(format!("{mv} mV exceeds 5000 mV sensor ceiling"));
    }
    Ok(mv)
}

fn main() {
    for sample in ["3300", "5900", "abc"] {
        match parse_millivolts(sample) {
            Ok(mv) => println!("Accepted reading: {mv} mV"),
            Err(reason) => println!("Rejected sample -> {reason}"),
        }
    }
}`,
    codeWalkthrough: [
      {
        line: 'fn parse_millivolts(raw_text: &str) -> Result<u16, String> {',
        explanation: 'Promises either a valid u16 reading (Ok) or a plain-English error message (Err).',
      },
      {
        line: '.parse().map_err(|_| format!(...))?;',
        explanation: 'Parses text to u16, turns any parse failure into a clear message, and uses ? to return early if invalid.',
      },
      {
        line: 'if mv > 5000 { return Err(...); }',
        explanation: 'Adds your own hardware safety check so out-of-range spikes return an Err too.',
      },
      {
        line: 'Ok(mv)',
        explanation: 'Wraps the verified number in Ok(...) at the end (notice no semicolon!).',
      },
      {
        line: 'match parse_millivolts(sample) { Ok(mv) => ..., Err(reason) => ... }',
        explanation: 'main() handles both valid readings and error messages gracefully without crashing.',
      },
    ],
    commonMistake: {
      title: 'Using "?" inside main() when main() returns () instead of Result',
      wrongCode: `fn main() {
    let mv: u16 = "3300".parse()?; // Error: the ? operator can only be used in a function that returns Result or Option
}`,
      whyItFails:
        '"?" needs to return an Err(...) upward if something fails, but a plain "fn main()" does not return a Result.',
      fix: 'Either handle the Result inside main() using match, or change main’s signature to "fn main() -> Result<(), Box<dyn std::error::Error>>".',
    },
    quickChecklist: [
      'Use Option<T> when a value simply might not exist; use Result<T, E> when an action can fail for a reason.',
      'Use "?" inside helper functions that return Result so error checking stays short and readable.',
      'End a Result-returning function with "Ok(value)" (no semicolon) once everything succeeds.',
      'Only use ".expect(\"clear reason\")" when a failure truly cannot continue, such as missing startup config.',
    ],
  },
];
