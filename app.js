/* Portfolio motion. Plain script; needs gsap, ScrollTrigger, SplitText, MorphSVGPlugin, Matter, Lenis (vendor/).
   html.still   = no motion, everything laid out and readable
   html.pan     = experience slides sideways (wide screens)
   html.pin     = approach + Pantheon are pinned and scrubbed (screens tall enough) */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, still = root.classList.contains('still');
const clamp = gsap.utils.clamp, lerp = gsap.utils.interpolate;
gsap.registerPlugin(ScrollTrigger, SplitText, MorphSVGPlugin);
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

/* ---------- content built from data ---------- */
// front = the mess, back = the result; colour = company
const CO = [['Whatfix', '--y'], ['HeyCoach', '--p'], ['JustDial', '--s'], ['Pazo', '--l']];
const NOTES = [
  [0, 'Nobody uses the new feature', '+15%', 'feature adoption'],
  [0, 'Rollouts take forever', '−20%', 'rollout effort'],
  [0, 'Users give up halfway', '−12%', 'journey abandonment'],
  [1, 'Will the roadmap slip again?', '95%', 'roadmap on schedule'],
  [1, 'Why is it so slow?', '+20%', 'system efficiency'],
  [1, 'Leads get lost', '+7%', 'sales productivity'],
  [2, 'Field team is stuck', '+10%', 'field efficiency'],
  [2, 'CRM data is wrong', '95%', 'data accuracy'],
  [2, 'Dev cycles drag on', '−20%', 'dev cycle time'],
  [3, 'Can we trust this sprint?', '95%', 'sprint success'],
  [3, 'Attendance is a mess', '+10%', 'revenue lift'],
  [3, 'Big accounts might leave', 'Custom', 'client dashboards'],
];
const pile = $('#pile');
const notes = NOTES.map(([c, a, n, l], i) => {
  const el = document.createElement('div');
  el.className = 'note'; el.style.setProperty('--c', `var(${CO[c][1]})`); el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<div><span class="a">${a}</span><span class="b"><b${n === 'Custom' ? ' style="font-size:calc(var(--n)*.2);line-height:1.4"' : ''}>${n}</b><em>${l}<strong>${CO[c][0]}</strong></em></span></div>`;
  pile.append(el);
  return { el, i, c, x: 0, y: 0, r: 0 };
});

// metrics: before/after bars drawn to scale, or 20 cells = 100%
$$('.ms>div').forEach(m => {
  const { d, s, c } = m.dataset, v = document.createElement('div'), z = document.createElement('div');
  v.className = 'v'; z.className = 'viz'; z.setAttribute('aria-hidden', 'true');
  if (d) { const a = 100, b = 100 + +d, top = Math.max(a, b); z.innerHTML = `<i style="height:${a / top * 100}%"></i><i style="height:${b / top * 100}%"></i>`; v.innerHTML = `${d > 0 ? '+' : '−'}<span data-n="${Math.abs(d)}">${Math.abs(d)}</span>%`; }
  if (s) { z.classList.add('sh'); z.innerHTML = Array.from({ length: 20 }, (_, i) => `<i${i >= s / 5 ? ' class="o"' : ''}></i>`).join(''); v.innerHTML = `<span data-n="${s}">${s}</span>%`; }
  if (c) { z.classList.add('cu'); z.innerHTML = '<i><u style="--h:46%"></u><u style="--h:78%"></u><u style="--h:58%"></u><u style="--h:92%"></u></i><i><u></u></i><i><svg viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M7 31L24 22L40 27L58 13L75 18L93 8"/></svg></i>'; v.textContent = c; v.classList.add('cw'); }
  m.prepend(z, v);
});
$$('.od').forEach(o => {
  o.innerHTML = [...o.dataset.od].map(n => `<span class="d" data-n="${n}">${still ? `<i>${n}</i>` : Array.from({ length: 10 + +n + 1 }, (_, i) => `<i>${i % 10}</i>`).join('')}</span>`).join('') + ('plus' in o.dataset ? '<s>+</s>' : '');
});
// Pantheon layers: 130 dots = 130 personas, one column per domain
$('#dg').innerHTML = Array.from({ length: 130 }, (_, i) => `<circle cx="${92 + (i % 13) * 101.4}" cy="${58 + Math.floor(i / 13) * 42}" r="13"/>`).join('');
$('#px').innerHTML = [1180, 860, 1260, 640, 1040].map((w, i) => `<rect x="70" y="${56 + i * 80}" width="${w}" height="46" rx="23"/>`).join('');
$('#ax').innerHTML = Array.from({ length: 6 }, (_, i) => `<rect x="${73 + i * 212}" y="56" width="194" height="370" rx="20"/>`).join('');
$('#eq').innerHTML = Array.from({ length: 13 }, (_, i) => `<i style="--h:${(.42 + .4 * Math.abs(Math.sin(i * 1.9 + 1))).toFixed(2)}"></i>`).join('') + '<u></u>';
$$('.rw').forEach(r => {
  const one = r.dataset.i.split('|').map(t => t.endsWith('*') ? `<span class="h">${t.slice(0, -1)}</span>` : `<span>${t}</span>`).join('');
  r.innerHTML = one + one.replace(/<span/g, '<span aria-hidden="true"');
});
const jobs = $$('.job');
$('#tabs').innerHTML = jobs.map(j => { const [a, , b] = $('.when', j).textContent.split(/[ ,]+/); return `<button type="button"><i></i><span>${$('h3', j).textContent}</span><small>${a} to ${b}</small></button>`; }).join('');

/* ---------- smooth scroll, nav, menu ---------- */
let lenis = null;
if (!still) {
  lenis = new Lenis({ lerp: .12 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
}
const goTo = y => lenis ? lenis.resize() || lenis.scrollTo(y, { duration: 1.3, easing: t => 1 - Math.pow(1 - t, 4) }) : scrollTo(0, y);
let panST = null;
const jobY = i => { const x = jobs[i].offsetLeft, max = $('#tr').scrollWidth - innerWidth; return panST.start + x / max * (panST.end - panST.start); };
const yOf = id => {
  const el = document.getElementById(id); if (!el) return null;
  const j = jobs.indexOf(el); if (j > -1 && panST) return jobY(j);
  const box = el.parentElement.classList.contains('pin-spacer') ? el.parentElement : el;
  return box.getBoundingClientRect().top + scrollY - (/top|experience|approach|inside/.test(id) ? 0 : 20);
};
const menu = on => { document.body.classList.toggle('open', on); $('#mb').setAttribute('aria-expanded', on); $('#mb').setAttribute('aria-label', on ? 'Close menu' : 'Menu'); $('main').inert = on; lenis && (on ? lenis.stop() : lenis.start()); };
$('#mb').onclick = () => menu(!document.body.classList.contains('open'));
addEventListener('keydown', e => e.key === 'Escape' && menu(false));
matchMedia('(min-width:900px)').addEventListener('change', () => menu(false));
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const y = yOf(a.hash.slice(1)); if (y == null) return;
  e.preventDefault(); menu(false); goTo(y);
});
const links = $$('#lk a'), pill = $('#lk b');
function setNav(id) {
  let hit = null; links.forEach(a => { const on = a.hash === '#' + id; a.classList.toggle('on', on); if (on) hit = a; });
  pill.style.opacity = hit ? 1 : 0;
  if (hit) { pill.style.width = hit.offsetWidth + 'px'; pill.style.transform = `translateX(${hit.offsetLeft}px)`; }
}

$('#mot').textContent = still ? 'Turn motion on' : 'Turn motion off';
$('#mot').onclick = () => { try { localStorage.setItem('motion', still ? 'on' : 'off'); } catch (e) {} location.reload(); };

/* ---------- letters that stretch towards the pointer (variable font axes) ---------- */
function splitChars(h) {
  return $$('.wd', h).flatMap(w => { const t = w.textContent; w.textContent = ''; return [...t].map(c => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; w.append(s); return s; }); });
}
function stretchy(h, chars) {
  if (still) return;
  const st = chars.map(() => ({ d: 104, g: 820 })); let mx = null, my = 0, live = false;
  const tick = () => {
    let moving = false;
    const R = h.getBoundingClientRect().width * .2, boxes = mx == null ? null : chars.map(c => c.getBoundingClientRect());
    const k = chars.map((c, i) => { if (!boxes) return 0; const b = boxes[i], dx = mx - (b.left + b.width / 2), dy = (my - (b.top + b.height / 2)) * .8; return Math.exp(-(dx * dx + dy * dy) / (R * R)); });
    const avg = k.reduce((a, b) => a + b, 0) / k.length; // widen some, narrow the rest: line length stays put
    chars.forEach((c, i) => {
      const td = boxes ? clamp(62, 125, 104 + (k[i] - avg) * 62) : 104, tg = boxes ? clamp(300, 900, 820 + (k[i] - avg) * 620) : 820, s = st[i];
      s.d += (td - s.d) * .14; s.g += (tg - s.g) * .14;
      if (Math.abs(td - s.d) > .1) moving = true;
      c.style.fontVariationSettings = `'wdth' ${s.d.toFixed(1)},'wght' ${s.g.toFixed(0)}`;
    });
    if (!moving) { live = false; gsap.ticker.remove(tick); }
  };
  const wake = () => { if (!live) { live = true; gsap.ticker.add(tick); } };
  h.addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; wake(); });
  h.addEventListener('pointerleave', () => { mx = null; wake(); });
}
const nameCh = splitChars($('#name')), bigCh = splitChars($('#big'));
stretchy($('#name'), nameCh); stretchy($('#big'), bigCh);

/* ---------- the sketched character: one small cast member per scene ---------- */
const cast = {};
const doodle = (id, o) => {
  const el = $('#' + id), d = cast[id] = new Doodle(el, o); d.rest = o.act || 'idle';
  if (still) return d;
  gsap.ticker.add(t => d.tick(t));
  new IntersectionObserver(([e]) => { d.on = e.isIntersecting; if (e.isIntersecting && !o.wait) el.classList.add('drawn'); }, { threshold: .15 }).observe(el);
  d.svg.addEventListener('click', () => { d.act('cheer', 1300).say(gsap.utils.random(o.lines || ['Hi!'])); });
  return d;
};
doodle('dHero', { color: '#fff', lines: ['Hi, I am Doodle!', 'Drag a note!', 'Hehe.'] });
if (!still) addEventListener('pointermove', e => { for (const k in cast) { const d = cast[k]; if (!d.on) continue; const b = d.el.getBoundingClientRect(), x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height * .35, l = Math.hypot(x, y) || 1; d.look = [x / l, y / l]; } }, { passive: true });

/* ---------- mess engine: any set of elements can fall into a pile and sort itself back.
   Works on offsets from each element's natural place, so the layout itself never changes. ---------- */
function mess(box, els, o = {}) {
  const { Engine, Bodies, Body, Composite, Constraint, Sleeping } = Matter;
  const eng = Engine.create({ enableSleeping: true }), it = els.map(el => ({ el, x: 0, y: 0, r: 0 }));
  let on = false, live = false, seen = false, walls = [], grab = null, W = 0, H = 0;
  const put = n => { n.el.style.translate = `${n.x.toFixed(1)}px ${n.y.toFixed(1)}px`; n.el.style.rotate = n.r.toFixed(3) + 'rad'; };
  const measure = () => {
    it.forEach(n => { n.el.style.translate = n.el.style.rotate = ''; });
    const b = box.getBoundingClientRect(); W = b.width; H = Math.min(b.height, o.floor ? o.floor() : 1e9);
    it.forEach(n => { const r = n.el.getBoundingClientRect(); n.w = r.width; n.h = r.height; n.hx = r.left - b.left + r.width / 2; n.hy = r.top - b.top + r.height / 2; });
  };
  const build = place => {
    Composite.clear(eng.world, false); const s = { isStatic: true, friction: .7 };
    walls = [Bodies.rectangle(W / 2, H + 100, W * 3, 200, s), Bodies.rectangle(-100, H / 2 - 900, 200, H + 2800, s), Bodies.rectangle(W + 100, H / 2 - 900, 200, H + 2800, s)];
    it.forEach(n => { const p = place(n); n.b = Bodies.rectangle(p.x, p.y, n.w, n.h * (o.squash || 1), { angle: p.r || 0, restitution: .25, friction: .4, frictionAir: .012, chamfer: { radius: Math.min(n.w, n.h * (o.squash || 1)) * (o.round ? .49 : .12) } }); });
    Composite.add(eng.world, [...walls, ...it.map(n => n.b)]);
  };
  const step = () => { Engine.update(eng, 1000 / 60); it.forEach(n => { const p = n.b.position; if (p.y > H + 300 || p.x < -300 || p.x > W + 300) Body.setPosition(n.b, { x: W / 2, y: -40 }); n.x = p.x - n.hx; n.y = p.y - n.hy; n.r = n.b.angle; put(n); }); };
  const run = v => { v = v && on && seen; if (v === live) return; live = v; v ? gsap.ticker.add(step) : gsap.ticker.remove(step); };
  const api = {
    get on() { return on; },
    drop(rain) {
      if (on) return; it.forEach(n => gsap.killTweensOf(n)); on = true; box.classList.add('ms-on'); measure();
      const k = gsap.utils.shuffle(it.map((_, i) => i));
      build(n => rain ? { x: clamp(n.w / 2, W - n.w / 2, gsap.utils.random(0, W)), y: -40 - k[it.indexOf(n)] * 34, r: gsap.utils.random(-.6, .6) } : { x: n.hx + n.x, y: n.hy + n.y, r: n.r });
      if (!rain) it.forEach(n => { Body.setVelocity(n.b, { x: gsap.utils.random(-8, 8), y: gsap.utils.random(-15, -4) }); Body.setAngularVelocity(n.b, gsap.utils.random(-.14, .14)); });
      seen = true; run(true); if (rain) step(); o.change && o.change(true);
    },
    sort(from) { // from: 'x' = left to right, as if swept
      if (!on) return; on = false; run(false); box.classList.remove('ms-on'); end();
      it.forEach((n, i) => { n.r = Math.atan2(Math.sin(n.r), Math.cos(n.r)); gsap.to(n, { x: 0, y: 0, r: 0, duration: .9, delay: from === 'x' ? .15 + (n.hx + n.x) / W * 1.15 : i * .02, ease: 'back.out(1.3)', overwrite: true, onUpdate: () => put(n), onComplete() { n.el.style.translate = n.el.style.rotate = ''; } }); });
      o.change && o.change(false);
    },
    toggle(from) { on ? api.sort(from) : api.drop(); },
  };
  const at = e => { const b = box.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  const end = () => { if (grab) { Composite.remove(eng.world, grab); grab = null; } };
  it.forEach(n => n.el.addEventListener('pointerdown', e => { if (!on) return; const p = at(e); o.touch && o.touch(); Sleeping.set(n.b, false); grab = Constraint.create({ pointA: p, bodyB: n.b, pointB: { x: p.x - n.b.position.x, y: p.y - n.b.position.y }, stiffness: .16, damping: .12, length: 0 }); Composite.add(eng.world, grab); n.el.setPointerCapture(e.pointerId); }));
  box.addEventListener('pointermove', e => { if (grab) { grab.pointA = at(e); Sleeping.set(grab.bodyB, false); } });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => box.addEventListener(t, end));
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(seen); }).observe(box);
  let bw = 0, t; new ResizeObserver(() => { const w = box.clientWidth; if (w === bw) return; bw = w; clearTimeout(t); t = setTimeout(() => { if (!on) return; const old = it.map(n => ({ x: n.hx + n.x, y: n.hy + n.y, r: n.r })), ow = W; measure(); build(n => { const p = old[it.indexOf(n)]; return { x: clamp(n.w / 2, Math.max(n.w / 2, W - n.w / 2), p.x / ow * W), y: Math.min(p.y, H - n.h), r: p.r }; }); step(); }, 140); }).observe(box);
  return api;
}
const flag = (b, on) => { b.setAttribute('aria-pressed', on); $('span', b).textContent = on ? 'Sort it' : 'Mess it up'; };
const pileApi = {};

/* ---------- hero: a pile of problems that sorts into results ---------- */
{
  const { Engine, Bodies, Body, Composite, Constraint, Sleeping } = Matter;
  const eng = Engine.create({ enableSleeping: true }); eng.gravity.y = 1.15;
  let W = 0, H = 0, N = 140, mode = 'mess', walls = [], running = false, grab = null, touched = false;
  const label = $('#sort span');
  const put = n => { n.el.style.transform = `translate3d(${n.x - N / 2}px,${n.y - N / 2}px,0) rotate(${n.r}rad)`; };
  const slot = n => {
    const cols = W >= 560 ? 4 : 3, g = Math.max(8, N * .07), row = n.i % 3;
    const cx = cols === 4 ? n.c : row, cy = cols === 4 ? row : n.c, rows = cols === 4 ? 3 : 4;
    const w = cols * N + (cols - 1) * g, h = rows * N + (rows - 1) * g;
    return { x: (cols === 4 ? W - w - pad() : (W - w) / 2) + N / 2 + cx * (N + g), y: H - h - (cols === 4 ? Math.max(14, (H - 84 - h) / 2) : 18) + N / 2 + cy * (N + g), r: 0 };
  };
  const pad = () => parseFloat(getComputedStyle($('#hero')).paddingRight) * (innerWidth < 900 ? 1 : 0);
  function size() {
    W = pile.clientWidth; H = pile.clientHeight;
    const wide = W >= 560, p = pad();
    N = Math.floor(wide ? Math.min((W - p * 2) / 4.22, (H - 106) / 3.17, 190) : Math.min((W - 36) / 3.15, (H - 112) / 4.24));
    pile.style.setProperty('--n', N + 'px');
    Composite.remove(eng.world, walls);
    const o = { isStatic: true, friction: .8 };
    walls = [Bodies.rectangle(W / 2, H + 100, W * 3, 200, o), Bodies.rectangle(-100, H / 2 - 900, 200, H + 2600, o), Bodies.rectangle(W + 100, H / 2 - 900, 200, H + 2600, o)];
    Composite.add(eng.world, walls);
    notes.forEach(n => {
      const old = n.b; if (old) Composite.remove(eng.world, old);
      n.b = Bodies.rectangle(n.x, n.y, N * .97, N * .97, { restitution: .18, friction: .55, frictionAir: .012, density: .0012, chamfer: { radius: 4 }, angle: n.r });
    });
  }
  const step = () => {
    Engine.update(eng, 1000 / 60);
    notes.forEach(n => { n.x = n.b.position.x; n.y = n.b.position.y; n.r = n.b.angle; if (n.x < -N || n.x > W + N || n.y > H + N) Body.setPosition(n.b, { x: W / 2, y: -N }); put(n); });
  };
  const run = on => { if (on === running || still) return; running = on; on ? gsap.ticker.add(step) : gsap.ticker.remove(step); };
  const drop = () => {
    mode = 'mess'; pile.classList.remove('sorted'); label.textContent = 'Sort the mess';
    notes.forEach(n => { gsap.killTweensOf(n); n.el.classList.remove('f'); Body.setPosition(n.b, { x: n.x, y: n.y }); Body.setAngle(n.b, n.r); Sleeping.set(n.b, false);
      Body.setVelocity(n.b, { x: gsap.utils.random(-9, 9), y: gsap.utils.random(-15, -5) }); Body.setAngularVelocity(n.b, gsap.utils.random(-.16, .16)); });
    Composite.add(eng.world, notes.map(n => n.b)); run(true); cast.dHero.act('duck', 2600).say('Not again!');
  };
  const sort = (now) => {
    mode = 'sorted'; run(false); pile.classList.add('sorted'); label.textContent = 'Mess it up again';
    Composite.remove(eng.world, notes.map(n => n.b));
    notes.forEach(n => {
      n.r = Math.atan2(Math.sin(n.r), Math.cos(n.r)); const t = slot(n), k = n.c * .07 + (n.i % 3) * .045;
      if (now) { Object.assign(n, t); put(n); n.el.classList.add('f', 'go'); return; }
      gsap.to(n, { ...t, duration: .95, delay: k, ease: 'back.out(1.25)', onUpdate: () => put(n), overwrite: true });
      gsap.delayedCall(k + .22, () => mode === 'sorted' && n.el.classList.add('f'));
    });
    if (!now) cast.dHero.act('cheer', 1700).say('Sorted!');
  };
  $('#sort').onclick = () => {
    touched = true;
    if (still) { const f = notes[0].el.classList.contains('f'); notes.forEach(n => n.el.classList.toggle('f', !f)); label.textContent = f ? 'Show the results' : 'Show the problems'; return; }
    mode === 'mess' ? sort() : drop();
  };

  // drag and throw
  const at = e => { const b = pile.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  notes.forEach(n => n.el.addEventListener('pointerdown', e => {
    if (mode !== 'mess' || still || !n.b) return;
    touched = true; const p = at(e); Sleeping.set(n.b, false);
    const dx = p.x - n.b.position.x, dy = p.y - n.b.position.y;
    grab = Constraint.create({ pointA: p, bodyB: n.b, pointB: { x: dx, y: dy }, stiffness: .16, damping: .12, length: 0 });
    Composite.add(eng.world, grab); n.el.setPointerCapture(e.pointerId); run(true);
  }));
  const end = () => { if (grab) { Composite.remove(eng.world, grab); grab = null; } };
  pile.addEventListener('pointermove', e => { if (grab) { const p = at(e); grab.pointA = { x: p.x, y: p.y }; Sleeping.set(grab.bodyB, false); } });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => pile.addEventListener(t, end));

  Object.assign(pileApi, { drop: () => mode === 'sorted' && drop(), sort: () => mode === 'mess' && sort() });
  size();
  if (still) { sort(true); label.textContent = 'Show the problems'; }
  else {
    // shuffled rain of notes, then one automatic sort so nobody misses the point
    gsap.utils.shuffle(notes.slice()).forEach((n, k) => { n.x = W * (.14 + .72 * ((k * .37) % 1)); n.y = -N - k * N * .62; n.r = gsap.utils.random(-.7, .7); Body.setPosition(n.b, n); Body.setAngle(n.b, n.r); n.el.classList.add('go'); });
    Composite.add(eng.world, notes.map(n => n.b)); run(true);
    gsap.delayedCall(.9, () => cast.dHero.act('wave', 1500).say('Hi!', 1300)); gsap.delayedCall(2.5, () => mode === 'mess' && cast.dHero.act('duck', 1900));
    gsap.delayedCall(4.6, () => !touched && scrollY < innerHeight * .6 && sort());
    ScrollTrigger.create({ trigger: pile, start: 'top bottom', end: 'bottom top', onToggle: s => mode === 'mess' && run(s.isActive) });
  }
  let w0 = innerWidth, t;
  new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => {
    if (pile.clientWidth === W && pile.clientHeight === H) return;
    const was = mode; size(); w0 = innerWidth;
    if (was === 'sorted') notes.forEach(n => { gsap.killTweensOf(n); Object.assign(n, slot(n)); put(n); n.el.classList.add('f'); });
    else { notes.forEach(n => { n.x = clamp(N, W - N, n.x); n.y = Math.min(n.y, H - N); Body.setPosition(n.b, n); }); Composite.add(eng.world, notes.map(n => n.b)); run(true); }
  }, 120); }).observe(pile);
}

/* ---------- approach loop: a scribble that tidies into a circle ---------- */
const ICONS = [
  'M168,112a56,56,0,1,1-56-56A56,56,0,0,1,168,112Zm61.66,117.66a8,8,0,0,1-11.32,0l-50.06-50.07a88,88,0,1,1,11.32-11.31l50.06,50.06A8,8,0,0,1,229.66,229.66ZM112,184a72,72,0,1,0-72-72A72.08,72.08,0,0,0,112,184Z',
  'M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34ZM160,176H96a8,8,0,0,1,0-16h64a8,8,0,0,1,0,16Zm0-32H96a8,8,0,0,1,0-16h64a8,8,0,0,1,0,16Zm-8-56V44l44,44Z',
  'M239.43,133l-32-80A8,8,0,0,0,200,48a8.27,8.27,0,0,0-1.73.21L136,62V40a8,8,0,0,0-16,0V65.58L54.27,80.21A8,8,0,0,0,48.57,85l-32,80a7.92,7.92,0,0,0-.57,3c0,23.31,24.54,32,40,32s40-8.69,40-32a7.92,7.92,0,0,0-.57-3L66.92,93.77,120,82V208H104a8,8,0,0,0,0,16h48a8,8,0,0,0,0-16H136V78.42L187,67.1,160.57,133a7.92,7.92,0,0,0-.57,3c0,23.31,24.54,32,40,32s40-8.69,40-32A7.92,7.92,0,0,0,239.43,133Zm-160,35H32.62L56,109.54Zm97.24-32L200,77.54,223.38,136Z',
  'M101.85,191.14C97.34,201,82.29,224,40,224a8,8,0,0,1-8-8c0-42.29,23-57.34,32.86-61.85a8,8,0,0,1,6.64,14.56c-6.43,2.93-20.62,12.36-23.12,38.91,26.55-2.5,36-16.69,38.91-23.12a8,8,0,1,1,14.56,6.64Zm122-144a16,16,0,0,0-15-15c-12.58-.75-44.73.4-71.4,27.07h0L88,108.7A8,8,0,0,1,76.67,97.39l26.56-26.57A4,4,0,0,0,100.41,64H74.35A15.9,15.9,0,0,0,63,68.68L28.7,103a16,16,0,0,0,9.07,27.16l38.47,5.37,44.21,44.21,5.37,38.49a15.94,15.94,0,0,0,10.78,12.92,16.11,16.11,0,0,0,5.1.83A15.91,15.91,0,0,0,153,227.3L187.32,193A16,16,0,0,0,192,181.65V155.59a4,4,0,0,0-6.83-2.82l-26.57,26.56a8,8,0,0,1-11.71-.42,8.2,8.2,0,0,1,.6-11.1l49.27-49.27h0C223.45,91.86,224.6,59.71,223.85,47.12Z',
  'M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40ZM200,192H56a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v76.69l34.34-34.35a8,8,0,0,1,11.32,0L128,132.69,172.69,88H144a8,8,0,0,1,0-16h48a8,8,0,0,1,8,8v48a8,8,0,0,1-16,0V99.31l-50.34,50.35a8,8,0,0,1-11.32,0L104,131.31l-40,40V176H200a8,8,0,0,1,0,16Z'];
const steps = $$('#steps li'), svg = $('#loop'), CX = 380, CY = 336, RR = 222;
const pt = (th, mess) => { const r = RR + mess * (26 * Math.sin(th * 3 + .6) + 20 * Math.sin(th * 7 + 2) + 11 * Math.sin(th * 13)); return [CX + r * Math.sin(th), CY - r * Math.cos(th)]; };
const ring = (to, mess) => { const n = Math.max(2, Math.ceil(to * 180)); let d = ''; for (let i = 0; i <= n; i++) { const [x, y] = pt(i / n * to * Math.PI * 2, mess); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); } return d; };
const LAB = [[0, -46, 'middle'], [38, 4, 'start'], [34, 40, 'start'], [-34, 40, 'end'], [-38, 4, 'end']];
svg.innerHTML = `<path id="r0" fill="none" stroke="rgba(26,16,12,.2)" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
  <path id="r1" fill="none" stroke="#1a100c" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
  <g transform="translate(${CX - 128 * .86} ${CY - 128 * .86}) scale(.86)"><path id="ico" d="${ICONS[0]}" fill="#1a100c"/></g>` +
  steps.map((s, i) => `<g data-k="${i}"${still ? '' : ' role="button" tabindex="0"'}><circle class="st" r="17"/><text text-anchor="${LAB[i][2]}" x="${LAB[i][0]}" y="${LAB[i][1]}">${$('h3', s).textContent}</text></g>`).join('') +
  '<circle id="ball" r="25" fill="#fff" stroke="#1a100c" stroke-width="7"/>';
const stG = $$('g[data-k]', svg);
let cur = 0;
function loop(p) {
  const mess = clamp(0, 1, 1 - p * 1.15);
  $('#r0').setAttribute('d', ring(1, mess) + 'Z'); $('#r1').setAttribute('d', ring(Math.max(.002, p), mess));
  stG.forEach((g, i) => { const [x, y] = pt(i / 5 * Math.PI * 2, mess); g.setAttribute('transform', `translate(${x} ${y})`); });
  const [x, y] = pt(p * Math.PI * 2, mess), b = $('#ball'); b.setAttribute('cx', x); b.setAttribute('cy', y);
}
function setStep(k) {
  if (k === cur) return; const dir = k > cur ? 1 : -1, a = steps[cur], b = steps[k]; cur = k;
  stG.forEach((g, i) => g.classList.toggle('on', i === k));
  gsap.to('#ico', { morphSVG: ICONS[k], duration: .6, ease: 'power3.inOut', overwrite: true });
  steps.forEach(s => s !== a && s !== b && gsap.set(s, { autoAlpha: 0 }));
  gsap.to(a, { autoAlpha: 0, y: -26 * dir, duration: .22, ease: 'power2.out', overwrite: true });
  gsap.set(b.children, { clearProps: 'all' });
  gsap.fromTo(b, { autoAlpha: 0, y: 34 * dir }, { autoAlpha: 1, y: 0, duration: .5, delay: .08, ease: 'expo.out', overwrite: true });
}
loop(still ? 1 : 0); stG[0].classList.add('on'); if (still) stG.forEach(g => g.classList.add('on'));

/* ---------- Pantheon in 3D ---------- */
const layers = $$('.pl', $('#sp')), lyB = $$('#ly button'); // DOM order: API, prompts, personas, interface, chat
const lay = (open, act) => layers.forEach((l, i) => { const k = 4 - i; l._z = (i - 2) * 96 * open + i * 1.5; l._x = act === k ? -70 * open : 0; });
function act(k) { lyB.forEach((b, i) => b.classList.toggle('on', i === k)); }

/* ---------- payment ledger, eval bars, QR ---------- */
const QR = '8ttrwf 4ijxvl 6hd8bh 6gw4t9 6gy4bh 4its8x 8tz2pr 35ds 8eyh0d 2mzto1 6xnieu 1jilpt 1wla18 1awbxj 8a9ph3 3hlsfm 6cy2ze 4639ke 6hivdw 1yh1l0 4f0f7g x63j 8tff4q 4ij8rf 6gqcja 6h21zv 6h7gh1 4jjhey 8tvb9m'.split(' ').map(r => parseInt(r, 36).toString(2).padStart(29, '0'));
const qc = $('#qr'), qx = qc.getContext('2d'), cells = [];
QR.forEach((r, y) => [...r].forEach((v, x) => v === '1' && cells.push({ x, y, d: Math.hypot(x - 14, y - 14), a: Math.random() * 6.28, s: 6 + Math.random() * 16 })));
function drawQR(p) { // p: 0 scattered, 1 solved
  const u = 580 / 37; qx.fillStyle = '#fff'; qx.fillRect(0, 0, 580, 580); qx.fillStyle = '#1a100c';
  for (const c of cells) {
    const t = clamp(0, 1, p * 1.8 - c.d / 20 * .8), e = 1 - Math.pow(1 - t, 3), k = 1 - e, z = u * (.35 + .65 * e) + (e === 1 ? .6 : 0);
    qx.save(); qx.translate((c.x + 4.5 + Math.cos(c.a + k * 2) * c.s * k) * u, (c.y + 4.5 + Math.sin(c.a + k * 2) * c.s * k) * u); if (k) qx.rotate(k * 3); qx.fillRect(-z / 2, -z / 2, z, z); qx.restore();
  }
}
drawQR(1);

/* ---------- copy email + confetti ---------- */
function burst(el) {
  if (still) return; const b = el.getBoundingClientRect();
  for (let i = 0; i < 34; i++) {
    const c = document.createElement('i'); c.className = 'cf'; c.style.background = `var(${CO[i % 4][1]})`; document.body.append(c);
    const x = b.left + b.width / 2, y = b.top, dx = gsap.utils.random(-340, 340), up = gsap.utils.random(140, 460);
    gsap.set(c, { x, y, rotation: gsap.utils.random(0, 360) });
    gsap.to(c, { x: x + dx, duration: 1.9, ease: 'power1.out' });
    gsap.to(c, { rotationX: gsap.utils.random(300, 900), rotationY: gsap.utils.random(200, 700), duration: 1.9, ease: 'none' });
    gsap.timeline({ onComplete: () => c.remove() }).to(c, { y: y - up, duration: .6, ease: 'power2.out' }).to(c, { y: innerHeight + 60, duration: 1.3, ease: 'power2.in' });
  }
}
$('#copy').onclick = async e => {
  const l = $('#copy span'); let ok = true;
  try { await navigator.clipboard.writeText('singh.03shashank@gmail.com'); } catch (x) { ok = false; }
  if (!ok) { const r = document.createRange(); r.selectNodeContents($('.ml')); getSelection().removeAllRanges(); getSelection().addRange(r); }
  l.textContent = ok ? 'Copied' : 'Selected, press copy'; setTimeout(() => l.textContent = 'Copy email', 2200);
  if (ok) { burst($('#copy')); if (!still) cast.dBye.act('cheer', 1500).say('Got it!'); }
};

/* ---------- thinking 1: every quick win lands on the roadmap ---------- */
{
  const box = $('#debt'), { Engine, Bodies, Body, Composite, Constraint, Sleeping } = Matter, d = doodle('dDebt', { color: '#a5d5ff', lines: ['Just one more?', 'Help.'] });
  const PLAN = ['Onboarding', 'Reporting', 'Permissions'], ASK = ['One-off export', 'Custom logo', 'Extra toggle', 'Just for one client', 'Hotfix', 'Special login', 'Manual report', 'One more field'];
  const eng = Engine.create({ enableSleeping: true }); let W = 0, H = 0, walls = [], live = false, seen = false, grab = null, n = 0, items = [];
  const label = $('#mt span'), say = ['Room left on the roadmap', 'Still fine, probably', 'Support tickets are up', 'What does this product do again?', 'No room left. That is the tax.'];
  const meter = () => { const q = items.filter(i => i.q).length, v = Math.max(.03, 1 - q / 8); $('#mt').style.setProperty('--v', v); $('#mt').classList.toggle('low', v < .4); label.textContent = say[Math.min(4, Math.ceil(q / 2))]; if (!still) d.rest = d.name = q > 5 ? 'duck' : q > 2 ? 'worry' : 'idle'; };
  const put = i => { i.el.style.transform = `translate(${i.b.position.x - i.w / 2}px,${i.b.position.y - i.h / 2}px) rotate(${i.b.angle}rad)`; };
  const make = (txt, q, x, y, w, h, a = 0) => { const el = document.createElement('div'); el.className = 'bk ' + (q ? 'q' : 'r'); el.textContent = txt; el.style.width = w + 'px'; el.style.height = h + 'px'; box.append(el);
    const i = { el, q, w, h, b: Bodies.rectangle(x, y, w, h, { angle: a, friction: .7, restitution: .12, density: q ? .001 : .004 }) }; items.push(i); Composite.add(eng.world, i.b); put(i);
    el.addEventListener('pointerdown', e => { if (still) return; const p = at(e); Sleeping.set(i.b, false); grab = Constraint.create({ pointA: p, bodyB: i.b, pointB: { x: p.x - i.b.position.x, y: p.y - i.b.position.y }, stiffness: .16, damping: .12, length: 0 }); Composite.add(eng.world, grab); el.setPointerCapture(e.pointerId); }); return i; };
  const at = e => { const b = box.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  box.addEventListener('pointermove', e => { if (grab) { grab.pointA = at(e); Sleeping.set(grab.bodyB, false); } });
  ['pointerup', 'pointercancel'].forEach(t => box.addEventListener(t, () => { if (grab) { Composite.remove(eng.world, grab); grab = null; } }));
  const left = () => $('#dDebt').offsetWidth + 22;
  const stack = () => { const w = Math.min(230, (W - left()) * .62), h = 50, x = left() + (W - left()) / 2; return PLAN.map((t, i) => ({ t, x, y: H - h / 2 - i * h, w, h })); };
  const reset = () => { items.forEach(i => i.el.remove()); items = []; Composite.clear(eng.world, false); W = box.clientWidth; H = box.clientHeight; const s = { isStatic: true, friction: .8 };
    walls = [Bodies.rectangle(W / 2, H + 100, W * 3, 200, s), Bodies.rectangle(left() - 110, H / 2 - 600, 200, H + 1800, s), Bodies.rectangle(W + 100, H / 2 - 600, 200, H + 1800, s)]; Composite.add(eng.world, walls);
    stack().forEach(p => make(p.t, 0, p.x, p.y, p.w, p.h)); meter(); };
  const step = () => { Engine.update(eng, 1000 / 60); items.forEach(put); };
  const run = v => { if (v === live || still) return; live = v; v ? gsap.ticker.add(step) : gsap.ticker.remove(step); };
  const yes = () => { if (items.filter(i => i.q).length >= 12) return no(); const w = 108, x = left() + w / 2 + Math.random() * Math.max(1, W - left() - w); const i = make(ASK[n++ % ASK.length], 1, x, still ? H - 180 : 120, w, 64, (Math.random() - .5) * .9); Body.setAngularVelocity(i.b, (Math.random() - .5) * .2); items.forEach(k => Sleeping.set(k.b, false)); meter(); };
  const no = () => {
    const out = items.filter(i => i.q); items = items.filter(i => !i.q); out.forEach((i, k) => { Composite.remove(eng.world, i.b); const p = i.b.position; if (still) return i.el.remove(); gsap.to(i.el, { x: p.x + (Math.random() - .5) * 300, y: -160, rotation: Math.random() * 500 - 250, duration: .7, delay: k * .04, ease: 'power2.in', onComplete: () => i.el.remove() }); });
    run(false); const st = stack(); items.forEach((i, k) => { const p = st[k], o = { x: i.b.position.x, y: i.b.position.y, a: Math.atan2(Math.sin(i.b.angle), Math.cos(i.b.angle)) }; const set = () => { Body.setPosition(i.b, o); Body.setAngle(i.b, o.a); Body.setVelocity(i.b, { x: 0, y: 0 }); put(i); }; if (still) { Object.assign(o, p, { a: 0 }); return set(); } gsap.to(o, { x: p.x, y: p.y, a: 0, duration: .7, delay: k * .07, ease: 'back.out(1.3)', onUpdate: set, onComplete() { if (k === 2 && seen) run(true); } }); });
    n = 0; meter(); if (!still) d.act('stop', 2200).say('No. Here is why.'); label.textContent = 'Room for what matters';
  };
  $('#yes').onclick = () => { auto = null; yes(); if (!still && n % 3 === 1) d.say(gsap.utils.random(['Sure, quick one!', 'Uh oh.', 'Again?'])); }; $('#no').onclick = () => { auto = null; no(); };
  let auto = still ? null : [0, .6, 1.2, 1.8, 2.4]; reset(); if (still) { yes(); yes(); }
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(seen); if (e.intersectionRatio > .5 && auto) { const a = auto; auto = 1; a.forEach && a.forEach(t => gsap.delayedCall(t, () => auto === 1 && yes())); } }, { threshold: [0, .55] }).observe(box);
  let t; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => { if (box.clientWidth === W && box.clientHeight === H) return; const q = items.filter(i => i.q).length; reset(); for (let i = 0; i < q; i++) yes(); }, 160); }).observe(box);
  pileApi.debt = { drop: () => { auto = null; for (let i = 0; i < 4; i++) yes(); }, sort: no };
}

/* ---------- thinking 2: sketch to working prototype ---------- */
const cmp = $('#cmp'), hd = $('#hd');
let cmpTouched = false;
const setX = v => { v = clamp(6, 94, v); cmp.style.setProperty('--x', v + '%'); hd.setAttribute('aria-valuenow', Math.round(v)); };
{
  let drag = false; setX(still ? 38 : 88);
  hd.addEventListener('pointerdown', e => { drag = cmpTouched = true; hd.setPointerCapture(e.pointerId); });
  hd.addEventListener('pointermove', e => { if (drag) { const b = cmp.getBoundingClientRect(); setX((e.clientX - b.left) / b.width * 100); } });
  ['pointerup', 'pointercancel'].forEach(t => hd.addEventListener(t, () => drag = false));
  hd.addEventListener('keydown', e => { const k = { ArrowLeft: -5, ArrowRight: 5 }[e.key]; if (k) { e.preventDefault(); cmpTouched = true; setX(+hd.getAttribute('aria-valuenow') + k); } });
  const os = $$('.real .o', cmp), v = [0, 0, 0];
  os.forEach((o, i) => o.onclick = () => { v[i]++; const m = Math.max(...v); os.forEach((q, k) => { q.style.setProperty('--w', v[k] / m * .92); $('b', q).textContent = v[k]; }); const s = v.reduce((a, b) => a + b); $('#vt').textContent = `${s} vote${s > 1 ? 's' : ''}. ${$('span', os[v.indexOf(m)]).textContent} is ahead.`; if (!still) gsap.fromTo($('b', o), { scale: 1.7 }, { scale: 1, duration: .5, ease: 'back.out(3)' }); });
}

/* ---------- award seal ---------- */
$('#scal').setAttribute('d', Array.from({ length: 145 }, (_, i) => { const a = i / 144 * Math.PI * 2, r = 140 + 7 * Math.cos(a * 18); return (i ? 'L' : 'M') + (150 + r * Math.cos(a)).toFixed(1) + ' ' + (150 + r * Math.sin(a)).toFixed(1); }).join('') + 'Z');
$('#seal').onclick = () => { burst($('#seal')); if (!still) gsap.fromTo('#seal svg', { rotation: 0 }, { rotation: 360, duration: 1.2, ease: 'back.out(1.4)' }); };

/* ---------- skills and the closing headline: mess and sort ---------- */
const skills = mess($('#gr'), $$('#gr li'), { round: true, floor: () => innerHeight * .74, change: on => { flag($('#skb'), on); on || sweep(); } });
const runner = doodle('dRun', { color: '#a5d5ff', wait: true, act: 'sweep' });
function sweep(panic) { // he runs across the floor, broom first
  if (still) return; const g = $('#gr'), el = $('#dRun'), w = el.offsetWidth, W = g.clientWidth, y = Math.min(g.clientHeight, innerHeight * .74) - el.offsetHeight;
  el.classList.add('drawn'); runner.rest = panic ? 'panic' : 'sweep'; runner.act(runner.rest); runner.svg.style.transform = panic ? 'scaleX(-1)' : ''; runner.on = true;
  runner.say(panic ? 'Aaaah!' : 'Coming through!', 1500);
  gsap.fromTo(el, { x: panic ? W + 80 : -w - 80, y, visibility: 'visible' }, { x: panic ? -w - 80 : W + 80, duration: panic ? 2 : 1.75, ease: 'none', overwrite: true, onComplete: () => gsap.set(el, { visibility: 'hidden' }) });
}
$('#skb').onclick = () => { skAuto = false; skills.on ? skills.sort('x') : (skills.drop(), sweep(true)); };
let skAuto = !still;
const letters = mess($('.bd'), bigCh, { squash: .72, floor: () => 1e9, touch: () => clearTimeout(ltT), change: on => { flag($('#ltb'), on); $('.bd').classList.toggle('lt', on); if (!still) on ? cast.dBye.act('duck', 1500).say('My letters!') : cast.dBye.act('cheer', 1500).say('Much better.'); } });
let ltT; const bye = doodle('dBye', { color: '#ffd84d', wait: true, flip: false, lines: ['Say hi!', 'Hire this guy.', 'Bye!'] }); $('#dBye').classList.add('bl');
$('#ltb').onclick = () => { clearTimeout(ltT); letters.toggle(); };
if (still) { $('#skb').hidden = $('#ltb').hidden = true; $('#dRun').hidden = true; }

/* ---------- the whole page, messed up and sorted ---------- */
$$('.hc p,.stmt,.stats>div,.xi p,.when,.ms>div,.jb>div:first-child,.ap .lead,.loop,.pa .lead,.stack,.ly li,.cd,.pv>div,.aw>*,.op,.ml,.lr li,.ft>span').forEach((e, i) => { const q = (a, b) => (a + ((i * 7919) % 97) / 97 * (b - a)), g = i % 2 ? 1 : -1; e.dataset.m = ''; e.style.setProperty('--mr', (g * q(2.5, 8)).toFixed(1) + 'deg'); e.style.setProperty('--mx', (g * q(4, 22)).toFixed(0) + 'px'); e.style.setProperty('--my', (-g * q(4, 26)).toFixed(0) + 'px'); });
$('#msb').onclick = () => {
  const b = $('#msb'), on = b.getAttribute('aria-pressed') !== 'true'; flag(b, on); b.setAttribute('aria-label', on ? 'Sort the page' : 'Mess up the page'); document.body.classList.toggle('messy', on); skAuto = false;
  on ? (pileApi.drop(), pileApi.debt.drop(), skills.drop(), letters.drop()) : (pileApi.sort(), pileApi.debt.sort(), skills.sort('x'), letters.sort());
};

/* ---------- scroll choreography ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setNav(e.target.id); }), { rootMargin: '-45% 0px -50% 0px' });
$$('main>section').forEach(s => io.observe(s));

if (still) { layers.forEach((l, i) => l.style.transform = `translateZ(${(i - 2) * 80}px)`); }
else (document.fonts ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]) : Promise.resolve()).then(() => {
  // page load: letters stand up, then copy rises
  gsap.from(nameCh, { yPercent: 70, scaleY: .1, opacity: 0, duration: .9, stagger: .035, ease: 'expo.out' });
  gsap.from('#hc>*', { y: 28, opacity: 0, duration: .8, stagger: .08, delay: .35, ease: 'expo.out', clearProps: 'transform' });
  gsap.from('#sort', { scale: .9, opacity: 0, duration: .5, delay: 1.2, ease: 'power3.out', clearProps: 'all' });

  const mm = gsap.matchMedia();
  mm.add({ wide: '(min-width:900px) and (min-height:600px)', tall: '(min-height:600px)', any: 'all' }, ctx => {
    const { wide, tall } = ctx.conditions;
    root.classList.toggle('pan', !!wide); root.classList.toggle('pin', !!tall);

    // hero drifts up as the white section takes over
    gsap.to('#name', { yPercent: -28, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });

    // about: words ink in, then the marker runs over the key phrases
    const sp = new SplitText('#stmt', { type: 'words' });
    const tl = gsap.timeline({ scrollTrigger: { trigger: '#stmt', start: 'top 82%', end: 'bottom 48%', scrub: .4 } });
    tl.from(sp.words, { opacity: .14, duration: .5, stagger: .1, ease: 'none' }, 0);
    $$('#stmt mark').forEach(m => { const i = sp.words.findIndex(w => m.contains(w)); tl.fromTo(m, { '--w': '0%' }, { '--w': '100%', duration: 1, ease: 'power2.out' }, i * .1 + .2); });

    // odometers
    $$('.od').forEach(o => gsap.fromTo($$('.d>i', o), { yPercent: 0 }, {
      yPercent: (i, el) => -100 * (el.parentElement.children.length - 1), duration: 1.9, ease: 'expo.inOut', stagger: 0, scrollTrigger: { trigger: o, start: 'top 88%', once: true } }));

    // experience
    const metric = (job, st) => {
      const t = gsap.timeline({ scrollTrigger: st });
      t.from($$('.say,.also,.role,.when', job), { y: 26, opacity: 0, duration: .7, stagger: .06, ease: 'expo.out' }, 0);
      $$('.ms>div', job).forEach((m, i) => {
        const z = $('.viz', m), at = .1 + i * .13;
        if (z.classList.contains('sh')) t.from(z.children, { scale: .2, opacity: 0, duration: .45, stagger: { each: .022, from: 'start' }, ease: 'back.out(2)' }, at);
        else if (z.classList.contains('cu')) { const ln = $('path', z), L = 400; t.from(z.children, { scale: .7, opacity: 0, transformOrigin: '50% 50%', duration: .55, stagger: .09, ease: 'back.out(1.6)' }, at).from($$('i:first-child u', z), { scaleY: 0, duration: .5, stagger: .06, ease: 'expo.out' }, at + .2).from($('i:nth-child(2) u', z), { rotation: -270, scale: .3, duration: .8, ease: 'expo.out' }, at + .25).fromTo(ln, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1, ease: 'power2.inOut' }, at + .35); }
        else t.from(z.children, { scaleY: 0, duration: .8, stagger: .16, ease: 'expo.out' }, at);
        const n = $('[data-n]', m); if (n) { const o = { v: 0 }; t.to(o, { v: +n.dataset.n, duration: 1, ease: 'power3.out', onUpdate: () => n.textContent = Math.round(o.v) }, at); }
      });
      return t;
    };
    if (wide) {
      const tr = $('#tr'), dist = () => tr.scrollWidth - innerWidth;
      const pan = gsap.to(tr, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '#experience', start: 'top top', end: () => '+=' + dist() * .85, pin: true, scrub: .5, invalidateOnRefresh: true,
        onUpdate: s => { const x = s.progress * dist(); $$('#tabs i').forEach((b, i) => { b.style.transform = `scaleX(${clamp(0, 1, (x - jobs[i].offsetLeft) / innerWidth + 1)})`; }); } } });
      panST = pan.scrollTrigger;
      jobs.forEach(j => {
        const s = new SplitText($('h3', j), { type: 'chars' });
        gsap.from(s.chars, { yPercent: 60, rotation: 14, scaleY: .4, transformOrigin: '0% 100%', stagger: .05, ease: 'none', scrollTrigger: { trigger: j, containerAnimation: pan, start: 'left 88%', end: 'left 22%', scrub: true } });
        metric(j, { trigger: j, containerAnimation: pan, start: 'left 45%', toggleActions: 'play none none none' });
      });
      $$('#tabs button').forEach((b, i) => b.onclick = () => goTo(jobY(i)));
    } else {
      panST = null;
      // panels stack over each other; tall ones scroll to their end first
      const top = () => jobs.forEach(j => j.style.top = Math.min(0, innerHeight - j.offsetHeight) + 'px'); top(); ScrollTrigger.addEventListener('refreshInit', top);
      jobs.forEach(j => { const s = new SplitText($('h3', j), { type: 'chars' });
        gsap.from(s.chars, { yPercent: 60, scaleY: .3, opacity: 0, transformOrigin: '0% 100%', stagger: .04, duration: .8, ease: 'expo.out', scrollTrigger: { trigger: j, start: 'top 78%' } });
        metric(j, { trigger: $('.jb', j), start: 'top 88%' }); });
    }

    // approach
    if (tall) {
      const o = { p: 0 };
      const t = gsap.to(o, { p: 1, ease: 'none', onUpdate: () => { loop(o.p); setStep(Math.min(4, Math.floor(o.p * 5 + .12))); },
        scrollTrigger: { trigger: '#approach', start: 'top top', end: '+=220%', pin: true, scrub: .5 } });
      const go = k => { const s = t.scrollTrigger; goTo(s.start + (s.end - s.start) * Math.min(.98, k / 5 + .03)); };
      stG.forEach((g, k) => { g.onclick = () => go(k); g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(k); } }; });
    } else loop(1);

    // Pantheon
    const P = { t: 0, open: 0, a: -1 }, set = gsap.utils.toArray(layers);
    let gap = 0; const measure = () => { gap = $('#ob').offsetWidth * .148; }; measure(); ScrollTrigger.addEventListener('refreshInit', measure);
    const render = () => {
      gsap.set('#sp', { rotationX: 54 * P.t, rotationZ: -34 * P.t, scale: 1 - (wide ? .2 : .26) * P.t });
      set.forEach((l, i) => { const k = 4 - i, d = l._s || (l._s = { x: 0 }); gsap.set(l, { z: (i - 2) * gap * P.open + i * 1.5, x: d.x * P.open }); });
    };
    const pick = k => { if (k === P.a) return; P.a = k; act(k); set.forEach((l, i) => { l._s = l._s || { x: 0 }; gsap.to(l._s, { x: 4 - i === k ? -gap : 0, duration: .6, ease: 'expo.out', overwrite: true, onUpdate: render }); }); };
    render();
    const ptl = gsap.timeline({ onUpdate() { const p = this.progress(); render(); pick(p < .22 || p > .9 ? -1 : Math.min(4, Math.floor((p - .22) / .136))); },
      scrollTrigger: tall ? { trigger: '#inside', start: 'top top', end: '+=240%', pin: true, scrub: .5 } : { trigger: '#vw', start: 'top 80%', end: 'bottom 30%', scrub: .5 } });
    ptl.to(P, { t: 1, duration: .16, ease: 'power2.inOut' }, 0).to(P, { open: 1, duration: .16, ease: 'power2.inOut' }, .05)
       .from('#dg circle', { scale: 0, transformOrigin: '50% 50%', duration: .12, stagger: { amount: .1, grid: [10, 13], from: 'center' } }, .36).from('#px rect', { scaleX: 0, transformOrigin: '0% 50%', duration: .08, stagger: .012 }, .52)
       .to(P, { open: 0, duration: .1, ease: 'power2.inOut' }, .9).to(P, { t: 0, duration: .1, ease: 'power2.inOut' }, .9);
    lyB.forEach((b, k) => b.onclick = () => { const s = ptl.scrollTrigger; goTo(s.start + (s.end - s.start) * (.22 + .136 * (k + .5))); });

    // headlines rise line by line from behind a mask
    $$('[data-t]').forEach(h => SplitText.create(h, { type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true, onSplit(s) {
      $$('.ln-mask', h).forEach(m => { m.style.paddingBottom = '.14em'; m.style.marginBottom = '-.14em'; });
      return gsap.from(s.lines, { yPercent: 115, rotation: 3, transformOrigin: '0 100%', duration: 1, stagger: .09, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 90%', once: true } }); } }));
    // these arrive tipped over and out of line, then straighten themselves up
    $$('[data-j]').forEach(h => { const s = new SplitText(h, { type: 'words,chars' });
      gsap.from(s.chars, { y: () => gsap.utils.random(-.42, .42) + 'em', x: () => gsap.utils.random(-.08, .08) + 'em', rotation: () => gsap.utils.random(-38, 38), scale: () => gsap.utils.random(.8, 1.15), duration: .95, delay: .15, stagger: { each: .022, from: 'random' }, ease: 'back.out(1.6)', scrollTrigger: { trigger: h, start: 'top 82%', once: true } }); });

    // project cards unfold from a wipe
    $$('.cd').forEach((c, i) => {
      gsap.fromTo(c, { clipPath: 'inset(18% 9% 18% 9% round 40px)', y: 70 }, { clipPath: 'inset(0% 0% 0% 0% round 14px)', y: 0, ease: 'none', scrollTrigger: { trigger: c, start: 'top 100%', end: 'top 55%', scrub: .3 } });
      $('.tg', c) && gsap.from($$('.tg', c), { scale: .8, opacity: 0, duration: .5, stagger: .12, delay: .2, ease: 'back.out(2.2)', scrollTrigger: { trigger: c, start: 'top 55%' } });
    });
    // thinking: panels swing in, the prototype wipes itself in, the award text flips up word by word
    $$('.pn').forEach((n, i) => gsap.from(n, { rotationY: i ? -28 : 28, rotationX: 8, y: 90, transformPerspective: 1300, transformOrigin: i ? '100% 50%' : '0% 50%', ease: 'none', scrollTrigger: { trigger: n, start: 'top 100%', end: 'top 48%', scrub: .4 } }));
    const cx = { v: 88 }; gsap.to(cx, { v: 34, duration: 1.8, ease: 'power3.inOut', onUpdate: () => cmpTouched || setX(cx.v), scrollTrigger: { trigger: cmp, start: 'top 55%', once: true } });
    gsap.from('#seal', { scale: .3, rotation: -200, opacity: 0, duration: 1.3, ease: 'back.out(1.5)', scrollTrigger: { trigger: '#seal', start: 'top 86%', once: true } });
    const aw = new SplitText('#awp', { type: 'words' }); gsap.from(aw.words, { rotationX: -95, y: 26, opacity: 0, transformOrigin: '50% 100%', ease: 'none', stagger: .08, duration: .5, scrollTrigger: { trigger: '#awp', start: 'top 88%', end: 'bottom 62%', scrub: .4 } });
    // skills rain down, then get swept into place
    ScrollTrigger.create({ trigger: '#gr', start: 'top 62%', once: true, onEnter: () => { if (!skAuto) return; skills.drop(true); const tidy = () => { if (skAuto && skills.on) { skAuto = false; skills.sort('x'); } }; gsap.delayedCall(wide ? 2.8 : 2.1, tidy);
      ScrollTrigger.create({ trigger: '#gr', start: 'top 5%', once: true, onEnter: tidy }); } }); // nobody should scroll past an unsorted list
    const q = { p: 0 }; drawQR(0);
    const solve = () => gsap.fromTo(q, { p: 0 }, { p: 1, duration: 2.2, ease: 'power2.inOut', overwrite: true, onUpdate: () => drawQR(q.p) });
    ScrollTrigger.create({ trigger: qc, start: 'top 75%', once: true, onEnter: solve }); qc.onclick = solve;
    const bars = $$('#eq i');
    const ev = gsap.timeline({ repeat: -1, repeatDelay: 1.4, yoyo: true, paused: true }).to(bars, { '--h': () => gsap.utils.random(.6, .74), duration: 1.3, stagger: .07, ease: 'back.out(1.6)' });
    const led = $('#led');
    const pay = () => { const last = led.lastElementChild, rows = [...led.children]; gsap.to(last, { opacity: 0, duration: .25, onComplete() { led.prepend(last);
      gsap.fromTo(rows.slice(0, -1), { y: -76 }, { y: 0, duration: .6, ease: 'expo.out' }); gsap.fromTo(last, { y: -90, scale: .92, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: .6, ease: 'back.out(1.5)' });
      gsap.fromTo($('b', last), { rotationY: 0 }, { rotationY: 720, duration: 1.1, ease: 'power3.out' }); } }); };
    let pt2 = null;
    ScrollTrigger.create({ trigger: '#bn', start: 'top bottom', end: 'bottom top', onToggle: s => { s.isActive ? ev.play() : ev.pause(); clearInterval(pt2); if (s.isActive) pt2 = setInterval(() => !document.hidden && pay(), 1900); } });

    // skills: direction and speed follow the scroll, rows lean into it
    const rows = $$('.rw').map((r, i) => { const t = gsap.fromTo(r, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, duration: 46 + i * 7, ease: 'none', repeat: -1 }); t.totalTime(t.duration() * 10); return t; });
    const skew = gsap.quickTo('#mq', 'skewX', { duration: .5, ease: 'power3' }); let back;
    ScrollTrigger.create({ trigger: '#skills', start: 'top bottom', end: 'bottom top', onToggle: s => rows.forEach(t => s.isActive ? t.play() : t.pause()),
      onUpdate: s => { const v = s.getVelocity(), k = clamp(-7, 7, v / 260); rows.forEach(t => gsap.to(t, { timeScale: (v < 0 ? -1 : 1) * (1 + Math.abs(k)), duration: .3, overwrite: true })); skew(clamp(-9, 9, -v / 260));
        clearTimeout(back); back = setTimeout(() => { skew(0); rows.forEach(t => gsap.to(t, { timeScale: v < 0 ? -1 : 1, duration: 1, overwrite: true })); }, 90); } });

    // contact: the yellow edge flattens, the letters stand up, the links draw in, and he walks on to say hi
    gsap.fromTo('.cv', { scaleY: 1 }, { scaleY: 0, ease: 'none', scrollTrigger: { trigger: '#contact', start: 'top bottom', end: 'top 45%', scrub: true } });
    gsap.from(bigCh, { yPercent: 60, scaleY: 0, transformOrigin: '50% 100%', duration: .9, stagger: .03, ease: 'back.out(1.7)', scrollTrigger: { trigger: '#big', start: 'top 74%', once: true } });
    gsap.from('.lr li', { clipPath: 'inset(0% 100% 0% 0%)', duration: .9, stagger: .1, ease: 'expo.inOut', scrollTrigger: { trigger: '.lr', start: 'top 88%', once: true } });
    gsap.set('#dBye', { x: () => $('#dBye').offsetWidth + 160 });
    ScrollTrigger.create({ trigger: '#big', start: 'top 62%', once: true, onEnter: () => { $('#dBye').classList.add('drawn'); bye.on = true; bye.svg.style.transform = 'scaleX(-1)'; bye.act('walk'); gsap.to('#dBye', { x: 0, duration: 1.9, ease: 'none', onComplete() { bye.svg.style.transform = ''; bye.act('wave', 3200).say('Say hi!', 3000); } }); } });

    return () => { clearInterval(pt2); gsap.set('#dBye', { clearProps: 'transform' }); root.classList.remove('pan', 'pin'); steps.forEach(s => s.removeAttribute('style')); cur = 0; };
  });

  // nav hides going down, returns going up
  let last = 0; lenis.on('scroll', ({ scroll }) => { if (Math.abs(scroll - last) < 6) return; $('#nav').classList.toggle('up', scroll > last && scroll > 500 && !document.body.classList.contains('open')); last = scroll; });

  if (fine) {
    // magnetic buttons
    $$('.mag').forEach(b => { const x = gsap.quickTo(b, 'x', { duration: .4, ease: 'power3' }), y = gsap.quickTo(b, 'y', { duration: .4, ease: 'power3' });
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .28); y((e.clientY - r.top - r.height / 2) * .35); });
      b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: .7, ease: 'elastic.out(1,.45)' })); });
    // cards tilt towards the pointer
    $$('.sc').forEach(c => { const card = c.parentElement, x = gsap.quickTo(c, 'rotationY', { duration: .6, ease: 'power3' }), y = gsap.quickTo(c, 'rotationX', { duration: .6, ease: 'power3' }); gsap.set(c, { transformPerspective: 900 });
      card.addEventListener('pointermove', e => { const r = card.getBoundingClientRect(); x(((e.clientX - r.left) / r.width - .5) * 16); y(((e.clientY - r.top) / r.height - .5) * -12); });
      card.addEventListener('pointerleave', () => { x(0); y(0); }); });
  }
  // spin the Pantheon stack by dragging; it springs back
  { const v = $('#vw'), o = $('#ob'); let s = null;
    v.addEventListener('pointerdown', e => { s = { x: e.clientX, y: e.clientY }; v.setPointerCapture(e.pointerId); });
    v.addEventListener('pointermove', e => { if (s) gsap.to(o, { rotationY: (e.clientX - s.x) * .3, rotationX: (s.y - e.clientY) * .2, duration: .3, overwrite: true }); });
    ['pointerup', 'pointercancel'].forEach(t => v.addEventListener(t, () => { if (s) { s = null; gsap.to(o, { rotationY: 0, rotationX: 0, duration: 1.2, ease: 'elastic.out(1,.5)', overwrite: true }); } })); }

  ScrollTrigger.refresh();
  if (location.hash) { const y = yOf(location.hash.slice(1)); if (y != null) setTimeout(() => { lenis.resize(); lenis.scrollTo(yOf(location.hash.slice(1)), { immediate: true, force: true }); }, 120); } // pinned sections changed the page height, so measure again first
});
}
