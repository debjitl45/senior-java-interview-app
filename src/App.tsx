import React, { useCallback, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { AppProvider } from './context/AppContext';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { Library } from './components/Library';
import { DefectAnalyzer } from './components/DefectAnalyzer';
import { Simulator } from './components/Simulator';
import { AnanyaMock } from './components/ananya/AnanyaMock';
import { Companies } from './components/Companies';
import { DsaSheets } from './components/DsaSheets';
import { Flashcards } from './components/Flashcards';
import { ComplianceInfo } from './components/ComplianceInfo';
import { InterviewRPG } from './game/InterviewRPG';
import { MainMenu } from './components/menu/MainMenu';
import { Intro } from './components/intro/Intro';

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedTrack, setSelectedTrack] = useState<string | null>(null);
  const [selectedCompany, setSelectedCompany] = useState<string | null>(null);
  /** The company whose study plan is open, or null for the list of companies. */
  const [companyPage, setCompanyPage] = useState<string | null>(null);
  /** A mock interview with Ananya, on top of Training while it runs. */
  const [ananya, setAnanya] = useState<{ company?: string } | null>(null);
  const [gameOpen, setGameOpen] = useState(false);
  // The app opens on the main menu: Campaign (the game) or Training (the study app).
  const [onMenu, setOnMenu] = useState(true);
  // The loading screen plays once per launch, over the menu.
  const [loading, setLoading] = useState<'playing' | 'leaving' | 'done'>('playing');
  const leaveLoading = useCallback(() => setLoading('leaving'), []);
  const doneLoading = useCallback(() => setLoading('done'), []);

  const goTo = (tab: string) => {
    if (tab === 'companies') setCompanyPage(null);
    setActiveTab(tab);
  };

  const enterTraining = (tab?: string) => {
    if (tab === 'ananya') {
      setActiveTab('interview');
      setAnanya({});
    } else if (tab) goTo(tab);
    setOnMenu(false);
  };

  /** Opens the library on one domain, track or company, or on everything. */
  const openLibrary = (by: { category?: string; track?: string; company?: string } = {}) => {
    setSelectedCategory(by.category ?? null);
    setSelectedTrack(by.track ?? null);
    setSelectedCompany(by.company ?? null);
    setActiveTab('library');
  };

  const openCompany = (id: string | null) => {
    setCompanyPage(id);
    setActiveTab('companies');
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
            selectedCompany={selectedCompany}
            setSelectedCompany={setSelectedCompany}
            onCompanyPage={openCompany}
          />
        );
      case 'companies':
        return (
          <Companies
            company={companyPage}
            onCompany={openCompany}
            onLibrary={(company) => openLibrary({ company })}
            onAnanya={(company) => setAnanya({ company })}
            onSheets={() => goTo('dsa')}
          />
        );
      case 'dsa':
        return <DsaSheets onCompany={openCompany} onTrees={() => openLibrary({ category: 'cs' })} />;
      case 'defects':
        return <DefectAnalyzer />;
      case 'interview':
        return <Simulator onAnanya={() => setAnanya({})} />;
      case 'flashcards':
        return <Flashcards />;
      case 'info':
        return <ComplianceInfo />;
      case 'dashboard':
      default:
        return (
          <Dashboard
            setActiveTab={goTo}
            onLibrary={openLibrary}
            onCompany={openCompany}
            onAnanya={() => setAnanya({})}
            onStartGame={() => setGameOpen(true)}
          />
        );
    }
  };

  return (
    <>
      {/* The menu and the game are full-screen layers; the app underneath stays mounted but inert. */}
      <div className="h-full" inert={gameOpen || onMenu || !!ananya}>
        <Layout activeTab={activeTab} setActiveTab={goTo} onMainMenu={() => setOnMenu(true)}>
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
      {ananya && (
        <div className="rpg">
          <AnanyaMock company={ananya.company} onLeave={() => setAnanya(null)} />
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
