import {
  colors,
  typography,
  spacing,
  borderRadius,
  boxShadow,
  breakpoints,
} from '../styles/design-tokens';

// ─── Layout helpers ───────────────────────────────────────────────────────────

function Section({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="mb-20 scroll-mt-24">
      <div className="mb-6">
        <h2
          className="font-black mb-1"
          style={{ fontSize: '1.75rem', color: colors.neutral[900], letterSpacing: '-0.02em' }}
        >
          {title}
        </h2>
        {description && (
          <p className="text-sm leading-relaxed" style={{ color: colors.neutral[600], maxWidth: 640 }}>
            {description}
          </p>
        )}
      </div>
      {children}
    </section>
  );
}

function Panel({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-xl p-5 ${className}`}
      style={{ background: colors.neutral[50], border: `1px solid ${colors.neutral[100]}` }}
    >
      {children}
    </div>
  );
}

/** A single color swatch with its name + hex/value caption. */
function Swatch({ name, value }: { name: string; value: string }) {
  return (
    <div className="flex flex-col gap-2">
      <div
        className="h-16 w-full rounded-lg"
        style={{
          background: value,
          border: `1px solid ${colors.neutral[300]}`,
          boxShadow: boxShadow.sm,
        }}
      />
      <div className="flex flex-col">
        <span className="text-xs font-semibold" style={{ color: colors.neutral[850] }}>
          {name}
        </span>
        <span className="text-xs font-mono" style={{ color: colors.neutral[600] }}>
          {value}
        </span>
      </div>
    </div>
  );
}

function Ramp({ label, ramp }: { label: string; ramp: Record<string, string> }) {
  const entries = Object.entries(ramp).filter(([k]) => k !== 'DEFAULT');
  return (
    <div className="mb-6">
      <h3 className="text-sm font-bold mb-3 uppercase tracking-wider" style={{ color: colors.neutral[700] }}>
        {label}
      </h3>
      <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-11 gap-3">
        {entries.map(([weight, value]) => (
          <Swatch key={weight} name={weight} value={value} />
        ))}
      </div>
    </div>
  );
}

// ─── Sections ─────────────────────────────────────────────────────────────────

const NAV = [
  ['colors', 'Colors'],
  ['typography', 'Typography'],
  ['spacing', 'Spacing'],
  ['radius', 'Border Radius'],
  ['shadows', 'Shadows'],
  ['breakpoints', 'Breakpoints'],
] as const;

function ColorsSection() {
  return (
    <Section
      id="colors"
      title="Colors"
      description="Brand ramps, the navy-to-slate neutral scale that builds every surface and text color, and semantic status colors."
    >
      <Ramp label="Primary — Brand Blue" ramp={colors.primary} />
      <Ramp label="Secondary — Brand Amber" ramp={colors.secondary} />
      <Ramp label="Neutrals" ramp={colors.neutral} />

      <h3 className="text-sm font-bold mb-3 uppercase tracking-wider" style={{ color: colors.neutral[700] }}>
        Accents
      </h3>
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mb-6">
        {Object.entries(colors.accent).map(([name, value]) => (
          <Swatch key={name} name={name} value={value} />
        ))}
      </div>

      <h3 className="text-sm font-bold mb-3 uppercase tracking-wider" style={{ color: colors.neutral[700] }}>
        Semantic
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {Object.entries(colors.semantic).map(([name, val]) => (
          <div key={name} className="flex flex-col gap-2">
            <div
              className="h-16 w-full rounded-lg flex items-end p-2"
              style={{ background: val.surface, border: `1px solid ${val.DEFAULT}` }}
            >
              <span className="h-5 w-5 rounded-full" style={{ background: val.DEFAULT }} />
            </div>
            <span className="text-xs font-semibold capitalize" style={{ color: colors.neutral[850] }}>
              {name}
            </span>
            <span className="text-xs font-mono" style={{ color: colors.neutral[600] }}>
              {val.DEFAULT}
            </span>
          </div>
        ))}
      </div>
    </Section>
  );
}

function TypographySection() {
  return (
    <Section
      id="typography"
      title="Typography"
      description="Inter across the product. The type scale pairs each size with a default line-height; weights run 400–900."
    >
      <Panel className="mb-6">
        <h3 className="text-sm font-bold mb-4 uppercase tracking-wider" style={{ color: colors.neutral[700] }}>
          Font Families
        </h3>
        {Object.entries(typography.fontFamily).map(([name, stack]) => (
          <div key={name} className="mb-4 last:mb-0">
            <div className="text-xs font-mono mb-1" style={{ color: colors.neutral[600] }}>
              {name} — {stack}
            </div>
            <div style={{ fontFamily: stack, fontSize: '1.5rem', color: colors.neutral[900] }}>
              The quick brown fox jumps over 1234567890
            </div>
          </div>
        ))}
      </Panel>

      <Panel className="mb-6">
        <h3 className="text-sm font-bold mb-4 uppercase tracking-wider" style={{ color: colors.neutral[700] }}>
          Type Scale
        </h3>
        <div className="flex flex-col gap-4">
          {Object.entries(typography.fontSize).map(([name, [size, lh]]) => (
            <div key={name} className="flex items-baseline gap-4 border-b pb-3" style={{ borderColor: colors.neutral[100] }}>
              <span className="text-xs font-mono w-28 shrink-0" style={{ color: colors.neutral[600] }}>
                {name} · {size}/{lh}
              </span>
              <span
                className="font-semibold truncate"
                style={{ fontSize: size, lineHeight: lh, color: colors.neutral[900] }}
              >
                Ship smarter.
              </span>
            </div>
          ))}
        </div>
      </Panel>

      <div className="grid md:grid-cols-2 gap-6">
        <Panel>
          <h3 className="text-sm font-bold mb-4 uppercase tracking-wider" style={{ color: colors.neutral[700] }}>
            Font Weights
          </h3>
          <div className="flex flex-col gap-3">
            {Object.entries(typography.fontWeight).map(([name, weight]) => (
              <div key={name} className="flex items-baseline gap-4">
                <span className="text-xs font-mono w-24 shrink-0" style={{ color: colors.neutral[600] }}>
                  {name} · {weight}
                </span>
                <span style={{ fontWeight: weight, fontSize: '1.25rem', color: colors.neutral[900] }}>
                  Bobba Express
                </span>
              </div>
            ))}
          </div>
        </Panel>

        <Panel>
          <h3 className="text-sm font-bold mb-4 uppercase tracking-wider" style={{ color: colors.neutral[700] }}>
            Line Height & Letter Spacing
          </h3>
          <div className="flex flex-col gap-3">
            {Object.entries(typography.lineHeight).map(([name, lh]) => (
              <div key={name} className="flex items-center gap-4">
                <span className="text-xs font-mono w-24 shrink-0" style={{ color: colors.neutral[600] }}>
                  lh-{name} · {lh}
                </span>
                <span className="text-sm" style={{ lineHeight: lh, color: colors.neutral[850] }}>
                  First-mile logistics
                </span>
              </div>
            ))}
            <div className="h-px my-1" style={{ background: colors.neutral[100] }} />
            {Object.entries(typography.letterSpacing).map(([name, ls]) => (
              <div key={name} className="flex items-center gap-4">
                <span className="text-xs font-mono w-24 shrink-0" style={{ color: colors.neutral[600] }}>
                  {name} · {ls}
                </span>
                <span className="text-sm" style={{ letterSpacing: ls, color: colors.neutral[850] }}>
                  TRACK EVERY STEP
                </span>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </Section>
  );
}

function SpacingSection() {
  return (
    <Section
      id="spacing"
      title="Spacing"
      description="Tailwind's 4px-step scale. Used for padding, margin and gap throughout the product."
    >
      <Panel>
        <div className="flex flex-col gap-2">
          {Object.entries(spacing).map(([name, value]) => (
            <div key={name} className="flex items-center gap-4">
              <span className="text-xs font-mono w-20 shrink-0" style={{ color: colors.neutral[600] }}>
                {name}
              </span>
              <span className="text-xs font-mono w-20 shrink-0" style={{ color: colors.neutral[800] }}>
                {value}
              </span>
              <div className="h-4 rounded" style={{ width: value, minWidth: 1, background: colors.primary[600] }} />
            </div>
          ))}
        </div>
      </Panel>
    </Section>
  );
}

function RadiusSection() {
  return (
    <Section
      id="radius"
      title="Border Radius"
      description="Corner rounding from hairline to fully-pilled. Buttons use lg/xl, badges and avatars use full."
    >
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
        {Object.entries(borderRadius).map(([name, value]) => (
          <div key={name} className="flex flex-col items-center gap-2">
            <div
              className="h-20 w-20"
              style={{
                borderRadius: value,
                background: colors.primary[600],
                border: `2px solid ${colors.primary[300]}`,
              }}
            />
            <span className="text-xs font-semibold" style={{ color: colors.neutral[850] }}>
              {name}
            </span>
            <span className="text-xs font-mono" style={{ color: colors.neutral[600] }}>
              {value}
            </span>
          </div>
        ))}
      </div>
    </Section>
  );
}

function ShadowsSection() {
  return (
    <Section
      id="shadows"
      title="Shadows"
      description="Elevation ramp tuned for the dark UI — ambient shadows lean navy so they read on the page background. Brand glows highlight focused CTAs."
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {Object.entries(boxShadow)
          .filter(([name]) => name !== 'none' && name !== 'inner')
          .map(([name, value]) => (
            <div key={name} className="flex flex-col items-center gap-3 py-4">
              <div
                className="h-24 w-full rounded-xl"
                style={{ background: colors.neutral[200], boxShadow: value }}
              />
              <span className="text-xs font-semibold" style={{ color: colors.neutral[850] }}>
                {name}
              </span>
            </div>
          ))}
      </div>
    </Section>
  );
}

function BreakpointsSection() {
  return (
    <Section
      id="breakpoints"
      title="Breakpoints"
      description="Min-width responsive breakpoints (Tailwind defaults). Layouts are mobile-first; each breakpoint progressively enhances upward."
    >
      <Panel>
        <div className="flex flex-col gap-3">
          {Object.entries(breakpoints).map(([name, value]) => {
            const px = parseInt(value, 10);
            const pct = Math.min(100, (px / 1536) * 100);
            return (
              <div key={name} className="flex items-center gap-4">
                <span className="text-xs font-mono w-12 shrink-0 font-bold" style={{ color: colors.neutral[900] }}>
                  {name}
                </span>
                <span className="text-xs font-mono w-20 shrink-0" style={{ color: colors.neutral[600] }}>
                  {value}
                </span>
                <div className="flex-1 h-3 rounded-full overflow-hidden" style={{ background: colors.neutral[100] }}>
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, background: colors.secondary[500] }} />
                </div>
              </div>
            );
          })}
        </div>
      </Panel>
    </Section>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function StyleGuide() {
  return (
    <div style={{ background: colors.neutral[0], minHeight: '100vh' }}>
      {/* Header */}
      <header
        className="sticky top-0 z-20 backdrop-blur"
        style={{ background: 'rgba(10,15,30,0.8)', borderBottom: `1px solid ${colors.neutral[100]}` }}
      >
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm"
              style={{ background: colors.secondary[500], color: colors.neutral[0] }}
            >
              B
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-bold" style={{ color: colors.neutral[900] }}>
                Bobba Express
              </span>
              <span className="text-xs" style={{ color: colors.neutral[600] }}>
                Design System
              </span>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-5 text-sm font-medium">
            {NAV.map(([id, label]) => (
              <a key={id} href={`#${id}`} className="transition-colors hover:opacity-100" style={{ color: colors.neutral[600] }}>
                {label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      {/* Intro */}
      <div className="max-w-6xl mx-auto px-6 pt-14 pb-10">
        <span
          className="inline-flex items-center rounded-full px-3 py-1 mb-5 text-xs font-semibold tracking-wider uppercase"
          style={{
            background: colors.semantic.warning.surface,
            border: `1px solid ${colors.secondary[500]}`,
            color: colors.secondary[500],
          }}
        >
          Design Tokens
        </span>
        <h1
          className="font-black mb-4"
          style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', color: colors.neutral[900], letterSpacing: '-0.03em' }}
        >
          Bobba Express Style Guide
        </h1>
        <p className="text-lg leading-relaxed" style={{ color: colors.neutral[600], maxWidth: 680 }}>
          A living reference for every design token in the product — colors, typography, spacing, radius,
          shadows and breakpoints. All values are sourced from{' '}
          <code className="font-mono text-sm px-1.5 py-0.5 rounded" style={{ background: colors.neutral[100], color: colors.neutral[850] }}>
            src/styles/design-tokens.ts
          </code>
          .
        </p>
      </div>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-6 pb-32">
        <ColorsSection />
        <TypographySection />
        <SpacingSection />
        <RadiusSection />
        <ShadowsSection />
        <BreakpointsSection />
      </main>

      <footer
        className="flex items-center justify-center py-12 text-sm"
        style={{ color: colors.neutral[400], borderTop: `1px solid ${colors.neutral[100]}` }}
      >
        © 2026 Bobba Express — Design System
      </footer>
    </div>
  );
}
