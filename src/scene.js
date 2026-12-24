/* -----------------------------------------------------------------
   The 3D phone: one Three.js scene driven by the scroll position.
   Three is imported dynamically so the text paints first and a visitor
   without WebGL gets the still image instead of a broken canvas.
   ----------------------------------------------------------------- */

import { createScreens } from './screens.js';

const MOBILE_Q = '(max-width: 899px)';
const REDUCE_Q = '(prefers-reduced-motion: reduce)';

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) {
    return false;
  }
}

export function createPhoneScene({ canvas, stage, content, caption, progressBar, onFail, onReady }) {
  const mqMobile = window.matchMedia(MOBILE_Q);
  const mqReduce = window.matchMedia(REDUCE_Q);
  const isMobile = () => mqMobile.matches;

  const screens = createScreens({
    onCaption: (text) => {
      if (caption) caption.textContent = text;
    },
  });

  let raf = 0;
  let destroyed = false;
  let failTimer = 0;
  const cleanups = [];
  const on = (target, type, fn, opts) => {
    target.addEventListener(type, fn, opts);
    cleanups.push(() => target.removeEventListener(type, fn, opts));
  };

  /* ---------------- scroll state ---------------- */

  let targetProgress = 0;
  let progress = 0;

  function readScroll() {
    let top = 0;
    let max = 0;
    if (isMobile()) {
      top = content.scrollTop;
      max = content.scrollHeight - content.clientHeight;
    } else {
      top = window.scrollY || window.pageYOffset || 0;
      max = document.documentElement.scrollHeight - window.innerHeight;
    }
    targetProgress = max > 0 ? Math.min(1, Math.max(0, top / max)) : 0;
    if (progressBar) progressBar.style.transform = 'scaleX(' + targetProgress.toFixed(4) + ')';
    updateActiveSection();
  }

  function updateActiveSection() {
    const sections = Array.prototype.slice.call(document.querySelectorAll('[data-screen]'));
    if (!sections.length) return;
    let mid;
    if (isMobile()) {
      const box = content.getBoundingClientRect();
      mid = box.top + box.height * 0.45;
    } else {
      mid = window.innerHeight * 0.5;
    }
    let best = null;
    let bestDist = Infinity;
    for (let i = 0; i < sections.length; i++) {
      const r = sections[i].getBoundingClientRect();
      const d = Math.abs(r.top + r.height / 2 - mid);
      if (d < bestDist) {
        bestDist = d;
        best = sections[i];
      }
    }
    if (best) screens.setScreen(best.dataset.screen);
  }

  screens.init();

  on(window, 'scroll', readScroll, { passive: true });
  on(content, 'scroll', readScroll, { passive: true });
  on(window, 'resize', readScroll, { passive: true });
  readScroll();

  /* ---------------- Three.js ---------------- */

  async function start() {
    if (!hasWebGL()) {
      onFail();
      return;
    }

    let THREE;
    try {
      THREE = await import('three');
    } catch (e) {
      onFail();
      return;
    }
    if (destroyed) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch (e) {
      onFail();
      return;
    }

    renderer.setClearAlpha(0);
    if ('outputColorSpace' in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 0, 11);

    /* --- environment: a tiny gradient map so the metal has something to reflect --- */
    const envSource = document.createElement('canvas');
    envSource.width = 128;
    envSource.height = 64;
    const ectx = envSource.getContext('2d');
    const eg = ectx.createLinearGradient(0, 0, 0, 64);
    eg.addColorStop(0, '#2b3050');
    eg.addColorStop(0.46, '#111117');
    eg.addColorStop(0.54, '#0a0a0e');
    eg.addColorStop(1, '#241812');
    ectx.fillStyle = eg;
    ectx.fillRect(0, 0, 128, 64);
    const spot = ectx.createRadialGradient(96, 16, 0, 96, 16, 26);
    spot.addColorStop(0, 'rgba(255,255,255,.95)');
    spot.addColorStop(1, 'rgba(255,255,255,0)');
    ectx.fillStyle = spot;
    ectx.fillRect(0, 0, 128, 64);

    const envTex = new THREE.CanvasTexture(envSource);
    envTex.mapping = THREE.EquirectangularReflectionMapping;
    envTex.colorSpace = THREE.SRGBColorSpace;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromEquirectangular(envTex);
    scene.environment = envRT.texture;
    envTex.dispose();
    pmrem.dispose();

    /* --- lights --- */
    scene.add(new THREE.AmbientLight(0xffffff, 0.35));

    const key = new THREE.DirectionalLight(0xfff2ea, 2.4);
    key.position.set(3.5, 4.5, 5);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x6f7bff, 1.0);
    rim.position.set(-4.5, -1.5, 2.5);
    scene.add(rim);

    const warm = new THREE.PointLight(0xff6a3d, 2.6, 12, 2);
    warm.position.set(0, -3.1, 0.8);
    scene.add(warm);

    /* --- phone --- */
    const phone = new THREE.Group();
    scene.add(phone);

    const W = 2.0, H = 4.2, D = 0.18, B = 0.04;

    function roundedRect(w, h, r) {
      const s = new THREE.Shape();
      const x = -w / 2, y = -h / 2;
      s.moveTo(x + r, y);
      s.lineTo(x + w - r, y);
      s.quadraticCurveTo(x + w, y, x + w, y + r);
      s.lineTo(x + w, y + h - r);
      s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      s.lineTo(x + r, y + h);
      s.quadraticCurveTo(x, y + h, x, y + h - r);
      s.lineTo(x, y + r);
      s.quadraticCurveTo(x, y, x + r, y);
      return s;
    }

    const bodyGeo = new THREE.ExtrudeGeometry(roundedRect(W, H, 0.44), {
      depth: D,
      bevelEnabled: true,
      bevelThickness: B,
      bevelSize: B,
      bevelSegments: 3,
      curveSegments: 14,
    });
    bodyGeo.translate(0, 0, -D / 2);

    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f0f14,
      metalness: 0.92,
      roughness: 0.28,
      clearcoat: 1,
      clearcoatRoughness: 0.16,
      envMapIntensity: 1.15,
    });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    phone.add(body);

    /* --- screen --- */
    const screenTexture = new THREE.CanvasTexture(screens.canvas);
    screenTexture.colorSpace = THREE.SRGBColorSpace;
    screenTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    screens.setTexture(screenTexture);
    screens.paint();

    const screenMat = new THREE.MeshBasicMaterial({
      map: screenTexture,
      transparent: true,
      toneMapped: false,
    });
    // The flat front face of the extruded body sits at depth/2 + bevel.
    const FACE_Z = D / 2 + B;
    const screenGeo = new THREE.PlaneGeometry(1.82, 3.86);
    const screen = new THREE.Mesh(screenGeo, screenMat);
    screen.position.z = FACE_Z + 0.02;
    phone.add(screen);

    // camera dot
    const dotGeo = new THREE.CircleGeometry(0.025, 16);
    const dotMat = new THREE.MeshBasicMaterial({ color: 0x1b1b24 });
    const dot = new THREE.Mesh(dotGeo, dotMat);
    dot.position.set(0, H / 2 - 0.085, FACE_Z + 0.022);
    phone.add(dot);

    /* --- soft glow behind the phone --- */
    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = 128;
    glowCanvas.height = 128;
    const gctx = glowCanvas.getContext('2d');
    const rg = gctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    rg.addColorStop(0, 'rgba(255,106,61,.55)');
    rg.addColorStop(0.45, 'rgba(255,106,61,.14)');
    rg.addColorStop(1, 'rgba(255,106,61,0)');
    gctx.fillStyle = rg;
    gctx.fillRect(0, 0, 128, 128);
    const glowTex = new THREE.CanvasTexture(glowCanvas);
    glowTex.colorSpace = THREE.SRGBColorSpace;

    const glowGeo = new THREE.PlaneGeometry(9, 11);
    const glowMat = new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.6,
      toneMapped: false,
    });
    const glow = new THREE.Mesh(glowGeo, glowMat);
    glow.position.set(0, 0, -1.6);
    scene.add(glow);

    /* --- dust particles --- */
    const small = isMobile();
    const COUNT = small ? 240 : 640;
    const positions = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 13;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 13;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 7 - 1.5;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.035,
      color: 0xffffff,
      transparent: true,
      opacity: 0.55,
      sizeAttenuation: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const dust = new THREE.Points(pGeo, pMat);
    scene.add(dust);

    /* --- sizing --- */
    let baseZ = 11;

    function fit() {
      const w = stage.clientWidth || 1;
      const h = stage.clientHeight || 1;
      const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.7 : 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;

      const vFov = (camera.fov * Math.PI) / 180;
      const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
      // fit the phone to 68% of the height (80% on a phone screen), or 46% of
      // the width if that is the tighter of the two
      const frac = isMobile() ? 0.8 : 0.68;
      const distH = H / frac / (2 * Math.tan(vFov / 2));
      const distW = W / 0.46 / (2 * Math.tan(hFov / 2));
      baseZ = Math.max(distH, distW);
      camera.updateProjectionMatrix();
    }

    fit();

    let resizeTimer = 0;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        fit();
        readScroll();
      }, 90);
    };
    on(window, 'resize', onResize, { passive: true });
    on(window, 'orientationchange', onResize, { passive: true });

    /* --- pointer parallax (desktop, motion allowed) --- */
    let pointerX = 0, pointerY = 0, px = 0, py = 0;
    on(
      window,
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse') return;
        pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
        pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
      },
      { passive: true }
    );

    /* --- visibility: stop drawing when the canvas is not on screen --- */
    let onScreen = true;
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          onScreen = entries[0].isIntersecting;
        },
        { threshold: 0 }
      );
      io.observe(stage);
      cleanups.push(() => io.disconnect());
    }

    on(canvas, 'webglcontextlost', (e) => {
      e.preventDefault();
      onFail();
    });

    /* --- animation loop --- */
    let last = performance.now();
    let time = 0;
    let ready = false;

    function frame(now) {
      if (destroyed) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      if (!onScreen || document.hidden) return;

      time += dt;

      // ease the scroll value so fast scrolling does not snap the phone
      progress += (targetProgress - progress) * (1 - Math.exp(-dt * 5));

      screens.tick(dt);

      const reduce = mqReduce.matches;
      const p = progress;

      // scroll drives the turn, the tilt and the camera distance
      const ry = -0.42 + p * 0.72;
      const rx = 0.1 - p * 0.16;

      px += (pointerX - px) * Math.min(1, dt * 3);
      py += (pointerY - py) * Math.min(1, dt * 3);

      const sway = reduce ? 0 : Math.sin(time * 0.55) * 0.014;
      const bob = reduce ? 0 : Math.sin(time * 0.9) * 0.05;

      phone.rotation.y = ry + (reduce ? 0 : px * 0.1);
      phone.rotation.x = rx + (reduce ? 0 : py * 0.05);
      phone.rotation.z = -0.02 + sway;
      phone.position.y = bob - p * 0.14;
      phone.position.x = 0.06 - p * 0.1;

      camera.position.z = baseZ * (1 - p * 0.07);
      camera.position.y = 0.1 - p * 0.16;
      camera.lookAt(0, -p * 0.05, 0);

      if (!reduce) {
        dust.rotation.y = time * 0.035;
        dust.position.y = Math.sin(time * 0.25) * 0.15;
      }
      glow.position.y = -p * 0.3;

      renderer.render(scene, camera);

      if (!ready) {
        ready = true;
        clearTimeout(failTimer);
        document.body.classList.add('scene-on');
        // The first frame is up: undo a fallback that a slow chunk may have triggered.
        if (onReady) onReady();
      }
    }

    raf = requestAnimationFrame(frame);

    cleanups.push(() => {
      cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      [bodyGeo, screenGeo, dotGeo, glowGeo, pGeo].forEach((g) => g.dispose());
      [bodyMat, screenMat, dotMat, glowMat, pMat].forEach((m) => m.dispose());
      screenTexture.dispose();
      glowTex.dispose();
      envRT.dispose();
      renderer.dispose();
    });
  }

  // Generous, because the three chunk is loaded on demand and a cold cache on a
  // slow connection can take a while. If it does fire, onReady still recovers.
  failTimer = window.setTimeout(() => {
    if (!document.body.classList.contains('scene-on')) onFail();
  }, 15000);

  start();

  return function destroy() {
    destroyed = true;
    clearTimeout(failTimer);
    cancelAnimationFrame(raf);
    cleanups.forEach((fn) => fn());
  };
}
