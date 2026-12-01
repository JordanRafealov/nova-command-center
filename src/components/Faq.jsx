import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EASE, Reveal, SectionHeader } from './ui.jsx';

const QA = [
  [
    'What exactly is NOVA?',
    'NOVA is a personal AI command center for solo founders. A team of AI agents handles your inbox, calendar, leads and reporting, and every result shows up on one live dashboard so you always know what is happening in your business.',
  ],
  [
    'Do I need to know how to code?',
    'Not at all. You connect your tools with a few clicks, tell NOVA how you like things done in plain English, and the agents take it from there. If you can write an email, you can run NOVA.',
  ],
  [
    'Which tools does NOVA connect to?',
    'Gmail, Outlook, Google Calendar, Stripe, Shopify, Slack, Notion and more at launch. The agent marketplace adds new integrations every month.',
  ],
  [
    'Is my business data safe?',
    'Your data is encrypted in transit and at rest, never used to train shared models, and you can export or delete it at any time. Agents only act inside the permissions you approve.',
  ],
  [
    'When does early access open, and can I cancel anytime?',
    'Invites roll out weekly, in the order people join the list. Every plan is month to month or yearly, and you can cancel in two clicks with no questions asked.',
  ],
];

function Item({ q, a, open, onToggle, i }) {
  const id = `faq-${i}`;
  return (
    <div className={`faq-item ${open ? 'is-open' : ''}`}>
      <h3>
        <button className="faq-q" aria-expanded={open} aria-controls={`${id}-a`} id={`${id}-q`} onClick={onToggle}>
          <span className="faq-num mono">0{i + 1}</span>
          <span className="faq-text">{q}</span>
          <span className="faq-icon" aria-hidden>
            <span />
            <span />
          </span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-a`}
            role="region"
            aria-labelledby={`${id}-q`}
            className="faq-a"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ height: { duration: 0.5, ease: EASE }, opacity: { duration: 0.3 } }}
          >
            <motion.p initial={{ y: -6 }} animate={{ y: 0 }} exit={{ y: -6 }} transition={{ duration: 0.5, ease: EASE }}>
              {a}
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section className="section" id="faq">
      <div className="container faq-wrap">
        <SectionHeader eyebrow="05 — FAQ" title="Questions, answered." center={false} sub="Everything you need to know before you hand NOVA the keys." />
        <Reveal className="faq glass" delay={0.1}>
          {QA.map(([q, a], i) => (
            <Item key={q} q={q} a={a} i={i} open={open === i} onToggle={() => setOpen(open === i ? -1 : i)} />
          ))}
        </Reveal>
      </div>
    </section>
  );
}
