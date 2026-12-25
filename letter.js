/* The letter: the envelope flies up, the seal cracks, the flap opens and the parchment unrolls. */
const Letter = (() => {
  const box = () => $('#letter'); let timers = [], back = null, isOpen = false;
  function deckle() { // uneven, hand-torn paper edge
    const p = [], n = 34, j = () => (Math.random() * 5).toFixed(1);
    for (let i = 0; i < n; i++) p.push(`${i / n * 100}% ${j()}px`);
    for (let i = 0; i < n; i++) p.push(`calc(100% - ${j()}px) ${i / n * 100}%`);
    for (let i = n; i > 0; i--) p.push(`${i / n * 100}% calc(100% - ${j()}px)`);
    for (let i = n; i > 0; i--) p.push(`${j()}px ${i / n * 100}%`);
    return `polygon(${p.join(',')})`;
  }
  function open(person) {
    if (isOpen) return; isOpen = true; back = document.activeElement;
    $('#ltitle').textContent = `Merry Christmas, ${person.name}`; $('#lbody').textContent = String(person.letter || '').trim();
    $('#sheet').style.clipPath = deckle(); const b = box(); b.className = 'on'; $('.holder').scrollTop = 0; $('#treeV').inert = true; document.body.classList.add('reading');
    const at = (t, c) => timers.push(setTimeout(() => b.classList.add(c), t));
    if (reduce) b.classList.add('s4', 's5'); else { at(900, 's1'); at(1350, 's2'); at(2000, 's3'); at(2900, 's4'); at(3000, 's5'); }
    timers.push(setTimeout(() => $('#lclose').focus({ preventScroll: true }), reduce ? 50 : 3300));
  }
  function close() {
    if (!isOpen) return; isOpen = false; timers.forEach(clearTimeout); timers = []; box().className = ''; $('#treeV').inert = false; document.body.classList.remove('reading');
    if (back && back.focus) back.focus({ preventScroll: true });
  }
  return { open, close };
})();
