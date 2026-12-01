import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, EASE, Reveal, SectionHeader, TiltCard, scrollToId } from './ui.jsx';

const PLANS = [
  {
    name: 'Starter',
    monthly: 29,
    blurb: 'For founders getting their first agents to work.',
    features: ['3 AI agents', 'Inbox autopilot', 'Smart booking', 'Daily summary email', 'Email support'],
    cta: 'Start with Starter',
  },
  {
    name: 'Pro',
    monthly: 79,
    popular: true,
    blurb: 'The full command center for a growing solo business.',
    features: ['12 AI agents', 'Everything in Starter', 'Live revenue dashboard', 'Voice commands', 'Weekly CEO report'],
    cta: 'Get early access',
  },
  {
    name: 'Scale',
    monthly: 199,
    blurb: 'For one-person companies that move like a team.',
    features: ['Unlimited agents', 'Agent marketplace, premium', '5 team seats', 'Custom integrations and API', 'Priority onboarding'],
    cta: 'Choose Scale',
  },
];

const yearlyMonthly = (m) => Math.round(m * 0.8);
const yearlyTotal = (m) => Math.round(m * 12 * 0.8);

function Price({ value }) {
  const digits = String(value);
  return (
    <span className="price-num tabnum" aria-live="polite">
      <span className="price-cur">$</span>
      <span className="price-digits">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={digits}
            initial={{ y: '60%', opacity: 0, filter: 'blur(6px)' }}
            animate={{ y: '0%', opacity: 1, filter: 'blur(0px)' }}
            exit={{ y: '-60%', opacity: 0, filter: 'blur(6px)' }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            {digits}
          </motion.span>
        </AnimatePresence>
      </span>
    </span>
  );
}

export default function Pricing() {
  const [yearly, setYearly] = useState(false);

  return (
    <section className="section" id="pricing">
      <div className="container">
        <SectionHeader
          eyebrow="04 — Pricing"
          title={
            <>
              Cheaper than one hire.
              <br className="br-desktop" /> <span className="muted">Faster than ten.</span>
            </>
          }
          sub="Start small and add agents as you grow. Every plan includes the live dashboard."
        />

        <Reveal className="billing" delay={0.1}>
          <div className="billing-toggle" role="radiogroup" aria-label="Billing period">
            {[
              ['Monthly', false],
              ['Yearly', true],
            ].map(([label, val]) => (
              <button
                key={label}
                role="radio"
                aria-checked={yearly === val}
                className={`billing-opt ${yearly === val ? 'is-active' : ''}`}
                onClick={() => setYearly(val)}
              >
                {yearly === val && (
                  <motion.span layoutId="billing-pill" className="billing-pill" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />
                )}
                <span className="billing-label">
                  {label}
                  {val && <span className="save mono">−20%</span>}
                </span>
              </button>
            ))}
          </div>
        </Reveal>

        <div className="plans">
          {PLANS.map((p, i) => {
            const price = yearly ? yearlyMonthly(p.monthly) : p.monthly;
            return (
              <Reveal key={p.name} className={`plan-cell ${p.popular ? 'is-popular' : ''}`} delay={i * 0.08} y={36}>
                <TiltCard className={`plan glass ${p.popular ? 'plan-popular' : ''}`} max={3}>
                  {p.popular && <div className="plan-border" aria-hidden />}
                  <div className="plan-head">
                    <h3 className="plan-name">{p.name}</h3>
                    {p.popular && <span className="plan-badge mono">Most popular</span>}
                  </div>
                  <p className="plan-blurb">{p.blurb}</p>
                  <div className="plan-price">
                    <Price value={price} />
                    <span className="plan-per">/ month</span>
                  </div>
                  <div className="plan-billed mono">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={yearly ? 'y' : 'm'}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.25 }}
                      >
                        {yearly ? `$${yearlyTotal(p.monthly).toLocaleString('en-US')} billed yearly · save $${(p.monthly * 12 - yearlyTotal(p.monthly)).toLocaleString('en-US')}` : 'Billed monthly · cancel anytime'}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                  <ul className="plan-features">
                    {p.features.map((f) => (
                      <li key={f}>
                        <span className="plan-check">
                          <Check size={12} />
                        </span>
                        {f}
                      </li>
                    ))}
                  </ul>
                  <button
                    className={`btn ${p.popular ? 'btn-primary' : 'btn-ghost'} btn-block`}
                    onClick={() => scrollToId('cta')}
                  >
                    {p.cta}
                  </button>
                </TiltCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
