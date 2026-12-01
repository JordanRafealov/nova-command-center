import { useRef, useState } from 'react';
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion';
import { Arrow, EASE, Reveal } from './ui.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Cta() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const shaker = useAnimationControls();
  const inputRef = useRef(null);

  const submit = (e) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setError('Please enter a valid email address.');
      shaker.start({ x: [0, -9, 9, -6, 6, -2, 0], transition: { duration: 0.5 } });
      inputRef.current?.focus();
      return;
    }
    setError('');
    setStatus('loading');
    setTimeout(() => setStatus('success'), 1100);
  };

  return (
    <section className="section cta" id="cta">
      <div className="container">
        <Reveal className="cta-card glass" y={40}>
          <div className="cta-bloom" aria-hidden />
          <p className="eyebrow">06 — Early access</p>
          <h2 className="cta-title">
            Run your business
            <br /> from <span className="gradient-text">one screen.</span>
          </h2>
          <p className="lead">Join the early access list. We send invites every week, first come, first served.</p>

          <div className="cta-form-wrap">
            <AnimatePresence mode="wait" initial={false}>
              {status !== 'success' ? (
                <motion.form
                  key="form"
                  className="cta-form"
                  onSubmit={submit}
                  noValidate
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10, scale: 0.98, filter: 'blur(6px)' }}
                  transition={{ duration: 0.45, ease: EASE }}
                >
                  <label htmlFor="email" className="sr-only">
                    Email address
                  </label>
                  <motion.div className="cta-input" animate={shaker}>
                  <input
                    ref={inputRef}
                    id="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="you@yourbusiness.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    aria-invalid={!!error}
                    aria-describedby={error ? 'email-err' : undefined}
                    disabled={status === 'loading'}
                  />
                  </motion.div>
                  <button className="btn btn-primary btn-lg" type="submit" disabled={status === 'loading'}>
                    {status === 'loading' ? (
                      <>
                        <span className="spinner" aria-hidden /> Joining…
                      </>
                    ) : (
                      <>
                        Get early access <Arrow />
                      </>
                    )}
                  </button>
                </motion.form>
              ) : (
                <motion.div
                  key="ok"
                  className="cta-success"
                  role="status"
                  initial={{ opacity: 0, y: 14, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.7, ease: EASE }}
                >
                  <svg className="ok-ring" width="44" height="44" viewBox="0 0 44 44" aria-hidden>
                    <motion.circle
                      cx="22"
                      cy="22"
                      r="20"
                      fill="none"
                      stroke="#6470ff"
                      strokeWidth="2"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.7, ease: EASE }}
                    />
                    <motion.path
                      d="M14 22.5l5.5 5.5L30.5 16"
                      fill="none"
                      stroke="#F5F3EE"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.5, ease: EASE, delay: 0.45 }}
                    />
                  </svg>
                  <div>
                    <strong>You’re on the list.</strong>
                    <span>
                      You’re <span className="mono">#1,284</span> in line. Your invite goes to
                    </span>
                    <em>{email.trim()}</em>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <AnimatePresence>
              {error && (
                <motion.p
                  id="email-err"
                  className="cta-error"
                  role="alert"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
          <p className="cta-fine mono">No spam. Unsubscribe anytime.</p>
        </Reveal>
      </div>
    </section>
  );
}
