/* Card 3: the tree. World units: the tree stands around x = 200, from y = 60 to y = 490. */
const Tree = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const KINDS = { ball: 'Bauble', star: 'Star', bell: 'Bell', cane: 'Candy cane', bow: 'Bow', mitten: 'Mitten', ginger: 'Gingerbread', flake: 'Snowflake' };
  const COLORS = [['#c2445a', 'Red'], ['#f2c14e', 'Gold'], ['#2e9e8f', 'Teal'], ['#6ec3ff', 'Ice blue'], ['#9a6bd6', 'Violet'], ['#f7f3ea', 'White']];
  const LIGHTS = { warm: ['#ffd27a'], candy: ['#ff5a6e', '#ffffff'], ice: ['#8fd4ff', '#e6f6ff'], pink: ['#ff9fd0'], color: ['#ff5a6e', '#ffd257', '#63d98d', '#66b8ff', '#d28bff'], off: [] };
  const LNAMES = { warm: 'Warm white', candy: 'Red and white', ice: 'Ice blue', pink: 'Pink', color: 'Many colors', off: 'Off' };
  const TOPS = { star: 'Star', angel: 'Angel', bow: 'Bow', flake: 'Snowflake', none: 'None' };
  const BOT = [150, 205, 262, 320, 382, 446], WID = [50, 74, 97, 119, 140, 160], MAX = 60;
  const fresh = () => ({ lights: 'warm', topper: 'none', snow: true, items: [] });
  let st = fresh(), key = '', color = COLORS[0][0], built = false, svg, hinted = 0;
  const halfAt = y => 8 + (y - 78) / (446 - 78) * 138;

  function seeded(n) { return () => (n = (n * 16807) % 2147483647) / 2147483647; }
  function treeArt() {
    const R = seeded(77); let out = '<rect x="186" y="440" width="28" height="52" rx="4" fill="#5b3a22"/><path d="M186 440h10v52h-10z" fill="#fff" opacity=".08"/>';
    for (let i = 5; i >= 0; i--) {
      const b = BOT[i], w = WID[i], t = i ? BOT[i - 1] - 42 : 66, n = Math.round(w / 9), edge = u => b + 15 * (1 - u * u);
      let d = `M200 ${t}Q${200 + w * .42} ${t + (b - t) * .62} ${200 + w} ${b}`;
      for (let k = 1; k <= n; k++) { const u = 1 - 2 * k / n, m = 1 - 2 * (k - .5) / n; d += `L${200 + m * w * .97} ${edge(m) - 11}L${200 + u * w} ${edge(u)}`; }
      d += `Q${200 - w * .42} ${t + (b - t) * .62} 200 ${t}z`;
      const N = ['', '', ''], S = [];
      for (let k = 0; k < 60 + i * 34; k++) {
        const v = Math.sqrt(R()), y = t + 6 + v * (b - t - 4), hw = w * Math.pow((y - t) / (b - t), 1.25) * .93, u = R() * 2 - 1, x = 200 + u * hw, l = 9 + R() * 9, a = Math.PI / 2 - u * .95 + (R() - .5) * .5;
        N[R() * 3 | 0] += `M${x.toFixed(1)} ${y.toFixed(1)}l${(Math.cos(a) * l).toFixed(1)} ${(Math.sin(a) * l).toFixed(1)}`;
      }
      for (let k = 0; k < n; k += 1) { if (R() < .42) continue; const m = 1 - 2 * (k + (R() * .4)) / n; S.push(`M${200 + m * w * .95 - 7} ${edge(m) - 9}q7-5 14 0`); }
      out += `<path d="${d}" fill="#0c2c24" transform="translate(0 6)" opacity=".55"/><path d="${d}" fill="url(#fir)"/>
      <g fill="none" stroke-linecap="round" stroke-width="2"><path d="${N[0]}" stroke="#174a39"/><path d="${N[1]}" stroke="#3b8a66"/><path d="${N[2]}" stroke="#58a881" opacity=".7"/><path d="${S.join('')}" stroke="#eef6fd" stroke-width="4.5" opacity=".85"/></g>`;
    }
    return out;
  }
  function bulbSpots() {
    const spots = [];
    BOT.forEach((b, i) => { const w = WID[i] * .84, n = Math.round(w / 9.5), y0 = b - 6, y1 = b - 24, f = i % 2; for (let k = 0; k <= n; k++) { const u = k / n * 2 - 1, q = (u + 1) / 2; spots.push([200 + u * w * (u < 0 ? (f ? .88 : 1) : (f ? 1 : .88)), (f ? y1 + (y0 - y1) * q : y0 + (y1 - y0) * q) + 13 * (1 - u * u), i]); } });
    return spots;
  }
  const envelope = `<g id="env" role="button" tabindex="0" aria-label="A letter tucked under the tree"><g transform="translate(200 452) rotate(-7)"><rect x="-14" y="-14" width="92" height="66" fill="transparent"/><g class="envin">
    <rect width="66" height="42" rx="3" fill="#f3e2bf"/><path d="M0 42L26 19h14l26 23z" fill="#e2cb9d"/><path d="M1 1h64L36 25q-3 2.5-6 0z" fill="#fbeed3" stroke="#d3ba88" stroke-width="1"/><circle cx="33" cy="24" r="8" fill="#a92a40"/><circle cx="33" cy="24" r="5" fill="none" stroke="#d9667a" stroke-width="1.3"/><path class="glint" d="M58-6l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.500z" fill="#fff"/></g></g></g>`;

  function build() {
    built = true;
    const defs = Object.entries({ warm: '#ffd27a', a: '#ff5a6e', b: '#ffffff', c: '#8fd4ff', d: '#e6f6ff', e: '#ff9fd0', f: '#ffd257', g: '#63d98d', h: '#66b8ff', i: '#d28bff' }).map(([, c]) => `<radialGradient id="gl${c.slice(1)}"><stop offset="0" stop-color="${c}" stop-opacity=".95"/><stop offset=".3" stop-color="${c}" stop-opacity=".4"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('');
    $('#treeBox').innerHTML = `<svg id="tsvg" xmlns="${NS}" role="img" aria-label="Your Christmas tree"><defs><linearGradient id="fir" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14473a"/><stop offset="1" stop-color="#2f7a55"/></linearGradient><radialGradient id="halo"><stop offset="0" stop-color="#ffdf9a" stop-opacity=".5"/><stop offset="1" stop-color="#ffdf9a" stop-opacity="0"/></radialGradient>${defs}</defs>
      <g transform="translate(-470 -72) scale(.75)">${Art.landscape()}</g>
      <ellipse id="halo1" cx="200" cy="300" rx="300" ry="290" fill="url(#halo)"/>
      <ellipse cx="200" cy="492" rx="170" ry="17" fill="#7f9dba" opacity=".55"/>
      <g id="fir1">${treeArt()}</g><g id="bulbs"></g><g id="top"></g><g id="orn"></g>
      <svg x="62" y="436" width="66" height="66" viewBox="0 0 64 64">${Art.raw.gift('#2f7a55', '#f2c14e')}</svg><svg x="112" y="458" width="50" height="50" viewBox="0 0 64 64">${Art.raw.gift('#6b4fa8', '#fff6ea')}</svg>
      ${envelope}
      <svg x="250" y="442" width="62" height="62" viewBox="0 0 64 64">${Art.raw.gift('#c2445a', '#f2c14e')}</svg><svg x="300" y="466" width="42" height="42" viewBox="0 0 64 64">${Art.raw.gift('#f2c14e', '#c2445a')}</svg>
      <path d="M20 512Q60 488 130 502T262 496 390 512z" fill="#e4eef8"/></svg>`;
    svg = $('#tsvg');
    $('#tOrn').innerHTML = `<div class="tray">${Object.keys(KINDS).map(k => `<button class="tk" data-k="${k}" aria-label="${KINDS[k]}"></button>`).join('')}</div><div class="row">${COLORS.map(([c, n]) => `<button class="chip" data-c="${c}" style="background:${c}" aria-label="${n} ornaments"></button>`).join('')}</div>`;
    $('#tLights').innerHTML = `<div class="row">${Object.keys(LIGHTS).map(k => `<button class="opt" data-l="${k}"><i style="background:${LIGHTS[k].length > 1 ? `conic-gradient(${LIGHTS[k].map((c, i, a) => `${c} ${i / a.length * 360}deg ${(i + 1) / a.length * 360}deg`)})` : LIGHTS[k][0] || '#25384d'}"></i>${LNAMES[k]}</button>`).join('')}</div>`;
    $('#tTop').innerHTML = `<div class="row">${Object.keys(TOPS).map(k => `<button class="opt pic" data-top="${k}">${art(k, topColor(k))}${TOPS[k]}</button>`).join('')}</div>`;

    $$('#ttabs button').forEach(b => b.onclick = () => { $$('#ttabs button').forEach(o => o.setAttribute('aria-selected', o === b)); $$('.tsec').forEach(s => s.classList.toggle('on', s.id === b.dataset.s + 'S')); layout(); });
    $$('#tOrn [data-c]').forEach(b => b.onclick = () => { color = b.dataset.c; ui(); });
    $$('#tLights [data-l]').forEach(b => b.onclick = () => { st.lights = b.dataset.l; save(); lights(); ui(); });
    $$('#tTop [data-top]').forEach(b => b.onclick = () => { st.topper = b.dataset.top; save(); topper(true); ui(); });
    $('#tsnow').onclick = () => { st.snow = !st.snow; save(); ui(); };
    let arm = 0; $('#treset').onclick = e => {
      const b = e.currentTarget; if (!arm) { b.textContent = 'Tap again to clear'; arm = setTimeout(() => { arm = 0; b.textContent = 'Reset'; }, 3000); return; }
      clearTimeout(arm); arm = 0; b.textContent = 'Reset'; st = fresh(); save(); render(); App.toast('A fresh tree, ready to decorate.');
    };
    $$('.tk').forEach(b => {
      b.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); drag(e, { k: b.dataset.k, c: color }, null); });
      b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); addAnywhere(b.dataset.k); } });
    });
    $('#orn').addEventListener('pointerdown', e => { const g = e.target.closest('[data-i]'); if (!g || e.button) return; e.preventDefault(); const it = st.items[+g.dataset.i]; drag(e, it, it); });
    const env = $('#env'); env.addEventListener('click', openLetter); env.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLetter(); } });
    addEventListener('resize', () => { if ($('#treeV').classList.contains('on')) layout(); });
  }
  const topColor = k => ({ star: '#f2c14e', bow: '#c2445a', flake: '#e6f4ff' })[k];
  const art = (k, c) => c && k !== 'ginger' && k !== 'angel' && k !== 'none' ? Art[k](c) : Art[k]();
  const raw = (k, c) => c && k !== 'ginger' && k !== 'angel' ? Art.raw[k](c) : Art.raw[k]();

  /* ---------- drag and drop (mouse and touch) ---------- */
  let dragging = false;
  function drag(e, it, existing) {
    if (dragging) return; dragging = true;
    const id = e.pointerId, sx = e.clientX, sy = e.clientY; let moved = false;
    const size = 40 * scale(), g = document.createElement('div'); g.className = 'ghost'; g.style.width = g.style.height = size + 'px'; g.innerHTML = art(it.k, it.c);
    const put = ev => { g.style.transform = `translate(${ev.clientX - size / 2}px,${ev.clientY - size / 2 - (ev.pointerType === 'touch' ? 18 : 0)}px)`; };
    const mv = ev => {
      if (ev.pointerId !== id) return; if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return;
      if (!moved) { moved = true; document.body.append(g); document.body.classList.add('grab'); if (existing) $(`#orn [data-i="${st.items.indexOf(existing)}"]`).style.opacity = 0; } put(ev);
    };
    const up = ev => {
      if (ev.pointerId !== id) return; dragging = false;
      removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      g.remove(); document.body.classList.remove('grab');
      if (ev.type === 'pointercancel') return ornaments();
      if (!moved) { if (!existing) addAnywhere(it.k); return; }
      const p = world(ev.clientX, ev.clientY - (ev.pointerType === 'touch' ? 18 : 0)), spot = overPanel(ev) ? null : onTree(p);
      if (existing) { if (spot) Object.assign(existing, spot); else st.items.splice(st.items.indexOf(existing), 1); save(); ornaments(spot ? st.items.indexOf(existing) : -1); }
      else if (spot) add({ k: it.k, c: it.c, ...spot }); else App.toast('Drop it on the tree to hang it.');
    };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }
  const overPanel = e => { const b = $('#tpanel').getBoundingClientRect(); return e.clientX > b.left && e.clientX < b.right && e.clientY > b.top && e.clientY < b.bottom; };
  const scale = () => svg.getScreenCTM().a;
  function world(x, y) { const p = new DOMPoint(x, y).matrixTransform(svg.getScreenCTM().inverse()); return { x: p.x, y: p.y }; }
  function onTree({ x, y }) { // near misses snap onto the branches
    if (y < 60 || y > 480) return null; const cy = Math.max(92, Math.min(448, y)), h = halfAt(cy); if (Math.abs(x - 200) > h + 34) return null;
    return { x: Math.round(200 + Math.max(-h, Math.min(h, x - 200))), y: Math.round(cy) };
  }
  function add(o) { if (st.items.length >= MAX) return App.toast('The branches are full. Drag one off the tree to make room.'); st.items.push(o); save(); ornaments(st.items.length - 1); hint(); }
  function addAnywhere(k) {
    let best = null, far = -1;
    for (let i = 0; i < 24; i++) { const y = 105 + Math.sqrt(Math.random()) * 330, x = 200 + (Math.random() * 2 - 1) * halfAt(y) * .9, d = Math.min(999, ...st.items.map(o => Math.hypot(o.x - x, o.y - y))); if (d > far) { far = d; best = { x: Math.round(x), y: Math.round(y) }; } }
    add({ k, c: color, ...best });
  }

  /* ---------- drawing the state ---------- */
  function ornaments(fresh = -1) {
    $('#orn').innerHTML = st.items.map((o, i) => `<g data-i="${i}" transform="translate(${o.x} ${o.y})"><g class="${i === fresh ? 'hang' : ''}"><circle r="20" fill="transparent"/><svg x="-18" y="-18" width="36" height="36" viewBox="0 0 64 64">${raw(o.k, o.c)}</svg></g></g>`).join('');
  }
  function lights() {
    const L = LIGHTS[st.lights]; $('#halo1').style.opacity = L.length ? 1 : 0;
    $('#bulbs').innerHTML = bulbSpots().map(([x, y], i) => { const c = L[i % (L.length || 1)]; return c ? `<g class="bulb b${i % 3}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="11" fill="url(#gl${c.slice(1)})"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="${c}" stroke="#fff" stroke-opacity=".6"/></g>` : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="#3a5a63"/>`; }).join('');
  }
  function topper(anim) { $('#top').innerHTML = st.topper === 'none' ? '' : `<g transform="translate(200 50)"><g class="${anim ? 'hang' : ''}"><circle r="46" fill="url(#halo)"/><svg x="-27" y="-27" width="54" height="54" viewBox="0 0 64 64">${raw(st.topper, topColor(st.topper))}</svg></g></g>`; }
  function ui() {
    const sel = (q, f) => $$(q).forEach(b => { const on = f(b); b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on); });
    sel('#tOrn [data-c]', b => b.dataset.c === color); sel('#tLights [data-l]', b => b.dataset.l === st.lights); sel('#tTop [data-top]', b => b.dataset.top === st.topper);
    $$('.tk').forEach(b => b.innerHTML = art(b.dataset.k, color));
    $('#tsnow').textContent = 'Snow: ' + (st.snow ? 'on' : 'off'); $('#tsnow').setAttribute('aria-pressed', st.snow); document.body.classList.toggle('nosnow', !st.snow);
  }
  function render() { ornaments(); lights(); topper(); ui(); }
  function layout() { // fit the tree into the space the panel leaves free
    const W = innerWidth, H = innerHeight, p = $('#tpanel').getBoundingClientRect(), side = p.height > H * .7 && p.left > W * .3;
    const aw = side ? p.left : W, ah = (side ? H : p.top) - 58, s = Math.min(aw / 380, ah / 500), x0 = 200 - aw / 2 / s, y0 = 512 - (58 + ah) / s;
    svg.setAttribute('viewBox', `${x0} ${y0} ${W / s} ${H / s}`);
  }

  function save() { Store.set(key, st); }
  function load(code) {
    key = 'xmas-tree-' + code; st = fresh(); const s = Store.get(key);
    if (s && typeof s === 'object') {
      if (s.lights in LIGHTS) st.lights = s.lights; if (s.topper in TOPS) st.topper = s.topper; st.snow = s.snow !== false;
      if (Array.isArray(s.items)) st.items = s.items.filter(o => o && o.k in KINDS && COLORS.some(c => c[0] === o.c) && isFinite(o.x) && isFinite(o.y)).slice(0, MAX);
    }
  }
  const wasRead = () => !!Store.get('xmas-read-' + App.person.code); // only quiets the hint about the envelope
  function hint() { if (!wasRead() && st.items.length >= 3) showHint(); }
  function showHint() { $('#thint').textContent = 'Something is tucked under the tree…'; $('#env').classList.add('wink'); layout(); }
  function openLetter() { if (dragging) return; Letter.open(App.person); Store.set('xmas-read-' + App.person.code, true); $('#env').classList.remove('wink'); }

  return {
    enter() {
      if (!built) build(); load(App.person.code); $('#thint').textContent = 'Drag an ornament onto the tree. Drag it off to remove it.'; $('#env').classList.remove('wink');
      render(); layout(); requestAnimationFrame(layout); clearTimeout(hinted); hinted = setTimeout(() => { if (!wasRead() && $('#treeV').classList.contains('on')) showHint(); }, 25000); hint();
    },
    leave() { clearTimeout(hinted); document.body.classList.remove('nosnow'); },
  };
})();
