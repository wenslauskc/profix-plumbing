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

  /* ---------- One iPhone, chats that play live and then switch ----------
     All text is set with textContent; nothing here can inject HTML. */
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dataEl = $('chatData'), box = $('waMsgs');
  if (dataEl && box) {
    const chats = JSON.parse(dataEl.textContent);
    const presence = $('presence'), typed = $('waTyped'), input = typed.parentElement, btn = $('waBtn');
    const topicBtns = [...document.querySelectorAll('#topics button')];
    const NS = 'http://www.w3.org/2000/svg';
    const timeNow = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    $('clock').textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M/i, '');
    let run = 0, current = 0, visible = false, last = null;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const tick = () => {
      const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 16 11'); svg.setAttribute('class', 'tk');
      const p = document.createElementNS(NS, 'path');
      Object.entries({ d: 'M1 6l3 3 6-7M6 9l1 0 6-7', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
        .forEach(([k, v]) => p.setAttribute(k, v));
      svg.appendChild(p); return svg;
    };
    const bubble = (who, text, photo) => {
      const b = document.createElement('div');
      b.className = 'bub ' + who + (last !== who ? ' tail' : '') + (photo ? ' photo' : '');
      last = who;
      if (photo) b.appendChild($('tpl-photo').content.cloneNode(true));
      if (text) { const c = document.createElement('div'); c.textContent = text; if (photo) c.className = 'cap'; b.appendChild(c); }
      const m = document.createElement('span'); m.className = 'meta2'; m.textContent = timeNow();
      if (who === 'me') m.appendChild(tick());
      b.appendChild(m);
      box.appendChild(b);
      return b;
    };
    const trim = () => { while (box.children.length > 12) box.children[1].remove(); };   // keep "Today" chip
    const clearBox = () => { box.querySelectorAll('.bub, .wa-typing').forEach(n => n.remove()); last = null; };
    const setTopic = i => topicBtns.forEach((t, k) => t.setAttribute('aria-pressed', String(k === i)));
    const showAll = i => {   // used when motion is reduced
      clearBox(); setTopic(i);
      chats[i].msgs.forEach(([w, t, ph]) => { const b = bubble(w === 'p' ? 'pro' : 'me', t, ph); const k = b.querySelector('.tk'); if (k) k.classList.add('read'); });
    };

    const play = async i => {
      const me = ++run, alive = () => me === run && visible;
      current = i; setTopic(i);
      box.classList.add('out'); await sleep(350); if (me !== run) return;
      clearBox(); box.classList.remove('out'); box.classList.add('enter');
      void box.offsetWidth; box.classList.remove('enter');
      await sleep(700);
      let lastMine = null;
      for (const [w, text, photo] of chats[i].msgs) {
        if (!alive()) return;
        if (w === 'c') {
          if (!photo) {
            input.classList.add('on');
            for (const ch of text) { typed.textContent += ch; await sleep(ch === ' ' ? 55 : 28 + Math.random() * 32); if (!alive()) return; }
            btn.classList.add('ready'); await sleep(350);
          }
          typed.textContent = ''; input.classList.remove('on'); btn.classList.remove('ready');
          lastMine = bubble('me', text, photo); trim();
          await sleep(900);
        } else {
          if (lastMine) { const k = lastMine.querySelector('.tk'); if (k) k.classList.add('read'); }
          await sleep(500); if (!alive()) return;
          presence.textContent = 'typing…'; presence.classList.add('typing');
          const t = document.createElement('div'); t.className = 'wa-typing';
          for (let k = 0; k < 3; k++) t.appendChild(document.createElement('i'));
          box.appendChild(t);
          await sleep(1100 + Math.min(1800, text.length * 22));
          t.remove(); presence.textContent = 'online'; presence.classList.remove('typing');
          if (!alive()) return;
          bubble('pro', text); trim();
          await sleep(1200);
        }
      }
      await sleep(4000);
      if (alive()) play((i + 1) % chats.length);
    };

    const phoneEl = box.closest('.iphone');
    topicBtns.forEach(t => t.addEventListener('click', () => {
      const i = +t.dataset.i;
      if (still) { showAll(i); return; }
      current = i; setTopic(i);
      const r = phoneEl.getBoundingClientRect();
      if (r.top < 0 || r.bottom > innerHeight) phoneEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (visible) play(i);   // otherwise it starts as soon as the phone scrolls into view
    }));

    if (still) showAll(0);
    else if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => es.forEach(e => {
        const was = visible; visible = e.isIntersecting;
        if (visible && !was) play(current);           // start, or restart this chat, when the phone comes into view
        if (!visible) { run++; typed.textContent = ''; input.classList.remove('on'); btn.classList.remove('ready'); presence.textContent = 'online'; presence.classList.remove('typing'); }
      }), { threshold: 0.4 }).observe(box);
    } else { visible = true; play(0); }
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
