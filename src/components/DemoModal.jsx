import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { fmtInt, fmtMoney } from '../lib/live.jsx';
import { Check, EASE } from './ui.jsx';

const DURATION = 15;

const SCENES = [
  { key: 'inbox', start: 0, end: 5, step: 'Inbox Agent', label: 'Replies to Priya in your voice' },
  { key: 'booking', start: 5, end: 10, step: 'Booking Agent', label: 'Books the follow-up call' },
  { key: 'revenue', start: 10, end: DURATION, step: 'Finance Agent', label: 'Invoice paid, revenue ticks up' },
];

const REPLY =
  "Hi Priya, happy to renew for Q1. I've attached the updated retainer and held Thursday 2:30 PM to walk through the next phase. Talk soon, Maya";

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const SLOTS = ['9:00', '11:00', '2:30', '4:00'];
const BUSY = new Set(['0-0', '1-1', '2-0', '2-3', '3-1', '4-2', '1-3', '0-2']);
const SCAN = ['0-1', '1-0', '1-2', '2-1', '2-2', '3-0', '3-2'];
const TARGET = '3-2';

const REV_FROM = 12480;
const REV_TO = 14880;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = (x) => 1 - Math.pow(1 - x, 3);

function useTimeline(open) {
  const [t, setT] = useState(0);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (!open) return undefined;
    setT(0);
    let raf;
    const t0 = performance.now();
    const loop = (now) => {
      const next = Math.min(DURATION, (now - t0) / 1000);
      setT(next);
      if (next < DURATION) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [open, run]);
  const replay = useCallback(() => setRun((r) => r + 1), []);
  return [t, replay];
}

function InboxScene({ t }) {
  const typed = Math.round(clamp((t - 1.2) / 2.6) * REPLY.length);
  const sent = t >= 4.2;
  const state = t < 0.6 ? 'new' : t < 1.2 ? 'reading' : sent ? 'done' : 'drafting';
  return (
    <div className="dm-inbox">
      <div className={`dm-mail mail-${state === 'reading' ? 'drafting' : state}`}>
        <span className="mail-avatar">PS</span>
        <div className="mail-body">
          <div className="dm-mail-top">
            <span className="mail-from">Priya Shah</span>
            <span className="mono dm-time">9:41 AM</span>
          </div>
          <div className="dm-mail-subj">Retainer renewal for Q1?</div>
          <p className="dm-mail-text">
            Hi Maya, loved working together this quarter. Can we renew for Q1? Keen to chat about the next phase too.
          </p>
        </div>
        <span className="mail-state mono">
          {state === 'new' && <span className="st st-new">New</span>}
          {state === 'reading' && <span className="st st-draft">Reading</span>}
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
      </div>

      <motion.div
        className="dm-reply"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: t >= 1 ? 1 : 0, y: t >= 1 ? 0 : 16 }}
        transition={{ duration: 0.5, ease: EASE }}
      >
        <div className="dm-reply-head mono">
          <span className="dm-agent-dot" /> NOVA · writing in your voice
        </div>
        <p className="dm-reply-text">
          {REPLY.slice(0, typed)}
          {!sent && <span className="dm-caret" aria-hidden />}
        </p>
        <div className="dm-reply-foot">
          <span className="mono dm-reply-meta">{sent ? 'Delivered just now' : `${typed} / ${REPLY.length}`}</span>
          <motion.span
            className={`dm-send ${sent ? 'is-sent' : ''}`}
            animate={{ scale: t >= 3.95 && t < 4.2 ? 0.92 : 1 }}
            transition={{ duration: 0.15 }}
          >
            {sent ? (
              <>
                <Check size={12} /> Sent
              </>
            ) : (
              'Send'
            )}
          </motion.span>
        </div>
      </motion.div>
    </div>
  );
}

function BookingScene({ t }) {
  const local = t - 5;
  const scanIdx = local >= 0.5 && local < 2.4 ? Math.floor(((local - 0.5) / 1.9) * SCAN.length) : -1;
  const booked = local >= 2.5;
  return (
    <div className="dm-booking">
      <div className="dm-cal">
        <div className="dm-cal-row dm-cal-head mono">
          <span />
          {DAYS.map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>
        {SLOTS.map((slot, r) => (
          <div className="dm-cal-row" key={slot}>
            <span className="mono dm-slot">{slot}</span>
            {DAYS.map((d, c) => {
              const id = `${c}-${r}`;
              const isBusy = BUSY.has(id);
              const isScan = SCAN[scanIdx] === id;
              const isBooked = booked && id === TARGET;
              return (
                <span key={id} className={`dm-cell ${isBusy ? 'is-busy' : ''} ${isScan ? 'is-scan' : ''}`}>
                  <AnimatePresence>
                    {isBooked && (
                      <motion.span
                        className="dm-event"
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ type: 'spring', stiffness: 380, damping: 22 }}
                      >
                        Priya · Q1
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <div className="dm-booking-status mono">
        {local < 0.5 && 'Reading both calendars…'}
        {local >= 0.5 && !booked && 'Finding a time that works for both…'}
        {booked && 'Thu 2:30 PM · 30 min · Google Meet'}
      </div>
      <AnimatePresence>
        {local >= 3.2 && (
          <motion.div
            className="dm-toast"
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <span className="dm-toast-icon">
              <Check size={12} />
            </span>
            <div>
              <div className="dm-toast-title">Priya accepted the invite</div>
              <div className="dm-toast-sub">Agenda and retainer attached automatically</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const CHART = 'M0,120 C30,112 50,96 80,98 C110,100 130,78 160,80 C190,82 210,60 240,58 C270,56 290,44 320,40';
const CHART_UP = 'M320,40 C340,36 356,20 380,10';

function RevenueScene({ t }) {
  const local = t - 10;
  const paid = local >= 1;
  return (
    <div className="dm-revenue">
      <div className="dm-rev-chart">
        <svg viewBox="0 0 380 130" preserveAspectRatio="none" aria-hidden>
          <defs>
            <linearGradient id="dm-line" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#6470ff" />
              <stop offset="1" stopColor="#22d3ee" />
            </linearGradient>
          </defs>
          {[32, 64, 96].map((y) => (
            <line key={y} x1="0" x2="380" y1={y} y2={y} stroke="rgba(245,243,238,0.06)" strokeDasharray="4 6" vectorEffect="non-scaling-stroke" />
          ))}
          <path d={CHART} fill="none" stroke="url(#dm-line)" strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <motion.path
            d={CHART_UP}
            fill="none"
            stroke="#22d3ee"
            strokeWidth="2.5"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: clamp((local - 1.1) / 1.4) }}
            transition={{ duration: 0.1 }}
          />
        </svg>
      </div>
      <motion.div
        className="dm-invoice"
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: local >= 0.4 ? 1 : 0, x: local >= 0.4 ? 0 : -16 }}
        transition={{ duration: 0.5, ease: EASE }}
      >
        <span className="mono dm-invoice-id">#1043</span>
        <span className="dm-invoice-name">Priya Shah · Q1 retainer</span>
        <span className="dm-invoice-amt tabnum">$2,400</span>
        <span className={`st ${paid ? 'st-done' : 'st-draft'}`}>
          {paid ? (
            <>
              <Check size={11} /> Paid
            </>
          ) : (
            'Sent'
          )}
        </span>
      </motion.div>
      <AnimatePresence>
        {local >= 3.4 && (
          <motion.p
            className="dm-outro"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            Three jobs done in 15 seconds. <span>You didn&apos;t touch a thing.</span>
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

const SCENE_VIEWS = { inbox: InboxScene, booking: BookingScene, revenue: RevenueScene };

export default function DemoModal({ open, onClose }) {
  const [t, replay] = useTimeline(open);
  const closeRef = useRef(null);
  const scene = SCENES.find((s) => t < s.end) || SCENES[SCENES.length - 1];
  const done = t >= DURATION;
  const View = SCENE_VIEWS[scene.key];

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.activeElement;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      prev?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  const replies = 214 + (t >= 4.2 ? 1 : 0);
  const meetings = 18 + (t >= 7.5 ? 1 : 0);
  const revenue = REV_FROM + (REV_TO - REV_FROM) * easeOut(clamp((t - 11) / 1.8));

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="dm-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={onClose}
        >
          <motion.div
            className="dm-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="NOVA product walkthrough"
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: 0.5, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
          >
            <header className="dm-top">
              <div className="dm-title">
                <span className="dot dot-live" />
                <span className="mono">NOVA · live walkthrough</span>
              </div>
              <button ref={closeRef} className="dm-close" onClick={onClose} aria-label="Close demo">
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
                  <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </button>
            </header>

            <div className="dm-kpis">
              <div className="dm-kpi">
                <span className="dm-kpi-label">Replies sent</span>
                <span className={`dm-kpi-value tabnum ${t >= 4.2 && t < 5.4 ? 'is-bump' : ''}`}>{fmtInt(replies)}</span>
              </div>
              <div className="dm-kpi">
                <span className="dm-kpi-label">Meetings booked</span>
                <span className={`dm-kpi-value tabnum ${t >= 7.5 && t < 8.7 ? 'is-bump' : ''}`}>{fmtInt(meetings)}</span>
              </div>
              <div className="dm-kpi dm-kpi-rev">
                <span className="dm-kpi-label">Revenue today</span>
                <span className={`dm-kpi-value tabnum ${t >= 11 && t < 13.4 ? 'is-bump' : ''}`}>{fmtMoney(revenue)}</span>
              </div>
            </div>

            <div className="dm-body">
              <ol className="dm-steps">
                {SCENES.map((s, i) => {
                  const p = clamp((t - s.start) / (s.end - s.start));
                  return (
                    <li key={s.key} className={`dm-step ${scene.key === s.key ? 'is-active' : ''} ${p >= 1 ? 'is-done' : ''}`}>
                      <span className="dm-step-num mono">{p >= 1 ? <Check size={11} /> : `0${i + 1}`}</span>
                      <div className="dm-step-copy">
                        <span className="dm-step-agent">{s.step}</span>
                        <span className="dm-step-label">{s.label}</span>
                      </div>
                      <span className="dm-step-bar">
                        <span style={{ transform: `scaleX(${p})` }} />
                      </span>
                    </li>
                  );
                })}
              </ol>

              <div className="dm-stage">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={scene.key}
                    className="dm-scene"
                    initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, y: -14, filter: 'blur(6px)' }}
                    transition={{ duration: 0.45, ease: EASE }}
                  >
                    <View t={t} />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            <footer className="dm-foot">
              <div className="dm-progress" aria-hidden>
                <span style={{ transform: `scaleX(${t / DURATION})` }} />
              </div>
              <div className="dm-foot-row">
                <span className="mono dm-clock tabnum">
                  0:{String(Math.floor(t)).padStart(2, '0')} / 0:{DURATION}
                </span>
                {done ? (
                  <button className="btn btn-ghost dm-replay" onClick={replay}>
                    Replay
                  </button>
                ) : (
                  <span className="mono dm-caption">{scene.label}</span>
                )}
              </div>
            </footer>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
