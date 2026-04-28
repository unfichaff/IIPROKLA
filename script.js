(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ============================================================
     MATRIX RAIN
     ============================================================ */
  function initMatrixRain() {
    if (reduceMotion) return;

    const canvas = document.getElementById('matrix');
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const KATAKANA = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';
    const LATIN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*<>/\\|';
    const CHARS = (KATAKANA + LATIN).split('');

    const FONT_SIZE = 14;
    const TARGET_FPS = 24;
    const FRAME_INTERVAL = 1000 / TARGET_FPS;

    let columns = 0;
    let drops = [];
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const sparse = window.innerWidth < 480 ? 1.6 : 1.2;
      columns = Math.floor(window.innerWidth / (FONT_SIZE * sparse));
      drops = new Array(columns).fill(0).map(() => Math.random() * -50);
    }

    let resizeTimer = null;
    function debounceResize() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 150);
    }

    resize();

    let lastTime = 0;
    let rafId = null;
    let paused = false;

    function draw(now) {
      if (paused) return;
      rafId = requestAnimationFrame(draw);

      if (now - lastTime < FRAME_INTERVAL) return;
      lastTime = now;

      const w = window.innerWidth;
      const h = window.innerHeight;
      const sparse = w < 480 ? 1.6 : 1.2;
      const colWidth = FONT_SIZE * sparse;

      ctx.fillStyle = 'rgba(5, 0, 15, 0.08)';
      ctx.fillRect(0, 0, w, h);

      ctx.font = `${FONT_SIZE}px 'JetBrains Mono', monospace`;
      ctx.textBaseline = 'top';

      for (let i = 0; i < columns; i++) {
        const ch = CHARS[(Math.random() * CHARS.length) | 0];
        const x = i * colWidth;
        const y = drops[i] * FONT_SIZE;

        ctx.fillStyle = '#00f0ff';
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 6;
        ctx.fillText(ch, x, y);

        if (Math.random() > 0.975) {
          ctx.shadowBlur = 0;
          ctx.fillStyle = 'rgba(255, 43, 214, 0.5)';
          ctx.fillText(CHARS[(Math.random() * CHARS.length) | 0], x, y - FONT_SIZE);
        }

        ctx.shadowBlur = 0;

        if (y > h && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
    }

    function start() {
      if (paused) {
        paused = false;
        lastTime = 0;
        rafId = requestAnimationFrame(draw);
      }
    }

    function stop() {
      paused = true;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    rafId = requestAnimationFrame(draw);

    window.addEventListener('resize', debounceResize);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop(); else start();
    });
  }

  /* ============================================================
     TYPEWRITER
     ============================================================ */
  function typeInto(el, text, speed = 75) {
    return new Promise((resolve) => {
      el.textContent = '';
      el.style.visibility = 'visible';
      let i = 0;
      function tick() {
        if (i < text.length) {
          el.textContent += text.charAt(i++);
          const jitter = (Math.random() * 30) - 10;
          setTimeout(tick, speed + jitter);
        } else {
          resolve();
        }
      }
      tick();
    });
  }

  async function runTypewriter() {
    const line1 = document.getElementById('line1');
    const line2 = document.getElementById('line2');
    const cursor1 = document.getElementById('cursor1');

    if (!line1 || !line2) return;

    const text1 = line1.dataset.text || line1.textContent;
    const text2 = line2.dataset.text || line2.textContent;

    if (reduceMotion) {
      line1.textContent = text1;
      line2.textContent = text2;
      return;
    }

    line1.textContent = '';
    line2.textContent = '';

    await new Promise((r) => setTimeout(r, 250));
    await typeInto(line1, text1, 80);
    await new Promise((r) => setTimeout(r, 600));

    if (cursor1) cursor1.style.display = 'none';
    await typeInto(line2, text2, 60);
  }

  /* ============================================================
     LIVE COUNTER
     ============================================================ */
  function initCounter() {
    const el = document.getElementById('counter');
    if (!el) return;

    const initial = parseInt(el.textContent.replace(/[,\s]/g, ''), 10);
    let value = isNaN(initial) ? 1337 : initial;

    function tick() {
      const delta = Math.floor(Math.random() * 7) - 3;
      value = Math.max(1, value + delta);
      el.textContent = value.toLocaleString('en-US');
      const next = 4000 + Math.random() * 6000;
      setTimeout(tick, next);
    }

    setTimeout(tick, 3000 + Math.random() * 2000);
  }

  /* ============================================================
     GLITCH ON APPEAR
     ============================================================ */
  function initGlitchOnAppear() {
    if (reduceMotion) return;

    const targets = document.querySelectorAll('.glitch');
    if (!('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            el.classList.add('glitching');
            setTimeout(() => el.classList.remove('glitching'), 600);
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0.5 }
    );

    targets.forEach((t) => observer.observe(t));
  }

  /* ============================================================
     INIT
     ============================================================ */
  function init() {
    initMatrixRain();
    runTypewriter();
    initCounter();
    initGlitchOnAppear();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
