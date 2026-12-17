/* ProFix Plumbing Services: page behaviour.
   No data leaves the browser except when the visitor taps a WhatsApp link.
   No innerHTML is used, so nothing typed into the form can inject markup. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);

  /* Stagger the reveal animation of cards in a group */
  document.querySelectorAll('.stagger').forEach(g => {
    [...g.children].forEach((c, i) => { c.style.transitionDelay = (i % 4) * 80 + 'ms'; });
  });

  /* Reveal on scroll */
  const revealObs = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      revealObs.unobserve(e.target);
      if (e.target.classList.contains('tile-card')) {
        e.target.querySelectorAll('.tiles i').forEach((t, i) => { t.style.animationDelay = (i * 60) + 'ms'; });
      }
    }
  }), { threshold: .12, rootMargin: '0px 0px -40px 0px' }) : null;
  document.querySelectorAll('.rv').forEach(el => revealObs ? revealObs.observe(el) : el.classList.add('in'));

  /* Gallery filter */
  const fl = $('filters');
  if (fl) fl.addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    fl.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', String(c === b)));
    document.querySelectorAll('.job').forEach(j => j.classList.toggle('hide', b.dataset.f !== 'all' && j.dataset.cat !== b.dataset.f));
  });

  /* Photo sliders in job cards (swipe, arrows, keyboard) */
  document.querySelectorAll('.shot').forEach(shot => {
    const track = shot.querySelector('.slides'); if (!track) return;
    const n = track.children.length, dots = [...shot.querySelectorAll('.dots i')];
    const prev = shot.querySelector('.prev'), next = shot.querySelector('.next'), count = shot.querySelector('.count');
    const idx = () => Math.round(track.scrollLeft / track.clientWidth);
    const go = i => track.scrollTo({ left: Math.max(0, Math.min(n - 1, i)) * track.clientWidth, behavior: 'smooth' });
    const sync = () => {
      const i = idx();
      dots.forEach((d, k) => d.classList.toggle('on', k === i));
      prev.disabled = i === 0; next.disabled = i === n - 1;
      count.textContent = (i + 1) + ' / ' + n;
    };
    prev.addEventListener('click', () => go(idx() - 1));
    next.addEventListener('click', () => go(idx() + 1));
    track.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(idx() + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx() - 1); }
    });
    track.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true });
    sync();
  });

  /* Quote form -> WhatsApp message (built in the browser, never sent to this server) */
  const form = $('quote'), send = $('send');
  if (form && send) {
    const phone = String(form.dataset.phone || '').replace(/\D/g, '');
    const clean = v => String(v).replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '').trim().slice(0, 1000);
    const build = () => {
      const urg = form.querySelector('input[name=urg]:checked');
      const lines = ['Hi ProFix, I would like a quote.'];
      const name = clean($('q-name').value), area = clean($('q-area').value), msg = clean($('q-msg').value);
      if (name) lines.push('Name: ' + name);
      if (area) lines.push('Area: ' + area);
      lines.push('Service: ' + clean($('q-svc').value));
      if (urg) lines.push('Urgency: ' + clean(urg.value));
      if (msg) lines.push('Problem: ' + msg);
      send.href = 'https://wa.me/' + phone + '?text=' + encodeURIComponent(lines.join('\n'));
    };
    form.addEventListener('input', build);
    form.addEventListener('change', build);
    form.addEventListener('submit', e => e.preventDefault());
    build();
  }

  /* Rising bubbles in the check-up card */
  const bub = $('bub');
  if (bub) for (let i = 0; i < 12; i++) {
    const s = document.createElement('span'), size = 6 + (i * 7) % 18;
    Object.assign(s.style, { left: (i * 37) % 100 + '%', width: size + 'px', height: size + 'px',
      animationDuration: 6 + (i % 5) + 's', animationDelay: -(i * 0.9) + 's' });
    bub.appendChild(s);
  }

  /* Mobile menu */
  const menu = $('menu'), links = $('links');
  const setMenu = open => {
    links.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    $('mpath').setAttribute('d', open ? 'M6 6l12 12M18 6L6 18' : 'M4 7h16M4 12h16M4 17h16');
  };
  menu.addEventListener('click', () => setMenu(!links.classList.contains('open')));
  links.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* Header shadow, water-level progress bar, active nav link */
  const hdr = $('top'), flow = $('flow');
  const navLinks = [...links.querySelectorAll('a')];
  const secs = navLinks.map(a => document.querySelector(a.getAttribute('href')));
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    hdr.classList.toggle('scrolled', y > 8);
    flow.style.width = (h > 0 ? y / h * 100 : 0) + '%';
    let cur = -1;
    secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < 140) cur = i; });
    navLinks.forEach((a, i) => a.classList.toggle('on', i === cur));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Button ripple */
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('.btn'); if (!b) return;
    const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height);
    const s = document.createElement('span');
    s.className = 'ripple';
    Object.assign(s.style, { width: d + 'px', height: d + 'px', left: e.clientX - r.left - d / 2 + 'px', top: e.clientY - r.top - d / 2 + 'px' });
    b.appendChild(s); setTimeout(() => s.remove(), 650);
  });

  /* ---------- Sliding water chats ----------
     A card's conversation starts when the card slides into view, keeps going while
     it is on screen, and is cleared once the card slides out. */
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const chatCards = [...document.querySelectorAll('.chatcard')];
  const players = new Map();
  chatCards.forEach(card => {
    const ms = [...card.querySelectorAll('.cm')], typing = card.querySelector('.ctyping');
    let timers = [], running = false;
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const clear = () => { timers.forEach(clearTimeout); timers = []; typing.classList.remove('show'); ms.forEach(m => m.classList.remove('show', 'read')); };
    const play = (i = 0) => {
      if (!running) return;
      if (i >= ms.length) { later(() => { clear(); later(() => play(0), 900); }, 5000); return; }   // pause, then the chat starts again
      const m = ms[i];
      if (m.classList.contains('pro')) {
        if (ms[i - 1]) ms[i - 1].classList.add('read');
        typing.classList.add('show');
        later(() => { typing.classList.remove('show'); m.classList.add('show'); later(() => play(i + 1), 1500); }, 1200);
      } else { m.classList.add('show'); later(() => play(i + 1), 1200); }
    };
    players.set(card, {
      start: delay => { if (running) return; running = true; clear(); later(() => play(0), delay); },
      stop: () => { running = false; clear(); },
    });
  });
  if (still) chatCards.forEach(c => c.querySelectorAll('.cm').forEach(m => m.classList.add('show', 'read')));
  else if ('IntersectionObserver' in window && chatCards.length) {
    let queued = 0;   // cards that appear together start a couple of seconds apart
    const chatObs = new IntersectionObserver(es => {
      es.forEach(e => {
        const p = players.get(e.target);
        if (e.isIntersecting) { p.start(400 + queued * 2600); queued++; setTimeout(() => { queued = Math.max(0, queued - 1); }, 2600); }
        else p.stop();
      });
    }, { threshold: 0.7 });
    chatCards.forEach(c => chatObs.observe(c));
  }

  /* Rising water bubbles */
  document.querySelectorAll('.rise').forEach(r => {
    if (still) return;
    for (let k = 0; k < 18; k++) {
      const s = document.createElement('span'), size = 6 + (k * 7) % 22;
      Object.assign(s.style, { left: (k * 53) % 100 + '%', width: size + 'px', height: size + 'px',
        animationDuration: 7 + (k % 6) + 's', animationDelay: -(k * 0.8) + 's' });
      r.appendChild(s);
    }
  });

  $('yr').textContent = new Date().getFullYear();
})();
