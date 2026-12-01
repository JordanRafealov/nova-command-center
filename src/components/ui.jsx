import { useEffect, useRef } from 'react';
import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';

export const EASE = [0.16, 1, 0.3, 1];

export function Reveal({ children, delay = 0, y = 28, className, as = 'div', ...rest }) {
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 1, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </Comp>
  );
}

export function AnimatedNumber({ value, from = 0, start = true, duration = 1.8, format = (v) => v }) {
  const ref = useRef(null);
  const current = useRef(from);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (!start) {
      el.textContent = format(from);
      return undefined;
    }
    if (reduce) {
      current.current = value;
      el.textContent = format(value);
      return undefined;
    }
    const controls = animate(current.current, value, {
      duration,
      ease: EASE,
      onUpdate: (v) => {
        current.current = v;
        el.textContent = format(v);
      },
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, start, reduce]);

  return <span ref={ref} className="tabnum">{format(start ? current.current : from)}</span>;
}

export function TiltCard({ children, className = '', max = 5, glow = true, ...rest }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 160, damping: 20, mass: 0.6 });
  const sry = useSpring(ry, { stiffness: 160, damping: 20, mass: 0.6 });
  const mx = useMotionValue(50);
  const my = useMotionValue(50);
  const glowBg = useMotionTemplate`radial-gradient(400px circle at ${mx}% ${my}%, rgba(100,112,255,0.22), rgba(34,211,238,0.07) 42%, transparent 70%)`;
  const ringBg = useMotionTemplate`radial-gradient(240px circle at ${mx}% ${my}%, rgba(150,160,255,0.9), rgba(34,211,238,0.45) 40%, transparent 72%)`;
  const glowOpacity = useSpring(0, { stiffness: 200, damping: 30 });

  const onMove = (e) => {
    if (reduce || e.pointerType !== 'mouse') return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * max * 2);
    rx.set(-(py - 0.5) * max * 2);
    mx.set(px * 100);
    my.set(py * 100);
    glowOpacity.set(1);
  };
  const onLeave = () => {
    rx.set(0);
    ry.set(0);
    glowOpacity.set(0);
  };

  return (
    <motion.div
      ref={ref}
      className={`tilt ${className}`}
      style={{ rotateX: srx, rotateY: sry, transformPerspective: 1200 }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      {...rest}
    >
      {glow && <motion.div aria-hidden className="tilt-glow" style={{ background: glowBg, opacity: glowOpacity }} />}
      {glow && <motion.div aria-hidden className="tilt-glow tilt-ring" style={{ background: ringBg, opacity: glowOpacity }} />}
      {children}
    </motion.div>
  );
}

export function SectionHeader({ eyebrow, title, sub, center = true }) {
  return (
    <div className={`section-header ${center ? 'center' : ''}`}>
      <Reveal as="p" className="eyebrow">{eyebrow}</Reveal>
      <Reveal as="h2" className="h2" delay={0.06}>{title}</Reveal>
      {sub && (
        <Reveal as="p" className="lead" delay={0.12}>
          {sub}
        </Reveal>
      )}
    </div>
  );
}

export function Wordmark({ size = 18 }) {
  return (
    <span className="wordmark" style={{ fontSize: size }}>
      <svg width={size * 1.15} height={size * 1.15} viewBox="0 0 64 64" aria-hidden>
        <defs>
          <linearGradient id="wm-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#6470ff" />
            <stop offset="1" stopColor="#22d3ee" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="60" height="60" rx="16" fill="none" stroke="rgba(245,243,238,0.18)" strokeWidth="3" />
        <path d="M21 43V21l22 22V21" fill="none" stroke="url(#wm-g)" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      NOVA
    </span>
  );
}

export function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}

export const Arrow = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden className="btn-arrow">
    <path d="M3 8h9M8.5 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Play = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
    <path d="M3 1.8v8.4c0 .5.5.8.9.5l6.6-4.2c.4-.2.4-.8 0-1L3.9 1.3c-.4-.3-.9 0-.9.5z" fill="currentColor" />
  </svg>
);

export const Check = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden>
    <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
