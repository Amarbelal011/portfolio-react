import { useEffect, useMemo, useRef, useState } from 'react';

const STAGES = [
  {
    n: '01',
    label: 'Client',
    project: 'Restaurant menu',
    tech: 'JavaScript · Node · Vercel',
    line: 'A guest scans the QR code on the table and the menu is already open. No app, no install, no account.',
    req: 'GET /menu · 200 OK · 18 ms',
  },
  {
    n: '02',
    label: 'API',
    project: 'WhatsApp assistant',
    tech: 'React · Node · Express · MongoDB',
    line: 'One Express API behind the web app, the WhatsApp session and every skill the assistant is allowed to call.',
    req: 'POST /api/assistant/message · 202 Accepted · 61 ms',
  },
  {
    n: '03',
    label: 'Auth',
    project: 'Clinic booking',
    tech: 'Node · Express · sessions',
    line: 'Patients book over WhatsApp. The clinic signs in to a dashboard of pending and confirmed bookings.',
    req: 'POST /api/session · 200 OK · 34 ms',
  },
  {
    n: '04',
    label: 'Database',
    project: 'Dawa, pharmacy cashier',
    tech: 'Prisma · MongoDB · offline first',
    line: 'The sale is written at the counter first, then synced when the connection comes back.',
    req: 'INSERT sales · 12 rows · 7 ms',
  },
  {
    n: '05',
    label: 'Response',
    project: 'Screening tool, Oman client',
    tech: 'Server-side · private client work',
    line: 'Rows screened on the server, the verdict sent back to the screen that asked for it.',
    req: '200 OK · 42 ms · 1.2 kB',
  },
];

const VB = { w: 1000, h: 150 };
const NODE_X = [0.08, 0.29, 0.5, 0.71, 0.92];

// A gentle drift, so the wire breathes instead of sitting flat.
function waveY(xf) {
  return 68 + Math.sin(xf * Math.PI * 1.7 - 1.0) * 26 + Math.sin(xf * Math.PI * 3.6) * 7;
}

function buildPath() {
  const x0 = NODE_X[0] * VB.w;
  const x1 = NODE_X[NODE_X.length - 1] * VB.w;
  const pts = [];
  for (let i = 0; i <= 90; i++) {
    const x = x0 + ((x1 - x0) * i) / 90;
    pts.push([x, waveY(x / VB.w)]);
  }
  return 'M ' + pts.map(([x, y]) => x.toFixed(2) + ' ' + y.toFixed(2)).join(' L ');
}

function measure(pathEl) {
  const L = pathEl.getTotalLength();
  const tab = [];
  for (let i = 0; i <= 240; i++) {
    const pt = pathEl.getPointAtLength((i / 240) * L);
    tab.push({ x: pt.x, len: (i / 240) * L });
  }
  return { L, tab };
}

function lenAtX(g, x) {
  const { L, tab } = g;
  if (x <= tab[0].x) return 0;
  for (let i = 1; i < tab.length; i++) {
    if (tab[i].x >= x) {
      const a = tab[i - 1];
      const b = tab[i];
      const f = (x - a.x) / (b.x - a.x || 1);
      return a.len + (b.len - a.len) * f;
    }
  }
  return L;
}

export default function App() {
  const trackRef = useRef(null);
  const basePathRef = useRef(null);
  const livePathRef = useRef(null);
  const packetRef = useRef(null);
  const glowRef = useRef(null);
  const headRef = useRef(null);
  const hintRef = useRef(null);
  const geo = useRef(null);
  const target = useRef(0);
  const shown = useRef(0);
  const [stage, setStage] = useState(0);
  const [ready, setReady] = useState(false);

  const d = useMemo(buildPath, []);

  useEffect(() => {
    if (!basePathRef.current) return;
    geo.current = measure(basePathRef.current);
    geo.current.thresholds = NODE_X.map((xf) => lenAtX(geo.current, xf * VB.w) / geo.current.L);
    setReady(true);
  }, [d]);

  useEffect(() => {
    if (!ready) return;
    let raf = 0;

    const read = () => {
      const el = trackRef.current;
      if (!el) return;
      const span = el.offsetHeight - window.innerHeight;
      const y = Math.min(Math.max(-el.getBoundingClientRect().top, 0), span);
      target.current = span > 0 ? y / span : 0;
    };

    const paint = () => {
      raf = requestAnimationFrame(paint);
      // ease toward the scroll position, so the packet glides instead of snapping
      shown.current += (target.current - shown.current) * 0.14;
      const p = Math.min(Math.max(shown.current, 0), 1);
      const g = geo.current;
      const x = (NODE_X[0] + (NODE_X[NODE_X.length - 1] - NODE_X[0]) * p) * VB.w;
      const y = waveY(x / VB.w);
      const len = lenAtX(g, x);

      if (packetRef.current) {
        packetRef.current.style.left = (x / VB.w) * 100 + '%';
        packetRef.current.style.top = (y / VB.h) * 100 + '%';
      }
      if (glowRef.current) {
        glowRef.current.style.left = (x / VB.w) * 100 + '%';
        glowRef.current.style.top = (y / VB.h) * 100 + '%';
      }
      if (livePathRef.current) {
        livePathRef.current.style.strokeDasharray = len.toFixed(1) + ' ' + (g.L - len + 2).toFixed(1);
      }
      if (headRef.current) {
        headRef.current.style.opacity = String(1 - p * 0.5);
        if (hintRef.current) hintRef.current.style.opacity = String(Math.max(0, 1 - p * 3.4));
        headRef.current.style.transform = 'translateY(' + (-p * 16).toFixed(1) + 'px)';
      }

      let idx = 0;
      for (let i = 0; i < g.thresholds.length; i++) {
        if (p >= g.thresholds[i] - 0.002) idx = i;
      }
      setStage((cur) => (cur === idx ? cur : idx));
    };

    read();
    paint();
    window.addEventListener('scroll', read, { passive: true });
    window.addEventListener('resize', read);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', read);
      window.removeEventListener('resize', read);
    };
  }, [ready]);

  const s = STAGES[stage];

  return (
    <div className="app">
      <div className="bar">
        <span className="mark">AB</span>
        <span>Ammar Belal — full-stack developer</span>
        <span className="tag">Preview 01 · hero</span>
      </div>

      <div className="track" ref={trackRef}>
        <div className="stage">
          <div className="head">
            <div className="headline" ref={headRef}>
              <h1>
                <span className="l1">Every request</span>
                <span className="l2">has a journey.</span>
              </h1>
              <p className="sub">
                I build the whole path: the interface, the API, the auth and the database behind it. These are the
                systems it has carried, for real clients.
              </p>
              <p className="stackline">Node · Express · React · Prisma · MongoDB · SQL</p>
              <p className="hint" ref={hintRef}>
                <span>Scroll to send the request</span>
                <i aria-hidden="true" />
              </p>
            </div>

            <div className="card" key={stage}>
              <div className="card-top">
                <span className="card-n">{s.n}</span>
                <span className="card-stage">{s.label}</span>
              </div>
              <h2>{s.project}</h2>
              <p className="card-line">{s.line}</p>
              <p className="card-tech">{s.tech}</p>
            </div>
          </div>

          <div className="journey">
            <svg viewBox={'0 0 ' + VB.w + ' ' + VB.h} preserveAspectRatio="none" aria-hidden="true">
              <path ref={basePathRef} className="wire" d={d} />
              <path className="wire-dots" d={d} />
              <path ref={livePathRef} className="wire-live" d={d} />
            </svg>
            <div className="glow" ref={glowRef} aria-hidden="true" />
            <div className="packet" ref={packetRef} aria-hidden="true">
              <i />
            </div>
            {NODE_X.map((xf, i) => (
              <div
                key={i}
                className={
                  'node' + (i <= stage ? ' on' : '') + (i === stage ? ' active' : '') +
                  (i === 0 ? ' first' : '') + (i === NODE_X.length - 1 ? ' last' : '')
                }
                style={{ left: xf * 100 + '%', top: (waveY(xf) / VB.h) * 100 + '%' }}
              >
                <span className="dot" />
                <span className="lab">
                  {STAGES[i].n} {STAGES[i].label}
                </span>
              </div>
            ))}
          </div>

          <div className="readout">
            <span className="req">→ {s.req}</span>
            <span className="count">{s.n} / 05</span>
          </div>
        </div>
      </div>

      <div className="grain" aria-hidden="true" />
    </div>
  );
}
