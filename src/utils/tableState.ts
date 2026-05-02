import type { Table, TableStateInfo } from '../types';

export function getTableState(table: Table, now: number): TableStateInfo {
  if (!table.session) return { state: 'available' };
  if ('reserved' in table.session && table.session.reserved) return { state: 'reserved' };

  const sess = table.session as import('../types').ActiveSession;
  const elapsedMs = now - sess.startTime;
  const totalMs = sess.durationMin * 60 * 1000;
  const remainingMs = totalMs - elapsedMs;
  const remainingSec = Math.floor(remainingMs / 1000);
  const progress = Math.max(0, Math.min(1, remainingMs / totalMs));

  if (remainingSec <= 0) {
    return { state: 'overdue', remainingSec, progress: 0, overdueSec: -remainingSec };
  }
  if (remainingSec <= 5 * 60) {
    return { state: 'warning', remainingSec, progress };
  }
  return { state: 'active', remainingSec, progress };
}
