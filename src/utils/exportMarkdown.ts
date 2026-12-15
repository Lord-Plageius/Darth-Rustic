import { RUST_BOOK_CHAPTERS } from '../data/rustBookData';
import { BEGINNER_EXERCISES } from '../data/portfolioData';
import { ROADMAP_PHASES, RoadmapTopic } from '../data/roadmapData';
import { RUST_FLASHCARDS } from '../data/flashcardsData';
import { FocusTrack, UserLearningState } from '../context/LearningPathContext';

export interface MarkdownExportOptions {
  learnerName: string;
  learnerEmail?: string | null;
  focusTrackLabel: string;
  focusTrack: FocusTrack;
  learning: UserLearningState;
  allTopics: RoadmapTopic[];
  watchedLectureIds: string[];
  completedExerciseIds: string[];
  masteredFlashcardIds: string[];
  includeUncompleted: boolean;
}

const LECTURE_LABELS: Record<string, string> = {
  'lec-01': 'Lecture 1',
  'lec-02': 'Lecture 2',
  'lec-03': 'Lecture 3',
  'lec-04': 'Lecture 4',
  'lec-05': 'Lecture 5',
  'lec-06': 'Lecture 6',
  'lec-07': 'Lecture 7',
  'lec-08': 'Lecture 8',
  'lec-09': 'Lecture 9',
  'lec-10': 'Lecture 10',
  'lec-11': 'Lecture 11',
  'lec-12': 'Lecture 12',
};

function sanitizeBlockquote(text: string): string {
  return text
    .trim()
    .split(/\r?\n/)
    .map((line) => `> ${line}`)
    .join('\n');
}

export function buildStudyMarkdown(opts: MarkdownExportOptions): string {
  const {
    learnerName,
    learnerEmail,
    focusTrackLabel,
    learning,
    allTopics,
    watchedLectureIds,
    completedExerciseIds,
    masteredFlashcardIds,
    includeUncompleted,
  } = opts;

  const completedTopicSet = new Set(learning.completedTopicIds);
  const readChapterSet = new Set(learning.readChapters);
  const watchedSet = new Set(watchedLectureIds);
  const exerciseSet = new Set(completedExerciseIds);

  const completedTopics = allTopics.filter((t) => completedTopicSet.has(t.id));
  const completedHours = completedTopics.reduce((sum, t) => sum + t.hours, 0);
  const totalHours = allTopics.reduce((sum, t) => sum + t.hours, 0);
  const roadmapPct =
    allTopics.length > 0
      ? Math.round((completedTopics.length / allTopics.length) * 100)
      : 0;

  const today = new Date().toISOString().slice(0, 10);
  const lines: string[] = [];

  lines.push('# Darth Rustic — Personal Study Progress & Notes');
  lines.push('');
  lines.push(`- **Learner:** ${learnerName}${learnerEmail ? ` (${learnerEmail})` : ''}`);
  lines.push(`- **Focus Track:** ${focusTrackLabel}`);
  lines.push(`- **Exported:** ${today}`);
  lines.push('');
  lines.push('## Summary');
  lines.push('');
  lines.push(
    `- **Roadmap Modules:** ${completedTopics.length} / ${allTopics.length} (${roadmapPct}%) · ${completedHours} / ${totalHours} hrs`
  );
  lines.push(
    `- **Rust Book Chapters:** ${readChapterSet.size} / ${RUST_BOOK_CHAPTERS.length} read`
  );
  lines.push(`- **Video Lectures:** ${watchedSet.size} / 12 watched`);
  lines.push(
    `- **Beginner Exercises:** ${exerciseSet.size} / ${BEGINNER_EXERCISES.length} completed`
  );
  lines.push(
    `- **Flashcards Mastered:** ${masteredFlashcardIds.length} / ${RUST_FLASHCARDS.length}`
  );
  lines.push('');

  // Personal Roadmap Checklist & Study Notes
  lines.push('## Roadmap Checklist & Study Notes');
  lines.push('');

  let renderedAnyRoadmapItem = false;

  for (const phase of ROADMAP_PHASES) {
    const phaseTopics = allTopics.filter((t) => t.phaseId === phase.id);
    const filteredTopics = includeUncompleted
      ? phaseTopics
      : phaseTopics.filter(
          (t) => completedTopicSet.has(t.id) || Boolean(learning.notes[t.id]?.trim())
        );

    if (filteredTopics.length === 0) continue;
    renderedAnyRoadmapItem = true;

    const doneInPhase = phaseTopics.filter((t) => completedTopicSet.has(t.id)).length;
    lines.push(`### ${phase.index}. ${phase.title} (${doneInPhase}/${phaseTopics.length})`);
    lines.push('');

    for (const topic of filteredTopics) {
      const isDone = completedTopicSet.has(topic.id);
      const confidence = learning.confidence[topic.id] || 'learning';
      const customBadge = topic.isCustom ? ' *(Custom Milestone)*' : '';
      const statusLabel = isDone ? 'completed' : confidence;
      lines.push(
        `- [${isDone ? 'x' : ' '}] **${topic.code} ${topic.title}** (${topic.hours}h · ${statusLabel})${customBadge}`
      );

      const noteText = learning.notes[topic.id]?.trim();
      if (noteText) {
        lines.push('');
        lines.push(`  > **Study Note:**`);
        lines.push(
          sanitizeBlockquote(noteText)
            .split('\n')
            .map((l) => `  ${l}`)
            .join('\n')
        );
        lines.push('');
      }
    }
    lines.push('');
  }

  if (!renderedAnyRoadmapItem) {
    lines.push(
      '_No completed roadmap modules or personal notes yet. Switch on "Include uncompleted items" to export the full checklist._'
    );
    lines.push('');
  }

  // Standalone Personal Notes index for quick scanning
  const notedTopics = allTopics.filter((t) => Boolean(learning.notes[t.id]?.trim()));
  if (notedTopics.length > 0) {
    lines.push('## Study Notes Quick Index');
    lines.push('');
    for (const topic of notedTopics) {
      lines.push(`### ${topic.code} ${topic.title}`);
      lines.push('');
      lines.push(learning.notes[topic.id].trim());
      lines.push('');
    }
  }

  // Rust Book Chapters
  const chaptersToShow = includeUncompleted
    ? RUST_BOOK_CHAPTERS
    : RUST_BOOK_CHAPTERS.filter(
        (ch) =>
          readChapterSet.has(ch.number) ||
          typeof learning.quizAnswers[String(ch.number)] === 'number'
      );

  lines.push('## The Rust Book Progress (Chapters 1–21)');
  lines.push('');
  if (chaptersToShow.length === 0) {
    lines.push('_No book chapters marked read yet._');
  } else {
    for (const ch of chaptersToShow) {
      const isRead = readChapterSet.has(ch.number);
      const quizAns = learning.quizAnswers[String(ch.number)];
      const quizSuffix =
        typeof quizAns === 'number'
          ? quizAns === ch.quiz.correctIndex
            ? ' · Quiz: Correct'
            : ' · Quiz: Answered'
          : '';
      lines.push(
        `- [${isRead ? 'x' : ' '}] Chapter ${ch.number}: ${ch.title}${quizSuffix}`
      );
    }
  }
  lines.push('');

  // Video Lectures & Exercises
  const lecturesEntries = Object.entries(LECTURE_LABELS);
  const lecturesToShow = includeUncompleted
    ? lecturesEntries
    : lecturesEntries.filter(([id]) => watchedSet.has(id));

  lines.push('## Video Lectures (1–12)');
  lines.push('');
  if (lecturesToShow.length === 0) {
    lines.push('_No video lectures marked watched yet._');
  } else {
    for (const [id, label] of lecturesToShow) {
      lines.push(`- [${watchedSet.has(id) ? 'x' : ' '}] ${label}`);
    }
  }
  lines.push('');

  const exercisesToShow = includeUncompleted
    ? BEGINNER_EXERCISES
    : BEGINNER_EXERCISES.filter((ex) => exerciseSet.has(ex.id));

  lines.push('## Beginner Practice Exercises');
  lines.push('');
  if (exercisesToShow.length === 0) {
    lines.push('_No practice exercises marked complete yet._');
  } else {
    for (const ex of exercisesToShow) {
      const track = ex.source === 'video' ? 'Video Track' : 'Book Track';
      lines.push(
        `- [${exerciseSet.has(ex.id) ? 'x' : ' '}] **${ex.title}** (${track} · ${ex.sourceLabel})`
      );
    }
  }
  lines.push('');

  return lines.join('\n').trim() + '\n';
}
