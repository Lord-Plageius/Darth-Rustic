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
  lineIndex: number; // 0-indexed line in active code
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
    title: 'Move Semantics vs Copy',
    summary: 'Watch how a heap-backed String transfers ownership on assignment while an i32 duplicates cheaply on the stack.',
    supportsBrokenToggle: true,
    validCode: [
      'let count: i32 = 42;',
      'let copy_count = count;',
      'let name = String::from("ferrum");',
      'let moved_name = name.clone();',
      'println!("{count} -> {name} / {moved_name}");',
    ],
    brokenCode: [
      'let count: i32 = 42;',
      'let copy_count = count;',
      'let name = String::from("ferrum");',
      'let moved_name = name;',
      'println!("{name}"); // Error E0382!',
    ],
    validSteps: [
      {
        lineIndex: 0,
        explanation: 'Allocates 4-byte integer count = 42 directly on the current stack frame.',
        compilerStatus: { ok: true, badge: 'Compiles cleanly' },
        stack: [{ name: 'count: i32', value: '42', state: 'owned' }],
        heap: [],
      },
      {
        lineIndex: 1,
        explanation: 'i32 implements the Copy trait, so copy_count receives an independent bitwise copy on the stack.',
        compilerStatus: { ok: true, badge: 'Compiles cleanly' },
        stack: [
          { name: 'count: i32', value: '42', state: 'owned' },
          { name: 'copy_count: i32', value: '42', state: 'owned' },
        ],
        heap: [],
      },
      {
        lineIndex: 2,
        explanation: 'String allocates UTF-8 bytes on the heap and stores a 24-byte (ptr, len: 6, cap: 6) descriptor on the stack.',
        compilerStatus: { ok: true, badge: 'Compiles cleanly' },
        stack: [
          { name: 'count: i32', value: '42', state: 'owned' },
          { name: 'copy_count: i32', value: '42', state: 'owned' },
          { name: 'name: String', value: 'ptr | len:6 | cap:6', state: 'owned', pointsToHeapId: 'h1' },
        ],
        heap: [{ id: 'h1', label: '0x7f10', data: '"ferrum"', alive: true }],
      },
      {
        lineIndex: 3,
        explanation: 'Explicit .clone() allocates a second independent heap buffer so both name and moved_name remain valid owners.',
        compilerStatus: { ok: true, badge: 'Compiles cleanly' },
        stack: [
          { name: 'count: i32', value: '42', state: 'owned' },
          { name: 'copy_count: i32', value: '42', state: 'owned' },
          { name: 'name: String', value: 'ptr | len:6 | cap:6', state: 'owned', pointsToHeapId: 'h1' },
          { name: 'moved_name: String', value: 'ptr | len:6 | cap:6', state: 'owned', pointsToHeapId: 'h2' },
        ],
        heap: [
          { id: 'h1', label: '0x7f10', data: '"ferrum"', alive: true },
          { id: 'h2', label: '0x8a40', data: '"ferrum"', alive: true },
        ],
      },
      {
        lineIndex: 4,
        explanation: 'All bindings remain valid. At scope end, moved_name and name each drop their own heap buffer once (no double free).',
        compilerStatus: { ok: true, badge: 'Compiles cleanly' },
        stack: [
          { name: 'count: i32', value: '42', state: 'owned' },
          { name: 'copy_count: i32', value: '42', state: 'owned' },
          { name: 'name: String', value: 'ptr | len:6 | cap:6', state: 'owned', pointsToHeapId: 'h1' },
          { name: 'moved_name: String', value: 'ptr | len:6 | cap:6', state: 'owned', pointsToHeapId: 'h2' },
        ],
        heap: [
          { id: 'h1', label: '0x7f10', data: '"ferrum"', alive: true },
          { id: 'h2', label: '0x8a40', data: '"ferrum"', alive: true },
        ],
      },
    ],
    brokenSteps: [
      {
        lineIndex: 0,
        explanation: 'Allocates 4-byte integer count = 42 directly on the stack.',
        compilerStatus: { ok: true, badge: 'Compiles cleanly' },
        stack: [{ name: 'count: i32', value: '42', state: 'owned' }],
        heap: [],
      },
      {
        lineIndex: 1,
        explanation: 'i32 implements Copy, duplicating 42 onto the stack.',
        compilerStatus: { ok: true, badge: 'Compiles cleanly' },
        stack: [
          { name: 'count: i32', value: '42', state: 'owned' },
          { name: 'copy_count: i32', value: '42', state: 'owned' },
        ],
        heap: [],
      },
      {
        lineIndex: 2,
        explanation: 'name owns the heap buffer at 0x7f10.',
        compilerStatus: { ok: true, badge: 'Compiles cleanly' },
        stack: [
          { name: 'count: i32', value: '42', state: 'owned' },
          { name: 'copy_count: i32', value: '42', state: 'owned' },
          { name: 'name: String', value: 'ptr | len:6 | cap:6', state: 'owned', pointsToHeapId: 'h1' },
        ],
        heap: [{ id: 'h1', label: '0x7f10', data: '"ferrum"', alive: true }],
      },
      {
        lineIndex: 3,
        explanation: 'Ownership transfers to moved_name! name is marked uninitialized by the compiler so 0x7f10 has one unique owner.',
        compilerStatus: { ok: true, badge: 'Move recorded' },
        stack: [
          { name: 'count: i32', value: '42', state: 'owned' },
          { name: 'copy_count: i32', value: '42', state: 'owned' },
          { name: 'name: String', value: 'uninitialized (moved)', state: 'moved' },
          { name: 'moved_name: String', value: 'ptr | len:6 | cap:6', state: 'owned', pointsToHeapId: 'h1' },
        ],
        heap: [{ id: 'h1', label: '0x7f10', data: '"ferrum"', alive: true }],
      },
      {
        lineIndex: 4,
        explanation: 'Borrow checker rejects reading name after move (E0382), preventing use-after-free or double-free bugs.',
        compilerStatus: { ok: false, badge: 'Compile Error E0382' },
        stack: [
          { name: 'count: i32', value: '42', state: 'owned' },
          { name: 'copy_count: i32', value: '42', state: 'owned' },
          { name: 'name: String', value: 'E0382: value borrowed after move', state: 'moved' },
          { name: 'moved_name: String', value: 'ptr | len:6 | cap:6', state: 'owned', pointsToHeapId: 'h1' },
        ],
        heap: [{ id: 'h1', label: '0x7f10', data: '"ferrum"', alive: true }],
      },
    ],
  },
  {
    id: 'shared-exclusive-borrows',
    index: '02',
    title: 'Shared vs Exclusive Borrows (NLL)',
    summary: 'See how Non-Lexical Lifetimes allow mutation immediately after the last read of a shared reference.',
    supportsBrokenToggle: true,
    validCode: [
      'let mut items = vec![10, 20];',
      'let r1 = &items;',
      'let r2 = &items;',
      'println!("{} {}", r1.len(), r2.len());',
      'items.push(30);',
    ],
    brokenCode: [
      'let mut items = vec![10, 20];',
      'let r1 = &items;',
      'items.push(30); // Error E0502!',
      'println!("len = {}", r1.len());',
    ],
    validSteps: [
      {
        lineIndex: 0,
        explanation: 'Creates mutable Vec<i32> on the stack pointing to a heap allocation holding [10, 20].',
        compilerStatus: { ok: true, badge: 'Compiles cleanly' },
        stack: [{ name: 'items: Vec<i32>', value: 'ptr | len:2 | cap:2', state: 'owned', pointsToHeapId: 'vec1' }],
        heap: [{ id: 'vec1', label: '0x9020', data: '[10, 20]', alive: true }],
      },
      {
        lineIndex: 1,
        explanation: 'r1 takes an immutable shared borrow (&items). Multiple readers are safe because data cannot mutate.',
        compilerStatus: { ok: true, badge: 'Compiles cleanly' },
        stack: [
          { name: 'items: Vec<i32>', value: 'ptr | len:2 | cap:2', state: 'owned', pointsToHeapId: 'vec1' },
          { name: 'r1: &Vec<i32>', value: '&items (read-only)', state: 'borrowed-shared', pointsToHeapId: 'vec1' },
        ],
        heap: [{ id: 'vec1', label: '0x9020', data: '[10, 20]', alive: true }],
      },
      {
        lineIndex: 2,
        explanation: 'r2 takes a second concurrent shared borrow. Read-only aliasing is always memory-safe.',
        compilerStatus: { ok: true, badge: 'Compiles cleanly' },
        stack: [
          { name: 'items: Vec<i32>', value: 'ptr | len:2 | cap:2', state: 'owned', pointsToHeapId: 'vec1' },
          { name: 'r1: &Vec<i32>', value: '&items (read-only)', state: 'borrowed-shared', pointsToHeapId: 'vec1' },
          { name: 'r2: &Vec<i32>', value: '&items (read-only)', state: 'borrowed-shared', pointsToHeapId: 'vec1' },
        ],
        heap: [{ id: 'vec1', label: '0x9020', data: '[10, 20]', alive: true }],
      },
      {
        lineIndex: 3,
        explanation: 'r1 and r2 are read for the final time. Non-Lexical Lifetimes immediately expire both shared borrows here.',
        compilerStatus: { ok: true, badge: 'Borrows ended (NLL)' },
        stack: [
          { name: 'items: Vec<i32>', value: 'ptr | len:2 | cap:2', state: 'owned', pointsToHeapId: 'vec1' },
          { name: 'r1: &Vec<i32>', value: 'expired after last use', state: 'dropped' },
          { name: 'r2: &Vec<i32>', value: 'expired after last use', state: 'dropped' },
        ],
        heap: [{ id: 'vec1', label: '0x9020', data: '[10, 20]', alive: true }],
      },
      {
        lineIndex: 4,
        explanation: 'items.push(30) safely acquires an exclusive &mut borrow and reallocates the heap buffer to capacity 4.',
        compilerStatus: { ok: true, badge: 'Compiles cleanly' },
        stack: [
          { name: 'items: Vec<i32>', value: 'ptr | len:3 | cap:4', state: 'borrowed-mut', pointsToHeapId: 'vec2' },
        ],
        heap: [{ id: 'vec2', label: '0x9400 (realloc)', data: '[10, 20, 30, _]', alive: true }],
      },
    ],
    brokenSteps: [
      {
        lineIndex: 0,
        explanation: 'Creates mutable Vec<i32> holding [10, 20] at capacity 2.',
        compilerStatus: { ok: true, badge: 'Compiles cleanly' },
        stack: [{ name: 'items: Vec<i32>', value: 'ptr | len:2 | cap:2', state: 'owned', pointsToHeapId: 'vec1' }],
        heap: [{ id: 'vec1', label: '0x9020', data: '[10, 20]', alive: true }],
      },
      {
        lineIndex: 1,
        explanation: 'r1 borrows items immutably. Notice r1 is still needed later on line 4.',
        compilerStatus: { ok: true, badge: 'Shared borrow active' },
        stack: [
          { name: 'items: Vec<i32>', value: 'ptr | len:2 | cap:2', state: 'owned', pointsToHeapId: 'vec1' },
          { name: 'r1: &Vec<i32>', value: '&items (active until line 4)', state: 'borrowed-shared', pointsToHeapId: 'vec1' },
        ],
        heap: [{ id: 'vec1', label: '0x9020', data: '[10, 20]', alive: true }],
      },
      {
        lineIndex: 2,
        explanation: 'Error E0502! Pushing would reallocate 0x9020 and leave r1 dangling. Rust blocks &mut while &items is active.',
        compilerStatus: { ok: false, badge: 'Compile Error E0502' },
        stack: [
          { name: 'items: Vec<i32>', value: 'cannot borrow as mutable', state: 'borrowed-mut', pointsToHeapId: 'vec1' },
          { name: 'r1: &Vec<i32>', value: 'still alive for line 4!', state: 'borrowed-shared', pointsToHeapId: 'vec1' },
        ],
        heap: [{ id: 'vec1', label: '0x9020', data: '[10, 20]', alive: true }],
      },
      {
        lineIndex: 3,
        explanation: 'Because r1 is used here, its borrow region overlapped the push() call on line 3.',
        compilerStatus: { ok: false, badge: 'Compile Error E0502' },
        stack: [
          { name: 'items: Vec<i32>', value: 'blocked by active r1', state: 'owned', pointsToHeapId: 'vec1' },
          { name: 'r1: &Vec<i32>', value: 'used here', state: 'borrowed-shared', pointsToHeapId: 'vec1' },
        ],
        heap: [{ id: 'vec1', label: '0x9020', data: '[10, 20]', alive: true }],
      },
    ],
  },
  {
    id: 'arc-mutex-threads',
    index: '03',
    title: 'Thread Ownership with Arc<Mutex<T>>',
    summary: 'Trace atomic reference counting and short-lived MutexGuard locks shared cleanly across two OS threads.',
    supportsBrokenToggle: false,
    validCode: [
      'let counter = Arc::new(Mutex::new(0_u64));',
      'let c_worker = Arc::clone(&counter);',
      'std::thread::spawn(move || {',
      '    let mut guard = c_worker.lock().unwrap();',
      '    *guard += 1;',
      '}); // guard & c_worker dropped cleanly',
    ],
    validSteps: [
      {
        lineIndex: 0,
        explanation: 'Arc allocates a thread-safe control block (strong=1) + Mutex(0) on the heap.',
        compilerStatus: { ok: true, badge: 'Send + Sync verified' },
        stack: [{ name: 'counter: Arc<Mutex<u64>>', value: 'ptr -> ArcInner', state: 'owned', pointsToHeapId: 'arc1' }],
        heap: [{ id: 'arc1', label: 'ArcInner (0xb010)', data: 'Mutex(0_u64)', refCount: 1, lockState: 'unlocked', alive: true }],
      },
      {
        lineIndex: 1,
        explanation: 'Arc::clone atomically increments strong reference count to 2 without copying the inner Mutex.',
        compilerStatus: { ok: true, badge: 'Atomic fetch_add(1)' },
        stack: [
          { name: 'counter (Main)', value: 'ptr -> ArcInner', state: 'owned', pointsToHeapId: 'arc1' },
          { name: 'c_worker (Main)', value: 'ptr -> ArcInner', state: 'owned', pointsToHeapId: 'arc1' },
        ],
        heap: [{ id: 'arc1', label: 'ArcInner (0xb010)', data: 'Mutex(0_u64)', refCount: 2, lockState: 'unlocked', alive: true }],
      },
      {
        lineIndex: 2,
        explanation: 'move || transfers ownership of c_worker into the spawned worker thread stack.',
        compilerStatus: { ok: true, badge: 'Ownership moved to Thread 2' },
        stack: [
          { name: 'counter (Main)', value: 'ptr -> ArcInner', state: 'owned', pointsToHeapId: 'arc1' },
          { name: 'c_worker (Worker)', value: 'ptr -> ArcInner', state: 'owned', pointsToHeapId: 'arc1' },
        ],
        heap: [{ id: 'arc1', label: 'ArcInner (0xb010)', data: 'Mutex(0_u64)', refCount: 2, lockState: 'unlocked', alive: true }],
      },
      {
        lineIndex: 3,
        explanation: 'Worker acquires the OS mutex, returning a MutexGuard providing exclusive &mut u64 access.',
        compilerStatus: { ok: true, badge: 'Mutex locked by Worker' },
        stack: [
          { name: 'counter (Main)', value: 'ptr -> ArcInner', state: 'owned', pointsToHeapId: 'arc1' },
          { name: 'c_worker (Worker)', value: 'ptr -> ArcInner', state: 'owned', pointsToHeapId: 'arc1' },
          { name: 'guard: MutexGuard<u64>', value: '&mut inner u64', state: 'borrowed-mut', pointsToHeapId: 'arc1' },
        ],
        heap: [{ id: 'arc1', label: 'ArcInner (0xb010)', data: 'Mutex(0_u64)', refCount: 2, lockState: 'locked-thread-2', alive: true }],
      },
      {
        lineIndex: 4,
        explanation: 'Dereferences MutexGuard (DerefMut) to increment the protected u64 from 0 to 1 safely.',
        compilerStatus: { ok: true, badge: 'Exclusive mutation' },
        stack: [
          { name: 'counter (Main)', value: 'ptr -> ArcInner', state: 'owned', pointsToHeapId: 'arc1' },
          { name: 'c_worker (Worker)', value: 'ptr -> ArcInner', state: 'owned', pointsToHeapId: 'arc1' },
          { name: 'guard: MutexGuard<u64>', value: '&mut inner = 1', state: 'borrowed-mut', pointsToHeapId: 'arc1' },
        ],
        heap: [{ id: 'arc1', label: 'ArcInner (0xb010)', data: 'Mutex(1_u64)', refCount: 2, lockState: 'locked-thread-2', alive: true }],
      },
      {
        lineIndex: 5,
        explanation: 'RAII Drop unlocks the mutex automatically and decrements Arc strong count back to 1. Main still owns the data.',
        compilerStatus: { ok: true, badge: 'RAII unlock & drop' },
        stack: [
          { name: 'counter (Main)', value: 'ptr -> ArcInner', state: 'owned', pointsToHeapId: 'arc1' },
        ],
        heap: [{ id: 'arc1', label: 'ArcInner (0xb010)', data: 'Mutex(1_u64)', refCount: 1, lockState: 'unlocked', alive: true }],
      },
    ],
  },
];
