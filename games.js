/* Three short games. Each one is start(stage, api) and returns stop().
   api.hud(text, text)  api.win(text)  api.lose(text)  api.easier = how many tries were lost */
const Games = (() => {
  const W = 360, H = 520, F = '"Mountains of Christmas",Georgia,serif';

  function board(stage, onframe) {
    const c = document.createElement('canvas'), x = c.getContext('2d');
    const d = Math.min(devicePixelRatio || 1, 2) * 1.5;
    c.width = W * d; c.height = H * d; x.scale(d, d); c.className = 'board'; stage.append(c);
    let raf = 0, last = 0, on = true;
    const tick = t => { if (!on) return; const dt = Math.min(.05, (t - (last || t)) / 1000); last = t; onframe(dt, x); if (on) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return { c, at: e => { const b = c.getBoundingClientRect(); return { x: (e.clientX - b.left) / b.width * W, y: (e.clientY - b.top) / b.height * H }; }, stop() { on = false; cancelAnimationFrame(raf); } };
  }
  const pop = (list, x, y, t, col) => list.push({ x, y, t, col, a: 1 });
  const drawPops = (g, list, dt) => { for (const p of list) { p.a -= dt * 1.4; p.y -= dt * 50; g.globalAlpha = Math.max(0, p.a); g.fillStyle = p.col; g.font = '700 24px ' + F; g.textAlign = 'center'; g.fillText(p.t, p.x, p.y); } g.globalAlpha = 1; return list.filter(p => p.a > 0); };
  const backdrop = (g, stars) => { const k = g.createLinearGradient(0, 0, 0, H); k.addColorStop(0, '#0d1c30'); k.addColorStop(1, '#24496b'); g.fillStyle = k; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; for (const s of stars) { g.globalAlpha = s.a; g.beginPath(); g.arc(s.x, s.y, s.r, 0, 7); g.fill(); } g.globalAlpha = 1; };
  const starList = () => Array.from({ length: 50 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: .6 + Math.random() * 1.4, a: .2 + Math.random() * .5 }));

  /* ---------- Catch the Gifts ---------- */
  const catchGame = {
    how: 'Move the sleigh with your finger, mouse or arrow keys. Catch presents and dodge the coal.',
    start(stage, api) {
      const goal = Math.max(16, 40 - api.easier * 8), stars = starList();
      const img = [Art.gift('#c2445a', '#f2c14e'), Art.gift('#2f7a55', '#fff6ea'), Art.gift('#6b4fa8', '#f2c14e'), Art.star(), Art.ginger()].map(Art.image), coal = Art.image(Art.coal()), sleigh = Art.image(Art.sleigh());
      const s = { px: 180, tx: 180, score: 0, time: 90, items: [], pops: [], next: .3, goal, tilt: 0 }; api.live(s);
      const keys = {};
      const b = board(stage, (dt, g) => {
        s.time -= dt; s.next -= dt;
        if (keys.ArrowLeft) s.tx -= 420 * dt; if (keys.ArrowRight) s.tx += 420 * dt;
        s.tx = Math.max(28, Math.min(W - 28, s.tx));
        const dx = (s.tx - s.px) * Math.min(1, dt * 14); s.px += dx; s.tilt += (Math.max(-.25, Math.min(.25, dx * .03)) - s.tilt) * .2;
        const hard = Math.min(1, (90 - s.time) / 60);
        if (s.next <= 0) { s.next = .78 - .25 * hard; s.items.push({ x: 26 + Math.random() * (W - 52), y: -30, v: (135 + 75 * hard) * (.9 + Math.random() * .25), coal: Math.random() < .22, k: Math.random() * img.length | 0, r: Math.random() * 6, w: Math.random() - .5 }); }
        backdrop(g, stars);
        g.fillStyle = '#e4eef8'; g.beginPath(); g.moveTo(0, 498); g.quadraticCurveTo(180, 478, W, 498); g.lineTo(W, H); g.lineTo(0, H); g.fill();
        s.items = s.items.filter(i => {
          i.y += i.v * dt; i.r += i.w * dt * 2;
          if (i.y > 432 && i.y < 492 && Math.abs(i.x - s.px) < 42) {
            if (i.coal) { s.score = Math.max(0, s.score - 3); pop(s.pops, i.x, 425, '-3', '#ffb3bf'); } else { s.score++; pop(s.pops, i.x, 425, '+1', '#ffe08a'); }
            return false;
          }
          g.save(); g.translate(i.x, i.y); g.rotate(Math.sin(i.r) * .35); g.drawImage(i.coal ? coal : img[i.k], -19, -19, 38, 38); g.restore();
          return i.y < H + 30;
        });
        g.save(); g.translate(s.px, 468); g.rotate(s.tilt); g.drawImage(sleigh, -39, -39, 78, 78); g.restore();
        s.pops = drawPops(g, s.pops, dt);
        api.hud(`Presents ${s.score} / ${goal}`, `${Math.ceil(Math.max(0, s.time))} s`);
        if (s.score >= goal) api.win(`You caught ${goal} presents with ${Math.ceil(s.time)} seconds left.`);
        else if (s.time <= 0) api.lose(`You caught ${s.score} of ${goal}. The next round asks for fewer.`);
      });
      const mv = e => { s.tx = b.at(e).x; };
      const kd = e => { if (e.key.startsWith('Arrow')) { keys[e.key] = e.type === 'keydown'; e.preventDefault(); } };
      stage.addEventListener('pointermove', mv); stage.addEventListener('pointerdown', mv); addEventListener('keydown', kd); addEventListener('keyup', kd);
      return () => { b.stop(); stage.removeEventListener('pointermove', mv); stage.removeEventListener('pointerdown', mv); removeEventListener('keydown', kd); removeEventListener('keyup', kd); };
    },
  };

  /* ---------- Christmas Memory ---------- */
  const memory = {
    how: 'Turn over two cards at a time and find all eight matching pairs.',
    start(stage, api) {
      const kinds = [['bauble', Art.ball()], ['star', Art.star()], ['candy cane', Art.cane()], ['bell', Art.bell()], ['gingerbread man', Art.ginger()], ['snowman', Art.snowman()], ['mitten', Art.mitten()], ['cocoa', Art.mug()]];
      const deck = kinds.flatMap((k, i) => [{ i, k }, { i, k }]);
      for (let i = deck.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[deck[i], deck[j]] = [deck[j], deck[i]]; }
      const grid = document.createElement('div'); grid.className = 'mem'; stage.append(grid);
      let open = [], found = 0, turns = 0, dead = false, busy = true; const timers = [], later = (f, t) => timers.push(setTimeout(() => dead || f(), t));
      const face = (c, up) => { c.el.classList.toggle('up', up); c.el.setAttribute('aria-label', `Card ${c.n}, ${up ? c.k[0] : 'face down'}`); };
      const hud = () => api.hud(`Pairs ${found} / 8`, `${turns} ${turns === 1 ? 'turn' : 'turns'}`);
      deck.forEach((c, n) => {
        c.n = n + 1; c.el = document.createElement('button'); c.el.className = 'mc'; c.el.dataset.kind = c.i;
        c.el.innerHTML = `<span class="in"><span class="bk">${Art.flake('#ffe9b8')}</span><span class="fr">${c.k[1]}</span></span>`; face(c, false);
        c.el.onclick = () => {
          if (busy || c.done || open.includes(c)) return;
          face(c, true); open.push(c); if (open.length < 2) return;
          turns++; busy = true; const [a, b] = open;
          if (a.i === b.i) later(() => { a.done = b.done = true; a.el.classList.add('ok'); b.el.classList.add('ok'); found++; open = []; busy = false; hud(); if (found === 8) later(() => api.win(`All eight pairs in ${turns} turns.`), 700); }, 420);
          else later(() => { face(a, false); face(b, false); open = []; busy = false; }, 950);
          hud();
        };
        grid.append(c.el);
      });
      hud();
      later(() => deck.forEach(c => face(c, true)), 350); later(() => { deck.forEach(c => face(c, false)); busy = false; }, 2300); // a quick peek first
      return () => { dead = true; timers.forEach(clearTimeout); };
    },
  };

  /* ---------- Snowball Toss ---------- */
  const toss = {
    how: 'Tap where you want to throw. Aim a little ahead of moving targets. Gold stars are worth 3.',
    start(stage, api) {
      const goal = Math.max(12, 30 - api.easier * 6), stars = starList(), rows = [118, 232, 346];
      const pics = { snowman: Art.image(Art.snowman()), ball: Art.image(Art.ball()), gift: Art.image(Art.gift('#2f7a55', '#f2c14e')), star: Art.image(Art.star()) }, plain = ['snowman', 'ball', 'gift'];
      const s = { score: 0, time: 90, balls: [], bits: [], pops: [], cool: 0, goal, targets: [] }; api.live(s);
      rows.forEach((y, r) => { for (let i = 0; i < 3; i++) s.targets.push({ r, y, x: 60 + i * 150, v: (r % 2 ? -1 : 1) * (42 + r * 14), kind: plain[(i + r) % 3], hit: 0 }); });
      const b = board(stage, (dt, g) => {
        s.time -= dt; s.cool -= dt; backdrop(g, stars);
        for (const y of rows) { g.fillStyle = '#6f4229'; g.fillRect(0, y + 27, W, 11); g.fillStyle = '#4f2d1b'; g.fillRect(0, y + 35, W, 4); g.fillStyle = '#f6fbff'; g.beginPath(); g.moveTo(0, y + 30); for (let i = 0; i <= 12; i++) g.quadraticCurveTo(i * 30 - 15, y + 30 + (i % 3) * 3 + 4, i * 30, y + 28); g.lineTo(W, y + 24); g.lineTo(0, y + 24); g.fill(); }
        for (const t of s.targets) {
          t.x += t.v * dt; if (t.x > 405) t.x -= 450; if (t.x < -45) t.x += 450;
          if (t.hit > 0) { t.hit -= dt; if (t.hit <= 0) t.kind = Math.random() < .16 ? 'star' : plain[Math.random() * 3 | 0]; continue; }
          g.drawImage(pics[t.kind], t.x - 27, t.y - 27, 54, 54);
        }
        s.balls = s.balls.filter(a => {
          a.t += dt / .42; const k = Math.min(1, a.t), px = 180 + (a.x - 180) * k, py = 500 + (a.y - 500) * k - Math.sin(k * Math.PI) * 60, r = 17 - 8 * k;
          if (k < 1) { g.fillStyle = '#fff'; g.beginPath(); g.arc(px, py, r, 0, 7); g.fill(); g.fillStyle = 'rgba(120,155,190,.45)'; g.beginPath(); g.arc(px + r * .25, py + r * .3, r * .62, 0, 7); g.fill(); return true; }
          for (let i = 0; i < 12; i++) { const q = Math.random() * 6.3, v = 40 + Math.random() * 130; s.bits.push({ x: a.x, y: a.y, vx: Math.cos(q) * v, vy: Math.sin(q) * v, a: 1 }); }
          const hit = s.targets.filter(t => t.hit <= 0 && Math.hypot(t.x - a.x, t.y - a.y) < 33).sort((p, q) => Math.abs(p.x - a.x) - Math.abs(q.x - a.x))[0];
          if (hit) { const n = hit.kind === 'star' ? 3 : 1; s.score += n; hit.hit = .9; pop(s.pops, hit.x, hit.y - 24, '+' + n, '#ffe08a'); }
          return false;
        });
        s.bits = s.bits.filter(p => { p.a -= dt * 2; p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.a <= 0) return false; g.globalAlpha = p.a; g.fillStyle = '#fff'; g.beginPath(); g.arc(p.x, p.y, 3, 0, 7); g.fill(); return true; }); g.globalAlpha = 1;
        g.fillStyle = '#e4eef8'; g.beginPath(); g.moveTo(0, 480); g.quadraticCurveTo(180, 446, W, 480); g.lineTo(W, H); g.lineTo(0, H); g.fill();
        g.fillStyle = '#fff'; g.strokeStyle = '#a9c1d8'; g.lineWidth = 2;[[150, 503], [180, 505], [210, 503], [165, 485], [195, 485], [180, 468]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill(); g.stroke(); });
        s.pops = drawPops(g, s.pops, dt);
        api.hud(`Points ${s.score} / ${goal}`, `${Math.ceil(Math.max(0, s.time))} s`);
        if (s.score >= goal) api.win(`${s.score} points with ${Math.ceil(s.time)} seconds left. Great aim.`);
        else if (s.time <= 0) api.lose(`You scored ${s.score} of ${goal}. The next round asks for fewer.`);
      });
      const down = e => { if (s.cool > 0) return; const p = b.at(e); if (p.x < 0 || p.x > W || p.y < 0 || p.y > 450) return; s.cool = .25; s.balls.push({ x: p.x, y: p.y, t: 0 }); };
      stage.addEventListener('pointerdown', down);
      return () => { b.stop(); stage.removeEventListener('pointerdown', down); };
    },
  };

  const all = { 'catch the gifts': catchGame, 'christmas memory': memory, 'snowball toss': toss };
  /* Deals the games out from a fixed seed, so the result is the same on every device and visit. */
  const NAMES = ['Catch the Gifts', 'Christmas Memory', 'Snowball Toss'];
  function assign(people, seed) {
    let a = Number(seed) >>> 0; const g = NAMES.slice();
    const rand = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    for (let i = g.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1));[g[i], g[j]] = [g[j], g[i]]; }
    people.forEach((p, i) => { p.game = g[i % g.length]; });
  }
  const find = n => all[String(n).trim().toLowerCase()] || catchGame;

  /* ---------- shared start / win / try-again panel ---------- */
  let stop = null, lost = 0;
  const api = {
    easier: 0, live(s) { api.state = s; },
    hud(a, b) { const l = $('#hudA'), r = $('#hudB'); if (l.textContent !== a) l.textContent = a; if (r.textContent !== b) r.textContent = b; },
    win(t) { lost = 0; end(); panel(Art.star(), `You won, ${App.person.name}!`, t, 'Play again', true); burst(); },
    lose(t) { lost++; end(); panel(Art.mug(), 'So close!', t, 'Try again', false); },
  };
  function end() { if (stop) stop(); stop = null; }
  function panel(pic, title, text, btn, won) {
    const p = $('#gpanel'); $('.gp-pic').innerHTML = pic; $('#gtitle').textContent = title; $('#gtext').textContent = text;
    $('#gplay').textContent = btn; $('#gplay').classList.toggle('alt', won); $('#gdone').hidden = !won; p.classList.add('on'); p.classList.toggle('won', won);
    (won ? $('#gdone') : $('#gplay')).focus({ preventScroll: true });
  }
  function burst() {
    if (reduce) return; const box = $('#gpanel');
    for (let i = 0; i < 26; i++) { const s = document.createElement('i'), a = i / 26 * 6.283, r = 110 + Math.random() * 130; s.className = 'bit'; s.style.cssText = `--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r}px;--d:${Math.random() * .2}s;background:${['#f2c14e', '#c2445a', '#fff', '#3d8f6b'][i % 4]}`; box.append(s); setTimeout(() => s.remove(), 1800); }
  }
  const icon = { 'christmas memory': () => Art.bell(), 'snowball toss': () => Art.snowman() };
  return {
    api, find, assign,
    icon: n => (icon[String(n).trim().toLowerCase()] || (() => Art.gift()))(),
    enter() { end(); $('#stage').replaceChildren(); const g = find(App.person.game); $('#gname').textContent = App.person.game; api.hud('', ''); panel(this.icon(App.person.game), App.person.game, g.how, 'Start', false); },
    play() { end(); $('#stage').replaceChildren(); $('#gpanel').classList.remove('on', 'won'); api.easier = lost; stop = find(App.person.game).start($('#stage'), api); },
    leave: end, reset() { lost = 0; },
  };
})();
