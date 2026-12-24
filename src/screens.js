/* -----------------------------------------------------------------
   The five "screens" that appear inside the 3D phone.
   Each one is drawn into an offscreen canvas and composited into the
   single canvas the Three.js texture reads from.
   ----------------------------------------------------------------- */

const SW = 512; // screen canvas, same aspect as the 3D screen
const SH = 1086;

export const CAPTIONS = {
  menu: 'Live demo, restaurant menu',
  cart: 'Live demo, cart and WhatsApp order',
  assistant: 'WhatsApp assistant, chat screen',
  clinic: 'Placeholder, screenshot coming',
  dawa: 'Placeholder, in development',
  contact: 'Contact details',
};

function offscreen() {
  const c = document.createElement('canvas');
  c.width = SW;
  c.height = SH;
  return c;
}

// Rounded clip so the screen edges follow the phone body.
function clipRound(ctx, r) {
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.lineTo(SW - r, 0);
  ctx.quadraticCurveTo(SW, 0, SW, r);
  ctx.lineTo(SW, SH - r);
  ctx.quadraticCurveTo(SW, SH, SW - r, SH);
  ctx.lineTo(r, SH);
  ctx.quadraticCurveTo(0, SH, 0, SH - r);
  ctx.lineTo(0, r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.closePath();
  ctx.clip();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  for (let i = 0; i < words.length; i++) {
    const test = line ? line + ' ' + words[i] : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = words[i];
      y += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, y);
  return y;
}

// A real screenshot, cropped to fill the screen.
function drawShot(src) {
  const c = offscreen();
  const ctx = c.getContext('2d');
  clipRound(ctx, 30);
  const scale = Math.max(SW / src.width, SH / src.height);
  const w = src.width * scale;
  const h = src.height * scale;
  ctx.drawImage(src, (SW - w) / 2, (SH - h) / 2, w, h);
  return c;
}

// Placeholder screens for the projects that have no screenshot yet.
function drawPanel(eyebrow, title, boxLabel, footNote) {
  const c = offscreen();
  const ctx = c.getContext('2d');
  clipRound(ctx, 30);

  ctx.fillStyle = '#0b0b10';
  ctx.fillRect(0, 0, SW, SH);

  const glow = ctx.createRadialGradient(SW * 0.5, 120, 10, SW * 0.5, 120, SW * 1.2);
  glow.addColorStop(0, 'rgba(255,106,61,.16)');
  glow.addColorStop(1, 'rgba(255,106,61,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, SW, SH);

  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = '#ff6a3d';
  ctx.font = '600 20px ui-monospace, Menlo, monospace';
  ctx.fillText(eyebrow, 44, 92);

  ctx.fillStyle = '#f4f4f6';
  ctx.font = '600 44px -apple-system, "Segoe UI", Roboto, sans-serif';
  wrapText(ctx, title, 44, 190, SW - 88, 54);

  // dashed frame where the screenshot will go
  ctx.save();
  ctx.setLineDash([10, 9]);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,255,255,.22)';
  const bx = 44, by = 330, bw = SW - 88, bh = 520;
  const rr = 22;
  ctx.beginPath();
  ctx.moveTo(bx + rr, by);
  ctx.lineTo(bx + bw - rr, by);
  ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + rr);
  ctx.lineTo(bx + bw, by + bh - rr);
  ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw - rr, by + bh);
  ctx.lineTo(bx + rr, by + bh);
  ctx.quadraticCurveTo(bx, by + bh, bx, by + bh - rr);
  ctx.lineTo(bx, by + rr);
  ctx.quadraticCurveTo(bx, by, bx + rr, by);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = 'rgba(255,255,255,.55)';
  ctx.font = '500 22px ui-monospace, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(boxLabel, SW / 2, by + bh / 2);
  ctx.textAlign = 'left';

  ctx.fillStyle = 'rgba(255,255,255,.10)';
  ctx.fillRect(44, SH - 150, SW - 88, 1);
  ctx.fillStyle = 'rgba(255,255,255,.4)';
  ctx.font = '500 20px ui-monospace, Menlo, monospace';
  ctx.fillText(footNote, 44, SH - 100);

  return c;
}

function drawContact() {
  const c = offscreen();
  const ctx = c.getContext('2d');
  clipRound(ctx, 30);

  ctx.fillStyle = '#0b0b10';
  ctx.fillRect(0, 0, SW, SH);
  const glow = ctx.createRadialGradient(SW * 0.5, SH * 0.3, 10, SW * 0.5, SH * 0.3, SW * 1.3);
  glow.addColorStop(0, 'rgba(255,106,61,.18)');
  glow.addColorStop(1, 'rgba(255,106,61,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, SW, SH);

  ctx.fillStyle = '#ff6a3d';
  ctx.font = '600 20px ui-monospace, Menlo, monospace';
  ctx.fillText('CONTACT', 44, 92);

  ctx.fillStyle = '#f4f4f6';
  ctx.font = '600 58px -apple-system, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('Ammar', 44, 400);
  ctx.fillText('Belal', 44, 466);

  ctx.fillStyle = 'rgba(255,255,255,.10)';
  ctx.fillRect(44, 540, SW - 88, 1);

  ctx.fillStyle = 'rgba(255,255,255,.45)';
  ctx.font = '500 20px ui-monospace, Menlo, monospace';
  ctx.fillText('EMAIL OR PHONE', 44, 610);

  ctx.fillStyle = '#ff6a3d';
  ctx.font = '600 24px ui-monospace, Menlo, monospace';
  ctx.fillText('[ add it here ]', 44, 652);

  ctx.fillStyle = 'rgba(255,255,255,.45)';
  ctx.font = '500 20px ui-monospace, Menlo, monospace';
  ctx.fillText('REPLIES ON FREELANCER', 44, 760);

  ctx.fillStyle = 'rgba(255,255,255,.28)';
  ctx.fillRect(44, SH - 150, SW - 88, 1);
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  ctx.font = '500 20px ui-monospace, Menlo, monospace';
  ctx.fillText('FULL-STACK DEVELOPER', 44, SH - 100);

  return c;
}

export function createScreens({ onCaption } = {}) {
  const canvas = offscreen();
  const ctx = canvas.getContext('2d');
  const screens = {};
  let active = 'menu';
  let texture = null;
  let fade = null;

  function paint() {
    if (!screens[active]) return;
    ctx.clearRect(0, 0, SW, SH);
    if (fade && fade.from && fade.t < 1) {
      ctx.drawImage(fade.from, 0, 0);
      ctx.globalAlpha = Math.max(0, Math.min(1, fade.t));
      ctx.drawImage(screens[active], 0, 0);
      ctx.globalAlpha = 1;
    } else {
      ctx.drawImage(screens[active], 0, 0);
    }
    if (texture) texture.needsUpdate = true;
  }

  function setScreen(name) {
    if (!screens[name] || name === active) return;
    if (onCaption && CAPTIONS[name]) onCaption(CAPTIONS[name]);
    fade = { from: screens[active] || null, t: 0 };
    active = name;
    paint();
  }

  // Called from the animation loop while a crossfade is running.
  function tick(dt) {
    if (!fade || fade.t >= 1) return;
    fade.t += dt / 0.4;
    if (fade.t >= 1) {
      fade.t = 1;
      fade = null;
    }
    paint();
  }

  function init() {
    screens.clinic = drawPanel('03 / CLINIC BOOKING', 'Bookings on WhatsApp', 'Screenshot coming', 'Dashboard and schedule');
    screens.dawa = drawPanel('04 / DAWA', 'Pharmacy cashier', 'Screenshot coming', 'In development');
    screens.contact = drawContact();
    paint();

    // The real screenshots. If one fails to load the panel stays blank and
    // the page still works, so no error reaches the visitor.
    [
      ['menu', '/assets/menu.jpg'],
      ['cart', '/assets/cart.jpg'],
      ['assistant', '/assets/assistant-chat-mobile.jpg'],
    ].forEach(function (pair) {
      const name = pair[0];
      const img = new Image();
      img.decoding = 'async';
      img.onload = function () {
        screens[name] = drawShot(img);
        if (active === name) paint();
      };
      img.onerror = function () {
        screens[name] = drawPanel('LIVE DEMO', 'Screenshot', 'Screenshot loading', 'reload the page');
        if (active === name) paint();
      };
      img.src = pair[1];
    });
  }

  return {
    canvas,
    init,
    paint,
    setScreen,
    tick,
    setTexture(t) {
      texture = t;
    },
    get active() {
      return active;
    },
  };
}
