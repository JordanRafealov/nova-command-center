import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { fmtInt, fmtMoney, useLive } from '../lib/live.jsx';
import { DATASETS } from '../lib/data.js';
import { AnimatedNumber, EASE } from './ui.jsx';

const FEED = [
  { agent: 'Inbox', color: 'green', text: 'Replied to Priya about the Q1 retainer' },
  { agent: 'Booking', color: 'violet', text: 'Booked discovery call · Thu 2:30 PM' },
  { agent: 'Leads', color: 'orange', text: 'Qualified 3 new leads from the site form' },
  { agent: 'Finance', color: 'violet', text: 'Invoice #1042 paid · $1,200' },
  { agent: 'Inbox', color: 'green', text: 'Sent onboarding pack to Northwind' },
  { agent: 'Report', color: 'gray', text: 'Drafted Monday CEO summary' },
  { agent: 'Booking', color: 'violet', text: 'Moved 1:1 with Sam to Friday' },
  { agent: 'Leads', color: 'orange', text: 'Followed up with 12 warm leads' },
];

function useFeed(active, size) {
  const [items, setItems] = useState(() => FEED.slice(0, size).map((f, i) => ({ ...f, id: i, ago: `${(i + 1) * 2}m` })));
  const n = useRef(size);
  useEffect(() => {
    if (!active) return undefined;
    const id = setInterval(() => {
      const next = FEED[n.current % FEED.length];
      const item = { ...next, id: n.current, ago: 'now' };
      n.current += 1;
      setItems((prev) => [item, ...prev.map((p, i) => ({ ...p, ago: p.ago === 'now' ? '1m' : `${i + 2}m` }))].slice(0, size));
    }, 2600);
    return () => clearInterval(id);
  }, [active, size]);
  return items;
}

function MiniChart() {
  const vals = DATASETS.month.values;
  const { line, area, last } = useMemo(() => {
    const max = Math.max(...vals) * 1.12;
    const pts = vals.map((v, i) => [(i / (vals.length - 1)) * 600, 200 - (v / max) * 190]);
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[i + 2] || p2;
      d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`;
    }
    return { line: d, area: `${d} L600,200 L0,200 Z`, last: pts[pts.length - 1] };
  }, [vals]);

  return (
    <div className="s-chart">
      <svg viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden>
        <defs>
          <linearGradient id="dev-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9D6BFF" stopOpacity="0.45" />
            <stop offset="1" stopColor="#9D6BFF" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="dev-line" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#7B4DFF" />
            <stop offset="0.85" stopColor="#B593FF" />
            <stop offset="1" stopColor="#FF6A1F" />
          </linearGradient>
        </defs>
        {[50, 100, 150].map((y) => (
          <line key={y} x1="0" x2="600" y1={y} y2={y} stroke="rgba(245,243,238,0.06)" strokeDasharray="4 6" vectorEffect="non-scaling-stroke" />
        ))}
        <motion.path
          d={area}
          fill="url(#dev-area)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 1.4 }}
        />
        <motion.path
          d={line}
          fill="none"
          stroke="url(#dev-line)"
          strokeWidth="2.5"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2.2, ease: EASE, delay: 0.9 }}
        />
      </svg>
      <motion.span
        className="s-chart-dot"
        style={{ left: `${(last[0] / 600) * 100}%`, top: `${(last[1] / 200) * 100}%` }}
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 3, duration: 0.5 }}
      />
    </div>
  );
}

const NAV_ICONS = [
  'M4 5h16v14H4z M4 10h16',
  'M12 3v18 M3 12h18',
  'M4 19V9 M10 19V5 M16 19v-7 M22 19H2',
  'M4 6h16 M4 12h16 M4 18h10',
  'M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20 M12 7v5l3 2',
];

function Screen({ compact }) {
  const { metrics } = useLive();
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '-10% 0px' });
  const reduce = useReducedMotion();
  const feed = useFeed(inView && !reduce, compact ? 2 : 5);

  const kpis = [
    { label: 'Revenue today', value: metrics.revenue, fmt: fmtMoney, delta: '+12.4%' },
    { label: 'Hours saved', value: metrics.hours, fmt: fmtInt, delta: 'this week' },
    { label: 'Agents running', value: metrics.agents, fmt: fmtInt, delta: 'all healthy' },
    { label: 'Leads replied', value: metrics.leads, fmt: fmtInt, delta: '+38 today' },
  ];

  return (
    <div ref={ref} className={`s-root ${compact ? 'is-compact' : ''}`}>
      {!compact && (
        <aside className="s-side">
          <div className="s-logo">N</div>
          {NAV_ICONS.map((d, i) => (
            <div key={i} className={`s-nav ${i === 2 ? 'active' : ''}`}>
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
                <path d={d} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          ))}
          <div className="s-avatar">M</div>
        </aside>
      )}
      <div className="s-main">
        <header className="s-top">
          <div>
            <div className="s-hello">Good morning, Maya</div>
            <div className="s-date">Tuesday, Dec 1 · Everything is running</div>
          </div>
          <div className="s-top-right">
            {!compact && (
              <div className="s-search">
                <span>Ask NOVA anything…</span>
                <kbd>⌘K</kbd>
              </div>
            )}
            <div className="s-live">
              <span className="dot dot-live" /> LIVE
            </div>
          </div>
        </header>

        <div className="s-kpis">
          {kpis.map((k) => (
            <div className="s-kpi" key={k.label}>
              <div className="s-kpi-label">{k.label}</div>
              <div className="s-kpi-value">
                <AnimatedNumber value={k.value} from={k.value} format={k.fmt} duration={0.9} />
              </div>
              <div className="s-kpi-delta">{k.delta}</div>
            </div>
          ))}
        </div>

        <div className="s-grid">
          <div className="s-card s-card-chart">
            <div className="s-card-head">
              <div>
                <div className="s-card-title">Revenue</div>
                <div className="s-card-big">$112,480</div>
              </div>
              <div className="s-seg">
                <span>Today</span>
                <span>Week</span>
                <span className="on">Month</span>
              </div>
            </div>
            <MiniChart />
          </div>
          <div className="s-card s-card-feed">
            <div className="s-card-head">
              <div className="s-card-title">Agent activity</div>
              <div className="s-card-pill">12 live</div>
            </div>
            <ul className="s-feed">
              <AnimatePresence initial={false}>
                {feed.map((f) => (
                  <motion.li
                    key={f.id}
                    layout
                    initial={{ opacity: 0, y: -14, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.2 } }}
                    transition={{ duration: 0.6, ease: EASE }}
                  >
                    <span className={`s-feed-dot c-${f.color}`} />
                    <div className="s-feed-body">
                      <div className="s-feed-agent">
                        {f.agent} Agent <span>{f.ago}</span>
                      </div>
                      <div className="s-feed-text">{f.text}</div>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Device() {
  const wrapRef = useRef(null);
  const [w, setW] = useState(0);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    setW(el.getBoundingClientRect().width);
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const compact = w > 0 && w < 600;
  const DW = compact ? 720 : 1200;
  const DH = compact ? 1100 : 750;
  const scale = w ? w / DW : 0;

  return (
    <div className={`device ${compact ? 'is-tablet' : 'is-laptop'}`}>
      <div className="device-frame">
        <div className="device-cam" aria-hidden />
        <div
          ref={wrapRef}
          className="device-screen"
          style={{ height: w ? DH * scale : undefined }}
          role="img"
          aria-label="NOVA dashboard preview showing live revenue, hours saved, agents running, leads replied, a 30-day revenue chart and an agent activity feed"
        >
          {w > 0 && (
            <div className="screen-canvas" style={{ width: DW, height: DH, transform: `scale(${scale})` }}>
              <Screen compact={compact} />
            </div>
          )}
          <div className="device-glare" aria-hidden />
        </div>
      </div>
      {!compact && (
        <div className="device-base" aria-hidden>
          <div className="device-notch" />
        </div>
      )}
    </div>
  );
}
