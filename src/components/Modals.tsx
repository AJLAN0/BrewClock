import { useState, type ReactNode } from 'react';
import { formatClock } from '../utils/time';
import { getTableState } from '../utils/tableState';
import { Icon } from './Icon';
import { Btn, CountdownDisplay, FieldLabel, Pill, PillGroup, ProgressBar } from './Primitives';
import { TimeSlider } from './TimeSlider';
import type { Table, HistoryEntry, ActiveSession } from '../types';

// ─── Backdrop + ModalShell ───────────────────────────────────────────────────

function Backdrop({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <div onClick={onClick} style={{
      position: 'fixed', inset: 0, zIndex: 50,
      background: 'rgba(10, 6, 2, 0.72)',
      backdropFilter: 'blur(6px)',
      animation: 'fadeIn 200ms ease-out',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 20,
    }}>{children}</div>
  );
}

interface ModalShellProps {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  onClose?: () => void;
  children: ReactNode;
  footer?: ReactNode;
  width?: number;
}

function ModalShell({ title, subtitle, icon, onClose, children, footer, width = 480 }: ModalShellProps) {
  return (
    <div onClick={(e) => e.stopPropagation()} style={{
      width, maxWidth: '100%', maxHeight: '92vh',
      background: 'linear-gradient(180deg, #3A2A14, #2C1F0E)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 16,
      boxShadow: '0 30px 80px rgba(0,0,0,0.6), 0 0 60px rgba(245,166,35,0.1)',
      display: 'flex', flexDirection: 'column',
      overflow: 'hidden',
      animation: 'popIn 280ms cubic-bezier(.2,.8,.4,1)',
    }}>
      <div style={{
        padding: '20px 24px',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex', alignItems: 'center', gap: 14,
        background: 'rgba(245,166,35,0.04)',
      }}>
        {icon && (
          <div style={{
            width: 38, height: 38, borderRadius: 10,
            background: 'rgba(245,166,35,0.12)',
            border: '1px solid rgba(245,166,35,0.3)',
            display: 'grid', placeItems: 'center', color: 'var(--accent-amber)',
          }}>{icon}</div>
        )}
        <div style={{ flex: 1 }}>
          <div style={{
            fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700,
            color: 'var(--accent-cream)', letterSpacing: '-0.01em',
          }}>{title}</div>
          {subtitle && (
            <div style={{
              fontFamily: 'var(--font-mono)', fontSize: 11,
              color: 'var(--text-muted)', letterSpacing: '0.12em',
              textTransform: 'uppercase', marginTop: 4,
            }}>{subtitle}</div>
          )}
        </div>
        {onClose && (
          <button onClick={onClose} style={{
            width: 32, height: 32, borderRadius: 8,
            display: 'grid', placeItems: 'center',
            color: 'var(--text-muted)',
            border: '1px solid transparent',
          }}><Icon.X/></button>
        )}
      </div>
      <div style={{ padding: '22px 24px', overflowY: 'auto', flex: 1 }}>
        {children}
      </div>
      {footer && (
        <div style={{
          padding: '16px 24px',
          borderTop: '1px solid var(--border-subtle)',
          display: 'flex', gap: 10, justifyContent: 'flex-end',
          background: 'rgba(0,0,0,0.2)',
        }}>{footer}</div>
      )}
    </div>
  );
}

// ─── NewSessionModal ─────────────────────────────────────────────────────────

interface NewSessionModalProps {
  table: Table;
  defaultDuration: number;
  onClose: () => void;
  onConfirm: (opts: { guests: number; duration: number; note: string }) => void;
}

export function NewSessionModal({ table, defaultDuration, onClose, onConfirm }: NewSessionModalProps) {
  const [step, setStep] = useState(1);
  const [guests, setGuests] = useState(2);
  const [duration, setDuration] = useState(defaultDuration);
  const [note, setNote] = useState('');

  const endsAt = new Date(Date.now() + duration * 60000);

  return (
    <Backdrop onClick={onClose}>
      <ModalShell
        title={step === 1 ? 'Starting Session' : 'Confirm Session'}
        subtitle={`${table.name} — Seats ${table.seats}`}
        icon={step === 1 ? <Icon.Coffee/> : <Icon.Check/>}
        onClose={onClose}
        width={520}
        footer={
          step === 1 ? (
            <>
              <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
              <Btn variant="primary" iconRight={<Icon.Arrow/>} onClick={() => setStep(2)}>Next</Btn>
            </>
          ) : (
            <>
              <Btn variant="ghost" iconLeft={<Icon.Back/>} onClick={() => setStep(1)}>Back</Btn>
              <Btn variant="primary" iconLeft={<Icon.Rocket/>} onClick={() => onConfirm({ guests, duration, note })}>
                Start Timer
              </Btn>
            </>
          )
        }
      >
        {step === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <div style={{ height: 3, flex: 1, background: 'var(--accent-amber)', borderRadius: 99 }}/>
              <div style={{ height: 3, flex: 1, background: 'var(--border-subtle)', borderRadius: 99 }}/>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.18em', marginLeft: 8 }}>STEP 1 / 2</span>
            </div>

            <div>
              <FieldLabel>How many guests?</FieldLabel>
              <PillGroup
                options={[{ value: 1, label: '1' }, { value: 2, label: '2' }, { value: 3, label: '3' }, { value: 4, label: '4+' }]}
                value={guests}
                onChange={(v) => setGuests(v as number)}
              />
            </div>

            <div>
              <FieldLabel hint="Quick pick">Session Duration</FieldLabel>
              <PillGroup
                options={[
                  { value: 15, label: '15m' }, { value: 30, label: '30m' },
                  { value: 45, label: '45m' }, { value: 60, label: '60m' },
                  { value: 90, label: '90m' }, { value: 120, label: '2h' },
                ]}
                value={duration}
                onChange={(v) => setDuration(v as number)}
              />
              <div style={{ margin: '16px 0 8px', display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ flex: 1, height: 1, background: 'var(--border-subtle)' }}/>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.2em', textTransform: 'uppercase' }}>Or drag</span>
                <div style={{ flex: 1, height: 1, background: 'var(--border-subtle)' }}/>
              </div>
              <TimeSlider value={duration} onChange={setDuration}/>
            </div>

            <div>
              <FieldLabel hint="Optional">Add note</FieldLabel>
              <input
                placeholder="e.g. Birthday, VIP, Working session…"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <div style={{ height: 3, flex: 1, background: 'var(--accent-amber)', borderRadius: 99 }}/>
              <div style={{ height: 3, flex: 1, background: 'var(--accent-amber)', borderRadius: 99 }}/>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.18em', marginLeft: 8 }}>STEP 2 / 2</span>
            </div>

            <div style={{
              padding: '20px 22px', borderRadius: 12,
              background: 'rgba(245,166,35,0.06)',
              border: '1px solid rgba(245,166,35,0.2)',
            }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: 'var(--accent-cream)', marginBottom: 16 }}>
                {table.name}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '12px 16px', fontSize: 14 }}>
                <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 8 }}><Icon.Users/> Guests</span>
                <span style={{ color: 'var(--accent-cream)', fontWeight: 600 }}>{guests === 4 ? '4+' : guests}</span>
                <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 8 }}><Icon.Clock/> Duration</span>
                <span style={{ color: 'var(--accent-cream)', fontWeight: 600 }}>{duration} minutes</span>
                {note && (
                  <>
                    <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 8 }}><Icon.Note/> Note</span>
                    <span style={{ color: 'var(--accent-cream)', fontWeight: 600 }}>{note}</span>
                  </>
                )}
              </div>
              <div style={{
                marginTop: 18, paddingTop: 16,
                borderTop: '1px dashed var(--border-subtle)',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.18em', textTransform: 'uppercase' }}>Ends at</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 22, color: 'var(--accent-amber)', fontWeight: 500, letterSpacing: '0.06em' }}>
                  {formatClock(endsAt)}
                </span>
              </div>
            </div>
          </div>
        )}
      </ModalShell>
    </Backdrop>
  );
}

// ─── TableDetailModal ────────────────────────────────────────────────────────

interface TableDetailModalProps {
  table: Table;
  now: number;
  onClose: () => void;
  onExtend: (id: string, min: number) => void;
  onEnd: (id: string) => void;
  onRestart: (id: string) => void;
}

export function TableDetailModal({ table, now, onClose, onExtend, onEnd, onRestart }: TableDetailModalProps) {
  if (!table.session || 'reserved' in table.session) return null;
  const sess = table.session as ActiveSession;
  const info = getTableState(table, now);
  const tone = info.state === 'overdue' ? 'red' : info.state === 'warning' ? 'yellow' : 'amber';
  const endsAt = new Date(sess.startTime + sess.durationMin * 60000);
  const displaySecs = info.state === 'overdue' && 'overdueSec' in info ? info.overdueSec
    : 'remainingSec' in info ? info.remainingSec : 0;
  const progressValue = 'progress' in info ? info.progress : 0;

  return (
    <Backdrop onClick={onClose}>
      <ModalShell
        title={table.name}
        subtitle={`${table.zone || 'Floor'} · ${sess.guests} ${sess.guests === 1 ? 'guest' : 'guests'}`}
        icon={<Icon.Coffee/>}
        onClose={onClose}
        width={560}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{
            padding: '30px 20px', borderRadius: 14,
            background: 'linear-gradient(180deg, rgba(0,0,0,0.3), rgba(0,0,0,0.5))',
            border: '1px solid var(--border-subtle)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14,
          }}>
            <CountdownDisplay seconds={displaySecs} tone={tone} size={84} pulse={info.state === 'active'} sign={info.state === 'overdue'}/>
            <div style={{
              fontFamily: 'var(--font-mono)', fontSize: 11,
              color: tone === 'red' ? 'var(--accent-red)' : tone === 'yellow' ? 'var(--accent-yellow)' : 'var(--text-muted)',
              letterSpacing: '0.28em', textTransform: 'uppercase', fontWeight: 500,
            }}>
              {info.state === 'overdue' ? 'Overdue' : info.state === 'warning' ? 'Almost Up' : 'Remaining'}
            </div>
            <div style={{ width: '100%', marginTop: 4 }}>
              <ProgressBar value={progressValue} tone={tone} thick/>
            </div>
          </div>

          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.22em', textTransform: 'uppercase', marginBottom: 12 }}>
              Session Info
            </div>
            <div style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 18px',
              padding: '16px 18px', borderRadius: 10,
              background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-subtle)',
            }}>
              {([
                ['Started', formatClock(sess.startTime)],
                ['Duration', `${sess.durationMin} min`],
                ['Ends at', formatClock(endsAt)],
                ['Guests', String(sess.guests)],
                ...(sess.note ? [['Note', sess.note]] : []),
              ] as [string, string][]).map(([k, v]) => (
                <div key={k}>
                  <div style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 4 }}>{k}</div>
                  <div style={{ fontSize: 14, color: 'var(--accent-cream)', fontWeight: 500 }}>{v}</div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.22em', textTransform: 'uppercase', marginBottom: 12 }}>
              Quick Actions
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
              {[5, 10, 15].map((m) => (
                <Btn key={m} variant="outline" size="md" onClick={() => onExtend(table.id, m)} style={{ flex: 1 }}>
                  +{m} min
                </Btn>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <Btn variant="ghost" size="md" iconLeft={<Icon.Restart/>} onClick={() => onRestart(table.id)} style={{ flex: 1 }}>
                Restart Timer
              </Btn>
              <Btn variant="success" size="md" iconLeft={<Icon.Check/>} onClick={() => { onEnd(table.id); onClose(); }} style={{ flex: 1 }}>
                End Session
              </Btn>
            </div>
          </div>
        </div>
      </ModalShell>
    </Backdrop>
  );
}

// ─── HistoryModal ────────────────────────────────────────────────────────────

interface HistoryModalProps {
  history: HistoryEntry[];
  onClose: () => void;
}

export function HistoryModal({ history, onClose }: HistoryModalProps) {
  const [filter, setFilter] = useState<'all' | 'completed' | 'extended' | 'overdue'>('all');
  const filtered = history.filter((h) => filter === 'all' ? true : h.outcome === filter);
  const total = history.length;
  const overdueCount = history.filter((h) => h.outcome === 'overdue').length;
  const avg = total ? Math.round(history.reduce((s, h) => s + h.actualMin, 0) / total) : 0;

  return (
    <Backdrop onClick={onClose}>
      <ModalShell
        title="Session History"
        subtitle={`Today — ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`}
        icon={<Icon.Clock/>}
        onClose={onClose}
        width={620}
      >
        <div style={{ marginBottom: 18 }}>
          <PillGroup
            options={[
              { value: 'all', label: 'All' },
              { value: 'completed', label: 'Completed' },
              { value: 'extended', label: 'Extended' },
              { value: 'overdue', label: 'Overdue' },
            ]}
            value={filter}
            onChange={(v) => setFilter(v as typeof filter)}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
          {filtered.length === 0 && (
            <div style={{
              padding: '40px 20px', textAlign: 'center',
              color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 13,
              border: '1px dashed var(--border-subtle)', borderRadius: 10,
            }}>No sessions yet</div>
          )}
          {filtered.map((h) => {
            const tone: 'red' | 'amber' | 'green' = h.outcome === 'overdue' ? 'red' : h.outcome === 'extended' ? 'amber' : 'green';
            const borderColor = h.outcome === 'overdue' ? 'var(--accent-red)' : h.outcome === 'extended' ? 'var(--accent-amber)' : 'var(--accent-green)';
            return (
              <div key={h.id} style={{
                padding: '14px 16px', borderRadius: 10,
                background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-subtle)',
                borderLeft: `3px solid ${borderColor}`,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, color: 'var(--accent-cream)' }}>
                    {h.tableName}
                  </div>
                  <Pill tone={tone}>{h.outcome}</Pill>
                </div>
                <div style={{ display: 'flex', gap: 14, fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)' }}>
                  <span>{formatClock(h.startTime)} → {formatClock(h.endTime)}</span>
                  <span>·</span>
                  <span>{h.actualMin}m</span>
                  <span>·</span>
                  <span>{h.guests} {h.guests === 1 ? 'guest' : 'guests'}</span>
                  {h.outcome === 'overdue' && <><span>·</span><span style={{ color: 'var(--accent-red)' }}>Over by {h.overrunMin}m</span></>}
                </div>
                {h.note && <div style={{ marginTop: 6, fontSize: 12, color: 'var(--accent-cream)', opacity: 0.8 }}>"{h.note}"</div>}
              </div>
            );
          })}
        </div>

        <div style={{
          padding: '16px 18px', borderRadius: 10,
          background: 'linear-gradient(135deg, rgba(245,166,35,0.08), rgba(245,166,35,0.02))',
          border: '1px solid rgba(245,166,35,0.2)',
        }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--accent-amber)', letterSpacing: '0.22em', textTransform: 'uppercase', marginBottom: 12 }}>
            Daily Summary
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            {([['Avg session', `${avg}m`], ['Total sessions', String(total)], ['Overdue', String(overdueCount)]] as [string, string][]).map(([k, v]) => (
              <div key={k}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.16em', textTransform: 'uppercase', marginBottom: 4 }}>{k}</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: 'var(--accent-cream)' }}>{v}</div>
              </div>
            ))}
          </div>
        </div>
      </ModalShell>
    </Backdrop>
  );
}

// ─── ToastStack ──────────────────────────────────────────────────────────────

import type { Toast } from '../types';

interface ToastStackProps {
  toasts: Toast[];
  onDismiss: (id: string) => void;
  onView: (toast: Toast) => void;
}

const toastStyles: Record<string, { bg: string; border: string; color: string; icon: ReactNode }> = {
  warning:  { bg: 'linear-gradient(135deg, rgba(240,192,64,0.18), rgba(240,192,64,0.08))',    border: 'rgba(240,192,64,0.5)',   color: 'var(--accent-yellow)', icon: <Icon.Warning/> },
  urgent:   { bg: 'linear-gradient(135deg, rgba(245,166,35,0.22), rgba(245,166,35,0.08))',    border: 'rgba(245,166,35,0.6)',   color: 'var(--accent-amber)',  icon: <Icon.Warning/> },
  expired:  { bg: 'linear-gradient(135deg, rgba(217,79,61,0.22), rgba(217,79,61,0.08))',      border: 'rgba(217,79,61,0.6)',    color: 'var(--accent-red)',    icon: <Icon.Bell/> },
  extended: { bg: 'linear-gradient(135deg, rgba(125,184,122,0.18), rgba(125,184,122,0.06))',  border: 'rgba(125,184,122,0.5)', color: 'var(--accent-green)',  icon: <Icon.Sparkle/> },
  ended:    { bg: 'rgba(245,237,214,0.06)',                                                   border: 'var(--border-subtle)',  color: 'var(--text-muted)',    icon: <Icon.Check/> },
};

export function ToastStack({ toasts, onDismiss, onView }: ToastStackProps) {
  return (
    <div style={{
      position: 'fixed', top: 20, right: 20, zIndex: 100,
      display: 'flex', flexDirection: 'column', gap: 10,
      width: 340, maxWidth: 'calc(100vw - 40px)',
    }}>
      {toasts.map((t) => {
        const style = toastStyles[t.kind] || toastStyles.ended;
        return (
          <div key={t.id} style={{
            padding: '12px 14px',
            background: `linear-gradient(180deg, var(--bg-card), var(--bg-surface))`,
            border: `1px solid ${style.border}`,
            borderRadius: 10,
            boxShadow: '0 12px 30px rgba(0,0,0,0.4)',
            animation: 'slideInRight 320ms cubic-bezier(.2,.8,.4,1)',
            display: 'flex', flexDirection: 'column', gap: 8,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ color: style.color, display: 'grid', placeItems: 'center' }}>{style.icon}</div>
              <div style={{ flex: 1, fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 500, color: 'var(--accent-cream)' }}>
                {t.message}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
              {t.tableId && <Btn variant="ghost" size="sm" onClick={() => onView(t)}>View Table</Btn>}
              <Btn variant="ghost" size="sm" onClick={() => onDismiss(t.id)}>Dismiss</Btn>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── UndoBar ─────────────────────────────────────────────────────────────────

import type { UndoState } from '../types';

interface UndoBarProps {
  undo: UndoState | null;
  onUndo: () => void;
  onDismiss: () => void;
}

export function UndoBar({ undo, onUndo, onDismiss }: UndoBarProps) {
  if (!undo) return null;
  return (
    <div style={{
      position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
      zIndex: 80,
      padding: '12px 16px 12px 20px',
      background: 'linear-gradient(180deg, var(--bg-card), var(--bg-surface))',
      border: '1px solid var(--border-subtle)',
      borderRadius: 99,
      boxShadow: '0 12px 40px rgba(0,0,0,0.5), 0 0 30px rgba(125,184,122,0.15)',
      display: 'flex', alignItems: 'center', gap: 14,
      animation: 'slideUp 240ms cubic-bezier(.2,.8,.4,1)',
    }}>
      <Icon.Check style={{ color: 'var(--accent-green)' }}/>
      <span style={{ fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--accent-cream)' }}>
        Session ended on <strong>{undo.tableName}</strong>
      </span>
      <button onClick={onUndo} style={{
        fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 600,
        letterSpacing: '0.15em', textTransform: 'uppercase',
        color: 'var(--accent-amber)', padding: '6px 12px',
        borderRadius: 99, border: '1px solid var(--accent-amber)',
      }}>Undo</button>
      <button onClick={onDismiss} style={{ color: 'var(--text-muted)', display: 'grid', placeItems: 'center', padding: 4 }}>
        <Icon.X/>
      </button>
    </div>
  );
}
