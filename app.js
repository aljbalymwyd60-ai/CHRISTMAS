/* Pages, codes, music and falling snow. */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Storage can be blocked (private mode), so it must never break the page. */
const Store = {
  mem: {},
  get(k, s = 'localStorage') { try { return JSON.parse(window[s].getItem(k)); } catch (_) { return this.mem[k] ?? null; } },
  set(k, v, s = 'localStorage') { this.mem[k] = v; try { window[s].setItem(k, JSON.stringify(v)); } catch (_) { } },
};

const App = (() => {
  const PAGES = { '#cards': 'home', '#draw': 'drawV', '#game': 'gameV', '#tree': 'treeV' };
  const digits = s => String(s ?? '').trim().toLowerCase().replace(/[٠-٩۰-۹]/g, d => d.charCodeAt(0) & 15); // Arabic and Persian digits work too
  const people = (window.CONFIG && CONFIG.people) || [];
  let person = null, view = '', tt = 0;

  const byCode = c => people.find(p => digits(p.code) === digits(c));

  function setPerson(p) {
    const changed = person !== p; person = App.person = p; Store.set('xmas-person', p.code, 'sessionStorage');
    if (changed) { Draw.clear(); Games.reset(); }
  }

  function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 3200); }

  function home() { // all three cards are always open
    $('#hello').textContent = `Merry Christmas, ${person.name}`;
    const cards = [['draw', Art.palette(), 'Drawing', 'Paint with snow and flowers'], ['game', Games.icon(person.game), person.game, 'A quick little game'], ['tree', Art.tree(), 'Christmas tree', 'Decorate it your way']];
    $('#gifts').replaceChildren(...cards.map(([id, pic, title, text], i) => {
      const b = document.createElement('button'); b.className = 'gift'; b.dataset.s = id;
      b.innerHTML = `<span class="bow">${Art.bow(['#c2445a', '#2f7a55', '#f2c14e'][i])}</span><span class="pic">${pic}</span><span class="txt"><b></b><small></small><em>Open</em></span>`;
      b.querySelector('b').textContent = title; b.querySelector('small').textContent = text; b.onclick = () => go('#' + id); return b;
    }));
  }

  function show(id) {
    Letter.close(); $('#toast').classList.remove('on'); if (view === 'gameV') Games.leave(); if (view === 'treeV') Tree.leave();
    view = id; document.body.dataset.view = id; $$('.view').forEach(v => v.classList.toggle('on', v.id === id)); scrollTo(0, 0); $('#hscroll').scrollTop = 0;
    if (id === 'home') home(); if (id === 'drawV') Draw.init(); if (id === 'gameV') Games.enter(); if (id === 'treeV') Tree.enter();
    if (id === 'login') { $('#code').value = ''; $('#err').textContent = ''; if (matchMedia('(hover:hover)').matches) $('#code').focus(); }
  }
  const go = h => { if (location.hash === h) route(); else location.hash = h; };
  function route() { // the address decides the page, so the phone's Back button works too
    const h = location.hash, id = PAGES[h];
    if (!id) return show('login');
    if (!person) return location.replace('#');
    show(id);
  }
  function login(e) {
    e.preventDefault(); const v = $('#code').value, p = byCode(v), tag = $('#tag');
    if (!v.trim()) { $('#err').textContent = 'Type your code first.'; return $('#code').focus(); }
    if (!p) { $('#err').textContent = 'That code isn’t on Santa’s list. Check it and try again.'; tag.classList.remove('no'); void tag.offsetWidth; tag.classList.add('no'); return $('#code').select(); }
    $('#code').blur(); setPerson(p); go('#cards');
  }

  /* ---------- music: one player for the whole visit ----------
     Starts with a random song as soon as the browser allows it: on load, or else on the first tap, click
     or key. Each song is followed by a different random one, and files that don't load are skipped.
     Once the person pauses it, only the player's own buttons start it again (also after a refresh). */
  function music() {
    const a = new Audio(), b = $('#music'), skip = $('#skip'), EV = ['pointerup', 'touchend', 'click', 'keydown'];
    const songs = [...new Set([].concat(CONFIG.songs || []).filter(s => typeof s === 'string' && s.trim()))], bad = new Set();
    let on = false, now = null, byHand = false, paused = Store.get('xmas-paused', 'sessionStorage') === true;
    a.preload = 'auto';
    const ui = v => { on = v; b.classList.toggle('on', on); b.setAttribute('aria-label', on ? 'Pause music' : 'Play music'); b.title = on ? 'Pause music' : 'Play music'; };
    const wait = yes => EV.forEach(e => (yes ? addEventListener : removeEventListener)(e, first, true));
    const play = () => a.play().catch(() => { }); // blocked: the next tap tries again. Missing file: the error event below moves on.
    const choices = () => { skip.disabled = songs.filter(s => !bad.has(s)).length < 2; };
    function load() { // choose a random song, never the last one again unless it is the only one that works
      const good = songs.filter(s => !bad.has(s)), other = good.filter(s => s !== now), from = other.length ? other : good;
      if (!from.length) { wait(false); ui(false); if (byHand) toast('The music isn’t here yet, but everything else is ready.'); return false; }
      now = from[Math.random() * from.length | 0]; a.src = now; return true;
    }
    function first(e) { if (!(e.target.closest && e.target.closest('#player')) && !paused && !on) play(); }
    a.addEventListener('playing', () => { byHand = false; wait(false); ui(true); });
    a.addEventListener('pause', () => { if (!a.ended) ui(false); });
    a.addEventListener('ended', () => { if (load()) play(); });
    a.addEventListener('error', () => { bad.add(now); choices(); if (load() && !paused) play(); });
    b.onclick = () => {
      paused = on; Store.set('xmas-paused', paused, 'sessionStorage');
      if (on) return a.pause();
      byHand = true; if (bad.size >= songs.length) { bad.clear(); choices(); if (!load()) return; } play();
    };
    skip.onclick = () => { paused = false; Store.set('xmas-paused', false, 'sessionStorage'); if (load()) play(); };
    // look for missing files early, so the skip button knows whether there is another song
    songs.forEach(s => { const t = new Audio(); t.preload = 'metadata'; t.onerror = () => { if (s !== now) { bad.add(s); choices(); } }; t.onloadedmetadata = () => { t.onerror = null; t.removeAttribute('src'); t.load(); }; t.src = s; });
    choices(); ui(false); if (!paused) wait(true); if (load() && !paused) play();
  }

  /* ---------- falling snow (from the original project, flakes move by time) ---------- */
  function snow() {
    const c = $('#snow'), x = c.getContext('2d'); let W, H, last = 0;
    const fl = Array.from({ length: reduce ? 30 : 80 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.5, v: .2 + Math.random() * .6, p: Math.random() * 6 }));
    const fit = () => { W = c.width = innerWidth; H = c.height = innerHeight; }; fit(); addEventListener('resize', fit);
    (function f(t) {
      const dt = Math.min(.05, (t - last) / 1000); last = t; x.clearRect(0, 0, W, H); x.fillStyle = 'rgba(255,255,255,.8)';
      for (const s of fl) { if (!reduce) { s.y += s.v / 5 * dt; if (s.y > 1.02) s.y = -.02; } x.beginPath(); x.arc((s.x + Math.sin(t / 1500 + s.p) * .01) * W, s.y * H, s.r, 0, 7); x.fill(); }
      requestAnimationFrame(f);
    })(0);
  }

  function start() {
    Games.assign(people, CONFIG.gameSeed);
    const sc = $('#scene'); sc.innerHTML = Art.landscape(); const fit = () => sc.setAttribute('viewBox', innerWidth < innerHeight ? '905 0 420 900' : '0 0 1600 900'); fit(); addEventListener('resize', fit);
    $$('[data-art]').forEach(e => e.innerHTML = Art[e.dataset.art]());
    if (people.length && people.every(p => /^\d+$/.test(p.code))) $('#code').inputMode = 'numeric';
    if (!people.length) $('#err').textContent = 'config.js has a typo or is missing, so no codes were loaded.';
    $('#form').onsubmit = login; $$('.back').forEach(b => b.onclick = () => go('#cards')); $('#leave').onclick = () => { person = App.person = null; Store.set('xmas-person', null, 'sessionStorage'); go('#'); };
    $('#gplay').onclick = () => Games.play(); $('#lclose').onclick = Letter.close; addEventListener('keydown', e => { if (e.key === 'Escape') Letter.close(); });
    Draw.fileName = () => `christmas-drawing-${person.name.trim().replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '') || 'gift'}.png`;
    music(); snow(); addEventListener('hashchange', route);
    const kept = Store.get('xmas-person', 'sessionStorage'), p = kept && byCode(kept); if (p) setPerson(p); route();
  }
  return { start, toast, person: null };
})();
if (!window.CONFIG) window.CONFIG = {};
App.start();
