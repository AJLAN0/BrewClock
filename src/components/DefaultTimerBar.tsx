import { Icon } from './Icon';
import { Btn, PillGroup } from './Primitives';
import { TimeSlider } from './TimeSlider';

interface Props {
  value: number;
  onChange: (v: number) => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
}

const PRESETS = [15, 30, 45, 60, 90];

export function DefaultTimerBar({ value, onChange, collapsed, onToggleCollapsed }: Props) {
  const isPreset = PRESETS.includes(value);

  if (collapsed) {
    return (
      <div style={{
        margin: '16px 32px 0',
        padding: '10px 18px',
        background: 'linear-gradient(180deg, var(--bg-card), var(--bg-surface))',
        border: '1px solid var(--border-subtle)',
        borderRadius: 12,
        display: 'flex', alignItems: 'center', gap: 14,
      }}>
        <Icon.Clock style={{ color: 'var(--accent-amber)' }}/>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.2em', textTransform: 'uppercase' }}>Default Time</span>
        <span style={{
          fontFamily: 'var(--font-mono)', fontSize: 16, fontWeight: 500,
          color: 'var(--accent-amber)', letterSpacing: '0.05em',
          textShadow: '0 0 12px rgba(245,166,35,0.4)',
        }}>{value} min</span>
        <div style={{ flex: 1 }}/>
        <Btn variant="ghost" size="sm" onClick={onToggleCollapsed}>Edit</Btn>
        <button onClick={onToggleCollapsed} style={{
          width: 28, height: 28, borderRadius: 6,
          color: 'var(--text-muted)', display: 'grid', placeItems: 'center',
          border: '1px solid var(--border-subtle)',
        }}>
          <Icon.ChevronDown/>
        </button>
      </div>
    );
  }

  return (
    <div style={{
      margin: '16px 32px 0',
      background: 'linear-gradient(180deg, var(--bg-card), var(--bg-surface))',
      border: '1px solid var(--border-subtle)',
      borderRadius: 14,
      overflow: 'hidden',
    }}>
      <div style={{
        padding: '12px 18px',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex', alignItems: 'center', gap: 10,
        background: 'rgba(245,166,35,0.04)',
      }}>
        <Icon.Clock style={{ color: 'var(--accent-amber)' }}/>
        <span style={{
          fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 500,
          color: 'var(--accent-cream)', letterSpacing: '0.22em', textTransform: 'uppercase',
        }}>Default Session Time</span>
        <div style={{ flex: 1 }}/>
        <button onClick={onToggleCollapsed} style={{
          width: 28, height: 28, borderRadius: 6,
          color: 'var(--text-muted)', display: 'grid', placeItems: 'center',
          border: '1px solid var(--border-subtle)',
        }}>
          <Icon.ChevronUp/>
        </button>
      </div>

      <div style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <PillGroup
          options={PRESETS.map((p) => ({ value: p, label: `${p} min` }))}
          value={isPreset ? value : null}
          onChange={(v) => onChange(v as number)}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ flex: 1, height: 1, background: 'var(--border-subtle)' }}/>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.2em', textTransform: 'uppercase' }}>Or set custom</span>
          <div style={{ flex: 1, height: 1, background: 'var(--border-subtle)' }}/>
        </div>

        <TimeSlider value={value} onChange={onChange}/>

        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '10px 14px', borderRadius: 10,
          background: 'rgba(125,184,122,0.08)',
          border: '1px solid rgba(125,184,122,0.25)',
          color: 'var(--accent-cream)', fontSize: 13,
        }}>
          <span style={{
            width: 18, height: 18, borderRadius: 99,
            background: 'var(--accent-green)', color: '#0F1F0E',
            display: 'grid', placeItems: 'center', flexShrink: 0,
          }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 12l5 5L20 6"/>
            </svg>
          </span>
          <span>All new sessions will start at <strong style={{ color: 'var(--accent-amber)', fontFamily: 'var(--font-mono)', letterSpacing: '0.05em' }}>{value} minutes</strong></span>
        </div>
      </div>
    </div>
  );
}
