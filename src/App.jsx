import { useState } from 'react';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import Analysis from './pages/Analysis.jsx';
import History from './pages/History.jsx';
import { useAnalysisHistory } from './hooks/useLocalStorage.js';

export default function App() {
  const [activePage, setActivePage] = useState('home'); // 'home' | 'analysis' | 'history'
  const [activeAnalysis, setActiveAnalysis] = useState(null);
  const [sampleSessionKey, setSampleSessionKey] = useState(0);
  const [useSampleOnMount, setUseSampleOnMount] = useState(false);

  const {
    history,
    saveAnalysis,
    deleteAnalysis,
    clearHistory,
    storageWarning,
  } = useAnalysisHistory();

  const handleNavigate = (page, scrollTargetId = null) => {
    setActivePage(page);
    if (page !== 'analysis') {
      setActiveAnalysis(null);
    }

    if (scrollTargetId) {
      setTimeout(() => {
        const el = document.getElementById(scrollTargetId);
        el?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleStartAnalysis = () => {
    setActiveAnalysis(null);
    setUseSampleOnMount(false);
    setSampleSessionKey((prev) => prev + 1);
    setActivePage('analysis');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadSample = () => {
    setActiveAnalysis(null);
    setUseSampleOnMount(true);
    setSampleSessionKey((prev) => prev + 1);
    setActivePage('analysis');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAnalysisComplete = (record) => {
    const saved = saveAnalysis(record) || record;
    setActiveAnalysis(saved);
    setActivePage('analysis');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewHistoryRecord = (record) => {
    setActiveAnalysis(record);
    setActivePage('analysis');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar
        activePage={activeAnalysis ? 'results' : activePage}
        onNavigate={handleNavigate}
        historyCount={history.length}
      />

      {activePage === 'home' && (
        <Home
          onStartAnalysis={handleStartAnalysis}
          onLoadSample={handleLoadSample}
        />
      )}

      {activePage === 'analysis' && (
        <Analysis
          key={sampleSessionKey}
          activeAnalysis={activeAnalysis}
          onAnalysisComplete={handleAnalysisComplete}
          onClearActiveAnalysis={() => setActiveAnalysis(null)}
          initialUseSample={useSampleOnMount}
          storageWarning={storageWarning}
        />
      )}

      {activePage === 'history' && (
        <History
          history={history}
          onViewAnalysis={handleViewHistoryRecord}
          onDeleteAnalysis={deleteAnalysis}
          onClearHistory={clearHistory}
          onStartNew={handleStartAnalysis}
          storageWarning={storageWarning}
        />
      )}

      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
