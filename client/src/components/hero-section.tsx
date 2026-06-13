export default function HeroSection() {
  return (
    <section
      className="relative flex flex-col items-center justify-center text-center px-6"
      style={{ minHeight: '100vh', background: '#0a0f1e' }}
    >
      {/* Nav */}
      <nav className="absolute top-0 left-0 right-0 flex items-center justify-between px-10 py-6">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm"
            style={{ background: '#F59E0B', color: '#0a0f1e' }}
          >
            B
          </div>
          <span className="font-bold text-lg" style={{ color: '#f1f5f9', fontFamily: 'Inter, sans-serif' }}>
            Bobba Express
          </span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium" style={{ color: '#64748b' }}>
          <a href="#" className="hover:text-white transition-colors">Platform</a>
          <a href="#" className="hover:text-white transition-colors">Pricing</a>
          <a href="#" className="hover:text-white transition-colors">Docs</a>
        </div>
        <button
          className="text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
          style={{ background: '#1A56DB', color: '#fff' }}
        >
          Get Started
        </button>
      </nav>

      <div style={{ maxWidth: 680 }}>
        <div
          className="inline-flex items-center gap-2 rounded-full px-3 py-1 mb-6 text-xs font-semibold tracking-wider uppercase"
          style={{ background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.3)', color: '#F59E0B' }}
        >
          First-mile logistics, reimagined
        </div>

        <h1
          className="font-black leading-tight mb-6"
          style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', color: '#f1f5f9', fontFamily: 'Inter, sans-serif', letterSpacing: '-0.03em' }}
        >
          Ship smarter.{' '}
          <span style={{ color: '#1A56DB' }}>Track every step.</span>
        </h1>

        <p className="mb-8 leading-relaxed" style={{ fontSize: '1.1rem', color: '#64748b', maxWidth: 520, margin: '0 auto 2rem' }}>
          Bobba Express connects merchants with verified pickup partners and gives them real-time visibility from booking to line-haul handover.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            className="px-6 py-3 rounded-xl font-semibold text-sm transition-transform hover:scale-105"
            style={{ background: '#F59E0B', color: '#0a0f1e' }}
          >
            Start shipping free
          </button>
          <button
            className="px-6 py-3 rounded-xl font-semibold text-sm transition-colors"
            style={{ background: 'rgba(255,255,255,0.06)', color: '#94a3b8', border: '1px solid rgba(255,255,255,0.1)' }}
          >
            Watch demo →
          </button>
        </div>
      </div>

      {/* Scroll cue */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2" style={{ color: '#2a3a5a' }}>
        <div className="w-px h-10 animate-pulse" style={{ background: 'linear-gradient(to bottom, transparent, #1A56DB)' }} />
        <span className="text-xs">Scroll</span>
      </div>
    </section>
  );
}
