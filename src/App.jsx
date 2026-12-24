import { useEffect, useRef, useState } from 'react';
import { createPhoneScene } from './scene.js';

const STACK = ['Node.js', 'Express', 'React', 'MongoDB', 'SQL'];

const CLIENT_WORK = [
  'Automation project for a company in Saudi Arabia',
  'Transaction screening tool for a client in Oman',
  'WhatsApp reply bot for an Omani client',
  'WhatsApp assistant connected to email and calendar',
];

function useReveal() {
  useEffect(() => {
    const items = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('in'));
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.06 }
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

export default function App() {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const contentRef = useRef(null);
  const captionRef = useRef(null);
  const progressRef = useRef(null);
  const [no3d, setNo3d] = useState(false);

  useEffect(() => {
    const scene = createPhoneScene({
      canvas: canvasRef.current,
      stage: stageRef.current,
      content: contentRef.current,
      caption: captionRef.current,
      progressBar: progressRef.current,
      onFail: () => {
        document.body.classList.add('no-3d');
        setNo3d(true);
      },
      onReady: () => {
        document.body.classList.remove('no-3d');
        setNo3d(false);
      },
    });
    return () => scene();
  }, []);

  useReveal();

  return (
    <>
      <div id="progress" aria-hidden="true">
        <span ref={progressRef} />
      </div>

      <div id="app">
        {/* The 3D stage. On desktop it sticks to the right of the text, on mobile it sits above it. */}
        <div id="stage" ref={stageRef} aria-hidden="true">
          <canvas id="scene" ref={canvasRef} />
          {no3d && (
            <img id="fallback" src="/assets/phone-fallback.jpg" alt="The restaurant menu from the live demo, shown on a phone" />
          )}
          <p id="stage-caption" className="mono" ref={captionRef}>
            Live demo, restaurant menu
          </p>
        </div>

        <main id="content" ref={contentRef}>
          <div className="topbar">
            <span className="mark">AB</span>
            <span className="status mono">
              <i />
              Open for freelance work
            </span>
          </div>

          {/* Hero */}
          <header className="section hero" id="top" data-screen="menu">
            <p className="kicker mono">Full-stack developer, Egypt</p>
            <h1>
              <span>Ammar</span> <span>Belal</span>
            </h1>
            <p className="lede lede--hero">Full-stack developer. I build web apps and WhatsApp systems for small businesses.</p>
            <ul className="stack-strip">
              {STACK.map((item) => (
                <li className="mono" key={item}>
                  {item}
                </li>
              ))}
            </ul>
            <p className="scroll-hint mono">
              Scroll<span className="arrow" aria-hidden="true" />
            </p>
          </header>

          {/* Project 1 */}
          <section className="section reveal" id="work-1" data-screen="cart">
            <p className="label">
              <span className="idx">01</span> Restaurant menu
            </p>
            <h2>A menu that takes the order</h2>
            <p className="lede">
              A restaurant puts one link behind a QR code on the table. The guest opens it, sees the categories, the
              photos and the prices, builds a cart, and the finished order lands in the restaurant's WhatsApp. No app to
              install.
            </p>
            <ul className="facts">
              <li>One link and one QR code per table</li>
              <li>Categories with photos, sizes and prices</li>
              <li>Cart sends the order to WhatsApp</li>
              <li>Opens fast on a phone connection</li>
            </ul>
            <figure className="shot">
              <img
                src="/assets/menu-card.jpg"
                alt="The live restaurant menu: categories, dish photos and prices"
                width="620"
                height="465"
                loading="lazy"
                decoding="async"
              />
            </figure>
            <div className="row">
              <p className="stack mono">JavaScript, Node.js, Vercel</p>
              <a className="btn" href="https://restaurant-menu-demo-six.vercel.app" target="_blank" rel="noopener">
                Open the live demo
              </a>
            </div>
          </section>

          {/* Project 2 */}
          <section className="section reveal" id="work-2" data-screen="assistant">
            <p className="label">
              <span className="idx">02</span> WhatsApp assistant
            </p>
            <h2>An assistant that reads your WhatsApp</h2>
            <p className="lede">
              You sign in on the web and link your own WhatsApp with a QR code. The assistant reads the messages that
              arrive, and when you ask it summarises them, reads your inbox or drafts a reply.
            </p>
            <p className="lede">
              It only uses the skills you switch on: Gmail, Calendar and WhatsApp. Anything that leaves the app, like
              sending an email or deleting an event, waits for your confirmation first.
            </p>
            <ul className="facts">
              <li>Your own WhatsApp, linked by QR code</li>
              <li>Gmail, Calendar and WhatsApp skills you connect yourself</li>
              <li>Sending an email or deleting an event asks you first</li>
              <li>Message usage counted per day against the plan</li>
            </ul>
            <div className="shots">
              <figure className="shot shot--wide">
                <img
                  src="/assets/assistant-chat.jpg"
                  alt="The assistant's web app: chat in the middle, connected skills on the right"
                  width="1440"
                  height="900"
                  loading="lazy"
                  decoding="async"
                />
              </figure>
              <figure className="shot shot--wide">
                <img
                  src="/assets/assistant-whatsapp.jpg"
                  alt="Linking a WhatsApp account: consent list and the QR code step"
                  width="1440"
                  height="900"
                  loading="lazy"
                  decoding="async"
                />
              </figure>
            </div>
            <div className="row">
              <p className="stack mono">React, Node.js, Express, MongoDB</p>
            </div>
          </section>

          {/* Project 3 */}
          <section className="section reveal" id="work-3" data-screen="clinic">
            <p className="label">
              <span className="idx">03</span> Clinic booking
            </p>
            <h2>Bookings that arrive on WhatsApp</h2>
            <p className="lede">
              A patient messages the clinic on WhatsApp and picks a day and a time. The system asks for a name, and the
              booking reaches the clinic's WhatsApp with the name and the phone number attached.
            </p>
            <p className="lede">
              The clinic also gets a dashboard: pending and confirmed bookings, how full each day is, working hours,
              breaks and visit length.
            </p>
            <ul className="facts">
              <li>Patients book without installing anything</li>
              <li>Every booking carries the name and phone</li>
              <li>Dashboard with pending and confirmed lists</li>
              <li>Working hours, breaks and visit length are set per clinic</li>
            </ul>
            <figure className="shot shot--empty" aria-label="Clinic dashboard, screenshot coming">
              <span className="mono">Screenshot coming</span>
              <small>Clinic dashboard</small>
            </figure>
          </section>

          {/* Project 4 */}
          <section className="section reveal" id="work-4" data-screen="dawa">
            <p className="label">
              <span className="idx">04</span> Dawa, in development
            </p>
            <h2>A cashier for pharmacies, in the browser</h2>
            <p className="lede">
              Dawa is a cashier app for pharmacies that runs in the phone browser, so the counter does not need a
              computer. Scan the barcode on the medicine box, add it to the sale, and keep selling when the connection
              drops.
            </p>
            <ul className="facts">
              <li>Barcode scan with the phone camera</li>
              <li>Keeps selling offline</li>
              <li>Runs as a PWA, nothing to install</li>
            </ul>
            <figure className="shot shot--empty" aria-label="Dawa cashier app, screenshot coming">
              <span className="mono">Screenshot coming</span>
              <small>Dawa cashier</small>
            </figure>
          </section>

          {/* Paid client work */}
          <section className="section reveal" id="clients" data-screen="contact">
            <p className="label">
              <span className="idx">05</span> Client work
            </p>
            <h2>Paid projects for companies outside Egypt</h2>
            <ul className="clients">
              {CLIENT_WORK.map((item, i) => (
                <li key={item}>
                  <span className="mono">{String(i + 1).padStart(2, '0')}</span>
                  {item}
                </li>
              ))}
            </ul>
            <p className="note">Client names are not shown here.</p>
          </section>

          {/* Contact */}
          <section className="section reveal" id="contact" data-screen="contact">
            <p className="label">
              <span className="idx">06</span> Contact
            </p>
            <h2>Tell me what you need built</h2>
            <p className="lede">I reply to messages on Freelancer. Send the project details there and we can start from your brief.</p>
            <div className="ph-block">
              <span className="mono">Email or phone</span>
              <strong className="ph">[ add your email or number here ]</strong>
            </div>
            <div className="ph-block">
              <span className="mono">Freelancer profile</span>
              <strong className="ph">[ paste your profile link here ]</strong>
            </div>
          </section>

          <footer className="footer">
            <p className="mono">Ammar Belal, 2026</p>
            <p className="mono">React, Vite and Three.js</p>
          </footer>
        </main>
      </div>
    </>
  );
}
