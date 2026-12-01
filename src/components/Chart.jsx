import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { animate, AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { DATASETS, niceMax } from '../lib/data.js';
import { EASE } from './ui.jsx';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function pointLabel(key, i, n) {
  if (key === 'today') {
    if (i === n - 1) return 'Now';
    const mins = Math.round((i * 24 * 60) / (n - 1));
    const h = Math.floor(mins / 60);
    const m = String(mins % 60).padStart(2, '0');
    return `${h % 12 === 0 ? 12 : h % 12}:${m} ${h < 12 ? 'AM' : 'PM'}`;
  }
  if (key === 'week') {
    const hours = (i * 7 * 24) / (n - 1);
    const day = Math.min(6, Math.floor(hours / 24));
    const h = Math.floor(hours % 24);
    return `${DAYS[day]} ${h % 12 === 0 ? 12 : h % 12} ${h < 12 ? 'AM' : 'PM'}`;
  }
  return i === n - 1 ? 'Dec 1' : `Nov ${2 + i}`;
}

function smooth(pts) {
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}

const fmtAxis = (v) => {
  if (v < 1000) return `$${Math.round(v)}`;
  const k = v / 1000;
  return `$${k >= 10 ? Math.round(k) : parseFloat(k.toFixed(1))}k`;
};

export default function RevenueChart({ dataset }) {
  const wrapRef = useRef(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const reduce = useReducedMotion();
  const inView = useInView(wrapRef, { once: true, margin: '0px 0px -10% 0px' });
  const target = DATASETS[dataset];

  const [view, setView] = useState(() => ({ vals: target.values, max: niceMax(target.values) }));
  const viewRef = useRef(view);
  const [hover, setHover] = useState(null);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const from = viewRef.current;
    const to = { vals: target.values, max: niceMax(target.values) };
    if (from.vals === to.vals) return undefined;
    if (reduce) {
      viewRef.current = to;
      setView(to);
      return undefined;
    }
    const c = animate(0, 1, {
      duration: 1.1,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (t) => {
        const next = {
          vals: from.vals.map((v, i) => v + (to.vals[i] - v) * t),
          max: from.max + (to.max - from.max) * t,
        };
        viewRef.current = next;
        setView(next);
      },
      onComplete: () => {
        viewRef.current = to;
        setView(to);
      },
    });
    return () => c.stop();
  }, [target, reduce]);

  const narrow = size.w < 520;
  const pad = { l: narrow ? 40 : 52, r: narrow ? 10 : 16, t: 18, b: 32 };
  const iw = Math.max(0, size.w - pad.l - pad.r);
  const ih = Math.max(0, size.h - pad.t - pad.b);
  const n = view.vals.length;

  const pts = useMemo(
    () => view.vals.map((v, i) => [pad.l + (i / (n - 1)) * iw, pad.t + ih - (v / view.max) * ih]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [view, iw, ih, pad.l, pad.t]
  );
  const line = size.w ? smooth(pts) : '';
  const area = size.w ? `${line} L${pad.l + iw},${pad.t + ih} L${pad.l},${pad.t + ih} Z` : '';
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const last = pts[n - 1];

  const onMove = (e) => {
    const r = wrapRef.current.getBoundingClientRect();
    const x = e.clientX - r.left - pad.l;
    const i = Math.round(Math.min(1, Math.max(0, x / iw)) * (n - 1));
    setHover(i);
  };

  const hp = hover != null ? pts[hover] : null;

  return (
    <div className="chart" ref={wrapRef} onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => setHover(null)}>
      {size.w > 0 && (
        <svg width={size.w} height={size.h} role="img" aria-label={`${target.caption}: total $${target.total.toLocaleString('en-US')}`}>
          <defs>
            <linearGradient id="chart-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#6470ff" stopOpacity="0.38" />
              <stop offset="0.6" stopColor="#6470ff" stopOpacity="0.08" />
              <stop offset="1" stopColor="#6470ff" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="chart-line" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#464ce0" />
              <stop offset="0.7" stopColor="#8f9aff" />
              <stop offset="1" stopColor="#3ddcf2" />
            </linearGradient>
            <filter id="chart-glow" x="-10%" y="-30%" width="120%" height="160%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
            <clipPath id="chart-clip">
              <motion.rect
                x="0"
                y="0"
                height={size.h}
                initial={{ width: reduce ? size.w : 0 }}
                animate={{ width: inView || reduce ? size.w : 0 }}
                transition={{ duration: 1.8, ease: EASE }}
              />
            </clipPath>
          </defs>

          {ticks.map((t) => {
            const y = pad.t + ih - t * ih;
            return (
              <g key={t}>
                <line x1={pad.l} x2={pad.l + iw} y1={y} y2={y} className="chart-grid" />
                <text x={pad.l - 10} y={y + 4} textAnchor="end" className="chart-axis">
                  {fmtAxis(view.max * t)}
                </text>
              </g>
            );
          })}
          {target.xLabels.map((l, i) => {
            const x = pad.l + (i / (target.xLabels.length - 1)) * iw;
            const anchor = i === 0 ? 'start' : i === target.xLabels.length - 1 ? 'end' : 'middle';
            return (
              <text key={`${dataset}-${l}`} x={x} y={size.h - 8} textAnchor={anchor} className="chart-axis chart-axis-x">
                {l}
              </text>
            );
          })}

          <g clipPath="url(#chart-clip)">
            <path d={area} fill="url(#chart-area)" />
            <path d={line} fill="none" stroke="#6470ff" strokeWidth="6" opacity="0.35" filter="url(#chart-glow)" />
            <path d={line} fill="none" stroke="url(#chart-line)" strokeWidth="2.5" strokeLinecap="round" />
          </g>

          {last && (
            <motion.g
              initial={{ opacity: 0 }}
              animate={{ opacity: inView || reduce ? 1 : 0 }}
              transition={{ delay: reduce ? 0 : 1.6, duration: 0.5 }}
            >
              <circle cx={last[0]} cy={last[1]} r="12" className="chart-pulse" />
              <circle cx={last[0]} cy={last[1]} r="5" fill="#22d3ee" stroke="#050508" strokeWidth="2" />
            </motion.g>
          )}

          {hp && (
            <g pointerEvents="none">
              <line x1={hp[0]} x2={hp[0]} y1={pad.t} y2={pad.t + ih} className="chart-cross" />
              <circle cx={hp[0]} cy={hp[1]} r="6" fill="#050508" stroke="#b4bcff" strokeWidth="2.5" />
            </g>
          )}
        </svg>
      )}
      <AnimatePresence>
        {hp && (
          <motion.div
            className="chart-tip"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            style={{
              left: Math.min(Math.max(hp[0], 70), size.w - 70),
              top: Math.max(hp[1] - 64, 0),
            }}
          >
            <span className="mono">{pointLabel(dataset, hover, n)}</span>
            <strong className="tabnum">${Math.round(view.vals[hover]).toLocaleString('en-US')}</strong>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
