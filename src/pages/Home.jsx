import HeroSection from '../components/HeroSection.jsx';

export default function Home({ onStartAnalysis, onLoadSample }) {
  return (
    <main className="flex-1">
      <HeroSection
        onStartAnalysis={onStartAnalysis}
        onLoadSample={onLoadSample}
      />
    </main>
  );
}
