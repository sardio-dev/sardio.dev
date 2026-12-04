/* SardIO motion layer.
   1. Smooth scroll (Lenis) synced with GSAP ScrollTrigger.
   2. The lamp aims at the pointer; at rest it follows the headings down the page. Cards catch the light.
   3. First visit per session: the I and the O link, the disc forms, the mark docks into the header.
   4. Hero: AI-app clutter collapses into the mark on scroll, leaving one focused tool.
   5. Behind the name: pinned scroll story (sard -> IO -> SardIO).
   6. Reading reveals: About paragraph lights word by word, headings rise line by line, footer wordmark.
   Everything is skipped under prefers-reduced-motion; pinned scenes are desktop-only. */
(() => {
  const g = window.gsap;
  const page = document.getElementById('v13Page');
  if (!g || !page) return;
  const ST = window.ScrollTrigger;
  g.registerPlugin(ST, window.SplitText);

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  document.documentElement.classList.toggle('sx-motion', !reduce);
  if (reduce) return;

  /* ---------- 1. Smooth scroll ---------- */
  let lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9 });
    lenis.on('scroll', ST.update);
    g.ticker.add((t) => lenis.raf(t * 1000));
    g.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: target.id === 'hero' ? -200 : -86, duration: 1.2 });
    }));
  }

  /* ---------- 2. Lamp follows the pointer; cards catch the light ---------- */
  const lamp = document.getElementById('v13Lamp');
  window.SardioLamp = window.SardioLamp || { aim: null };
  let pointer = null, pointerAt = 0;
  const aimAt = (x, y) => {
    const r = lamp.getBoundingClientRect();
    const lx = r.left + r.width / 2, ly = r.top + r.height / 2;
    window.SardioLamp.aim = Math.atan2(-(x - lx), Math.max(1, y - ly)) * 180 / Math.PI;
  };
  const headings = [document.getElementById('heroTitle'), ...document.querySelectorAll('.v13-section h2, .sx-story .sx-beat-word')].filter(Boolean);
  const markLit = (el) => headings.forEach((h) => h.classList.toggle('sx-heading-lit', h === el));
  if (lamp) {
    if (finePointer) {
      window.addEventListener('pointermove', (e) => { pointer = { x: e.clientX, y: e.clientY }; pointerAt = performance.now(); aimAt(pointer.x, pointer.y); }, { passive: true });
      document.documentElement.addEventListener('pointerleave', () => { pointer = null; window.SardioLamp.aim = null; });
    }
    const follow = () => {
      const resting = !pointer || performance.now() - pointerAt > 2400;
      if (resting) {
        let best = null, bestD = Infinity;
        const vh = innerHeight;
        headings.forEach((h) => {
          const r = h.getBoundingClientRect();
          if (r.bottom < 0 || r.top > vh || g.getProperty(h, 'opacity') < 0.2) return;
          const d = Math.abs(r.top + r.height / 2 - vh * 0.42);
          if (d < bestD) { best = h; bestD = d; }
        });
        if (best && window.scrollY > 140) {
          const r = best.getBoundingClientRect();
          aimAt(r.left + Math.min(r.width, 520) * 0.55, r.top + r.height / 2);
          markLit(best);
        } else { window.SardioLamp.aim = null; markLit(null); }
      }
      requestAnimationFrame(follow);
    };
    requestAnimationFrame(follow);
  }

  const litCards = [...document.querySelectorAll('.sx-lit, .v13-about-detail, .v13-form, .v13-contact-link')];
  litCards.forEach((c) => {
    c.classList.add('sx-lit');
    const glow = document.createElement('span');
    glow.className = 'sx-glow';
    glow.setAttribute('aria-hidden', 'true');
    c.prepend(glow);
  });
  if (finePointer && litCards.length) {
    const RADIUS = 280;
    let raf = 0;
    const paint = () => {
      raf = 0;
      if (!pointer) { litCards.forEach((c) => c.style.setProperty('--sx-on', 0)); return; }
      const rects = litCards.map((c) => c.getBoundingClientRect());
      rects.forEach((r, i) => {
        const x = pointer.x - r.left, y = pointer.y - r.top;
        const dx = Math.max(0, -x, x - r.width), dy = Math.max(0, -y, y - r.height);
        const on = Math.hypot(dx, dy) < RADIUS;
        const s = litCards[i].style;
        s.setProperty('--sx-on', on ? 1 : 0);
        if (on) { s.setProperty('--sx-x', `${x}px`); s.setProperty('--sx-y', `${y}px`); }
      });
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(paint); };
    window.addEventListener('pointermove', schedule, { passive: true });
    window.addEventListener('scroll', schedule, { passive: true });
  }

  /* ---------- 3 + 4. Hero: intro, clutter, unclutter ---------- */
  const hero = document.getElementById('hero');
  const headerMark = document.querySelector('.v13-logo-io');
  const markPath = headerMark?.querySelector('path')?.getAttribute('d') || '';
  const storyMark = document.querySelector('.sx-story-mark');
  const capD = storyMark?.querySelector('.sx-cap')?.getAttribute('d') || '';
  const ringD = storyMark?.querySelector('.sx-ring')?.getAttribute('d') || '';
  const desktop = window.matchMedia('(min-width: 900px)').matches;

  // Typical AI-app slop: upsells, filler, unverified confidence. All one quiet tone, no rainbow.
  const clutter = [
    ['ai', '✦ Ask AI', 59, 14], ['pill', 'Upgrade to Pro', 80, 9], ['badge', '99+', 93, 20],
    ['toggle', 'Autopilot', 65, 27], ['meter', 'Tokens left · 12,480', 84, 33], ['chart', 'Usage ↑ 32%', 59, 42],
    ['select', 'Model: turbo-preview-0613 ▾', 75, 47], ['spin', 'Thinking…', 91, 55], ['pill', 'Confidence: 99% (unverified)', 63, 60],
    ['chat', '“As an AI language model…”', 77, 64], ['stars', 'Rate us ★★★★☆', 59, 74], ['pill', 'New! Agents 2.0', 89, 72],
    ['tip', 'Source: [citation needed]', 68, 82], ['meter', 'Credits · 3 left', 82, 86], ['ai', '✦ Generate 10 more', 93, 41],
    ['cookie', 'We value your privacy · Accept all', 71, 93], ['pill', 'Prompt templates (48)', 61, 52], ['toggle', 'Smart mode', 89, 92],
  ];
  const widget = ([k, t]) => k === 'toggle' ? `<i></i>${t}` : k === 'meter' ? `${t}<b></b>` : k === 'spin' ? `<i></i>${t}`
    : k === 'chart' ? `${t}<svg viewBox="0 0 60 18"><path d="M0 15 L10 11 L20 13 L30 6 L40 9 L50 3 L60 5"/></svg>` : t;
  let heroIn = () => {};
  if (hero && desktop) {
    const layer = document.createElement('div');
    layer.className = 'sx-clutter';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = clutter.map((c) => `<div class="sx-w sx-w-${c[0]}" style="left:${c[2]}%;top:${c[3]}%">${widget(c)}</div>`).join('') + `
      <div class="sx-cap1">Most AI software today.</div>
      <div class="sx-cap2">What we build: clean, grounded, polished.</div>
      <div class="sx-core">
        <svg class="sx-core-mark" viewBox="16 16 224 224"><path fill="#ff5a1f" d="${markPath}"/></svg>
        <div class="sx-tool"><div class="sx-prompt"><span>›</span> summarise my lease</div>
          <div class="sx-answer">Rent rises 3% on 1 March <code>§4.2</code>. Notice period is three months <code>§9</code>.<br>No pet clause found, so I won't guess.</div></div>
      </div>`;
    hero.append(layer);
    const widgets = [...layer.querySelectorAll('.sx-w')];
    g.set(widgets, { autoAlpha: 0 });
    g.set(['.sx-cap1', '.sx-cap2', '.sx-tool'], { autoAlpha: 0 });
    g.set('.sx-core-mark', { autoAlpha: 0, scale: 0.2, transformOrigin: '50% 50%' });
    widgets.forEach((w, i) => g.to(w, { y: `+=${6 + (i % 4) * 3}`, x: `+=${(i % 2 ? -1 : 1) * 4}`, rotation: (i % 3 - 1) * 1.2,
      duration: 2.4 + (i % 5) * 0.4, yoyo: true, repeat: -1, ease: 'sine.inOut' }));

    heroIn = () => {
      g.to(widgets, { autoAlpha: 1, duration: 0.6, ease: 'power2.out', stagger: { amount: 1, from: 'random' } });
      g.fromTo(widgets, { scale: 0.8 }, { scale: 1, duration: 0.7, ease: 'back.out(1.4)', stagger: { amount: 1, from: 'random' } });
      g.fromTo('.sx-cap1', { y: 12 }, { autoAlpha: 1, y: 0, duration: 0.8, delay: 0.7 });
    };

    const tl = g.timeline({ scrollTrigger: { trigger: hero, start: () => `top ${Math.round(hero.getBoundingClientRect().top + window.scrollY)}px`,
      end: '+=170%', pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true } });
    const core = layer.querySelector('.sx-core-mark');
    widgets.forEach((w, i) => {
      tl.to(w, {
        x: () => { const a = core.getBoundingClientRect(), b = w.getBoundingClientRect(); return a.left + a.width / 2 - (b.left + b.width / 2) + g.getProperty(w, 'x'); },
        y: () => { const a = core.getBoundingClientRect(), b = w.getBoundingClientRect(); return a.top + a.height / 2 - (b.top + b.height / 2) + g.getProperty(w, 'y'); },
        scale: 0.05, rotation: (i % 2 ? 1 : -1) * 40, autoAlpha: 0, ease: 'power2.in', duration: 1,
      }, 0.05 * (i % 9));
    });
    tl.to('.sx-cap1', { autoAlpha: 0, y: -16, duration: 0.4 }, 0.2)
      .to('.v13-relief', { opacity: 1, duration: 0.8 }, 0.6)
      .to(core, { scale: 1, autoAlpha: 1, duration: 0.7, ease: 'power3.out' }, 0.9)
      .fromTo('.sx-cap2', { y: 20 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 1.25)
      .fromTo('.sx-tool', { y: 24 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 1.35)
      .fromTo('.sx-answer', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.7, ease: 'none' }, 1.7)
      .to({}, { duration: 0.4 });
  }

  const heroLines = document.querySelectorAll('#heroTitle > span');
  const heroRest = document.querySelectorAll('.v13-kicker, .v13-body, .v13-product-teaser, .v13-actions > *');
  const chrome = document.querySelectorAll('.v13-menu, .v13-theme-toggle');
  const playHero = (delay = 0) => {
    g.fromTo(heroLines, { yPercent: 105, clipPath: 'inset(0 0 100% 0)' }, { yPercent: 0, clipPath: 'inset(0 0 -20% 0)', duration: 1.1, ease: 'power4.out', stagger: 0.12, delay });
    g.fromTo(heroRest, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.07, delay: delay + 0.3, ease: 'power3.out' });
    g.fromTo(chrome, { autoAlpha: 0, y: -12 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08, delay: delay + 0.4, ease: 'power3.out' });
    g.delayedCall(delay + 0.5, heroIn);
  };

  let seen = false;
  try { seen = sessionStorage.getItem('sardio-intro') === '1'; sessionStorage.setItem('sardio-intro', '1'); } catch { seen = true; }
  if (!seen && headerMark && capD && window.scrollY < 40) {
    const intro = document.createElement('div');
    intro.className = 'sx-intro';
    intro.setAttribute('aria-hidden', 'true');
    intro.innerHTML = `<svg class="sx-intro-mark" viewBox="16 16 224 224"><circle class="sx-disc" cx="128" cy="128" r="112"/>
      <path class="sx-cap" d="${capD}"/><path class="sx-ring" d="${ringD}"/><path class="sx-cut" d="${capD}"/><path class="sx-cut" d="${ringD}"/></svg><div class="sx-intro-word">sard<span>io</span></div>`;
    page.prepend(intro);
    const im = intro.querySelector('.sx-intro-mark');
    g.set(headerMark, { autoAlpha: 0 });
    g.set(heroLines, { yPercent: 105, clipPath: 'inset(0 0 100% 0)' });
    g.set([...heroRest, ...chrome], { autoAlpha: 0 });
    lenis?.stop();
    const tl = g.timeline({ delay: 0.2, defaults: { ease: 'power3.out' }, onComplete: () => { intro.remove(); lenis?.start(); } });
    tl.from(im.querySelector('.sx-cap'), { x: -150, autoAlpha: 0, duration: 0.9 }, 0)
      .from(im.querySelector('.sx-ring'), { x: 150, autoAlpha: 0, duration: 0.9 }, 0)
      .from('.sx-intro-word', { autoAlpha: 0, y: 16, duration: 0.6 }, 0.35)
      .from(im.querySelector('.sx-disc'), { scale: 0, transformOrigin: '50% 50%', duration: 0.7, ease: 'power4.out' }, 0.85)
      .fromTo(im.querySelectorAll('.sx-cut'), { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.95)
      .to('.sx-intro-word', { autoAlpha: 0, y: -10, duration: 0.35 }, 1.25)
      .add(() => {
        const a = im.getBoundingClientRect(), b = headerMark.getBoundingClientRect();
        g.to(im, { x: b.left + b.width / 2 - (a.left + a.width / 2), y: b.top + b.height / 2 - (a.top + a.height / 2),
          scale: b.width / a.width, duration: 0.95 / tl.timeScale(), ease: 'expo.inOut' });
      }, 1.45)
      .to(intro, { backgroundColor: 'rgba(0,0,0,0)', duration: 0.9, ease: 'power2.inOut' }, 1.55)
      .add(() => playHero(0), 1.85)
      .set(headerMark, { autoAlpha: 1 }, 2.4)
      .set(intro, { autoAlpha: 0 }, 2.42);
    const skip = () => { tl.timeScale(5); ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((ev) => window.removeEventListener(ev, skip)); };
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((ev) => window.addEventListener(ev, skip, { passive: true }));
  } else {
    playHero(0.15);
  }

  /* ---------- 5. Behind the name: pinned story ---------- */
  const story = document.querySelector('.sx-story');
  if (story && desktop) {
    story.classList.add('is-pinned');
    const beats = story.querySelectorAll('.sx-beat');
    const cap = storyMark.querySelector('.sx-cap'), ring = storyMark.querySelector('.sx-ring'), disc = storyMark.querySelector('.sx-disc');
    const cuts = storyMark.querySelectorAll('.sx-cut');
    g.set(beats, { opacity: 0, y: 40 });
    g.set(cuts, { opacity: 0 });
    g.set(disc, { scale: 0, transformOrigin: '50% 50%' });
    g.set(cap, { x: -105, rotation: -18, transformOrigin: '50% 50%' });
    g.set(ring, { x: 105, rotation: 22, transformOrigin: '50% 50%' });
    g.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: story, start: 'top top', end: '+=260%', pin: '.sx-stage', scrub: 1 } })
      .to(beats[0], { opacity: 1, y: 0, duration: 0.5 }, 0)
      .to(beats[0], { opacity: 0, y: -40, duration: 0.4 }, 1.2)
      .to([cap, ring], { x: 0, rotation: 0, duration: 1, ease: 'power2.inOut' }, 1.3)
      .to(beats[1], { opacity: 1, y: 0, duration: 0.5 }, 1.45)
      .to(beats[1], { opacity: 0, y: -40, duration: 0.4 }, 2.6)
      .to(disc, { scale: 1, duration: 0.8, ease: 'power3.out' }, 2.75)
      .to(cuts, { opacity: 1, duration: 0.4 }, 2.95)
      .to(beats[2], { opacity: 1, y: 0, duration: 0.5 }, 2.85)
      .fromTo('.sx-halo', { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.8 }, 2.9)
      .to({}, { duration: 0.6 });
  }

  /* ---------- 6. Reading reveals ---------- */
  const why = document.querySelector('.v13-about-intro p');
  if (why) {
    const words = window.SplitText.create(why, { type: 'words' }).words;
    g.fromTo(words, { opacity: 0.16 }, { opacity: 1, ease: 'none', stagger: 0.1,
      scrollTrigger: { trigger: why, start: 'top 78%', end: 'bottom 45%', scrub: 0.6 } });
  }
  document.querySelectorAll('.v13-section').forEach((section) => {
    const heading = section.querySelector('h2');
    const eyebrow = section.querySelector('.v13-eyebrow');
    const blocks = section.querySelectorAll('.v13-lead, .v13-about-detail, .sx-principle, .v13-form, .v13-contact-link');
    const tl = g.timeline({ scrollTrigger: { trigger: section, start: 'top 72%', once: true } });
    if (eyebrow) tl.from(eyebrow, { autoAlpha: 0, y: 14, duration: 0.6, ease: 'power3.out' }, 0);
    if (heading) {
      const split = window.SplitText.create(heading, { type: 'lines,words', mask: 'lines' });
      tl.from(split.words, { yPercent: 110, duration: 1, ease: 'power4.out', stagger: 0.045 }, 0.05);
    }
    if (blocks.length) tl.from(blocks, { autoAlpha: 0, y: 32, duration: 1, ease: 'power3.out', stagger: 0.1 }, 0.25);
  });
  const footer = document.querySelector('.sx-footer');
  if (footer) g.from(footer.querySelectorAll('.sx-footer-brand, .sx-footer-col, .sx-footer-bottom'), { autoAlpha: 0, y: 26, duration: 0.9, ease: 'power3.out', stagger: 0.08,
    scrollTrigger: { trigger: footer, start: 'top 88%', once: true } });

  window.addEventListener('load', () => ST.refresh());
  document.fonts?.ready.then(() => ST.refresh());
})();
