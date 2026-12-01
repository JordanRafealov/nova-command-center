import { useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import Device from './Device.jsx';
import DemoModal from './DemoModal.jsx';
import { Arrow, EASE, Play, scrollToId } from './ui.jsx';

const word = {
  hidden: { opacity: 0, y: 36, filter: 'blur(10px)' },
  show: (i) => ({
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 1.1, ease: EASE, delay: 0.15 + i * 0.07 },
  }),
};

function Words({ text, offset = 0, className }) {
  return text.split(' ').map((w, i) => (
    <motion.span key={w + i} className={`word ${className || ''}`} variants={word} custom={offset + i}>
      {w}
    </motion.span>
  ));
}

export default function Hero() {
  const reduce = useReducedMotion();
  const [demoOpen, setDemoOpen] = useState(false);
  const { scrollY } = useScroll();
  const rotateX = useTransform(scrollY, [0, 520], reduce ? [0, 0] : [12, 0]);
  const scale = useTransform(scrollY, [0, 520], reduce ? [1, 1] : [0.95, 1]);
  const glow = useTransform(scrollY, [0, 520], [0.55, 1]);

  return (
    <section className="hero" id="top">
      <div className="container hero-copy">
        <motion.div
          className="pill"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.05 }}
        >
          <span className="dot dot-live" />
          <span className="mono">NOVA 1.0</span>
          <span className="pill-sep" />
          Early access is open
        </motion.div>

        <motion.h1 className="h1" initial="hidden" animate="show">
          <span className="line">
            <Words text="Your business," />
          </span>
          <span className="line">
            <Words text="on" offset={2} />
            <motion.span className="word gradient-text" variants={word} custom={3}>
              autopilot.
            </motion.span>
          </span>
        </motion.h1>

        <motion.p
          className="hero-sub"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: EASE, delay: 0.55 }}
        >
          One command center. Every AI agent. Live.
        </motion.p>

        <motion.div
          className="hero-ctas"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: EASE, delay: 0.68 }}
        >
          <button className="btn btn-primary btn-lg" onClick={() => scrollToId('cta')}>
            Get early access <Arrow />
          </button>
          <button className="btn btn-ghost btn-lg" onClick={() => setDemoOpen(true)} aria-haspopup="dialog">
            <span className="play-badge">
              <Play />
            </span>
            Watch the demo
          </button>
        </motion.div>
        <motion.p
          className="hero-note mono"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.9 }}
        >
          No credit card · Set up in 4 minutes · Cancel anytime
        </motion.p>
      </div>

      <div className="container hero-stage">
        <motion.div
          className="hero-device-wrap"
          initial={{ opacity: 0, y: 48 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.4, ease: EASE, delay: 0.45 }}
        >
          <motion.div className="hero-device-glow" style={{ opacity: glow }} aria-hidden />
          <motion.div style={{ rotateX, scale, transformPerspective: 1600, transformOrigin: '50% 0%' }}>
            <motion.div
              animate={reduce ? undefined : { y: [0, -12, 0] }}
              transition={{ duration: 7, ease: 'easeInOut', repeat: Infinity }}
            >
              <Device />
            </motion.div>
          </motion.div>
          <div className="hero-device-shadow" aria-hidden />
        </motion.div>
      </div>
      <DemoModal open={demoOpen} onClose={() => setDemoOpen(false)} />
    </section>
  );
}
