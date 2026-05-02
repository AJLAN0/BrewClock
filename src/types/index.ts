export interface ActiveSession {
  startTime: number;
  durationMin: number;
  guests: number;
  note: string;
}

export interface ReservedSession {
  reserved: true;
  reservedFor: string;
  reservedAt: string;
}

export type Session = ActiveSession | ReservedSession;

export interface Table {
  id: string;
  name: string;
  zone: string;
  seats: number;
  session: Session | null;
}

export type TableStateKind = 'available' | 'active' | 'warning' | 'overdue' | 'reserved';

export interface TableStateAvailable { state: 'available' }
export interface TableStateReserved { state: 'reserved' }
export interface TableStateActive { state: 'active'; remainingSec: number; progress: number }
export interface TableStateWarning { state: 'warning'; remainingSec: number; progress: number }
export interface TableStateOverdue { state: 'overdue'; remainingSec: number; progress: number; overdueSec: number }

export type TableStateInfo =
  | TableStateAvailable
  | TableStateReserved
  | TableStateActive
  | TableStateWarning
  | TableStateOverdue;

export interface HistoryEntry {
  id: string;
  tableName: string;
  startTime: number;
  endTime: number;
  durationMin: number;
  actualMin: number;
  guests: number;
  outcome: 'completed' | 'overdue' | 'extended';
  note: string;
  overrunMin: number;
}

export type ToastKind = 'warning' | 'urgent' | 'expired' | 'extended' | 'ended';

export interface Toast {
  id: string;
  kind: ToastKind;
  message: string;
  tableId?: string;
  persistent?: boolean;
}

export interface UndoState {
  tableId: string;
  prevSession: Session;
  tableName: string;
  histId: string;
}

export interface Tweaks {
  cardDensity: 'compact' | 'normal' | 'large';
  showSeatDots: boolean;
  warningThresholdMin: number;
  timeFormat24h: boolean;
  soundEnabled: boolean;
  accentTheme: string;
  showQuickStats: boolean;
  defaultDurationMin: number;
  defaultBarCollapsed: boolean;
  endingSoonThresholdMin: number;
}

export interface EndingSoonEntry {
  table: Table;
  info: TableStateOverdue | TableStateWarning | TableStateActive;
}
