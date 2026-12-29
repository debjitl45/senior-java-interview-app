import React, { useCallback, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { AppProvider } from './context/AppContext';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { Library } from './components/Library';
import { DefectAnalyzer } from './components/DefectAnalyzer';
import { Simulator } from './components/Simulator';
import { Flashcards } from './components/Flashcards';
import { ComplianceInfo } from './components/ComplianceInfo';
import { InterviewRPG } from './game/InterviewRPG';
import { MainMenu } from './components/menu/MainMenu';
import { Intro } from './components/intro/Intro';

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedTrack, setSelectedTrack] = useState<string | null>(null);
  const [gameOpen, setGameOpen] = useState(false);
  // The app opens on the main menu: Campaign (the game) or Training (the study app).
  const [onMenu, setOnMenu] = useState(true);
  // The loading screen plays once per launch, over the menu.
  const [loading, setLoading] = useState<'playing' | 'leaving' | 'done'>('playing');
  const leaveLoading = useCallback(() => setLoading('leaving'), []);
  const doneLoading = useCallback(() => setLoading('done'), []);

  const enterTraining = (tab?: string) => {
    if (tab) setActiveTab(tab);
    setOnMenu(false);
  };

  const content = () => {
    switch (activeTab) {
      case 'library':
        return (
          <Library
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            selectedTrack={selectedTrack}
            setSelectedTrack={setSelectedTrack}
          />
        );
      case 'defects':
        return <DefectAnalyzer />;
      case 'interview':
        return <Simulator />;
      case 'flashcards':
        return <Flashcards />;
      case 'info':
        return <ComplianceInfo />;
      case 'dashboard':
      default:
        return (
          <Dashboard
            setActiveTab={setActiveTab}
            setSelectedCategory={setSelectedCategory}
            setSelectedTrack={setSelectedTrack}
            onStartGame={() => setGameOpen(true)}
          />
        );
    }
  };

  return (
    <>
      {/* The menu and the game are full-screen layers; the app underneath stays mounted but inert. */}
      <div className="h-full" inert={gameOpen || onMenu}>
        <Layout activeTab={activeTab} setActiveTab={setActiveTab} onMainMenu={() => setOnMenu(true)}>
          {content()}
        </Layout>
      </div>
      {/* The menu stays under the game, so leaving the game lands back on it. */}
      {onMenu && (
        /* Mounted from the start so its pictures are ready, but not drawn until the loading screen fades. */
        <div inert={loading !== 'done'} style={{ visibility: loading === 'playing' ? 'hidden' : undefined }}>
          <MainMenu active={!gameOpen && loading === 'done'} onCampaign={() => setGameOpen(true)} onTraining={enterTraining} />
        </div>
      )}
      <AnimatePresence>{gameOpen && <InterviewRPG onExit={() => setGameOpen(false)} />}</AnimatePresence>
      {loading !== 'done' && <Intro onLeave={leaveLoading} onDone={doneLoading} />}
    </>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
