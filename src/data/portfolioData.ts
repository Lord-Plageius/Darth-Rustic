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
    label: 'The complete Rust Book explained in plain English with 1-minute quizzes',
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
