/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LearningPathProvider } from './context/LearningPathContext';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProjectsSection } from './components/ProjectsSection';
import { RustBookSection } from './components/RustBookSection';
import { VideoLessonsSection } from './components/VideoLessonsSection';
import { RoadmapSection } from './components/RoadmapSection';
import { OwnershipLabSection } from './components/OwnershipLabSection';
import { NotesAndFooterSection } from './components/NotesAndFooterSection';
import { ExerciseSource } from './data/portfolioData';

export default function App() {
  const [contactOpen, setContactOpen] = useState(false);
  const [exerciseSource, setExerciseSource] = useState<ExerciseSource>('all');
  const [activeChapterNum, setActiveChapterNum] = useState<number>(1);
  const [activeLectureId, setActiveLectureId] = useState<string>('lec-01');

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleJumpToChapter = (chapterNum: number) => {
    setActiveChapterNum(chapterNum);
    scrollToSection('book');
  };

  const handleJumpToLecture = (lectureId: string) => {
    setActiveLectureId(lectureId);
    scrollToSection('videos');
  };

  const handleJumpToExercises = (source: ExerciseSource) => {
    setExerciseSource(source);
    scrollToSection('exercises');
  };

  return (
    <ErrorBoundary>
      <LearningPathProvider>
        <div className="min-h-screen flex flex-col bg-[#F4F6FA] text-slate-900">
          <Header />
          <main className="flex-1">
            <HeroSection onSelectExerciseTrack={handleJumpToExercises} />
            <ProjectsSection
              activeSource={exerciseSource}
              onChangeSource={setExerciseSource}
              onJumpToChapter={handleJumpToChapter}
              onJumpToLecture={handleJumpToLecture}
            />
            <RustBookSection
              activeChapterNum={activeChapterNum}
              onSelectChapterNum={setActiveChapterNum}
              onJumpToBookExercises={() => handleJumpToExercises('book')}
            />
            <VideoLessonsSection
              activeLectureId={activeLectureId}
              onSelectLectureId={setActiveLectureId}
              onJumpToVideoExercises={() => handleJumpToExercises('video')}
            />
            <RoadmapSection />
            <OwnershipLabSection />
            <NotesAndFooterSection
              contactOpen={contactOpen}
              onOpenContact={() => setContactOpen(true)}
              onCloseContact={() => setContactOpen(false)}
            />
          </main>
        </div>
      </LearningPathProvider>
    </ErrorBoundary>
  );
}
