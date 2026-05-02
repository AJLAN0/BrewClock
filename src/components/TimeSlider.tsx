import { useState, useEffect, useRef } from 'react';

interface Props {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
}

export function TimeSlider({ value, onChange, min = 5, max = 180, step = 5 }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState(false);
  const pct = ((value - min) / (max - min)) * 100;

  function setFromEvent(clientX: number) {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const ratio = x / rect.width;
    const raw = min + ratio * (max - min);
    const snapped = Math.round(raw / step) * step;
    onChange(Math.max(min, Math.min(max, snapped)));
  }

  useEffect(() => {
    if (!drag) return;
    const move = (e: MouseEvent | TouchEvent) => {
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      setFromEvent(clientX);
    };
    const up = () => setDrag(false);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    window.addEventListener('touchmove', move as EventListener);
    window.addEventListener('touchend', up);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
      window.removeEventListener('touchmove', move as EventListener);
      window.removeEventListener('touchend', up);
    };
  }, [drag]);

  return (
    <div>
      <div
        ref={trackRef}
        onMouseDown={(e) => { setDrag(true); setFromEvent(e.clientX); }}
        onTouchStart={(e) => { setDrag(true); setFromEvent(e.touches[0].clientX); }}
        style={{ position: 'relative', height: 34, padding: '14px 0', cursor: 'pointer', userSelect: 'none' }}
      >
        <div style={{
          position: 'absolute', left: 0, right: 0, top: '50%',
          height: 6, transform: 'translateY(-50%)',
          background: 'rgba(0,0,0,0.4)',
          borderRadius: 99, border: '1px solid rgba(0,0,0,0.5)',
        }}>
          <div style={{
            width: `${pct}%`, height: '100%', borderRadius: 99,
            background: 'linear-gradient(90deg, #C77F1A, #F5A623, #FFC76A)',
            boxShadow: '0 0 14px rgba(245,166,35,0.5)',
          }}/>
        </div>
        <div style={{
          position: 'absolute', left: `${pct}%`, top: '50%',
          transform: 'translate(-50%, -50%)',
          width: 22, height: 22, borderRadius: 99,
          background: 'var(--accent-amber)',
          border: '2px solid #1A1208',
          boxShadow: '0 0 14px rgba(245,166,35,0.7), 0 2px 6px rgba(0,0,0,0.5)',
        }}/>
      </div>
      <div style={{ textAlign: 'center', marginTop: 6 }}>
        <span style={{
          fontFamily: 'var(--font-mono)', fontSize: 22, fontWeight: 500,
          color: 'var(--accent-amber)', letterSpacing: '0.04em',
          fontVariantNumeric: 'tabular-nums',
        }}>{value}</span>
        <span style={{
          fontFamily: 'var(--font-mono)', fontSize: 12,
          color: 'var(--text-muted)', marginLeft: 6,
          letterSpacing: '0.18em', textTransform: 'uppercase',
        }}>minutes</span>
      </div>
    </div>
  );
}
