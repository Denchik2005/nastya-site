(() => {
  'use strict';

  /* ================= Налаштування ================= */
  const CONFIG = {
    gate: true,                                  // false — щоб прибрати введення дати
    gateDates: ['12062024', '120624'],           // приймаються цифри з будь-якими крапками
    startDate: new Date(2024, 5, 12, 0, 0, 0),   // 12.06.2024 (місяці з нуля)
    volume: 0.55,                                // гучність музики 0..1
    fadeMs: 3500,                                // плавне наростання звуку
  };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isSmall = () => window.innerWidth < 700;
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* ігноруємо */ } },
  };

  /* ================= Музика ================= */
  const bgm = $('#bgm');
  const music = $('#music');
  const musicBtn = $('#music-btn');
  let wantPlaying = false;
  let fadeTimer = null;

  function fadeIn() {
    clearInterval(fadeTimer);
    bgm.volume = 0;
    const steps = 35, stepMs = CONFIG.fadeMs / steps;
    let n = 0;
    fadeTimer = setInterval(() => {
      n++;
      bgm.volume = Math.min(CONFIG.volume, (n / steps) * CONFIG.volume);
      if (n >= steps) clearInterval(fadeTimer);
    }, stepMs);
  }
  function startMusic() {
    music.hidden = false;
    const p = bgm.play();
    wantPlaying = true;
    music.classList.add('playing');
    fadeIn();
    if (p && p.catch) p.catch(() => { wantPlaying = false; music.classList.remove('playing'); });
  }
  function toggleMusic() {
    if (bgm.paused) {
      wantPlaying = true; bgm.volume = CONFIG.volume;
      bgm.play().then(() => music.classList.add('playing')).catch(() => {});
    } else {
      wantPlaying = false; bgm.pause(); music.classList.remove('playing');
    }
  }
  musicBtn.addEventListener('click', toggleMusic);
  // не грати у фоні, коли вкладку/додаток згорнули
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) bgm.pause();
    else if (wantPlaying) bgm.play().catch(() => {});
  });
  bgm.addEventListener('error', () => { music.hidden = true; console.warn('Не знайдено файл singl/night.mp3'); }, true);
  const srcs = $$('source', bgm);
  srcs.forEach(s => s.addEventListener('error', () => {
    if (s === srcs[srcs.length - 1]) { music.hidden = true; console.warn('Не знайдено файл singl/night.mp3'); }
  }));

  /* ================= Сердечка ================= */
  function makeHearts() {
    if (reduceMotion) return;
    const box = $('#hearts');
    const count = isSmall() ? 12 : 22;
    const colors = ['#e0708f', '#ff9db6', '#c4456a', '#f7b6c7', '#d9a5b3'];
    for (let i = 0; i < count; i++) {
      const h = document.createElement('span');
      h.className = 'heart';
      h.textContent = '❤';
      h.style.setProperty('--x', Math.random() * 100 + '%');
      h.style.setProperty('--s', (12 + Math.random() * 20) + 'px');
      h.style.setProperty('--t', (11 + Math.random() * 12) + 's');
      h.style.setProperty('--d', (-Math.random() * 20) + 's');
      h.style.setProperty('--sway', (Math.random() * 60 - 30) + 'px');
      h.style.setProperty('--c', colors[i % colors.length]);
      box.appendChild(h);
    }
  }

  function burst(x, y, n = 26) {
    if (reduceMotion) return;
    for (let i = 0; i < n; i++) {
      const el = document.createElement('span');
      el.textContent = ['❤', '💗', '💖', '✨', '🌸'][i % 5];
      el.style.cssText = `position:fixed;left:${x}px;top:${y}px;z-index:300;pointer-events:none;font-size:${14 + Math.random() * 22}px;`;
      document.body.appendChild(el);
      const a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 190;
      el.animate([
        { transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d - 60}px)) scale(1.1) rotate(${Math.random() * 90 - 45}deg)`, opacity: 0 },
      ], { duration: 1300 + Math.random() * 900, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => el.remove();
    }
  }

  /* ================= Лічильник ================= */
  const plural = (n, f) => {
    const a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return f[2];
    if (b > 1 && b < 5) return f[1];
    if (b === 1) return f[0];
    return f[2];
  };
  function tick() {
    const now = new Date(), s = CONFIG.startDate;
    let y = now.getFullYear() - s.getFullYear();
    let m = now.getMonth() - s.getMonth();
    let d = now.getDate() - s.getDate();
    if (d < 0) { m--; d += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
    if (m < 0) { y--; m += 12; }
    const set = (id, v, forms) => { $('#c-' + id).textContent = v; if (forms) $('#l-' + id).textContent = plural(v, forms); };
    set('y', y, ['рік', 'роки', 'років']);
    set('m', m, ['місяць', 'місяці', 'місяців']);
    set('d', d, ['день', 'дні', 'днів']);
    set('h', now.getHours(), ['година', 'години', 'годин']);
    set('i', now.getMinutes(), ['хвилина', 'хвилини', 'хвилин']);
    set('s', now.getSeconds(), ['секунда', 'секунди', 'секунд']);
    $('#c-total').textContent = Math.max(0, Math.floor((now - s) / 864e5));
  }
  tick(); setInterval(tick, 1000);

  /* ================= Вхід ================= */
  const gate = $('#gate'), form = $('#gate-form'), input = $('#gate-input');
  const hint = $('#gate-hint'), cont = $('#gate-continue');

  function openSite() {
    gate.classList.add('hide');
    document.body.classList.remove('locked');
    gate.setAttribute('aria-hidden', 'true');
    startMusic();
    window.scrollTo(0, 0);
    setTimeout(() => { gate.style.display = 'none'; }, 1100);
  }

  input.addEventListener('input', () => {
    const d = input.value.replace(/\D/g, '').slice(0, 8);
    let out = d.slice(0, 2);
    if (d.length > 2) out += '.' + d.slice(2, 4);
    if (d.length > 4) out += '.' + d.slice(4, 8);
    input.value = out;
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const d = input.value.replace(/\D/g, '');
    if (CONFIG.gateDates.includes(d)) { openSite(); return; }
    form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
    hint.textContent = 'Ой, ні 🙈 Спробуй ще раз: це день, коли ти сказала «так».';
    input.select();
  });
  cont.addEventListener('click', openSite);

  if (!CONFIG.gate) {
    // вхід вимкнено в налаштуваннях: потрібен лише дотик, щоб дозволити звук
    form.hidden = true; hint.hidden = true; cont.hidden = false;
    $('.gate-sub').innerHTML = 'Натисни, щоб увімкнути музику й почати.';
  } else {
    setTimeout(() => input.focus({ preventScroll: true }), 600);
  }

  /* ================= Прогрес, паралакс, «вгору» ================= */
  const bar = $('#progress'), heroBg = $('.hero-bg');
  let ticking = false;
  function onScroll() {
    const h = document.documentElement;
    const max = h.scrollHeight - window.innerHeight;
    bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
    if (!reduceMotion && heroBg && window.scrollY < window.innerHeight * 1.2) {
      heroBg.style.marginTop = (window.scrollY * 0.25) + 'px';
    }
    ticking = false;
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  $('#to-top').addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

  /* ================= Поява елементів ================= */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }) : null;
  $$('[data-reveal], .gallery').forEach((el, i) => {
    if (el.matches('.reasons li')) el.style.transitionDelay = (i % 6) * 60 + 'ms';
    io ? io.observe(el) : el.classList.add('in');
  });

  /* ================= Меню ================= */
  const menu = $('#menu'), menuBtn = $('#menu-btn');
  function setMenu(open) {
    menu.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open);
  }
  menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('click', e => {
    if (menu.classList.contains('open') && !menu.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
  });

  /* ================= Перегляд фото ================= */
  const lb = $('#lightbox'), lbImg = $('#lb-img'), lbCap = $('#lb-cap'), lbCount = $('#lb-count');
  const figs = $$('.gallery figure');
  let cur = 0;

  function show(i, instant) {
    cur = (i + figs.length) % figs.length;
    const f = figs[cur];
    const apply = () => {
      lbImg.src = f.dataset.full;
      lbImg.alt = f.dataset.cap || 'Фото';
      lbCap.textContent = f.dataset.cap || '';
      lbCount.textContent = (cur + 1) + ' / ' + figs.length;
      lbImg.classList.remove('swap');
    };
    if (instant || reduceMotion) { apply(); return; }
    lbImg.classList.add('swap');
    setTimeout(apply, 180);
    // підвантажуємо сусідні
    [cur + 1, cur - 1].forEach(k => { const n = figs[(k + figs.length) % figs.length]; new Image().src = n.dataset.full; });
  }
  function openLb(i) { show(i, true); lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; }
  function closeLb() { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; }

  figs.forEach((f, i) => {
    f.tabIndex = 0; f.setAttribute('role', 'button');
    f.addEventListener('click', () => openLb(i));
    f.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(i); } });
  });
  $('.lb-close').addEventListener('click', closeLb);
  $('.lb-prev').addEventListener('click', e => { e.stopPropagation(); show(cur - 1); });
  $('.lb-next').addEventListener('click', e => { e.stopPropagation(); show(cur + 1); });
  lb.addEventListener('click', e => { if (e.target === lb || e.target.tagName === 'FIGURE') closeLb(); });
  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) { if (e.key === 'Escape') setMenu(false); return; }
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') show(cur - 1);
    if (e.key === 'ArrowRight') show(cur + 1);
  });
  // свайп на телефоні
  let sx = 0, sy = 0;
  lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  lb.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) show(dx < 0 ? cur + 1 : cur - 1);
    else if (dy > 90 && Math.abs(dy) > Math.abs(dx) * 1.5) closeLb();
  }, { passive: true });

  /* ================= Фінальне запитання ================= */
  const yes = $('#yes'), no = $('#no'), answer = $('#ask-answer');
  const noTexts = ['Ні', 'Точно?', 'Подумай ще 🙃', 'Не вийде 😄', 'Ну-ну…', 'Спробуй «Так» ❤'];
  let noCount = 0;
  function dodge() {
    const parent = $('#ask-buttons').getBoundingClientRect();
    const maxX = Math.min(parent.width / 2 - 60, 150), maxY = 70;
    no.style.transform = `translate(${(Math.random() * 2 - 1) * maxX}px, ${(Math.random() * 2 - 1) * maxY}px)`;
    noCount++;
    no.textContent = noTexts[Math.min(noCount, noTexts.length - 1)];
  }
  ['mouseenter', 'touchstart', 'click'].forEach(ev => no.addEventListener(ev, e => { e.preventDefault(); dodge(); }, { passive: false }));
  yes.addEventListener('click', e => {
    const r = yes.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, 36);
    setTimeout(() => burst(window.innerWidth * .25, window.innerHeight * .5, 22), 250);
    setTimeout(() => burst(window.innerWidth * .75, window.innerHeight * .5, 22), 450);
    answer.textContent = 'Я так і знав 😄 Люблю тебе. До нескінченності й назад ❤';
    no.style.display = 'none';
    yes.style.animation = 'none';
    yes.textContent = 'Люблю тебе ❤';
  });

  // сердечка при дотику на головному екрані
  $('.hero').addEventListener('click', e => { if (!e.target.closest('a,button')) burst(e.clientX, e.clientY, 14); });

  makeHearts();
  onScroll();
})();
