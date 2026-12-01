import HistorySection from '../components/HistorySection.jsx';

export default function History({
  history,
  onViewAnalysis,
  onDeleteAnalysis,
  onClearHistory,
  onStartNew,
  storageWarning,
}) {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <HistorySection
        history={history}
        onViewAnalysis={onViewAnalysis}
        onDeleteAnalysis={onDeleteAnalysis}
        onClearHistory={onClearHistory}
        onStartNew={onStartNew}
        storageWarning={storageWarning}
      />
    </main>
  );
}
