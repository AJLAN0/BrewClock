import { formatClock } from '../utils/time';
import { Icon } from './Icon';
import { Pill, Btn } from './Primitives';

interface Props {
  stats: { open: number; active: number; overdue: number };
  now: number;
  h24: boolean;
  showStats: boolean;
  onOpenHistory: () => void;
  onOpenSettings: () => void;
}

export function TopBar({ stats, now, h24, showStats, onOpenHistory, onOpenSettings }: Props) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '20px 32px',
      borderBottom: '1px solid var(--border-subtle)',
      background: 'linear-gradient(180deg, rgba(58, 42, 20, 0.4), transparent)',
      gap: 24, flexWrap: 'wrap',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{
          width: 42, height: 42, borderRadius: 10,
          background: 'linear-gradient(135deg, #4A3520, #2C1F0E)',
          border: '1px solid var(--accent-amber)',
          display: 'grid', placeItems: 'center',
          color: 'var(--accent-amber)',
          boxShadow: '0 0 16px rgba(245, 166, 35, 0.25), inset 0 1px 0 rgba(255,255,255,0.06)',
        }}>
          <Icon.Coffee/>
        </div>
        <div>
          <div style={{
            fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700,
            color: 'var(--accent-cream)', lineHeight: 1, letterSpacing: '-0.01em',
          }}>BrewClock</div>
          <div style={{
            fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)',
            letterSpacing: '0.18em', textTransform: 'uppercase', marginTop: 4,
          }}>Floor Operations</div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
        <div style={{
          fontFamily: 'var(--font-mono)', fontSize: 28, fontWeight: 500,
          color: 'var(--accent-cream)', letterSpacing: '0.08em',
          fontVariantNumeric: 'tabular-nums',
        }}>{formatClock(now, h24)}</div>
        <div style={{
          fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)',
          letterSpacing: '0.2em', textTransform: 'uppercase',
        }}>{new Date(now).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        {showStats && (
          <>
            <Pill tone="green" dot>{stats.open} Open</Pill>
            <Pill tone="amber" dot>{stats.active} Active</Pill>
            <Pill tone="red" dot>{stats.overdue} Overdue</Pill>
          </>
        )}
        <div style={{ width: 1, height: 24, background: 'var(--border-subtle)', margin: '0 4px' }}/>
        <Btn variant="ghost" size="sm" onClick={onOpenHistory}>History</Btn>
        <Btn variant="ghost" size="sm" onClick={onOpenSettings}>Settings</Btn>
      </div>
    </div>
  );
}
