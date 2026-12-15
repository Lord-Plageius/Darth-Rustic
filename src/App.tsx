/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LearningPathProvider } from './context/LearningPathContext';
import { AppTab, Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProjectsSection } from './components/ProjectsSection';
import { RustBookSection } from './components/RustBookSection';
import { QuizSection } from './components/QuizSection';
import { SandboxSection } from './components/SandboxSection';
import { VideoLessonsSection } from './components/VideoLessonsSection';
import { RoadmapSection } from './components/RoadmapSection';
import { OwnershipLabSection } from './components/OwnershipLabSection';
import { FlashcardsSection } from './components/FlashcardsSection';
import { NotesSection, SiteFooter } from './components/NotesAndFooterSection';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [contactOpen, setContactOpen] = useState(false);

  const handleSelectTab = (tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <ErrorBoundary>
      <LearningPathProvider>
        <div className="min-h-screen flex flex-col bg-[#F4F6FA] text-slate-900">
          <Header activeTab={activeTab} onSelectTab={handleSelectTab} />
          <main className="flex-1 flex flex-col">
            {activeTab === 'home' && <HeroSection />}
            {activeTab === 'exercises' && <ProjectsSection />}
            {activeTab === 'book' && <RustBookSection />}
            {activeTab === 'quiz' && <QuizSection />}
            {activeTab === 'sandbox' && <SandboxSection />}
            {activeTab === 'videos' && <VideoLessonsSection />}
            {activeTab === 'roadmap' && <RoadmapSection />}
            {activeTab === 'concepts' && <OwnershipLabSection />}
            {activeTab === 'flashcards' && <FlashcardsSection />}
            {activeTab === 'notes' && <NotesSection />}
          </main>
          <SiteFooter
            contactOpen={contactOpen}
            onOpenContact={() => setContactOpen(true)}
            onCloseContact={() => setContactOpen(false)}
          />
        </div>
      </LearningPathProvider>
    </ErrorBoundary>
  );
}
