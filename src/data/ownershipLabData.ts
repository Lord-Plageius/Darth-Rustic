export interface StackSlot {
  name: string;
  value: string;
  state: 'owned' | 'moved' | 'borrowed-shared' | 'borrowed-mut' | 'dropped';
  pointsToHeapId?: string;
}

export interface HeapBlock {
  id: string;
  label: string;
  data: string;
  refCount?: number;
  lockState?: 'unlocked' | 'locked-thread-1' | 'locked-thread-2';
  alive: boolean;
}

export interface LabStep {
  lineIndex: number;
  explanation: string;
  compilerStatus: {
    ok: boolean;
    badge: string;
  };
  stack: StackSlot[];
  heap: HeapBlock[];
}

export interface LabScenario {
  id: string;
  index: string;
  title: string;
  summary: string;
  supportsBrokenToggle: boolean;
  validCode: string[];
  brokenCode?: string[];
  validSteps: LabStep[];
  brokenSteps?: LabStep[];
}

export const OWNERSHIP_SCENARIOS: LabScenario[] = [
  {
    id: 'move-vs-copy',
    index: '01',
    title: 'Copying Numbers vs Moving Text',
    summary:
      'Small numbers copy easily, while text (String) has one owner at a time unless you call .clone().',
    supportsBrokenToggle: true,
    validCode: [
      'let x = 5;',
      'let y = x;',
      'let name = String::from("Ada");',
      'let backup = name.clone();',
      'println!("{x} {y} {name} {backup}");',
    ],
    brokenCode: [
      'let x = 5;',
      'let y = x;',
      'let name = String::from("Ada");',
      'let moved = name;',
      'println!("{name}"); // Error!',
    ],
    validSteps: [
      {
        lineIndex: 0,
        explanation: 'Creates a simple number x = 5 right on the quick stack.',
        compilerStatus: { ok: true, badge: 'All good' },
        stack: [{ name: 'x', value: '5', state: 'owned' }],
        heap: [],
      },
      {
        lineIndex: 1,
        explanation: 'Numbers are tiny, so y gets its own fresh copy of 5. Both x and y work!',
        compilerStatus: { ok: true, badge: 'All good' },
        stack: [
          { name: 'x', value: '5', state: 'owned' },
          { name: 'y', value: '5', state: 'owned' },
        ],
        heap: [],
      },
      {
        lineIndex: 2,
        explanation: 'String stores the letters "Ada" in the heap, and "name" holds the claim ticket on the stack.',
        compilerStatus: { ok: true, badge: 'All good' },
        stack: [
          { name: 'x', value: '5', state: 'owned' },
          { name: 'y', value: '5', state: 'owned' },
          { name: 'name', value: 'points to Box #1', state: 'owned', pointsToHeapId: 'h1' },
        ],
        heap: [{ id: 'h1', label: 'Box #1', data: '"Ada"', alive: true }],
      },
      {
        lineIndex: 3,
        explanation: '.clone() makes a second box on the heap so both "name" and "backup" have their own text.',
        compilerStatus: { ok: true, badge: 'All good' },
        stack: [
          { name: 'x', value: '5', state: 'owned' },
          { name: 'y', value: '5', state: 'owned' },
          { name: 'name', value: 'points to Box #1', state: 'owned', pointsToHeapId: 'h1' },
          { name: 'backup', value: 'points to Box #2', state: 'owned', pointsToHeapId: 'h2' },
        ],
        heap: [
          { id: 'h1', label: 'Box #1', data: '"Ada"', alive: true },
          { id: 'h2', label: 'Box #2', data: '"Ada"', alive: true },
        ],
      },
      {
        lineIndex: 4,
        explanation: 'Everything prints cleanly! When the function ends, Rust throws away Box #1 and Box #2 automatically.',
        compilerStatus: { ok: true, badge: 'All good' },
        stack: [
          { name: 'x', value: '5', state: 'owned' },
          { name: 'y', value: '5', state: 'owned' },
          { name: 'name', value: 'points to Box #1', state: 'owned', pointsToHeapId: 'h1' },
          { name: 'backup', value: 'points to Box #2', state: 'owned', pointsToHeapId: 'h2' },
        ],
        heap: [
          { id: 'h1', label: 'Box #1', data: '"Ada"', alive: true },
          { id: 'h2', label: 'Box #2', data: '"Ada"', alive: true },
        ],
      },
    ],
    brokenSteps: [
      {
        lineIndex: 0,
        explanation: 'Creates a simple number x = 5.',
        compilerStatus: { ok: true, badge: 'All good' },
        stack: [{ name: 'x', value: '5', state: 'owned' }],
        heap: [],
      },
      {
        lineIndex: 1,
        explanation: 'y gets a copy of 5.',
        compilerStatus: { ok: true, badge: 'All good' },
        stack: [
          { name: 'x', value: '5', state: 'owned' },
          { name: 'y', value: '5', state: 'owned' },
        ],
        heap: [],
      },
      {
        lineIndex: 2,
        explanation: '"name" owns Box #1 containing "Ada".',
        compilerStatus: { ok: true, badge: 'All good' },
        stack: [
          { name: 'x', value: '5', state: 'owned' },
          { name: 'y', value: '5', state: 'owned' },
          { name: 'name', value: 'points to Box #1', state: 'owned', pointsToHeapId: 'h1' },
        ],
        heap: [{ id: 'h1', label: 'Box #1', data: '"Ada"', alive: true }],
      },
      {
        lineIndex: 3,
        explanation: 'Without .clone(), "moved" takes over Box #1. "name" is now empty so two variables can\'t free the same box.',
        compilerStatus: { ok: true, badge: 'Moved to new owner' },
        stack: [
          { name: 'x', value: '5', state: 'owned' },
          { name: 'y', value: '5', state: 'owned' },
          { name: 'name', value: 'empty (already moved)', state: 'moved' },
          { name: 'moved', value: 'points to Box #1', state: 'owned', pointsToHeapId: 'h1' },
        ],
        heap: [{ id: 'h1', label: 'Box #1', data: '"Ada"', alive: true }],
      },
      {
        lineIndex: 4,
        explanation: 'Rust stops you here! Since "name" was moved on line 4, you can\'t print it unless you used .clone() or &name.',
        compilerStatus: { ok: false, badge: 'Error: Used after move' },
        stack: [
          { name: 'x', value: '5', state: 'owned' },
          { name: 'y', value: '5', state: 'owned' },
          { name: 'name', value: 'empty — cannot read!', state: 'moved' },
          { name: 'moved', value: 'points to Box #1', state: 'owned', pointsToHeapId: 'h1' },
        ],
        heap: [{ id: 'h1', label: 'Box #1', data: '"Ada"', alive: true }],
      },
    ],
  },
  {
    id: 'shared-exclusive-borrows',
    index: '02',
    title: 'Reading vs Editing a List',
    summary:
      'Many readers (&) can look at a list at once—but once you finish reading, you are free to edit (&mut).',
    supportsBrokenToggle: true,
    validCode: [
      'let mut list = vec![10, 20];',
      'let reader1 = &list;',
      'let reader2 = &list;',
      'println!("{} {}", reader1.len(), reader2.len());',
      'list.push(30);',
    ],
    brokenCode: [
      'let mut list = vec![10, 20];',
      'let reader1 = &list;',
      'list.push(30); // Error!',
      'println!("len = {}", reader1.len());',
    ],
    validSteps: [
      {
        lineIndex: 0,
        explanation: 'Creates a changeable list holding [10, 20].',
        compilerStatus: { ok: true, badge: 'All good' },
        stack: [{ name: 'list', value: 'owns [10, 20]', state: 'owned', pointsToHeapId: 'vec1' }],
        heap: [{ id: 'vec1', label: 'List Box', data: '[10, 20]', alive: true }],
      },
      {
        lineIndex: 1,
        explanation: 'reader1 borrows the list just to look at it (read-only).',
        compilerStatus: { ok: true, badge: 'All good' },
        stack: [
          { name: 'list', value: 'owns [10, 20]', state: 'owned', pointsToHeapId: 'vec1' },
          { name: 'reader1', value: 'looking at list', state: 'borrowed-shared', pointsToHeapId: 'vec1' },
        ],
        heap: [{ id: 'vec1', label: 'List Box', data: '[10, 20]', alive: true }],
      },
      {
        lineIndex: 2,
        explanation: 'reader2 can also look at the same time—multiple readers never hurt anything!',
        compilerStatus: { ok: true, badge: 'All good' },
        stack: [
          { name: 'list', value: 'owns [10, 20]', state: 'owned', pointsToHeapId: 'vec1' },
          { name: 'reader1', value: 'looking at list', state: 'borrowed-shared', pointsToHeapId: 'vec1' },
          { name: 'reader2', value: 'looking at list', state: 'borrowed-shared', pointsToHeapId: 'vec1' },
        ],
        heap: [{ id: 'vec1', label: 'List Box', data: '[10, 20]', alive: true }],
      },
      {
        lineIndex: 3,
        explanation: 'Both readers finish printing here. Now nobody is borrowing the list anymore!',
        compilerStatus: { ok: true, badge: 'Readers finished' },
        stack: [
          { name: 'list', value: 'owns [10, 20]', state: 'owned', pointsToHeapId: 'vec1' },
          { name: 'reader1', value: 'done reading', state: 'dropped' },
          { name: 'reader2', value: 'done reading', state: 'dropped' },
        ],
        heap: [{ id: 'vec1', label: 'List Box', data: '[10, 20]', alive: true }],
      },
      {
        lineIndex: 4,
        explanation: 'Since all readers are done, list.push(30) safely adds 30 to the list!',
        compilerStatus: { ok: true, badge: 'All good' },
        stack: [
          { name: 'list', value: 'edited to [10, 20, 30]', state: 'borrowed-mut', pointsToHeapId: 'vec2' },
        ],
        heap: [{ id: 'vec2', label: 'List Box (updated)', data: '[10, 20, 30]', alive: true }],
      },
    ],
    brokenSteps: [
      {
        lineIndex: 0,
        explanation: 'Creates a changeable list holding [10, 20].',
        compilerStatus: { ok: true, badge: 'All good' },
        stack: [{ name: 'list', value: 'owns [10, 20]', state: 'owned', pointsToHeapId: 'vec1' }],
        heap: [{ id: 'vec1', label: 'List Box', data: '[10, 20]', alive: true }],
      },
      {
        lineIndex: 1,
        explanation: 'reader1 starts reading the list—and notice line 4 still needs reader1 later!',
        compilerStatus: { ok: true, badge: 'Reader active' },
        stack: [
          { name: 'list', value: 'owns [10, 20]', state: 'owned', pointsToHeapId: 'vec1' },
          { name: 'reader1', value: 'still reading until line 4', state: 'borrowed-shared', pointsToHeapId: 'vec1' },
        ],
        heap: [{ id: 'vec1', label: 'List Box', data: '[10, 20]', alive: true }],
      },
      {
        lineIndex: 2,
        explanation: 'Rust stops you here! Changing the list while reader1 is still using it could move the list in memory and confuse reader1.',
        compilerStatus: { ok: false, badge: 'Error: Edited while read' },
        stack: [
          { name: 'list', value: 'blocked from editing', state: 'borrowed-mut', pointsToHeapId: 'vec1' },
          { name: 'reader1', value: 'still needed on line 4!', state: 'borrowed-shared', pointsToHeapId: 'vec1' },
        ],
        heap: [{ id: 'vec1', label: 'List Box', data: '[10, 20]', alive: true }],
      },
      {
        lineIndex: 3,
        explanation: 'Because reader1 is used here, moving line 3 below line 4 fixes the error right away!',
        compilerStatus: { ok: false, badge: 'Fix: Move push() after this' },
        stack: [
          { name: 'list', value: 'waiting for reader1', state: 'owned', pointsToHeapId: 'vec1' },
          { name: 'reader1', value: 'used here', state: 'borrowed-shared', pointsToHeapId: 'vec1' },
        ],
        heap: [{ id: 'vec1', label: 'List Box', data: '[10, 20]', alive: true }],
      },
    ],
  },
  {
    id: 'arc-mutex-threads',
    index: '03',
    title: 'Sharing a Counter Between Two Tasks',
    summary:
      'A Mutex works like a bathroom key: two tasks can share one counter safely because only one holds the key at a time.',
    supportsBrokenToggle: false,
    validCode: [
      'let count = Arc::new(Mutex::new(0));',
      'let copy_for_worker = Arc::clone(&count);',
      'std::thread::spawn(move || {',
      '    let mut key = copy_for_worker.lock().unwrap();',
      '    *key += 1;',
      '}); // Key automatically returned!',
    ],
    validSteps: [
      {
        lineIndex: 0,
        explanation: 'Puts the number 0 inside a locked box (Mutex) that can be shared safely (Arc).',
        compilerStatus: { ok: true, badge: 'Safe to share' },
        stack: [{ name: 'count (Main)', value: 'shared handle', state: 'owned', pointsToHeapId: 'arc1' }],
        heap: [{ id: 'arc1', label: 'Shared Box', data: 'Locked(0)', refCount: 1, lockState: 'unlocked', alive: true }],
      },
      {
        lineIndex: 1,
        explanation: 'Makes a second handle to the same box (now 2 owners share it, data is not copied).',
        compilerStatus: { ok: true, badge: '2 handles' },
        stack: [
          { name: 'count (Main)', value: 'shared handle', state: 'owned', pointsToHeapId: 'arc1' },
          { name: 'copy_for_worker', value: 'shared handle', state: 'owned', pointsToHeapId: 'arc1' },
        ],
        heap: [{ id: 'arc1', label: 'Shared Box', data: 'Locked(0)', refCount: 2, lockState: 'unlocked', alive: true }],
      },
      {
        lineIndex: 2,
        explanation: 'Hands "copy_for_worker" over to a background worker thread.',
        compilerStatus: { ok: true, badge: 'Moved to Worker' },
        stack: [
          { name: 'count (Main)', value: 'shared handle', state: 'owned', pointsToHeapId: 'arc1' },
          { name: 'copy_for_worker (Worker)', value: 'shared handle', state: 'owned', pointsToHeapId: 'arc1' },
        ],
        heap: [{ id: 'arc1', label: 'Shared Box', data: 'Locked(0)', refCount: 2, lockState: 'unlocked', alive: true }],
      },
      {
        lineIndex: 3,
        explanation: 'The worker picks up the key (.lock()) so nobody else can touch the number right now.',
        compilerStatus: { ok: true, badge: 'Key held by Worker' },
        stack: [
          { name: 'count (Main)', value: 'shared handle', state: 'owned', pointsToHeapId: 'arc1' },
          { name: 'copy_for_worker (Worker)', value: 'shared handle', state: 'owned', pointsToHeapId: 'arc1' },
          { name: 'key', value: 'permission to edit', state: 'borrowed-mut', pointsToHeapId: 'arc1' },
        ],
        heap: [{ id: 'arc1', label: 'Shared Box', data: 'Locked(0)', refCount: 2, lockState: 'locked-thread-2', alive: true }],
      },
      {
        lineIndex: 4,
        explanation: 'Adds 1 safely! The count inside the box becomes 1.',
        compilerStatus: { ok: true, badge: 'Updated to 1' },
        stack: [
          { name: 'count (Main)', value: 'shared handle', state: 'owned', pointsToHeapId: 'arc1' },
          { name: 'copy_for_worker (Worker)', value: 'shared handle', state: 'owned', pointsToHeapId: 'arc1' },
          { name: 'key', value: 'value is now 1', state: 'borrowed-mut', pointsToHeapId: 'arc1' },
        ],
        heap: [{ id: 'arc1', label: 'Shared Box', data: 'Locked(1)', refCount: 2, lockState: 'locked-thread-2', alive: true }],
      },
      {
        lineIndex: 5,
        explanation: 'When the worker finishes, Rust unlocks the box automatically so you never forget to unlock!',
        compilerStatus: { ok: true, badge: 'Auto-unlocked' },
        stack: [
          { name: 'count (Main)', value: 'shared handle', state: 'owned', pointsToHeapId: 'arc1' },
        ],
        heap: [{ id: 'arc1', label: 'Shared Box', data: 'Locked(1)', refCount: 1, lockState: 'unlocked', alive: true }],
      },
    ],
  },
];
