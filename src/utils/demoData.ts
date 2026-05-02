import type { Table, HistoryEntry } from '../types';

export function makeInitialTables(): Table[] {
  const now = Date.now();
  return [
    { id: 't1', name: 'Table 01', zone: 'Window',  seats: 2, session: { startTime: now - 12 * 60000, durationMin: 45, guests: 2, note: '' } },
    { id: 't2', name: 'Table 02', zone: 'Window',  seats: 4, session: { startTime: now - 41 * 60000, durationMin: 45, guests: 3, note: 'Working session' } },
    { id: 't3', name: 'Table 03', zone: 'Floor',   seats: 2, session: null },
    { id: 't4', name: 'Table 04', zone: 'Floor',   seats: 4, session: { startTime: now - 28 * 60000, durationMin: 60, guests: 2, note: 'VIP customer' } },
    { id: 't5', name: 'Table 05', zone: 'Floor',   seats: 2, session: null },
    { id: 't6', name: 'Table 06', zone: 'Bar',     seats: 2, session: { startTime: now - 73 * 60000, durationMin: 60, guests: 2, note: '' } },
    { id: 't7', name: 'Patio 01', zone: 'Patio',   seats: 4, session: null },
    { id: 't8', name: 'Patio 02', zone: 'Patio',   seats: 4, session: { startTime: now - 6 * 60000, durationMin: 90, guests: 4, note: 'Birthday' } },
    { id: 't9', name: 'Booth 01', zone: 'Booth',   seats: 6, session: { reserved: true, reservedFor: 'Sara', reservedAt: '3:30 PM' } },
  ];
}

export function makeInitialHistory(): HistoryEntry[] {
  const now = Date.now();
  const mk = (
    id: string, tableName: string, startMin: number, durationMin: number,
    actualMin: number, guests: number,
    outcome: 'completed' | 'overdue' | 'extended',
    note = '', overrunMin = 0
  ): HistoryEntry => ({
    id, tableName,
    startTime: now - startMin * 60000,
    endTime: now - (startMin - actualMin) * 60000,
    durationMin, actualMin, guests, outcome, note, overrunMin,
  });
  return [
    mk('h1', 'Table 02', 220, 45, 47, 2, 'completed'),
    mk('h2', 'Patio 01', 195, 60, 78, 3, 'overdue', '', 18),
    mk('h3', 'Table 05', 170, 30, 32, 1, 'completed', 'Quick coffee'),
    mk('h4', 'Table 04', 150, 45, 65, 4, 'extended', 'Extended +20m'),
    mk('h5', 'Booth 01', 130, 60, 58, 5, 'completed', 'Birthday'),
    mk('h6', 'Table 01', 110, 30, 28, 2, 'completed'),
  ];
}
