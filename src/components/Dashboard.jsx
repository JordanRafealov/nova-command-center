import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { DATASETS } from '../lib/data.js';
import RevenueChart from './Chart.jsx';
import { AnimatedNumber, EASE, Reveal, SectionHeader } from './ui.jsx';
import { fmtMoney } from '../lib/live.jsx';

const TABS = ['today', 'week', 'month'];

const AGENTS = [
  {
    name: 'Inbox Agent',
    status: 'Replying',
    tone: 'green',
    icon: 'M3 6.5l9 6 9-6 M4 5h16v14H4z',
    tasks: [
      'Replying to Priya Shah · retainer renewal',
      'Answering Leo · “Can I pay by invoice?”',
      'Sending welcome pack to Northwind',
      'Following up with 4 cold threads',
    ],
    progress: true,
  },
  {
    name: 'Booking Agent',
    status: 'Scheduling',
    tone: 'violet',
    icon: 'M4 6h16v14H4z M4 10h16 M9 3v4 M15 3v4',
    tasks: [
      'Finding a slot for Sam · Thu or Fri',
      'Booked discovery call · Thu 2:30 PM',
      'Moving Maya’s 1:1 to next week',
      'Sending reminders for tomorrow',
    ],
    progress: true,
  },
  {
    name: 'Report Agent',
    status: 'Idle',
    tone: 'gray',
    icon: 'M5 20V10 M12 20V4 M19 20v-7',
    tasks: ['Next CEO report · Monday 7:00 AM'],
    progress: false,
  },
];

function AgentRow({ agent, index, active }) {
  const [t, setT] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!active || reduce || agent.tasks.length < 2) return undefined;
    const id = setInterval(() => setT((x) => (x + 1) % agent.tasks.length), 2800 + index * 700);
    return () => clearInterval(id);
  }, [active, reduce, agent.tasks.length, index]);

  return (
    <motion.li
      className={`agent agent-${agent.tone}`}
      initial={{ opacity: 0, x: 16 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, ease: EASE, delay: 0.2 + index * 0.1 }}
    >
      <div className="agent-icon">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
          <path d={agent.icon} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="agent-body">
        <div className="agent-top">
          <span className="agent-name">{agent.name}</span>
          <span className={`agent-status s-${agent.tone}`}>
            <span className={`status-dot ${agent.tone !== 'gray' ? 'is-pulsing' : ''}`} />
            {agent.status}
            {agent.tone === 'green' && (
              <span className="typing" aria-hidden>
                <i />
                <i />
                <i />
              </span>
            )}
          </span>
        </div>
        <div className="agent-task">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={t}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              {agent.tasks[t]}
            </motion.span>
          </AnimatePresence>
        </div>
        {agent.progress && (
          <div className="agent-bar">
            <motion.span key={t} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 2.8 + index * 0.7, ease: 'linear' }} />
          </div>
        )}
      </div>
    </motion.li>
  );
}

export default function Dashboard() {
  const [tab, setTab] = useState('month');
  const ds = DATASETS[tab];
  const panelRef = useRef(null);
  const active = useInView(panelRef, { margin: '0px 0px -10% 0px' });

  const onKey = (e) => {
    const i = TABS.indexOf(tab);
    if (e.key === 'ArrowRight') setTab(TABS[(i + 1) % TABS.length]);
    if (e.key === 'ArrowLeft') setTab(TABS[(i + TABS.length - 1) % TABS.length]);
  };

  return (
    <section className="section" id="dashboard">
      <div className="container">
        <SectionHeader
          eyebrow="02 — Live dashboard"
          title={
            <>
              Every number. Every agent.
              <br className="br-desktop" /> <span className="muted">One pane of glass.</span>
            </>
          }
          sub="Watch revenue move in real time while your agents work the inbox, the calendar and the reports. Switch the range and the chart flows with you."
        />

        <Reveal className="dash glass" y={40}>
          <div ref={panelRef} className="dash-inner">
            <div className="dash-main">
              <div className="dash-head">
                <div>
                  <div className="dash-caption mono">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={tab}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.25 }}
                      >
                        {ds.caption}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                  <div className="dash-total">
                    <AnimatedNumber value={ds.total} from={ds.total} format={fmtMoney} duration={1.1} />
                    <span className="dash-delta mono">
                      <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden>
                        <path d="M5 1.5L9 7H1z" fill="currentColor" />
                      </svg>
                      {ds.delta}
                    </span>
                  </div>
                  <div className="dash-compare">{ds.compare} · demo data</div>
                </div>
                <div className="tabs" role="tablist" aria-label="Chart range" onKeyDown={onKey}>
                  {TABS.map((k) => (
                    <button
                      key={k}
                      role="tab"
                      aria-selected={tab === k}
                      tabIndex={tab === k ? 0 : -1}
                      className={`tab ${tab === k ? 'is-active' : ''}`}
                      onClick={() => setTab(k)}
                    >
                      {tab === k && (
                        <motion.span layoutId="tab-pill" className="tab-pill" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />
                      )}
                      <span className="tab-label">{DATASETS[k].label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <RevenueChart dataset={tab} />
            </div>

            <aside className="dash-side">
              <div className="dash-side-head">
                <span className="dash-side-title">Agents</span>
                <span className="mono dash-side-meta">3 of 12 shown</span>
              </div>
              <ul className="agents">
                {AGENTS.map((a, i) => (
                  <AgentRow key={a.name} agent={a} index={i} active={active} />
                ))}
              </ul>
              <div className="dash-today">
                <div>
                  <span className="mono">Emails handled</span>
                  <strong className="tabnum">86</strong>
                </div>
                <div>
                  <span className="mono">Calls booked</span>
                  <strong className="tabnum">9</strong>
                </div>
                <div>
                  <span className="mono">Reports sent</span>
                  <strong className="tabnum">1</strong>
                </div>
              </div>
            </aside>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
