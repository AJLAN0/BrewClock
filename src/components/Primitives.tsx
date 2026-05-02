import type { CSSProperties, ReactNode, ButtonHTMLAttributes } from 'react';

// ─── Pill ───────────────────────────────────────────────────────────────────

type PillTone = 'green' | 'amber' | 'red' | 'yellow' | 'neutral';

const pillTones: Record<PillTone, { bg: string; color: string; dot: string }> = {
  green:   { bg: 'rgba(125, 184, 122, 0.12)', color: '#A7D5A4', dot: 'var(--accent-green)' },
  amber:   { bg: 'rgba(245, 166, 35, 0.12)',  color: '#F5C66B', dot: 'var(--accent-amber)' },
  red:     { bg: 'rgba(217, 79, 61, 0.14)',   color: '#F08F7F', dot: 'var(--accent-red)' },
  yellow:  { bg: 'rgba(240, 192, 64, 0.14)',  color: '#F4D778', dot: 'var(--accent-yellow)' },
  neutral: { bg: 'rgba(245, 237, 214, 0.06)', color: 'var(--accent-cream)', dot: 'var(--text-muted)' },
};

export function Pill({ tone = 'neutral', children, dot }: { tone?: PillTone; children: ReactNode; dot?: boolean }) {
  const t = pillTones[tone];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 8,
      padding: '5px 11px', borderRadius: 999,
      background: t.bg, color: t.color,
      fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 500,
      letterSpacing: '0.04em', textTransform: 'uppercase',
      whiteSpace: 'nowrap',
    }}>
      {dot && <span style={{ width: 7, height: 7, borderRadius: 99, background: t.dot, boxShadow: `0 0 8px ${t.dot}` }}/>}
      {children}
    </span>
  );
}

// ─── Btn ────────────────────────────────────────────────────────────────────

type BtnVariant = 'primary' | 'outline' | 'ghost' | 'danger' | 'success' | 'subtle';
type BtnSize = 'sm' | 'md' | 'lg';

const btnSizes: Record<BtnSize, { padding: string; fontSize: number; gap: number }> = {
  sm: { padding: '7px 12px',  fontSize: 12, gap: 6 },
  md: { padding: '10px 16px', fontSize: 13, gap: 8 },
  lg: { padding: '14px 22px', fontSize: 14, gap: 10 },
};

const btnVariants: Record<BtnVariant, CSSProperties> = {
  primary: { background: 'var(--accent-amber)', color: '#1A1208', border: '1px solid var(--accent-amber)', fontWeight: 700 },
  outline: { background: 'transparent', color: 'var(--accent-amber)', border: '1px solid var(--accent-amber)', fontWeight: 600 },
  ghost:   { background: 'transparent', color: 'var(--accent-cream)', border: '1px solid var(--border-subtle)', fontWeight: 500 },
  danger:  { background: 'transparent', color: 'var(--accent-red)', border: '1px solid rgba(217, 79, 61, 0.4)', fontWeight: 600 },
  success: { background: 'var(--accent-green)', color: '#0F1F0E', border: '1px solid var(--accent-green)', fontWeight: 700 },
  subtle:  { background: 'var(--bg-card-hi)', color: 'var(--accent-cream)', border: '1px solid var(--border-subtle)', fontWeight: 500 },
};

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: BtnVariant;
  size?: BtnSize;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
}

export function Btn({ variant = 'primary', size = 'md', iconLeft, iconRight, children, style, ...rest }: BtnProps) {
  const sz = btnSizes[size];
  const v = btnVariants[variant];
  return (
    <button {...rest} style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      borderRadius: 8, letterSpacing: '0.02em',
      fontFamily: 'var(--font-sans)',
      transition: 'transform 120ms ease, filter 120ms ease, background 120ms ease',
      padding: sz.padding, fontSize: sz.fontSize, gap: sz.gap,
      ...v, ...style,
    }}
    onMouseDown={(e) => { e.currentTarget.style.transform = 'scale(0.97)'; }}
    onMouseUp={(e) => { e.currentTarget.style.transform = ''; }}
    onMouseLeave={(e) => { e.currentTarget.style.transform = ''; }}
    >
      {iconLeft}
      {children}
      {iconRight}
    </button>
  );
}

// ─── ProgressBar ────────────────────────────────────────────────────────────

type ProgressTone = 'amber' | 'yellow' | 'red' | 'green';

const progressGradients: Record<ProgressTone, string> = {
  amber:  'linear-gradient(90deg, #C77F1A, #F5A623 60%, #FFC76A)',
  yellow: 'linear-gradient(90deg, #C99A2D, #F0C040 60%, #FFE08A)',
  red:    'linear-gradient(90deg, #8E2A1E, #D94F3D 60%, #F08F7F)',
  green:  'linear-gradient(90deg, #4F8A4C, #7DB87A)',
};

const progressGlow: Record<ProgressTone, string> = {
  amber:  '0 0 12px rgba(245,166,35,0.5)',
  yellow: '0 0 12px rgba(240,192,64,0.5)',
  red:    '0 0 12px rgba(217,79,61,0.5)',
  green:  'none',
};

export function ProgressBar({ value, tone = 'amber', thick = false }: { value: number; tone?: ProgressTone; thick?: boolean }) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <div style={{
      width: '100%', height: thick ? 10 : 6,
      background: 'rgba(0,0,0,0.35)',
      borderRadius: 99, overflow: 'hidden',
      border: '1px solid rgba(0,0,0,0.4)',
      boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.5)',
    }}>
      <div style={{
        width: `${pct}%`, height: '100%',
        background: progressGradients[tone],
        borderRadius: 99,
        transition: 'width 600ms cubic-bezier(.4,.7,.3,1)',
        boxShadow: progressGlow[tone],
      }}/>
    </div>
  );
}

// ─── CountdownDisplay ───────────────────────────────────────────────────────

type CountdownTone = 'amber' | 'yellow' | 'red' | 'cream';

const countdownColors: Record<CountdownTone, string> = {
  amber:  'var(--accent-amber)',
  yellow: 'var(--accent-yellow)',
  red:    'var(--accent-red)',
  cream:  'var(--accent-cream)',
};

export function CountdownDisplay({
  seconds, tone = 'amber', size = 48, pulse = false, sign = false,
}: {
  seconds: number; tone?: CountdownTone; size?: number; pulse?: boolean; sign?: boolean;
}) {
  const s = Math.abs(Math.floor(seconds));
  const mm = Math.floor(s / 60);
  const ss = s % 60;
  const txt = `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
  return (
    <div style={{
      fontFamily: 'var(--font-mono)',
      fontSize: size, fontWeight: 500,
      color: countdownColors[tone],
      letterSpacing: '0.04em',
      lineHeight: 1,
      fontVariantNumeric: 'tabular-nums',
      animation: pulse ? 'timerPulse 2s ease-in-out infinite' : 'none',
    }}>
      {sign && seconds > 0 ? '+' : ''}{txt}
    </div>
  );
}

// ─── PillGroup ──────────────────────────────────────────────────────────────

interface PillGroupOption { value: number | string; label: string }

export function PillGroup({
  options, value, onChange,
}: {
  options: (PillGroupOption | number | string)[];
  value: number | string | null;
  onChange: (v: number | string) => void;
}) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      {options.map((opt) => {
        const v = typeof opt === 'object' ? opt.value : opt;
        const label = typeof opt === 'object' ? opt.label : String(opt);
        const active = v === value;
        return (
          <button key={v} onClick={() => onChange(v)} style={{
            padding: '9px 16px', borderRadius: 99,
            border: `1px solid ${active ? 'var(--accent-amber)' : 'var(--border-subtle)'}`,
            background: active ? 'var(--accent-amber)' : 'transparent',
            color: active ? '#1A1208' : 'var(--accent-cream)',
            fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 600,
            letterSpacing: '0.05em', textTransform: 'uppercase',
            transition: 'all 160ms ease',
            boxShadow: active ? '0 0 12px rgba(245,166,35,0.4)' : 'none',
          }}>{label}</button>
        );
      })}
    </div>
  );
}

// ─── FieldLabel ─────────────────────────────────────────────────────────────

export function FieldLabel({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <div style={{ marginBottom: 10, display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
      <div style={{
        fontFamily: 'var(--font-mono)', fontSize: 11,
        color: 'var(--accent-cream)', letterSpacing: '0.15em',
        textTransform: 'uppercase', fontWeight: 500,
      }}>{children}</div>
      {hint && <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{hint}</div>}
    </div>
  );
}
