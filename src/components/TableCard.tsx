import { formatClock } from '../utils/time';
import { getTableState } from '../utils/tableState';
import { Icon } from './Icon';
import { Btn, CountdownDisplay, Pill, ProgressBar } from './Primitives';
import type { Table, ActiveSession } from '../types';

function SeatDots({ count, occupied = 0, dim = false }: { count: number; occupied?: number; dim?: boolean }) {
  return (
    <div style={{ display: 'flex', gap: 6 }}>
      {Array.from({ length: count }).map((_, i) => (
        <span key={i} style={{
          width: 8, height: 8, borderRadius: 99,
          background: i < occupied ? 'var(--accent-amber)' : 'transparent',
          border: `1.5px solid ${i < occupied ? 'var(--accent-amber)' : (dim ? 'var(--text-muted)' : 'var(--accent-green)')}`,
          boxShadow: i < occupied ? '0 0 6px rgba(245,166,35,0.5)' : 'none',
        }}/>
      ))}
    </div>
  );
}

interface Props {
  table: Table;
  now: number;
  onStart: (id: string) => void;
  onOpen: (id: string) => void;
  onExtend: (id: string, minutes: number) => void;
  onEnd: (id: string) => void;
  onActivate: (id: string) => void;
  onCancelReservation: (id: string) => void;
  highlighted: boolean;
  showSeats: boolean;
}

export function TableCard({ table, now, onStart, onOpen, onExtend, onEnd, onActivate, onCancelReservation, highlighted, showSeats }: Props) {
  const info = getTableState(table, now);
  const { state } = info;

  const baseCard: React.CSSProperties = {
    position: 'relative',
    background: 'linear-gradient(180deg, var(--bg-card), #2E2010)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 14,
    padding: '20px 22px',
    display: 'flex', flexDirection: 'column', gap: 14,
    minHeight: 240,
    transition: 'transform 200ms ease, border-color 200ms ease',
    overflow: 'hidden',
    cursor: state === 'available' ? 'default' : 'pointer',
    animation: highlighted ? 'ringHighlight 1.4s ease-out 2' : undefined,
  };

  const stripeColor: Record<string, string> = {
    available: 'var(--accent-green)',
    active:    'var(--accent-amber)',
    warning:   'var(--accent-yellow)',
    overdue:   'var(--accent-red)',
    reserved:  'var(--text-muted)',
  };

  const stripe = (
    <div style={{
      position: 'absolute', left: 0, top: 0, bottom: 0, width: 4,
      background: stripeColor[state],
      boxShadow: state === 'active' ? '0 0 16px rgba(245,166,35,0.6)' :
                 state === 'warning' ? '0 0 16px rgba(240,192,64,0.6)' :
                 state === 'overdue' ? '0 0 18px rgba(217,79,61,0.7)' : 'none',
    }}/>
  );

  const stateStyle: React.CSSProperties = state === 'active'
    ? { animation: 'amberGlow 3.2s ease-in-out infinite' }
    : state === 'warning'
    ? { animation: 'yellowPulse 1.4s ease-in-out infinite', borderLeft: '4px solid var(--accent-yellow)' }
    : state === 'overdue'
    ? { animation: 'redPulse 1.1s ease-in-out infinite', borderColor: 'rgba(217,79,61,0.5)' }
    : {};

  const sess = table.session && !('reserved' in table.session) ? table.session as ActiveSession : null;

  const Header = (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <div style={{
          fontFamily: 'var(--font-mono)', fontSize: 10,
          color: 'var(--text-muted)', letterSpacing: '0.2em',
          textTransform: 'uppercase', marginBottom: 2,
        }}>{table.zone || 'Floor'}</div>
        <div style={{
          fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700,
          color: 'var(--accent-cream)', lineHeight: 1, letterSpacing: '-0.01em',
        }}>{table.name}</div>
      </div>
      {sess && (
        <div style={{
          fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 500,
          color: 'var(--text-muted)', letterSpacing: '0.08em',
        }}>
          {sess.guests} {sess.guests === 1 ? 'guest' : 'guests'}
        </div>
      )}
    </div>
  );

  if (state === 'available') {
    return (
      <div style={baseCard}
        onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'rgba(125,184,122,0.4)')}
        onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--border-subtle)')}>
        {stripe}
        {Header}
        <div style={{
          flex: 1, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', gap: 14,
          color: 'var(--text-muted)',
        }}>
          <Icon.Chair style={{ opacity: 0.5 }}/>
          {showSeats && <SeatDots count={table.seats} dim/>}
          <div style={{
            fontFamily: 'var(--font-mono)', fontSize: 11,
            letterSpacing: '0.24em', color: 'var(--accent-green)',
            textTransform: 'uppercase', fontWeight: 500,
          }}>Available</div>
        </div>
        <Btn variant="outline" size="md" iconLeft={<Icon.Plus/>} onClick={() => onStart(table.id)} style={{ width: '100%' }}>
          Start Session
        </Btn>
      </div>
    );
  }

  if (state === 'reserved') {
    const res = table.session as import('../types').ReservedSession;
    return (
      <div style={baseCard} onClick={() => onOpen(table.id)}>
        {stripe}
        {Header}
        <div style={{
          flex: 1, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', gap: 8,
        }}>
          <Pill tone="neutral">Reserved</Pill>
          <div style={{ fontFamily: 'var(--font-sans)', fontSize: 14, color: 'var(--accent-cream)' }}>
            For: {res.reservedFor}
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)' }}>
            {res.reservedAt}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Btn variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); onActivate(table.id); }} style={{ flex: 1 }}>Activate</Btn>
          <Btn variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); onCancelReservation(table.id); }} style={{ flex: 1 }}>Cancel</Btn>
        </div>
      </div>
    );
  }

  if (!sess) return null;

  const tone = state === 'active' ? 'amber' : state === 'warning' ? 'yellow' : 'red';
  const endsAt = new Date(sess.startTime + sess.durationMin * 60000);
  const progressValue = 'progress' in info ? info.progress : 0;
  const displaySecs = state === 'overdue' && 'overdueSec' in info ? info.overdueSec
    : 'remainingSec' in info ? info.remainingSec : 0;

  return (
    <div style={{ ...baseCard, ...stateStyle }} onClick={() => onOpen(table.id)}>
      {stripe}
      {Header}

      <div style={{ height: 1, background: 'var(--border-subtle)' }}/>

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: '4px 0' }}>
        <CountdownDisplay seconds={displaySecs} tone={tone} size={42} pulse={state === 'active'} sign={state === 'overdue'}/>
        <div style={{
          fontFamily: 'var(--font-mono)', fontSize: 10,
          color: state === 'overdue' ? 'var(--accent-red)' :
                 state === 'warning' ? 'var(--accent-yellow)' : 'var(--text-muted)',
          letterSpacing: '0.22em', textTransform: 'uppercase',
          display: 'flex', alignItems: 'center', gap: 6,
        }}>
          {state === 'overdue' && <><Icon.Warning/> Overdue</>}
          {state === 'warning' && <><Icon.Warning/> Almost up</>}
          {state === 'active' && <>Remaining</>}
        </div>
      </div>

      <ProgressBar value={progressValue} tone={tone}/>

      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: 4 }}>
        {sess.note && (
          <div style={{ color: 'var(--accent-cream)', display: 'flex', gap: 6, alignItems: 'center' }}>
            <Icon.Note style={{ opacity: 0.7 }}/> {sess.note}
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Started {formatClock(sess.startTime)}</span>
          <span>Ends {formatClock(endsAt)}</span>
        </div>
      </div>

      {state !== 'active' && (
        <div style={{ display: 'flex', gap: 8, marginTop: 2 }}>
          {state === 'overdue' && (
            <Btn variant="danger" size="sm" onClick={(e) => { e.stopPropagation(); onEnd(table.id); }} style={{ flex: 1 }}>End Session</Btn>
          )}
          <Btn variant="outline" size="sm" iconLeft={<Icon.Plus/>} onClick={(e) => { e.stopPropagation(); onExtend(table.id, 5); }} style={{ flex: 1 }}>
            Extend 5m
          </Btn>
        </div>
      )}
    </div>
  );
}
