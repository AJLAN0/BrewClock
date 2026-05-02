import { formatTime } from '../utils/time';
import { Icon } from './Icon';
import { Btn } from './Primitives';
import type { EndingSoonEntry } from '../types';

function PanelBadge({ count, hasOverdue }: { count: number; hasOverdue: boolean }) {
  if (count === 0) return null;
  return (
    <span style={{
      minWidth: 24, height: 24, padding: '0 8px', borderRadius: 99,
      background: hasOverdue ? 'var(--accent-red)' : 'var(--accent-amber)',
      color: hasOverdue ? '#fff' : '#1A1208',
      fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700,
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: hasOverdue ? '0 0 14px rgba(217,79,61,0.5)' : '0 0 14px rgba(245,166,35,0.5)',
    }}>{count}</span>
  );
}

function EmptyState() {
  return (
    <div style={{
      padding: '32px 16px', textAlign: 'center', color: 'var(--text-muted)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12,
    }}>
      <span style={{
        width: 36, height: 36, borderRadius: 99,
        background: 'rgba(125,184,122,0.12)',
        border: '1px solid rgba(125,184,122,0.4)',
        color: 'var(--accent-green)', display: 'grid', placeItems: 'center',
      }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 12l5 5L20 6"/>
        </svg>
      </span>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.16em', textTransform: 'uppercase' }}>
        All tables have plenty of time
      </div>
    </div>
  );
}

function EndingSoonCard({
  entry, onExtend, onEnd, onJump,
}: {
  entry: EndingSoonEntry;
  onExtend: (id: string, min: number) => void;
  onEnd: (id: string) => void;
  onJump: (id: string) => void;
}) {
  const { table, info } = entry;
  const tone = info.state === 'overdue' ? 'red'
    : info.state === 'warning' && 'remainingSec' in info && info.remainingSec <= 5 * 60 ? 'amber'
    : 'yellow';

  const colors: Record<string, string> = {
    yellow: 'var(--accent-yellow)',
    amber: 'var(--accent-amber)',
    red: 'var(--accent-red)',
  };
  const c = colors[tone];

  const label = info.state === 'overdue' ? 'Overdue'
    : 'remainingSec' in info && info.remainingSec <= 5 * 60 ? 'Urgent'
    : 'Warning';

  return (
    <div
      onClick={() => onJump(table.id)}
      style={{
        padding: '12px 14px',
        background: 'rgba(0,0,0,0.25)',
        border: `1px solid ${c}55`,
        borderLeft: `3px solid ${c}`,
        borderRadius: 10,
        display: 'flex', flexDirection: 'column', gap: 10,
        cursor: 'pointer',
        transition: 'background 160ms ease',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(0,0,0,0.4)')}
      onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(0,0,0,0.25)')}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 8, height: 8, borderRadius: 99, background: c, boxShadow: `0 0 10px ${c}` }}/>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, color: 'var(--accent-cream)' }}>
            {table.name}
          </span>
        </div>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: c, letterSpacing: '0.2em', textTransform: 'uppercase' }}>{label}</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
        {info.state === 'overdue' && 'overdueSec' in info ? (
          <>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 22, fontWeight: 500, color: 'var(--accent-red)', letterSpacing: '0.04em', fontVariantNumeric: 'tabular-nums' }}>
              +{formatTime(info.overdueSec)}
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.18em', textTransform: 'uppercase' }}>over</span>
          </>
        ) : 'remainingSec' in info ? (
          <>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 22, fontWeight: 500, color: c, letterSpacing: '0.04em', fontVariantNumeric: 'tabular-nums', textShadow: `0 0 12px ${c}66` }}>
              {formatTime(info.remainingSec)}
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.18em', textTransform: 'uppercase' }}>left</span>
          </>
        ) : null}
      </div>

      <div style={{ display: 'flex', gap: 6 }} onClick={(e) => e.stopPropagation()}>
        <Btn variant="outline" size="sm" iconLeft={<Icon.Plus/>} onClick={() => onExtend(table.id, 10)} style={{ flex: 1 }}>10m</Btn>
        <Btn variant="ghost" size="sm" onClick={() => onEnd(table.id)} style={{ flex: 1 }}>End</Btn>
      </div>
    </div>
  );
}

interface DesktopProps {
  entries: EndingSoonEntry[];
  onExtend: (id: string, min: number) => void;
  onEnd: (id: string) => void;
  onJump: (id: string) => void;
}

export function EndingSoonPanelDesktop({ entries, onExtend, onEnd, onJump }: DesktopProps) {
  const count = entries.length;
  const hasOverdue = entries.some((e) => e.info.state === 'overdue');

  return (
    <aside style={{
      position: 'sticky', top: 0,
      width: 300, flexShrink: 0,
      maxHeight: '100vh',
      background: 'linear-gradient(180deg, var(--bg-surface), var(--bg-primary))',
      borderLeft: '1px solid var(--border-subtle)',
      display: 'flex', flexDirection: 'column',
    }}>
      <div style={{
        padding: '20px 18px 16px',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex', alignItems: 'center', gap: 10,
        background: 'rgba(0,0,0,0.2)',
      }}>
        <Icon.Bell style={{ color: hasOverdue ? 'var(--accent-red)' : count > 0 ? 'var(--accent-amber)' : 'var(--text-muted)' }}/>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 500, color: 'var(--accent-cream)', letterSpacing: '0.22em', textTransform: 'uppercase' }}>
          Ending Soon
        </span>
        <div style={{ flex: 1 }}/>
        <PanelBadge count={count} hasOverdue={hasOverdue}/>
      </div>
      <div style={{ padding: 14, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
        {count === 0 ? <EmptyState/> : entries.map((e) => (
          <EndingSoonCard key={e.table.id} entry={e} onExtend={onExtend} onEnd={onEnd} onJump={onJump}/>
        ))}
      </div>
    </aside>
  );
}

interface MobileProps extends DesktopProps {
  drawerOpen: boolean;
  onToggleDrawer: () => void;
}

export function EndingSoonPanelMobile({ entries, onExtend, onEnd, onJump, drawerOpen, onToggleDrawer }: MobileProps) {
  const count = entries.length;
  const hasOverdue = entries.some((e) => e.info.state === 'overdue');

  return (
    <div style={{
      position: 'fixed', left: 0, right: 0, bottom: 0,
      zIndex: 60,
      background: 'linear-gradient(180deg, var(--bg-card), var(--bg-surface))',
      borderTop: '1px solid var(--border-subtle)',
      boxShadow: '0 -10px 40px rgba(0,0,0,0.4)',
      maxHeight: drawerOpen ? '70vh' : 56,
      transition: 'max-height 280ms cubic-bezier(.2,.8,.4,1)',
      overflow: 'hidden',
      display: 'flex', flexDirection: 'column',
    }}>
      <button onClick={onToggleDrawer} style={{
        padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12, width: '100%',
        borderBottom: drawerOpen ? '1px solid var(--border-subtle)' : 'none',
      }}>
        <Icon.Bell style={{ color: hasOverdue ? 'var(--accent-red)' : 'var(--accent-amber)' }}/>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 500, color: 'var(--accent-cream)', letterSpacing: '0.18em', textTransform: 'uppercase' }}>
          {count > 0 ? `${count} ending soon` : 'All tables calm'}
        </span>
        <PanelBadge count={count} hasOverdue={hasOverdue}/>
        <div style={{ flex: 1 }}/>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"
          strokeLinecap="round" strokeLinejoin="round"
          style={{ color: 'var(--text-muted)', transform: drawerOpen ? 'rotate(180deg)' : 'none', transition: 'transform 200ms' }}>
          <path d="M18 15l-6-6-6 6"/>
        </svg>
      </button>
      {drawerOpen && (
        <div style={{ padding: 14, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {count === 0 ? <EmptyState/> : entries.map((e) => (
            <EndingSoonCard key={e.table.id} entry={e} onExtend={onExtend} onEnd={onEnd} onJump={onJump}/>
          ))}
        </div>
      )}
    </div>
  );
}
