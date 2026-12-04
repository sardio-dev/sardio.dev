/* SardIO motion layer.
   1. Smooth scroll (Lenis) synced with GSAP ScrollTrigger.
   2. The lamp aims at the pointer; at rest it follows the headings down the page. Cards catch the light.
   3. First visit per session: the I and the O link, the disc forms, the mark docks into the header.
   4. Hero: AI-app clutter collapses into the mark on scroll, leaving one grounded product.
   5. Behind the name: pinned scroll story (sard -> IO -> SardIO).
   6. Reading reveals, each element type with its own treatment.
   Motion language (production polish): expo-out entrances, no overshoot, blur only where something
   materialises or loses focus, exits subtler than entrances. Everything is skipped under
   prefers-reduced-motion; pinned scenes are desktop-only. The inline <head> script sets the
   pre-states (.sx-js / .sx-intro-pending) so nothing flashes before this file runs. */
(() => {
  const root = document.documentElement;
  const g = window.gsap;
  const page = document.getElementById('v13Page');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const release = () => root.classList.remove('sx-js', 'sx-intro-pending');
  if (!g || !page || reduce) { release(); return; }

  const ST = window.ScrollTrigger;
  g.registerPlugin(ST, window.SplitText);
  root.classList.add('sx-motion');
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const desktop = window.matchMedia('(min-width: 900px)').matches;

  /* Motion tokens */
  const EASE = { enter: 'expo.out', text: 'power4.out', move: 'power3.inOut', exit: 'power2.in', soft: 'power2.out' };
  const DUR = { text: 1.2, card: 1.1, small: 0.7, exit: 0.45 };
  g.defaults({ ease: EASE.enter, duration: DUR.small });

  /* ---------- 1. Smooth scroll ---------- */
  let lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.075, smoothWheel: true, wheelMultiplier: 0.95 });
    lenis.on('scroll', ST.update);
    g.ticker.add((t) => lenis.raf(t * 1000));
    g.ticker.lagSmoothing(0);
    const expoOut = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));
    document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target.id === 'hero' ? 0 : target, { offset: -86, duration: 1.6, easing: expoOut });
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
      root.addEventListener('pointerleave', () => { pointer = null; window.SardioLamp.aim = null; });
    }
    const follow = () => {
      if (!pointer || performance.now() - pointerAt > 2400) {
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
    layer.innerHTML = clutter.map((c) => `<div class="sx-w" style="left:${c[2]}%;top:${c[3]}%"><div class="sx-w-in sx-w-${c[0]}">${widget(c)}</div></div>`).join('') + `
      <div class="sx-cap1">Most AI software today.</div>
      <div class="sx-cap2">What we build: private, accurate, polished.</div>
      <div class="sx-core">
        <svg class="sx-core-mark" viewBox="16 16 224 224"><path fill="#ff5a1f" d="${markPath}"/></svg>
        <div class="sx-tool"><div class="sx-prompt"><span>›</span> summarise my lease</div>
          <div class="sx-answer">Rent rises 3% on 1 March <code>§4.2</code>. Notice period is three months <code>§9</code>.<br>No pet clause found, so I won't guess.</div><div class="sx-verified">✓ Every answer cited from your document</div></div>
      </div>`;
    hero.append(layer);
    const widgets = [...layer.querySelectorAll('.sx-w')];
    const inners = widgets.map((w) => w.firstElementChild);
    const core = layer.querySelector('.sx-core-mark');
    g.set(widgets, { autoAlpha: 0 });
    g.set(['.sx-cap1', '.sx-cap2', '.sx-tool'], { autoAlpha: 0 });
    g.set(core, { autoAlpha: 0, scale: 0.72, transformOrigin: '50% 50%' });

    // Calm ambient drift on an inner wrapper (so scroll transforms on the outer never fight it); paused off-screen.
    const drift = inners.map((el, i) => g.to(el, { y: (i % 2 ? -1 : 1) * (3 + (i % 3)), x: (i % 3 - 1) * 3, duration: 4.5 + (i % 5) * 0.6,
      ease: 'sine.inOut', yoyo: true, repeat: -1, delay: -(i * 0.37) }));
    ST.create({ trigger: hero, start: 'top bottom', end: 'bottom top', onToggle: (s) => drift.forEach((t) => (s.isActive ? t.play() : t.pause())) });

    // Order widgets by distance from the mark: nearest leave first, far ones trail in like a current.
    const coreBox = () => core.getBoundingClientRect();
    const dist = widgets.map((w) => { const a = coreBox(), b = w.getBoundingClientRect(); return Math.hypot(a.left - b.left, a.top - b.top); });
    const maxD = Math.max(...dist);
    const order = widgets.map((w, i) => ({ w, i, t: (dist[i] / maxD) * 0.55 })).sort((a, b) => a.t - b.t);

    heroIn = () => {
      g.fromTo(widgets, { autoAlpha: 0, y: 14, scale: 0.96 },
        { autoAlpha: 1, y: 0, scale: 1, duration: DUR.card, ease: EASE.enter, stagger: { each: 0.045, from: 'random' } });
      g.fromTo('.sx-cap1', { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.9, delay: 0.5 });
    };

    const tl = g.timeline({ scrollTrigger: { trigger: hero, start: () => `top ${Math.round(hero.getBoundingClientRect().top + window.scrollY)}px`,
      end: '+=180%', pin: true, scrub: 1.2, anticipatePin: 1, invalidateOnRefresh: true } });
    order.forEach(({ w, i, t }) => {
      tl.to(w, {
        x: () => { const a = coreBox(), b = w.getBoundingClientRect(); return a.left + a.width / 2 - (b.left + b.width / 2) + g.getProperty(w, 'x'); },
        y: () => { const a = coreBox(), b = w.getBoundingClientRect(); return a.top + a.height / 2 - (b.top + b.height / 2) + g.getProperty(w, 'y'); },
        scale: 0.18, rotation: (i % 2 ? 1 : -1) * 8, autoAlpha: 0, ease: EASE.move, duration: 1,
      }, t);
    });
    tl.to('.sx-cap1', { autoAlpha: 0, y: -10, duration: DUR.exit, ease: EASE.exit }, 0.15)
      .to('.v13-relief', { opacity: 1, duration: 0.9, ease: EASE.soft }, 0.7)
      .to(core, { autoAlpha: 1, scale: 1, duration: 0.8, ease: EASE.enter }, 1.15)
      .fromTo('.sx-cap2', { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 1.45)
      .fromTo('.sx-tool', { autoAlpha: 0, y: 22, scale: 0.98 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.8 }, 1.55)
      .fromTo('.sx-answer', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.8, ease: 'none' }, 1.95)
      .to({}, { duration: 0.45 });

    // Handoff: the hero recedes softly as About arrives, instead of a hard cut.
    g.to(['.v13-copy', layer], { yPercent: -8, autoAlpha: 0.35, ease: 'none',
      scrollTrigger: { trigger: '#about', start: 'top bottom', end: 'top 35%', scrub: 0.8 } });
  }

  // Phones get the end state of the hero story: one calm, grounded product card under the actions.
  if (hero && !desktop) {
    const card = document.createElement('div');
    card.className = 'sx-core-mobile';
    card.setAttribute('aria-hidden', 'true');
    card.innerHTML = `<div class="sx-tool"><div class="sx-prompt"><span>›</span> summarise my lease</div>
      <div class="sx-answer">Rent rises 3% on 1 March <code>§4.2</code>. Notice period is three months <code>§9</code>.<br>No pet clause found, so I won't guess.</div>
      <div class="sx-verified">✓ Every answer cited from your document</div></div>`;
    hero.querySelector('.v13-copy')?.append(card);
    heroIn = () => g.fromTo(card, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 1, ease: EASE.enter, delay: 0.25 });
  }

  const heroLines = document.querySelectorAll('#heroTitle > span');
  const heroRest = document.querySelectorAll('.v13-kicker, .v13-body, .v13-product-teaser, .v13-actions > *');
  const chrome = document.querySelectorAll('.v13-menu, .v13-theme-toggle');
  // If the inline fail-safe already revealed the page (slow load), never hide and replay it.
  const late = root.dataset.sxFallback === '1';
  if (!late) {
    g.set(heroLines, { yPercent: 105, clipPath: 'inset(0 0 100% 0)' });
    g.set([...heroRest, ...chrome], { autoAlpha: 0 });
  }
  root.classList.remove('sx-js');     // GSAP owns the pre-states from here
  const playHero = (delay = 0) => {
    if (late) { heroIn(); return; }
    g.to(heroLines, { yPercent: 0, clipPath: 'inset(0 0 -25% 0)', duration: DUR.text + 0.1, ease: EASE.text, stagger: 0.14, delay });
    g.fromTo(heroRest, { y: 18 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08, delay: delay + 0.35, ease: EASE.enter });
    g.fromTo(chrome, { y: -8 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.06, delay: delay + 0.5, ease: EASE.enter });
    g.delayedCall(delay + 0.6, heroIn);
  };

  const introWanted = root.classList.contains('sx-intro-pending');
  let seen = true;
  try { seen = sessionStorage.getItem('sardio-intro') === '1'; sessionStorage.setItem('sardio-intro', '1'); } catch { /* private mode */ }
  if (introWanted && !seen && headerMark && capD && window.scrollY < 40) {
    const intro = document.createElement('div');
    intro.className = 'sx-intro';
    intro.setAttribute('aria-hidden', 'true');
    intro.innerHTML = `<svg class="sx-intro-mark" viewBox="16 16 224 224"><circle class="sx-disc" cx="128" cy="128" r="112"/>
      <path class="sx-cap" d="${capD}"/><path class="sx-ring" d="${ringD}"/><path class="sx-cut" d="${capD}"/><path class="sx-cut" d="${ringD}"/></svg>
      <div class="sx-intro-word"><span>s</span><span>a</span><span>r</span><span>d</span><b>i</b><b>o</b></div>`;
    page.prepend(intro);
    root.classList.remove('sx-intro-pending');   // the real intro now covers the page
    const im = intro.querySelector('.sx-intro-mark');
    const letters = intro.querySelectorAll('.sx-intro-word > *');
    g.set(headerMark, { autoAlpha: 0 });
    g.set(im.querySelectorAll('.sx-cut'), { opacity: 0 });
    lenis?.stop();
    const tl = g.timeline({ delay: 0.15, onComplete: () => { intro.remove(); lenis?.start(); } });
    tl.fromTo(im.querySelector('.sx-cap'), { x: -110, autoAlpha: 0, filter: 'blur(10px)' }, { x: 0, autoAlpha: 1, filter: 'blur(0px)', duration: 1.25, ease: EASE.enter }, 0)
      .fromTo(im.querySelector('.sx-ring'), { x: 110, autoAlpha: 0, filter: 'blur(10px)' }, { x: 0, autoAlpha: 1, filter: 'blur(0px)', duration: 1.25, ease: EASE.enter }, 0.06)
      .fromTo(letters, { yPercent: 70, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.9, stagger: 0.045, ease: EASE.enter }, 0.4)
      .fromTo(im.querySelector('.sx-disc'), { scale: 0.62, autoAlpha: 0, transformOrigin: '50% 50%' }, { scale: 1, autoAlpha: 1, duration: 0.9, ease: EASE.enter }, 0.95)
      .to(im.querySelectorAll('.sx-cut'), { opacity: 1, duration: 0.5, ease: EASE.soft }, 1.05)
      .to(letters, { yPercent: -40, autoAlpha: 0, duration: DUR.exit, stagger: 0.025, ease: EASE.exit }, 1.6)
      .add(() => {
        const a = im.getBoundingClientRect(), b = headerMark.getBoundingClientRect();
        g.to(im, { x: b.left + b.width / 2 - (a.left + a.width / 2), y: b.top + b.height / 2 - (a.top + a.height / 2),
          scale: b.width / a.width, duration: 1.15 / tl.timeScale(), ease: 'expo.inOut' });
      }, 1.85)
      .to(intro, { backgroundColor: 'rgba(0,0,0,0)', duration: 1.1, ease: EASE.move }, 1.95)
      .add(() => playHero(0), 2.2)
      .set(headerMark, { autoAlpha: 1 }, 3.0)
      .set(intro, { autoAlpha: 0 }, 3.02);
    const skip = () => { tl.timeScale(4); ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((ev) => window.removeEventListener(ev, skip)); };
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((ev) => window.addEventListener(ev, skip, { passive: true }));
  } else {
    root.classList.remove('sx-intro-pending');
    playHero(0.1);
  }

  /* ---------- 4b. About: holds centred while the paragraph lights word by word ---------- */
  // Created before the story pin so ScrollTrigger computes positions in page order.
  const about = document.getElementById('about');
  const why = document.querySelector('.v13-about-intro p');
  if (why) {
    const words = window.SplitText.create(why, { type: 'words', aria: 'none' }).words;   // no aria-label on <p>
    if (about && desktop) {
      const read = words.length * 0.1 + 0.7;
      g.timeline({ scrollTrigger: { trigger: about, start: 'top top', end: '+=140%', pin: true, scrub: 0.8, anticipatePin: 1 } })
        .fromTo(words, { opacity: 0.14 }, { opacity: 1, ease: 'none', stagger: 0.1, duration: 0.7 })
        .to({}, { duration: read * 0.3 });   // a short hold with the whole paragraph lit, then release
    } else {
      g.fromTo(words, { opacity: 0.14 }, { opacity: 1, ease: 'none', stagger: 0.1,
        scrollTrigger: { trigger: why, start: 'top 80%', end: 'bottom 50%', scrub: 0.8 } });
    }
  }

  /* ---------- 5. Behind the name: pinned story ---------- */
  const story = document.querySelector('.sx-story');
  if (story && desktop) {
    story.classList.add('is-pinned');
    const beats = story.querySelectorAll('.sx-beat');
    const cap = storyMark.querySelector('.sx-cap'), ring = storyMark.querySelector('.sx-ring'), disc = storyMark.querySelector('.sx-disc');
    const cuts = storyMark.querySelectorAll('.sx-cut');
    const io = story.querySelector('.sx-io'), dock = story.querySelector('.sx-dock');
    // FLIP target: the formed logo docks after "Sard", replacing "IO" (measured untransformed, so refresh-safe).
    const dockTo = (k) => () => {
      const s = g.getProperty(storyMark, 'scale') || 1, mx = g.getProperty(storyMark, 'x'), my = g.getProperty(storyMark, 'y');
      const r = storyMark.getBoundingClientRect(), d = dock.getBoundingClientRect();
      const cx = r.left + r.width / 2 - mx, cy = r.top + r.height / 2 - my;
      return k === 'x' ? d.left + d.width / 2 - cx : k === 'y' ? d.top + d.height / 2 - cy : d.width / (r.width / s);
    };
    g.set(storyMark, { transformOrigin: '50% 50%' });
    const beatIn = { opacity: 1, y: 0, duration: 0.55, ease: EASE.soft };
    const beatOut = { opacity: 0, y: -20, duration: 0.45, ease: EASE.exit };
    g.set(beats, { opacity: 0, y: 36 });
    g.set(cuts, { opacity: 0 });
    g.set(disc, { scale: 0.6, opacity: 0, transformOrigin: '50% 50%' });
    g.set(cap, { x: -105, rotation: -14, transformOrigin: '50% 50%' });
    g.set(ring, { x: 105, rotation: 18, transformOrigin: '50% 50%' });
    const st = g.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: story, start: 'top top', end: '+=320%', pin: '.sx-stage', scrub: 1.2, invalidateOnRefresh: true } })
      .to(beats[0], beatIn, 0)
      .to(beats[0], beatOut, 1.15)
      .to([cap, ring], { x: 0, rotation: 0, duration: 1.1, ease: EASE.move }, 1.25)
      .to(beats[1], beatIn, 1.5)
      .to(beats[1], beatOut, 2.6)
      .to(disc, { scale: 1, opacity: 1, duration: 0.85, ease: EASE.enter }, 2.7)
      .to(cuts, { opacity: 1, duration: 0.45, ease: EASE.soft }, 2.9)
      .to(beats[2], beatIn, 2.9)
      .fromTo('.sx-halo', { autoAlpha: 0, scale: 0.7 }, { autoAlpha: 1, scale: 1, duration: 0.9, ease: EASE.soft }, 2.95);
    if (io && dock) {
      st.to(io, { opacity: 0, x: 14, duration: 0.45, ease: EASE.exit }, 3.55)
        .to('.sx-halo', { autoAlpha: 0, scale: 0.8, duration: 0.6, ease: EASE.soft }, 3.55)
        .to(storyMark, { x: dockTo('x'), y: dockTo('y'), scale: dockTo('s'), duration: 1.05, ease: EASE.move }, 3.6);
    }
    st.to({}, { duration: 0.6 });
  }

  /* ---------- 6. Reading reveals: a distinct treatment per element type ---------- */
  document.querySelectorAll('.v13-section').forEach((section) => {
    const heading = section.querySelector('h2');
    const eyebrow = section.querySelector('.v13-eyebrow');
    const leads = section.querySelectorAll('.v13-lead');
    const cards = section.querySelectorAll('.v13-about-detail, .sx-principle, .v13-form, .v13-contact-link');
    const tl = g.timeline({ scrollTrigger: { trigger: section, start: 'top 74%', once: true } });
    if (eyebrow) tl.from(eyebrow, { autoAlpha: 0, y: 8, duration: 0.8 }, 0);
    if (heading) {
      const split = window.SplitText.create(heading, { type: 'lines,words', mask: 'lines' });
      tl.from(split.words, { yPercent: 115, duration: DUR.text, ease: EASE.text, stagger: 0.04 }, 0.05);
    }
    if (leads.length) tl.from(leads, { autoAlpha: 0, y: 12, duration: 1 }, 0.35);
    if (cards.length) tl.from(cards, { autoAlpha: 0, y: 34, scale: 0.985, duration: DUR.card, stagger: 0.09, clearProps: 'transform' }, 0.4);
    // One scene per screen: each section recedes softly as it leaves (the last one hands off to the footer).
    const inner = section.querySelector('.v13-section-inner');
    if (desktop && inner && section.id !== 'contact') g.to(inner, { opacity: 0.18, y: -36, ease: 'none',
      scrollTrigger: { trigger: section, start: 'bottom 72%', end: 'bottom 12%', scrub: 0.8 } });
  });

  /* ---------- 7. Orange serif text catches the beam ---------- */
  // Leaf text elements (SplitText words, or the element itself) get a warm gradient fill; a golden glint
  // sits wherever the lamp's actual beam crosses them, computed from the live beam angle.
  const glints = [];
  document.querySelectorAll('.sx-serif').forEach((el) => {
    const leaves = [...el.querySelectorAll('*')].filter((n) => !n.children.length && n.textContent.trim());
    (leaves.length ? leaves : [el]).forEach((n) => { n.classList.add('sx-glint'); glints.push({ el: n, x: 0, y: 0, k: 0 }); });
  });
  if (glints.length && lamp) {
    const shine = () => {
      const lr = lamp.getBoundingClientRect(), lx = lr.left + lr.width / 2, ly = lr.top + lr.height / 2;
      const a = ((window.SardioLamp && window.SardioLamp.angle) || 0) * Math.PI / 180;
      const ux = -Math.sin(a), uy = Math.cos(a), vh = innerHeight;
      glints.forEach((o) => {
        const r = o.el.getBoundingClientRect();
        if (r.bottom < -80 || r.top > vh + 80) return;
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const t = Math.max(0, (cx - lx) * ux + (cy - ly) * uy);           // distance along the beam
        const px = lx + ux * t, py = ly + uy * t;                          // nearest point on the beam axis
        const off = Math.hypot(cx - px, cy - py), spread = 60 + t * 0.3;   // the cone widens with distance
        const k = t > 0 ? Math.exp(-((off / spread) ** 2)) : 0;
        o.x += (px - r.left - o.x) * 0.12; o.y += (py - r.top - o.y) * 0.12; o.k += (k - o.k) * 0.08;
        // Write only visible changes: each write repaints gradient-clipped text.
        const key = `${Math.round(o.x)}|${Math.round(o.y)}|${o.k.toFixed(2)}`;
        if (o.key === key) return;
        o.key = key;
        const s = o.el.style;
        s.setProperty('--sx-gx', `${Math.round(o.x)}px`); s.setProperty('--sx-gy', `${Math.round(o.y)}px`); s.setProperty('--sx-glint', o.k.toFixed(2));
      });
      requestAnimationFrame(shine);
    };
    requestAnimationFrame(shine);
  }
  const footer = document.querySelector('.sx-footer-top');
  if (footer) g.from(footer, { autoAlpha: 0, y: 24, duration: 1.1, scrollTrigger: { trigger: footer, start: 'top 92%', once: true } });

  window.addEventListener('load', () => ST.refresh());
  document.fonts?.ready.then(() => ST.refresh());
})();
