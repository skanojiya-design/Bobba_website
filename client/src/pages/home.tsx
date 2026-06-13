import HeroSection from '../components/hero-section';
import ParcelJourneySection from '../components/parcel-journey-section';

export default function Home() {
  return (
    <main style={{ background: '#0a0f1e' }}>
      <HeroSection />
      <ParcelJourneySection />
      {/* Footer placeholder */}
      <footer
        className="flex items-center justify-center py-16 text-sm"
        style={{ color: '#2a3a5a', borderTop: '1px solid #111a33' }}
      >
        © 2026 Bobba Express. All rights reserved.
      </footer>
    </main>
  );
}
