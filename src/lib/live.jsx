import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

export const BASE_METRICS = { revenue: 4280, hours: 37, agents: 12, leads: 214 };

const LiveContext = createContext(null);

export function LiveProvider({ children }) {
  const [metrics, setMetrics] = useState(BASE_METRICS);
  const [lastDelta, setLastDelta] = useState(null);
  const [running, setRunning] = useState(false);
  const tick = useRef(0);

  const start = useCallback(() => setRunning(true), []);

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      tick.current += 1;
      const revenue = 18 + Math.round(Math.random() * 96);
      const leads = Math.random() < 0.75 ? 1 + Math.floor(Math.random() * 3) : 0;
      const hours = tick.current % 7 === 0 ? 1 : 0;
      setMetrics((m) => ({
        revenue: m.revenue + revenue,
        leads: m.leads + leads,
        hours: m.hours + hours,
        agents: tick.current % 5 === 2 ? 13 : 12,
      }));
      setLastDelta({ id: tick.current, revenue, leads, hours });
    }, 3200);
    return () => clearInterval(id);
  }, [running]);

  return (
    <LiveContext.Provider value={{ metrics, lastDelta, running, start }}>
      {children}
    </LiveContext.Provider>
  );
}

export function useLive() {
  return useContext(LiveContext);
}

export const fmtMoney = (v) => '$' + Math.round(v).toLocaleString('en-US');
export const fmtInt = (v) => Math.round(v).toLocaleString('en-US');
