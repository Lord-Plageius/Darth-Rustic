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

export default function App() {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <ErrorBoundary>
      <LearningPathProvider>
        <div className="min-h-screen flex flex-col bg-[#F4F6FA] text-slate-900">
          <Header />
          <main className="flex-1">
            <HeroSection />
            <ProjectsSection />
            <RustBookSection />
            <VideoLessonsSection />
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
