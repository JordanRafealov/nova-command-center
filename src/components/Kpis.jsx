import { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import { fmtInt, fmtMoney, useLive } from '../lib/live.jsx';
import { AnimatedNumber, EASE, Reveal } from './ui.jsx';

const ITEMS = [
  { key: 'revenue', label: 'Revenue today', fmt: fmtMoney, deltaFmt: (d) => `+$${d}`, sub: 'Stripe + Shopify' },
  { key: 'hours', label: 'Hours saved this week', fmt: fmtInt, deltaFmt: (d) => `+${d}h`, sub: 'vs. doing it by hand' },
  { key: 'agents', label: 'Agents running', fmt: fmtInt, deltaFmt: null, sub: 'all systems healthy' },
  { key: 'leads', label: 'Leads replied', fmt: fmtInt, deltaFmt: (d) => `+${d}`, sub: 'avg. reply in 42s' },
];

export default function Kpis() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -15% 0px' });
  const { metrics, lastDelta, running, start } = useLive();

  useEffect(() => {
    if (!inView) return undefined;
    const t = setTimeout(start, 2200);
    return () => clearTimeout(t);
  }, [inView, start]);

  return (
    <section className="kpis" aria-label="Live metrics">
      <div className="container">
        <Reveal className="kpi-strip glass" y={20}>
          <div ref={ref} className="kpi-grid">
            {ITEMS.map((it, i) => {
              const d = lastDelta?.[it.key];
              return (
                <div className="kpi" key={it.key}>
                  <div className="kpi-label mono">
                    <span className="kpi-index">0{i + 1}</span>
                    {it.label}
                  </div>
                  <div className="kpi-value">
                    <AnimatedNumber
                      value={metrics[it.key]}
                      from={0}
                      start={inView}
                      duration={running ? 0.9 : 2.2}
                      format={it.fmt}
                    />
                    <AnimatePresence>
                      {it.deltaFmt && d > 0 && (
                        <motion.span
                          key={lastDelta.id}
                          className="kpi-delta mono"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: [0, 1, 1, 0], y: [8, 0, -4, -12] }}
                          transition={{ duration: 2.4, ease: EASE, times: [0, 0.15, 0.7, 1] }}
                        >
                          {it.deltaFmt(d)}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="kpi-sub">
                    <span className={`dot ${running ? 'dot-live' : 'dot-idle'}`} />
                    {it.sub}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="kpi-foot mono">
            <span>Demo data</span>
            <span className="kpi-foot-sep" />
            <span>{running ? 'Ticking live every few seconds' : 'Connecting to agents…'}</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
