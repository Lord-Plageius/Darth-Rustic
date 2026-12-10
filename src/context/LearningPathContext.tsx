import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import { ConfidenceLevel, ROADMAP_PHASES, RoadmapTopic } from '../data/roadmapData';

export type FocusTrack =
  | 'embedded-instrumentation'
  | 'systems-core'
  | 'async-networking'
  | 'full-curriculum';

export interface UserLearningState {
  focusTrack: FocusTrack;
  readChapters: number[];
  quizAnswers: Record<string, number>;
  completedTopicIds: string[];
  confidence: Record<string, ConfidenceLevel>;
  notes: Record<string, string>;
  customTopics: RoadmapTopic[];
}

const EMPTY_LEARNING_STATE: UserLearningState = {
  focusTrack: 'embedded-instrumentation',
  readChapters: [],
  quizAnswers: {},
  completedTopicIds: [],
  confidence: {},
  notes: {},
  customTopics: [],
};

interface LearningPathContextValue {
  authReady: boolean;
  user: User | null;
  profileLoading: boolean;
  authError: string | null;
  learning: UserLearningState;
  signIn: () => Promise<void>;
  signOutUser: () => Promise<void>;
  setFocusTrack: (track: FocusTrack) => Promise<void>;
  toggleChapterRead: (chapterNum: number) => Promise<void>;
  answerChapterQuiz: (chapterNum: number, optionIdx: number) => Promise<void>;
  toggleTopicCompleted: (topicId: string) => Promise<void>;
  setTopicConfidence: (topicId: string, level: ConfidenceLevel) => Promise<void>;
  setTopicNoteDraft: (topicId: string, note: string) => void;
  flushTopicNote: (topicId: string, note: string) => Promise<void>;
  addCustomMilestone: (input: {
    title: string;
    phaseId: string;
    hours: number;
    drill: string;
  }) => Promise<string | null>;
  deleteCustomMilestone: (milestoneId: string) => Promise<void>;
  resetPersonalProgress: () => Promise<void>;
}

const LearningPathContext = createContext<LearningPathContextValue | null>(null);

export function LearningPathProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [learning, setLearning] = useState<UserLearningState>(EMPTY_LEARNING_STATE);

  const noteTimersRef = useRef<Record<string, number>>({});
  const learningRef = useRef<UserLearningState>(EMPTY_LEARNING_STATE);
  learningRef.current = learning;

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (!firebaseUser) {
        setLearning(EMPTY_LEARNING_STATE);
        setProfileLoading(false);
      }
    });
    return unsubscribe;
  }, []);

  // Load or initialize the individual user's private profile + listen to their custom milestones
  useEffect(() => {
    if (!authReady || !user) return;
    let cancelled = false;
    let unsubscribeMilestones: (() => void) | undefined;

    const uid = user.uid;
    const profilePath = `users/${uid}`;
    const milestonesPath = `users/${uid}/customMilestones`;

    async function initUserLearningProfile() {
      setProfileLoading(true);
      setAuthError(null);
      try {
        const userRef = doc(db, 'users', uid);
        const snap = await getDoc(userRef);

        if (!snap.exists()) {
          const safeDisplayName = (user!.displayName || 'Learner').trim().slice(0, 80) || 'Learner';
          const safeEmail = (user!.email || 'learner@example.com').trim().slice(0, 120);
          await setDoc(userRef, {
            uid,
            displayName: safeDisplayName,
            email: safeEmail,
            focusTrack: 'embedded-instrumentation',
            readChapters: [],
            quizAnswers: {},
            completedTopicIds: [],
            confidence: {},
            notes: {},
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          if (!cancelled) {
            setLearning(EMPTY_LEARNING_STATE);
          }
        } else {
          const data = snap.data();
          if (!cancelled) {
            setLearning((prev) => ({
              ...prev,
              focusTrack:
                data.focusTrack === 'embedded-instrumentation' ||
                data.focusTrack === 'systems-core' ||
                data.focusTrack === 'async-networking' ||
                data.focusTrack === 'full-curriculum'
                  ? data.focusTrack
                  : 'embedded-instrumentation',
              readChapters: Array.isArray(data.readChapters) ? data.readChapters : [],
              quizAnswers:
                data.quizAnswers && typeof data.quizAnswers === 'object'
                  ? (data.quizAnswers as Record<string, number>)
                  : {},
              completedTopicIds: Array.isArray(data.completedTopicIds)
                ? data.completedTopicIds
                : [],
              confidence:
                data.confidence && typeof data.confidence === 'object'
                  ? (data.confidence as Record<string, ConfidenceLevel>)
                  : {},
              notes:
                data.notes && typeof data.notes === 'object'
                  ? (data.notes as Record<string, string>)
                  : {},
            }));
          }
        }

        const milestonesQuery = query(
          collection(db, 'users', uid, 'customMilestones'),
          where('ownerId', '==', uid),
          limit(50)
        );

        unsubscribeMilestones = onSnapshot(
          milestonesQuery,
          (snapshot) => {
            const loaded: RoadmapTopic[] = snapshot.docs.map((docSnap) => {
              const m = docSnap.data();
              const phaseIndex =
                ROADMAP_PHASES.findIndex((p) => p.id === m.phaseId) + 1 || 1;
              return {
                id: docSnap.id,
                phaseId: String(m.phaseId || 'phase-1'),
                code: `${phaseIndex}.+`,
                title: String(m.title || 'Custom Milestone'),
                hours: typeof m.hours === 'number' ? m.hours : 4,
                concepts: ['Personal milestone'],
                objective:
                  String(m.drill || '').trim() ||
                  'Personal study milestone added to your individual path.',
                productionWhy: 'Tailored to your individual Rust & microprocessor coursework.',
                resource: 'Self-directed study',
                practiceDrill:
                  String(m.drill || '').trim() ||
                  'Implement and verify a minimal Rust crate covering this topic.',
                codeSnippet: `// Custom milestone: ${String(m.title || '')}\nfn main() {\n    println!("Milestone verified");\n}`,
                isCustom: true,
              };
            });
            setLearning((prev) => ({ ...prev, customTopics: loaded }));
          },
          (error) => {
            handleFirestoreError(error, OperationType.LIST, milestonesPath);
          }
        );
      } catch (error) {
        if (!cancelled) {
          setAuthError('Unable to load your personal learning path.');
        }
        handleFirestoreError(error, OperationType.GET, profilePath);
      } finally {
        if (!cancelled) {
          setProfileLoading(false);
        }
      }
    }

    void initUserLearningProfile();

    return () => {
      cancelled = true;
      if (unsubscribeMilestones) unsubscribeMilestones();
    };
  }, [authReady, user]);

  const signIn = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'Sign-in was cancelled or failed.';
      setAuthError(msg);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
  }, []);

  const setFocusTrack = useCallback(
    async (track: FocusTrack) => {
      if (!user) return;
      setLearning((prev) => ({ ...prev, focusTrack: track }));
      const path = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          focusTrack: track,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user]
  );

  const toggleChapterRead = useCallback(
    async (chapterNum: number) => {
      if (!user) return;
      const prev = learningRef.current.readChapters;
      const exists = prev.includes(chapterNum);
      const next = exists
        ? prev.filter((n) => n !== chapterNum)
        : [...prev, chapterNum].slice(0, 21);

      setLearning((state) => ({ ...state, readChapters: next }));
      const path = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          readChapters: next,
          quizAnswers: learningRef.current.quizAnswers,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user]
  );

  const answerChapterQuiz = useCallback(
    async (chapterNum: number, optionIdx: number) => {
      if (!user) return;
      const nextQuizAnswers = {
        ...learningRef.current.quizAnswers,
        [String(chapterNum)]: optionIdx,
      };
      setLearning((state) => ({ ...state, quizAnswers: nextQuizAnswers }));
      const path = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          readChapters: learningRef.current.readChapters,
          quizAnswers: nextQuizAnswers,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user]
  );

  const toggleTopicCompleted = useCallback(
    async (topicId: string) => {
      if (!user) return;
      const current = learningRef.current;
      const exists = current.completedTopicIds.includes(topicId);
      const nextCompleted = exists
        ? current.completedTopicIds.filter((id) => id !== topicId)
        : [...current.completedTopicIds, topicId].slice(0, 60);

      const nextConfidence = { ...current.confidence };
      if (!exists && !nextConfidence[topicId]) {
        nextConfidence[topicId] = 'practiced';
      }

      setLearning((state) => ({
        ...state,
        completedTopicIds: nextCompleted,
        confidence: nextConfidence,
      }));

      const path = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          completedTopicIds: nextCompleted,
          confidence: nextConfidence,
          notes: current.notes,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user]
  );

  const setTopicConfidence = useCallback(
    async (topicId: string, level: ConfidenceLevel) => {
      if (!user) return;
      const current = learningRef.current;
      const nextConfidence = { ...current.confidence, [topicId]: level };
      setLearning((state) => ({ ...state, confidence: nextConfidence }));

      const path = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          completedTopicIds: current.completedTopicIds,
          confidence: nextConfidence,
          notes: current.notes,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user]
  );

  const flushTopicNote = useCallback(
    async (topicId: string, note: string) => {
      if (!user) return;
      if (noteTimersRef.current[topicId]) {
        window.clearTimeout(noteTimersRef.current[topicId]);
        delete noteTimersRef.current[topicId];
      }
      const trimmedNote = note.slice(0, 1500);
      const current = learningRef.current;
      const nextNotes = { ...current.notes, [topicId]: trimmedNote };
      const path = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          completedTopicIds: current.completedTopicIds,
          confidence: current.confidence,
          notes: nextNotes,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user]
  );

  const setTopicNoteDraft = useCallback(
    (topicId: string, note: string) => {
      const clamped = note.slice(0, 1500);
      setLearning((state) => ({
        ...state,
        notes: { ...state.notes, [topicId]: clamped },
      }));

      if (!user) return;
      if (noteTimersRef.current[topicId]) {
        window.clearTimeout(noteTimersRef.current[topicId]);
      }
      noteTimersRef.current[topicId] = window.setTimeout(() => {
        void flushTopicNote(topicId, clamped);
      }, 1200);
    },
    [user, flushTopicNote]
  );

  const addCustomMilestone = useCallback(
    async (input: {
      title: string;
      phaseId: string;
      hours: number;
      drill: string;
    }) => {
      if (!user) return null;
      const milestoneId = `m_${Date.now()}`;
      const path = `users/${user.uid}/customMilestones/${milestoneId}`;
      try {
        await setDoc(doc(db, 'users', user.uid, 'customMilestones', milestoneId), {
          id: milestoneId,
          ownerId: user.uid,
          phaseId: input.phaseId,
          title: input.title.trim().slice(0, 120),
          hours: Math.max(1, Math.min(40, Math.round(input.hours))),
          drill: input.drill.trim().slice(0, 400),
          createdAt: serverTimestamp(),
        });
        return milestoneId;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [user]
  );

  const deleteCustomMilestone = useCallback(
    async (milestoneId: string) => {
      if (!user) return;
      const path = `users/${user.uid}/customMilestones/${milestoneId}`;
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'customMilestones', milestoneId));
        if (learningRef.current.completedTopicIds.includes(milestoneId)) {
          const nextCompleted = learningRef.current.completedTopicIds.filter(
            (id) => id !== milestoneId
          );
          await updateDoc(doc(db, 'users', user.uid), {
            completedTopicIds: nextCompleted,
            confidence: learningRef.current.confidence,
            notes: learningRef.current.notes,
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [user]
  );

  const resetPersonalProgress = useCallback(async () => {
    if (!user) return;
    const customList = learningRef.current.customTopics;
    setLearning((prev) => ({
      ...EMPTY_LEARNING_STATE,
      focusTrack: prev.focusTrack,
    }));

    const userPath = `users/${user.uid}`;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        readChapters: [],
        quizAnswers: {},
        completedTopicIds: [],
        confidence: {},
        notes: {},
        updatedAt: serverTimestamp(),
      });
      for (const m of customList) {
        await deleteDoc(doc(db, 'users', user.uid, 'customMilestones', m.id));
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, userPath);
    }
  }, [user]);

  return (
    <LearningPathContext.Provider
      value={{
        authReady,
        user,
        profileLoading,
        authError,
        learning,
        signIn,
        signOutUser,
        setFocusTrack,
        toggleChapterRead,
        answerChapterQuiz,
        toggleTopicCompleted,
        setTopicConfidence,
        setTopicNoteDraft,
        flushTopicNote,
        addCustomMilestone,
        deleteCustomMilestone,
        resetPersonalProgress,
      }}
    >
      {children}
    </LearningPathContext.Provider>
  );
}

export function useLearningPath() {
  const ctx = useContext(LearningPathContext);
  if (!ctx) {
    throw new Error('useLearningPath must be used inside LearningPathProvider');
  }
  return ctx;
}
