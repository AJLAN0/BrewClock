import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import './globals.css';

import { TopBar } from './components/TopBar';
import { TableCard } from './components/TableCard';
import { DefaultTimerBar } from './components/DefaultTimerBar';
import { EndingSoonPanelDesktop, EndingSoonPanelMobile } from './components/EndingSoonPanel';
import { NewSessionModal, TableDetailModal, HistoryModal, ToastStack, UndoBar } from './components/Modals';
import { TweaksPanel, TweakSection, TweakSlider, TweakToggle, TweakRadio, TweakButton, useTweaks } from './components/TweaksPanel';

import { getTableState } from './utils/tableState';
import { makeInitialTables, makeInitialHistory } from './utils/demoData';
import type { Table, HistoryEntry, Toast, UndoState, ActiveSession, EndingSoonEntry, Tweaks } from './types';

const STORAGE_KEY = 'brewclock-state-v1';

const DEFAULT_TWEAKS: Tweaks = {
  cardDensity: 'compact',
  showSeatDots: true,
  warningThresholdMin: 6,
  timeFormat24h: false,
  soundEnabled: true,
  accentTheme: 'amber',
  showQuickStats: true,
  defaultDurationMin: 50,
  defaultBarCollapsed: false,
  endingSoonThresholdMin: 10,
};

function loadStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as { tables?: Table[]; history?: HistoryEntry[] };
  } catch { /* ignore */ }
  return null;
}

export default function App() {
  const [tweaks, setTweak] = useTweaks(DEFAULT_TWEAKS);

  const [tables, setTables] = useState<Table[]>(() => loadStorage()?.tables ?? makeInitialTables());
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadStorage()?.history ?? makeInitialHistory());

  const [now, setNow] = useState(() => Date.now());
  const [newSessionFor, setNewSessionFor] = useState<Table | null>(null);
  const [detailFor, setDetailFor] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 960);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [undo, setUndo] = useState<UndoState | null>(null);
  const [highlightId, setHighlightId] = useState<string | null>(null);

  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastWarnedRef = useRef<Record<string, Record<string, boolean>>>({});

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 960);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ tables, history })); } catch { /* ignore */ }
  }, [tables, history]);

  const stats = useMemo(() => {
    let open = 0, active = 0, overdue = 0;
    for (const t of tables) {
      const info = getTableState(t, now);
      if (info.state === 'available' || info.state === 'reserved') open++;
      else if (info.state === 'overdue') overdue++;
      else active++;
    }
    return { open, active, overdue };
  }, [tables, now]);

  const pushToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = `tst-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const t: Toast = { id, ...toast };
    setToasts((prev) => [...prev, t]);
    if (!toast.persistent) {
      setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 8000);
    }
  }, []);

  useEffect(() => {
    for (const t of tables) {
      if (!t.session || 'reserved' in t.session) continue;
      const sess = t.session as ActiveSession;
      const elapsedMs = now - sess.startTime;
      const totalMs = sess.durationMin * 60000;
      const remainingMin = (totalMs - elapsedMs) / 60000;
      const seen = lastWarnedRef.current[t.id] || {};
      const warnThreshold = tweaks.warningThresholdMin || 5;

      if (remainingMin <= warnThreshold && remainingMin > 2 && !seen.warning) {
        pushToast({ kind: 'warning', message: `${t.name} — ${warnThreshold} minutes remaining`, tableId: t.id });
        lastWarnedRef.current[t.id] = { ...seen, warning: true };
      }
      if (remainingMin <= 2 && remainingMin > 0 && !seen.urgent) {
        pushToast({ kind: 'urgent', message: `${t.name} — 2 minutes remaining`, tableId: t.id });
        lastWarnedRef.current[t.id] = { ...seen, warning: true, urgent: true };
      }
      if (remainingMin <= 0 && !seen.expired) {
        pushToast({ kind: 'expired', message: `${t.name} — Time expired. Action needed.`, tableId: t.id, persistent: true });
        lastWarnedRef.current[t.id] = { ...seen, warning: true, urgent: true, expired: true };
      }
    }
  }, [now, tables, tweaks.warningThresholdMin, pushToast]);

  const endingSoonEntries = useMemo<EndingSoonEntry[]>(() => {
    const threshold = (tweaks.endingSoonThresholdMin || 10) * 60;
    const list: EndingSoonEntry[] = [];
    for (const t of tables) {
      if (!t.session || 'reserved' in t.session) continue;
      const info = getTableState(t, now);
      if (info.state === 'overdue' || (info.state !== 'available' && info.state !== 'reserved' && 'remainingSec' in info && info.remainingSec <= threshold)) {
        list.push({ table: t, info: info as EndingSoonEntry['info'] });
      }
    }
    list.sort((a, b) => {
      const av = a.info.state === 'overdue' && 'overdueSec' in a.info ? -1e9 - a.info.overdueSec : 'remainingSec' in a.info ? a.info.remainingSec : 0;
      const bv = b.info.state === 'overdue' && 'overdueSec' in b.info ? -1e9 - b.info.overdueSec : 'remainingSec' in b.info ? b.info.remainingSec : 0;
      return av - bv;
    });
    return list;
  }, [tables, now, tweaks.endingSoonThresholdMin]);

  function jumpToTable(tableId: string) {
    setHighlightId(tableId);
    setTimeout(() => setHighlightId(null), 3000);
    document.querySelector(`[data-table-id="${tableId}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    if (isMobile) setDrawerOpen(false);
  }

  function startSession(tableId: string, opts: { guests: number; duration: number; note: string }) {
    setTables((prev) => prev.map((t) =>
      t.id === tableId ? { ...t, session: { startTime: Date.now(), durationMin: opts.duration, guests: opts.guests, note: opts.note } } : t
    ));
    lastWarnedRef.current[tableId] = {};
    setNewSessionFor(null);
  }

  function extendTime(tableId: string, minutes: number) {
    setTables((prev) => prev.map((t) =>
      t.id === tableId && t.session && !('reserved' in t.session)
        ? { ...t, session: { ...t.session, durationMin: (t.session as ActiveSession).durationMin + minutes } } : t
    ));
    const seen = lastWarnedRef.current[tableId] || {};
    lastWarnedRef.current[tableId] = { ...seen, urgent: false, expired: false, warning: false };
    const t = tables.find((x) => x.id === tableId);
    if (t) pushToast({ kind: 'extended', message: `${t.name} extended by ${minutes} minutes` });
  }

  function restartTimer(tableId: string) {
    setTables((prev) => prev.map((t) =>
      t.id === tableId && t.session && !('reserved' in t.session)
        ? { ...t, session: { ...t.session, startTime: Date.now() } } : t
    ));
    lastWarnedRef.current[tableId] = {};
  }

  function endSession(tableId: string) {
    const table = tables.find((t) => t.id === tableId);
    if (!table || !table.session || 'reserved' in table.session) return;
    const sess = table.session as ActiveSession;
    const actualMs = Date.now() - sess.startTime;
    const actualMin = Math.max(1, Math.round(actualMs / 60000));
    const overrunMin = Math.max(0, actualMin - sess.durationMin);

    const histEntry: HistoryEntry = {
      id: `h-${Date.now()}`,
      tableName: table.name,
      startTime: sess.startTime,
      endTime: Date.now(),
      durationMin: sess.durationMin,
      actualMin, guests: sess.guests,
      outcome: overrunMin > 0 ? 'overdue' : 'completed',
      note: sess.note || '',
      overrunMin,
    };

    setUndo({ tableId, prevSession: sess, tableName: table.name, histId: histEntry.id });
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    undoTimerRef.current = setTimeout(() => setUndo(null), 4000);

    setHistory((h) => [histEntry, ...h]);
    setTables((prev) => prev.map((t) => t.id === tableId ? { ...t, session: null } : t));
    lastWarnedRef.current[tableId] = {};
    setToasts((prev) => prev.filter((x) => x.tableId !== tableId));
  }

  function performUndo() {
    if (!undo) return;
    setTables((prev) => prev.map((t) => t.id === undo.tableId ? { ...t, session: undo.prevSession } : t));
    setHistory((h) => h.filter((x) => x.id !== undo.histId));
    setUndo(null);
  }

  function activateReservation(tableId: string) {
    const t = tables.find((x) => x.id === tableId);
    if (!t) return;
    setNewSessionFor(t);
    setTables((prev) => prev.map((x) => x.id === tableId ? { ...x, session: null } : x));
  }

  function cancelReservation(tableId: string) {
    setTables((prev) => prev.map((t) => t.id === tableId ? { ...t, session: null } : t));
  }

  function resetDemo() {
    setTables(makeInitialTables());
    setHistory(makeInitialHistory());
    lastWarnedRef.current = {};
    setToasts([]);
  }

  const newSessionTable = newSessionFor ? (tables.find((t) => t.id === newSessionFor.id) ?? newSessionFor) : null;
  const detailTable = detailFor ? tables.find((t) => t.id === detailFor) : null;

  const cardMin = tweaks.cardDensity === 'compact' ? 240 : tweaks.cardDensity === 'large' ? 320 : 280;

  return (
    <>
      <TopBar
        stats={stats}
        now={now}
        h24={tweaks.timeFormat24h}
        showStats={tweaks.showQuickStats}
        onOpenHistory={() => setShowHistory(true)}
        onOpenSettings={() => alert('See the Tweaks panel for live options.')}
      />

      <div style={{ display: 'flex', alignItems: 'flex-start' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <DefaultTimerBar
            value={tweaks.defaultDurationMin}
            onChange={(v) => setTweak('defaultDurationMin', v)}
            collapsed={tweaks.defaultBarCollapsed}
            onToggleCollapsed={() => setTweak('defaultBarCollapsed', !tweaks.defaultBarCollapsed)}
          />
          <div style={{
            padding: '28px 32px 120px',
            display: 'grid',
            gridTemplateColumns: `repeat(auto-fill, minmax(${cardMin}px, 1fr))`,
            gap: 18,
          }}>
            {tables.map((t) => (
              <div key={t.id} data-table-id={t.id}>
                <TableCard
                  table={t}
                  now={now}
                  onStart={(id) => setNewSessionFor(tables.find((x) => x.id === id) ?? null)}
                  onOpen={(id) => setDetailFor(id)}
                  onExtend={extendTime}
                  onEnd={endSession}
                  onActivate={activateReservation}
                  onCancelReservation={cancelReservation}
                  highlighted={highlightId === t.id}
                  showSeats={tweaks.showSeatDots}
                />
              </div>
            ))}
          </div>
        </div>

        {!isMobile && (
          <EndingSoonPanelDesktop
            entries={endingSoonEntries}
            onExtend={extendTime}
            onEnd={endSession}
            onJump={jumpToTable}
          />
        )}
      </div>

      {isMobile && (
        <EndingSoonPanelMobile
          entries={endingSoonEntries}
          drawerOpen={drawerOpen}
          onToggleDrawer={() => setDrawerOpen((o) => !o)}
          onExtend={extendTime}
          onEnd={endSession}
          onJump={jumpToTable}
        />
      )}

      {newSessionTable && (
        <NewSessionModal
          table={newSessionTable}
          defaultDuration={tweaks.defaultDurationMin}
          onClose={() => setNewSessionFor(null)}
          onConfirm={(opts) => startSession(newSessionTable.id, opts)}
        />
      )}

      {detailTable && detailTable.session && !('reserved' in detailTable.session) && (
        <TableDetailModal
          table={detailTable}
          now={now}
          onClose={() => setDetailFor(null)}
          onExtend={extendTime}
          onEnd={endSession}
          onRestart={restartTimer}
        />
      )}

      {showHistory && <HistoryModal history={history} onClose={() => setShowHistory(false)}/>}

      <ToastStack
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
        onView={(toast) => {
          if (toast.tableId) {
            setHighlightId(toast.tableId);
            setTimeout(() => setHighlightId(null), 3000);
            document.querySelector(`[data-table-id="${toast.tableId}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          }
          setToasts((prev) => prev.filter((t) => t.id !== toast.id));
        }}
      />
      <UndoBar undo={undo} onUndo={performUndo} onDismiss={() => setUndo(null)}/>

      <TweaksPanel title="Tweaks">
        <TweakSection title="Layout">
          <TweakRadio
            label="Card density"
            value={tweaks.cardDensity}
            onChange={(v) => setTweak('cardDensity', v as Tweaks['cardDensity'])}
            options={[{ value: 'compact', label: 'Compact' }, { value: 'normal', label: 'Normal' }, { value: 'large', label: 'Large' }]}
          />
          <TweakToggle label="Show seat dots" value={tweaks.showSeatDots} onChange={(v) => setTweak('showSeatDots', v)}/>
          <TweakToggle label="Show top quick stats" value={tweaks.showQuickStats} onChange={(v) => setTweak('showQuickStats', v)}/>
        </TweakSection>

        <TweakSection title="Alerts">
          <TweakSlider label="Warning threshold (min)" min={1} max={15} step={1} value={tweaks.warningThresholdMin} onChange={(v) => setTweak('warningThresholdMin', v)}/>
          <TweakSlider label="Ending Soon threshold (min)" min={5} max={20} step={1} value={tweaks.endingSoonThresholdMin} onChange={(v) => setTweak('endingSoonThresholdMin', v)}/>
          <TweakToggle label="24-hour time" value={tweaks.timeFormat24h} onChange={(v) => setTweak('timeFormat24h', v)}/>
        </TweakSection>

        <TweakSection title="Demo">
          <TweakButton onClick={resetDemo}>Reset to demo data</TweakButton>
          <TweakButton onClick={() => {
            const open = tables.find((t) => !t.session);
            if (open) {
              setTables((prev) => prev.map((t) => t.id === open.id
                ? { ...t, session: { startTime: Date.now() - 26 * 60000, durationMin: 30, guests: 2, note: 'Demo: warning soon' } } : t));
              lastWarnedRef.current[open.id] = {};
            }
          }}>Trigger warning soon</TweakButton>
        </TweakSection>
      </TweaksPanel>
    </>
  );
}
