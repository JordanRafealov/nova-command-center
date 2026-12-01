import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { AnimatedNumber, EASE, Reveal, SectionHeader, TiltCard, Check } from './ui.jsx';
import { fmtMoney } from '../lib/live.jsx';

function useActive(ref) {
  const inView = useInView(ref, { margin: '0px 0px -5% 0px' });
  const reduce = useReducedMotion();
  return inView && !reduce;
}

/* ---------- Inbox autopilot ---------- */
const MAILS = [
  ['Priya Shah', 'Retainer renewal for Q1?', 'PS'],
  ['Leo Martin', 'Can I pay by invoice?', 'LM'],
  ['Northwind Co.', 'Ready to get started', 'NC'],
  ['Ava Chen', 'Quick question on pricing', 'AC'],
  ['Sam Ortiz', 'Can we move our call?', 'SO'],
  ['Hana Ito', 'Loved the proposal!', 'HI'],
];

const REPLIES = [
  ['Priya Shah', 'Absolutely, renewing Q1 now. Updated retainer is attached.'],
  ['Leo Martin', "Of course. I've sent a Net-15 invoice to your inbox."],
  ['Northwind Co.', 'Welcome aboard! Your onboarding pack is on its way.'],
  ['Ava Chen', 'Great question. Pro is $79/mo and covers all 12 agents.'],
];

function ReplyTyper() {
  const ref = useRef(null);
  const active = useActive(ref);
  const [idx, setIdx] = useState(0);
  const [n, setN] = useState(0);
  const [to, text] = REPLIES[idx % REPLIES.length];

  useEffect(() => {
    if (!active) return undefined;
    if (n < text.length) {
      const id = setTimeout(() => setN((x) => x + 1), 26 + Math.random() * 38);
      return () => clearTimeout(id);
    }
    const id = setTimeout(() => {
      setIdx((i) => i + 1);
      setN(0);
    }, 1900);
    return () => clearTimeout(id);
  }, [active, n, text]);

  const shown = active || n > 0 ? text.slice(0, n) : text;
  const sent = shown.length === text.length;

  return (
    <div className="reply-typer" ref={ref}>
      <div className="reply-head mono">
        <span className="reply-dot" />
        <span className="reply-to">
          Replying to <b>{to}</b>
        </span>
        <span className={`st ${sent ? 'st-done' : 'st-draft'}`}>
          {sent ? (
            <>
              <Check size={11} /> Sent
            </>
          ) : (
            'Writing'
          )}
        </span>
      </div>
      <p className="reply-text">
        {shown}
        {!sent && <span className="reply-caret" aria-hidden />}
      </p>
    </div>
  );
}

function InboxVisual() {
  const ref = useRef(null);
  const active = useActive(ref);
  const [items, setItems] = useState(() =>
    MAILS.slice(0, 4).map((m, i) => ({ m, id: i, state: 'done' }))
  );
  const n = useRef(4);

  useEffect(() => {
    if (!active) return undefined;
    const timers = [];
    const id = setInterval(() => {
      const myId = n.current;
      const m = MAILS[myId % MAILS.length];
      n.current += 1;
      setItems((prev) => [{ m, id: myId, state: 'new' }, ...prev].slice(0, 4));
      timers.push(setTimeout(() => setItems((p) => p.map((x) => (x.id === myId ? { ...x, state: 'drafting' } : x))), 700));
      timers.push(setTimeout(() => setItems((p) => p.map((x) => (x.id === myId ? { ...x, state: 'done' } : x))), 1900));
    }, 2600);
    return () => {
      clearInterval(id);
      timers.forEach(clearTimeout);
    };
  }, [active]);

  return (
    <div className="mv-inbox-wrap">
      <ReplyTyper />
      <div className="mv-inbox" ref={ref}>
      <AnimatePresence initial={false}>
        {items.map(({ m, id, state }) => (
          <motion.div
            key={id}
            layout
            className={`mail mail-${state}`}
            initial={{ opacity: 0, y: -18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.25 } }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <span className="mail-avatar">{m[2]}</span>
            <div className="mail-body">
              <div className="mail-from">{m[0]}</div>
              <div className="mail-subj">{m[1]}</div>
            </div>
            <span className="mail-state mono">
              {state === 'new' && <span className="st st-new">New</span>}
              {state === 'drafting' && (
                <span className="st st-draft">
                  Drafting
                  <span className="typing" aria-hidden>
                    <i />
                    <i />
                    <i />
                  </span>
                </span>
              )}
              {state === 'done' && (
                <span className="st st-done">
                  <Check size={11} /> Replied
                </span>
              )}
            </span>
          </motion.div>
        ))}
      </AnimatePresence>
      </div>
    </div>
  );
}

/* ---------- Smart booking ---------- */
function BookingVisual() {
  const days = ['M', 'T', 'W', 'T', 'F'];
  const filled = [1, 3, 6, 8, 11, 14, 17, 18];
  return (
    <div className="mv-cal" aria-hidden>
      <div className="cal-head">
        {days.map((d, i) => (
          <span key={i} className="mono">{d}</span>
        ))}
      </div>
      <div className="cal-grid">
        {Array.from({ length: 20 }).map((_, i) => {
          const idx = filled.indexOf(i);
          const hot = i === 13;
          return (
            <span
              key={i}
              className={`cal-cell ${idx > -1 ? 'is-filled' : ''} ${hot ? 'is-hot' : ''}`}
              style={{ '--d': `${(idx > -1 ? idx : 9) * 0.28}s` }}
            />
          );
        })}
      </div>
      <div className="cal-toast">
        <span className="dot dot-hot" />
        <span>Call with Sam · Thu 2:30</span>
      </div>
    </div>
  );
}

/* ---------- Live revenue ---------- */
function RevenueVisual() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const active = useActive(ref);
  const [v, setV] = useState(4280);
  useEffect(() => {
    if (!active) return undefined;
    const id = setInterval(() => setV((x) => x + 20 + Math.round(Math.random() * 80)), 2400);
    return () => clearInterval(id);
  }, [active]);
  const d = 'M0,62 C18,58 26,48 40,50 C56,52 62,36 78,38 C94,40 100,26 116,24 C130,22 138,30 150,18 C162,8 170,12 180,6';
  return (
    <div className="mv-rev" ref={ref}>
      <div className="rev-num">
        <AnimatedNumber value={v} from={0} start={inView} format={fmtMoney} duration={1.4} />
      </div>
      <svg viewBox="0 0 180 70" className="rev-svg" aria-hidden>
        <defs>
          <linearGradient id="rev-a" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6470ff" stopOpacity="0.35" />
            <stop offset="1" stopColor="#6470ff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <motion.path
          d={`${d} L180,70 L0,70 Z`}
          fill="url(#rev-a)"
          initial={{ opacity: 0 }}
          animate={{ opacity: inView ? 1 : 0 }}
          transition={{ duration: 1, delay: 0.8 }}
        />
        <motion.path
          d={d}
          fill="none"
          stroke="#8f9aff"
          strokeWidth="2"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: inView ? 1 : 0 }}
          transition={{ duration: 1.6, ease: EASE }}
        />
        <circle cx="180" cy="6" r="3.5" fill="#22d3ee" className="rev-dot" />
      </svg>
    </div>
  );
}

/* ---------- Agent marketplace ---------- */
const ORBIT_A = ['MAIL', 'CAL', 'PAY'];
const ORBIT_B = ['SEO', 'CRM', 'ADS', 'TAX'];
function MarketVisual() {
  const rings = [
    ['ring-a', ORBIT_A, 0],
    ['ring-b', ORBIT_B, 20],
  ];
  return (
    <div className="mv-orbit" aria-hidden>
      {rings.map(([cls, items, off]) => (
        <div key={cls} className={`orbit-ring ${cls}`}>
          {items.map((g, i) => (
            <span key={g} className="orbit-chip" style={{ '--a': `${(360 / items.length) * i + off}deg` }}>
              <span className="orbit-upright">
                <b className={`orbit-label ${g === 'PAY' ? 'is-hot' : ''}`}>{g}</b>
              </span>
            </span>
          ))}
        </div>
      ))}
      <div className="orbit-core">N</div>
    </div>
  );
}

/* ---------- Voice commands ---------- */
const COMMANDS = ['“Move my 3 PM to Friday.”', '“How much did we make today?”', '“Reply yes to Priya.”'];
function VoiceVisual() {
  const ref = useRef(null);
  const active = useActive(ref);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!active) return undefined;
    const id = setInterval(() => setI((x) => (x + 1) % COMMANDS.length), 3000);
    return () => clearInterval(id);
  }, [active]);
  return (
    <div className="mv-voice" ref={ref}>
      <div className="wave" aria-hidden>
        {Array.from({ length: 28 }).map((_, k) => (
          <span key={k} style={{ '--d': `${(k % 7) * 0.11 + (k % 3) * 0.07}s`, '--h': `${30 + ((k * 37) % 70)}%` }} />
        ))}
      </div>
      <div className="voice-cmd">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={i}
            initial={{ opacity: 0, y: 6, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -6, filter: 'blur(4px)' }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            {COMMANDS[i]}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ---------- Weekly CEO report ---------- */
const BARS = [42, 55, 48, 70, 62, 84, 96];
const INSIGHTS = [
  ['Revenue', '+18% this week', 'violet'],
  ['Top channel', 'Referrals, 41%', 'violet'],
  ['Needs you', '2 proposals to sign', 'hot'],
];
function ReportVisual() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  return (
    <div className="mv-report" ref={ref}>
      <div className="report-doc">
        <div className="report-meta mono">
          <span>CEO REPORT · WEEK 48</span>
          <span>Mon 7:00 AM</span>
        </div>
        <ul>
          {INSIGHTS.map(([k, v, tone], i) => (
            <motion.li
              key={k}
              initial={{ opacity: 0, x: -12 }}
              animate={inView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.7, ease: EASE, delay: 0.5 + i * 0.25 }}
            >
              <span className={`report-bullet b-${tone}`} />
              <span className="report-k">{k}</span>
              <span className="report-v">{v}</span>
            </motion.li>
          ))}
        </ul>
      </div>
      <div className="report-bars" aria-hidden>
        {BARS.map((h, i) => (
          <div key={i} className="report-bar-col">
            <motion.span
              className={`report-bar ${i === BARS.length - 1 ? 'is-hot' : ''}`}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: inView ? h / 100 : 0 }}
              transition={{ duration: 1.1, ease: EASE, delay: 0.2 + i * 0.08 }}
            />
            <span className="mono">{['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const TILES = [
  {
    key: 'inbox',
    size: 'lg',
    kicker: 'Inbox autopilot',
    title: 'Your inbox answers itself.',
    body: 'NOVA reads every email, drafts replies in your voice and sends the routine ones. You only see what truly needs you.',
    Visual: InboxVisual,
  },
  { key: 'booking', size: 'sm', kicker: 'Smart booking', title: 'Meetings book themselves.', Visual: BookingVisual },
  { key: 'revenue', size: 'sm', kicker: 'Live revenue', title: 'Money, in real time.', Visual: RevenueVisual },
  { key: 'market', size: 'sm', kicker: 'Agent marketplace', title: 'Hire an agent in one click.', Visual: MarketVisual },
  { key: 'voice', size: 'sm', kicker: 'Voice commands', title: 'Just say it.', Visual: VoiceVisual },
  {
    key: 'report',
    size: 'wide',
    kicker: 'Weekly CEO report',
    title: 'Monday morning, already briefed.',
    body: 'Every week NOVA writes you a one-page report: what grew, what slipped and the three decisions only you can make.',
    Visual: ReportVisual,
  },
];

export default function Bento() {
  return (
    <section className="section" id="features">
      <div className="container">
        <SectionHeader
          eyebrow="03 — Features"
          title={
            <>
              Six agents.
              <br className="br-mobile" /> <span className="muted">Zero busywork.</span>
            </>
          }
          sub="Each one handles a job you used to do at 11 PM. Together they run the business while you build it."
        />
        <div className="bento">
          {TILES.map(({ key, size, kicker, title, body, Visual }, i) => (
            <Reveal key={key} className={`bento-cell bento-${size} bento-${key}`} delay={(i % 3) * 0.08} y={36}>
              <TiltCard className="tile glass" max={size === 'sm' ? 6 : 3}>
                <div className="tile-visual">
                  <Visual />
                </div>
                <div className="tile-copy">
                  <p className="tile-kicker mono">{kicker}</p>
                  <h3 className="tile-title">{title}</h3>
                  {body && <p className="tile-body">{body}</p>}
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
