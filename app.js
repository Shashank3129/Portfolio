/* Portfolio motion. Plain script; needs gsap, ScrollTrigger, SplitText, MorphSVGPlugin, Matter, Lenis (vendor/).
   html.still   = no motion, everything laid out and readable
   html.pan     = experience slides sideways (wide screens)
   html.pin     = approach + Pantheon are pinned and scrubbed (screens tall enough) */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, still = root.classList.contains('still');
const clamp = gsap.utils.clamp, lerp = gsap.utils.interpolate;
gsap.registerPlugin(ScrollTrigger, SplitText, MorphSVGPlugin);
const narrowQ = matchMedia('(max-width:899px)'), narrow = () => narrowQ.matches; // phones and small tablets
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

// physics runs on real time, so a 120Hz phone doesn't play it at double speed
const clock = eng => { let a = 0, l = 0; return () => { const t = performance.now(); a = Math.min(a + Math.min(t - l, 50), 50); l = t; while (a >= 16) { Matter.Engine.update(eng, 1000 / 60); a -= 16.667; } }; };

/* ---------- content built from data ---------- */
// front = the mess, back = the result; colour = company
const CO = [['Whatfix', '--y'], ['HeyCoach', '--p'], ['JustDial', '--s'], ['Pazo', '--l']];
const NOTES = [
  [0, 'Nobody uses the new feature', '+15%', 'feature adoption', "Feature adoption across client workflows. Every rollout starts with its success metric."],
  [0, 'Rollouts take forever', '−20%', 'rollout effort', "Less implementation effort for client teams, thanks to clear specs and reusable configurations."],
  [0, 'Users give up halfway', '−12%', 'journey abandonment', "Journey abandonment, down 10 to 12% after session analysis showed where journeys broke."],
  [1, 'Will the roadmap slip again?', '95%', 'roadmap on schedule', "Of the roadmap shipped on schedule, even with the API work reordered."],
  [1, 'Why is it so slow?', '+20%', 'system efficiency', "System efficiency, by reprioritising the API integration work."],
  [1, 'Leads get lost', '+7%', 'sales productivity', "Sales productivity after I rebuilt the lead workflows. Conversion went up 3% too."],
  [2, 'Field team is stuck', '+10%', 'field efficiency', "Field team efficiency, with geo-fencing and self-signup built into their CRM."],
  [2, 'CRM data is wrong', '95%', 'data accuracy', "Data accuracy in the internal CRM the field team works in every day."],
  [2, 'Dev cycles drag on', '−20%', 'dev cycle time', "Dev cycle time, from a cleaner PRD process."],
  [3, 'Can we trust this sprint?', '95%', 'sprint success', "Sprint success rate on the attendance and workflow module."],
  [3, 'Attendance is a mess', '+10%', 'revenue lift', "Revenue lift from the attendance and workflow module."],
  [3, 'Big accounts might leave', 'Custom', 'client dashboards', "Reporting dashboards for our biggest accounts, to lower churn risk."],
];
const pile = $('#pile');
const notes = NOTES.map(([c, a, n, l, how], i) => {
  const el = document.createElement('div');
  el.className = 'note'; el.style.setProperty('--c', `var(${CO[c][1]})`); el.style.setProperty('--q', c); el.style.setProperty('--j', c * 3 + i % 3); el.tabIndex = 0; el.setAttribute('role', 'button'); el.setAttribute('aria-label', `${a} Now: ${n} ${l}, ${CO[c][0]}`);
  el.innerHTML = `<div><span class="a">${a}</span><span class="b"><b${n === 'Custom' ? ' style="font-size:calc(var(--n)*.2);line-height:1.4"' : ''}>${n}</b><em>${l}<strong>${CO[c][0]}</strong></em></span></div>`;
  pile.append(el);
  return { el, i, c, x: 0, y: 0, r: 0, ask: a, num: n, how };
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
$$('.rw').forEach(r => {
  const one = r.dataset.i.split('|').map(t => t.endsWith('*') ? `<span class="h">${t.slice(0, -1)}</span>` : `<span>${t}</span>`).join('');
  r.innerHTML = one + one.replace(/<span/g, '<span aria-hidden="true"').repeat(3); // each half is wider than any screen
});
const jobs = $$('.job');
$('#tabs').innerHTML = jobs.map(j => { const [a, , b] = $('.when', j).textContent.split(/[ ,]+/); return `<button type="button"><span>${$('h3', j).textContent}</span><small>${a} to ${b}</small></button>`; }).join('');

/* ---------- smooth scroll, nav, menu ---------- */
let lenis = null;
if (!still) {
  lenis = new Lenis({ lerp: .12 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
}
const goTo = y => lenis ? lenis.resize() || lenis.scrollTo(y, { duration: 1.3, easing: t => 1 - Math.pow(1 - t, 4) }) : scrollTo(0, y);
let panST = null;
const jobY = i => panST.start + panST.at[i] * (panST.end - panST.start);
const yOf = id => {
  const el = document.getElementById(id); if (!el) return null;
  const j = jobs.indexOf(el); if (j > -1 && panST) return jobY(j);
  const box = el.closest('.stick,.pin-spacer') || el;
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
  const nm = { experience: 'Experience', approach: 'Approach', inside: 'Pantheon', projects: 'Projects', thinking: 'Thinking', skills: 'Skills', contact: 'Contact' }[id] || '';
  const sn = $('#sn'), o = sn.lastElementChild; if (o.textContent !== nm) { const b = document.createElement('b'); b.textContent = nm; sn.append(b); if (still) o.remove(); else { gsap.from(b, { yPercent: 90, opacity: 0, duration: .45, ease: 'expo.out' }); gsap.to(o, { yPercent: -90, opacity: 0, duration: .3, onComplete: () => o.remove() }); } }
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
  // click: a reaction. drag: pick him up, he dangles, drops and gets dizzy
  let p = null; const svg = d.svg, x = () => +gsap.getProperty(el, 'x'), y = () => +gsap.getProperty(el, 'y');
  // the more you poke him, the more he feels about it; leave him alone for a bit and all is forgiven
  let pokes = 0, lastPoke = 0, rub = 0, rubT = 0;
  const MOOD = [['laugh', 'Hehe, that tickles!'], ['cheer'], ['flip', 'Watch this!'], ['shock', 'Oi!'], ['angry', 'Stop poking me!'], ['cry', 'So mean...'], ['love', 'Fine. I still like you.']];
  const flip = () => { gsap.timeline().to(el, { y: `-=${el.offsetHeight * (narrow() ? .28 : .5)}`, duration: .34, ease: 'power2.out' }).to(el, { y: 0, duration: .34, ease: 'power2.in' }); gsap.fromTo(svg, { rotation: 0 }, { rotation: 360 * d.dir, transformOrigin: '50% 55%', duration: .68, ease: 'power1.inOut', onComplete: () => { gsap.set(svg, { clearProps: 'rotate,rotation,transform' }); d.face(d.dir); d.act('proud', 1300); if (d.onland) d.onland(90); } }); };
  d.flip = flip;
  const poke = () => { const now = gsap.ticker.time; if (now - lastPoke > 7) pokes = 0; lastPoke = now; const [m, line] = MOOD[pokes++ % MOOD.length]; d.busy = now + 2.4;
    if (m === 'flip') { if (!gsap.isTweening(svg)) flip(); d.act('cheer', 700); } else d.act(m, 2300);
    d.say(line || (d.quip ? d.quip() : gsap.utils.random(o.lines || ['Hi!']))); if (d.onpoke && m === 'cheer') d.onpoke(); };
  svg.addEventListener('pointerdown', e => { p = { x: e.clientX, y: e.clientY, ex: x(), ey: y(), moved: false }; svg.setPointerCapture(e.pointerId); });
  svg.addEventListener('pointermove', e => {
    if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; if (!p.moved && (Math.hypot(dx, dy) < 7 || (e.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx)))) return; // a scroll that starts on him is still a scroll
    if (!p.moved) { p.moved = true; d.held = true; gsap.killTweensOf(el); el.style.zIndex = 45; d.act('hang').say(gsap.utils.random(['Whoa!', 'Put me down!', 'I can see my house!', 'I am flying!'])); }
    gsap.set(el, { x: p.ex + dx, y: p.ey + dy, rotation: clamp(-18, 18, (e.movementX || 0) * 1.4) }); if (d.ondrag) d.ondrag(e);
  });
  const drop = () => { if (!p) return; const m = p.moved; p = null; if (!m) return poke(); const h = Math.abs(y()); d.held = false; d.busy = gsap.ticker.time + 3; d.act('hang');
    gsap.to(el, { y: 0, rotation: 0, duration: clamp(.35, .9, h / 600), ease: 'bounce.out', onComplete: () => { el.style.zIndex = ''; d.act(h > 90 ? 'dizzy' : 'laugh', 1500).say(h > 90 ? 'Again!' : 'Hehe.'); if (d.onland) d.onland(h); if (!d.walk) gsap.to(el, { x: 0, duration: 1, delay: 1.6, ease: 'power1.inOut', onStart: () => d.act('walk', 1000) }); } }); };
  svg.addEventListener('pointerup', drop); svg.addEventListener('pointercancel', () => { if (p && !p.moved) p = null; else drop(); });
  svg.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !p && !(d.busy > gsap.ticker.time)) { d.busy = gsap.ticker.time + 1.1; d.act(gsap.utils.random(['wave', 'wink', 'shy']), 1000); } });
  svg.addEventListener('pointermove', e => { if (p || e.pointerType !== 'mouse') return; const t = gsap.ticker.time; if (t - rubT > .4) rub = 0; rubT = t; rub += Math.abs(e.movementX) + Math.abs(e.movementY); if (rub > 420) { rub = -600; d.busy = t + 2.6; d.act('love', 2500).say(gsap.utils.random(['Aww.', 'More, please.', 'Best day ever.'])); } }); // stroke him with the mouse
  return d;
};
let lastMove = 0; ['pointermove', 'pointerdown', 'scroll'].forEach(e => addEventListener(e, () => lastMove = performance.now(), { passive: true }));
/* a director picks what a character does next, from a list that depends on what is going on.
   lane() = how far he may walk, as offsets from where he stands in the layout */
function direct(d, { lane, scenes }) {
  if (still) return; let last = '';
  const walk = (x, act = 'walk') => { d.bub.classList.remove('up'); const from = +gsap.getProperty(d.el, 'x'), t = Math.abs(x - from) / ({ panic: 260, skate: 230, sneak: 55 }[act] || 95); if (t < .12) return 0; d.face(x < from ? -1 : 1).act(act); gsap.to(d.el, { x, duration: t, ease: 'none', overwrite: 'auto', onComplete: () => { if (!d.held) d.face(1).act(d.rest); } }); return t; };
  const loop = () => {
    const now = gsap.ticker.time; if (!d.on || d.held || d.busy > now) return void gsap.delayedCall(.5, loop);
    const L = lane ? lane() : [0, 0], X = +gsap.getProperty(d.el, 'x'); if (X < Math.min(...L) - 6 || X > Math.max(...L) + 6) { const t = walk(L[1]); d.busy = now + t; return void gsap.delayedCall(t + .2, loop); } // dropped somewhere odd: walk back
    const list = scenes(), pick = gsap.utils.random(list.filter(k => k[0] !== last).length ? list.filter(k => k[0] !== last) : list); last = pick[0];
    const t = pick[1]({ d, walk, lane: L }) || 2; d.busy = now + t; gsap.delayedCall(t + .15, loop);
  };
  gsap.delayedCall(1, loop); d.walk = walk;
}
const does = (act, t, line) => [act, ({ d }) => { d.act(act, t * 1000); if (line) d.say(Array.isArray(line) ? gsap.utils.random(line) : line, Math.min(2400, t * 1000)); return t; }];
const strolls = (act, line) => ['stroll' + (act || ''), ({ d, walk, lane }) => { const [a, b] = lane, far = +gsap.getProperty(d.el, 'x') > (a + b) / 2 ? a : b, t = walk(act === 'skate' ? far : gsap.utils.random(a, b), act); if (line && t > .6 && !narrow()) d.say(line, 1500); return t + .3; }];
// up and away, a loop in the air, and back down
const flies = (act, up, line) => [act, ({ d, lane }) => { const h = up(), x = +gsap.getProperty(d.el, 'x'), a = Math.min(...lane), b = Math.max(...lane);
  if (h < 40) { const to = x > (a + b) / 2 ? a : b, t = Math.max(1.4, Math.abs(to - x) / 130); d.face(to < x ? -1 : 1).act(act); gsap.timeline().to(d.el, { y: -h, duration: .5, ease: 'sine.out' }).to(d.el, { y: 0, duration: .45, ease: 'sine.in' }, t - .3); gsap.to(d.el, { x: to, duration: t, ease: 'sine.inOut', onComplete: () => { if (!d.held) d.face(1).act('proud', 1200).say(line, 1300); } }); return t + 1.6; } // low ceiling: glide across instead
  d.face(1).act(act); d.say(line, 1800); gsap.timeline().to(d.el, { y: -h, duration: 1.9, ease: 'sine.inOut' }).to(d.el, { y: -h * .8, duration: .8, ease: 'sine.inOut', yoyo: true, repeat: 1 }).to(d.el, { y: 0, duration: 1.5, ease: 'sine.in', onComplete: () => { if (!d.held) d.act('proud', 1200); if (d.onland) d.onland(70); } }); gsap.timeline().to(d.el, { x: clamp(Math.min(...lane), Math.max(...lane), x - 40), duration: 2.4, ease: 'sine.inOut' }).to(d.el, { x, duration: 2.4, ease: 'sine.inOut' }); return 6.2; }];
const flips = line => ['flip', ({ d }) => { d.act('cheer', 700).say(line, 1400); d.flip(); return 2.4; }];
/* a passing mouse shoves physics bodies along with it */
const shove = (bodies, p, v, R) => { const { Body, Sleeping } = Matter; bodies.forEach(b => { const dx = b.position.x - p.x, dy = b.position.y - p.y, l = Math.hypot(dx, dy); if (l > R) return; const k = 1 - l / R; Sleeping.set(b, false); Body.setVelocity(b, { x: clamp(-15, 15, b.velocity.x + v.x * .32 * k + dx / (l || 1) * 2.4 * k), y: clamp(-17, 15, b.velocity.y + v.y * .32 * k - 1.6 * k) }); Body.setAngularVelocity(b, clamp(-.22, .22, b.angularVelocity + v.x * .0035 * k)); }); };
// he notices you: scrolling fast past him, coming back to the tab, the time of day
if (!still) {
  let cool = 0; lenis.on('scroll', ({ velocity }) => { const now = gsap.ticker.time; if (Math.abs(velocity) < 85 || now < cool) return; for (const k in cast) { const d = cast[k]; if (!d.on || d.held || d.busy > now) continue; cool = now + 9; d.busy = now + 1.5; d.act(gsap.utils.random(['shock', 'hang', 'dizzy']), 1300).say(gsap.utils.random(['Too fast!', 'Wheee!', 'Slow down!']), 1300); break; } });
  let gone = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) return void (gone = Date.now()); if (Date.now() - gone < 15000) return; for (const k in cast) { const d = cast[k]; if (!d.on || d.held) continue; d.busy = gsap.ticker.time + 2.6; d.act('love', 2400).say('You came back!'); break; } });
}
const HELLO = (h => h < 5 ? 'Up late?' : h < 12 ? 'Good morning!' : h < 17 ? 'Good afternoon!' : 'Good evening!')(new Date().getHours());
doodle('dHero', { color: '#ffd84d' });
if (!still) addEventListener('pointermove', e => { for (const k in cast) { const d = cast[k]; if (!d.on) continue; const b = d.el.getBoundingClientRect(), x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height * .35, l = Math.hypot(x, y) || 1; d.look = [x / l, y / l]; } }, { passive: true });

/* ---------- mess engine: any set of elements can fall into a pile and sort itself back.
   Works on offsets from each element's natural place, so the layout itself never changes. ---------- */
function mess(box, els, o = {}) {
  const { Engine, Bodies, Body, Composite, Constraint, Sleeping } = Matter;
  const eng = Engine.create({ enableSleeping: true }), flat = () => o.flat && narrow(), it = els.map(el => ({ el, x: 0, y: 0, r: 0 }));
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
  const tick = clock(eng), step = () => { tick(); it.forEach(n => { const p = n.b.position; if (p.y > H + 300 || p.x < -300 || p.x > W + 300) Body.setPosition(n.b, { x: W / 2, y: -40 }); n.x = p.x - n.hx; n.y = p.y - n.hy; n.r = n.b.angle; put(n); }); };
  const run = v => { v = v && on && seen; if (v === live) return; live = v; v ? gsap.ticker.add(step) : gsap.ticker.remove(step); };
  const api = {
    get on() { return on; },
    drop(rain) {
      if (on) return; it.forEach(n => gsap.killTweensOf(n)); on = true; box.classList.add('ms-on'); measure();
      if (flat()) { // long phone lists: tip everything out of place, but never off the screen
        it.forEach(n => gsap.to(n, { x: clamp(-n.hx + n.w * .46, W - n.hx - n.w * .46, gsap.utils.random(-70, 70)), y: gsap.utils.random(-30, 30), r: gsap.utils.random(-.42, .42), duration: .8, delay: Math.random() * .12, ease: 'back.out(1.6)', overwrite: true, onUpdate: () => put(n) })); return void (o.change && o.change(true)); }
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
  it.forEach(n => n.el.addEventListener('pointerdown', e => { if (!on || !n.b || flat()) return; const p = at(e); o.touch && o.touch(); Sleeping.set(n.b, false); grab = Constraint.create({ pointA: p, bodyB: n.b, pointB: { x: p.x - n.b.position.x, y: p.y - n.b.position.y }, stiffness: .16, damping: .12, length: 0 }); Composite.add(eng.world, grab); n.el.setPointerCapture(e.pointerId); }));
  box.addEventListener('pointermove', e => { if (grab) { grab.pointA = at(e); Sleeping.set(grab.bodyB, false); } else if (on && !flat() && e.pointerType === 'mouse') shove(it.map(n => n.b), at(e), { x: e.movementX, y: e.movementY }, o.reach || 90); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => box.addEventListener(t, end));
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(seen); }).observe(box);
  let bw = 0, t; new ResizeObserver(() => { const w = box.clientWidth; if (w === bw) return; bw = w; clearTimeout(t); t = setTimeout(() => { if (!on) return; if (!it[0].b || flat()) return api.sort(); const old = it.map(n => ({ x: n.hx + n.x, y: n.hy + n.y, r: n.r })), ow = W; measure(); build(n => { const p = old[it.indexOf(n)]; return { x: clamp(n.w / 2, Math.max(n.w / 2, W - n.w / 2), p.x / ow * W), y: Math.min(p.y, H - n.h), r: p.r }; }); step(); }, 140); }).observe(box);
  return api;
}
const flag = (b, on) => { b.setAttribute('aria-pressed', on); $('span', b).textContent = on ? 'Sort it' : 'Mess it up'; };

/* ---------- an opened note: the problem, the result and how ---------- */
function noteCard(elOf, onOpen, onClose) {
  const dl = document.createElement('dialog'), ARR = 'M224.49,136.49l-72,72a12,12,0,0,1-17-17L187,140H40a12,12,0,0,1,0-24H187L135.51,64.48a12,12,0,0,1,17-17l72,72A12,12,0,0,1,224.49,136.49Z', ar = `<svg class="ic" viewBox="0 0 256 256" aria-hidden="true"><path d="${ARR}"/></svg>`;
  dl.className = 'pk'; dl.innerHTML = `<div class="pc"><header><span></span><button type="button" aria-label="Close"></button></header><p class="pb1"><span></span></p><p class="big"></p><p class="how"></p><footer><a></a><button type="button" aria-label="Previous note">${ar}</button><button type="button" aria-label="Next note">${ar}</button></footer></div>`; document.body.append(dl);
  const pc = $('.pc', dl), [bx, bp, bn] = $$('button', dl), big = $('.big', dl), link = $('footer a', dl); let k = 0, shut = true;
  const fill = () => { const [c, ask, num, , how] = NOTES[k]; pc.style.setProperty('--c', `var(${CO[c][1]})`); $('header span', dl).textContent = CO[c][0]; $('.pb1 span', dl).textContent = ask; big.textContent = num; big.classList.toggle('w', num === 'Custom'); $('.how', dl).textContent = how; link.textContent = `See ${CO[c][0]}`; link.href = '#job-' + CO[c][0].toLowerCase(); dl.setAttribute('aria-label', `${ask} ${num}. ${how}`); };
  const play = d => { if (still) return; const num = NOTES[k][2], m = num.match(/^(\D*)(\d+)(.*)$/); // strike the problem out, count the result up
    gsap.fromTo(pc, { '--sk': '0%' }, { '--sk': '100%', duration: .5, delay: d, ease: 'power2.inOut', overwrite: 'auto' });
    if (m) { const o = { v: 0 }; big.textContent = m[1] + 0 + m[3]; gsap.to(o, { v: +m[2], duration: .9, delay: d + .15, ease: 'power3.out', onUpdate: () => { if (NOTES[k][2] === num) big.textContent = m[1] + Math.round(o.v) + m[3]; } }); }
    gsap.fromTo([big, $('.how', dl)], { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: .55, delay: d + .1, stagger: .08, ease: 'expo.out', overwrite: 'auto' }); };
  const from = () => { const a = elOf(k).getBoundingClientRect(), b = dl.getBoundingClientRect(); return { x: a.left + a.width / 2 - b.left - b.width / 2, y: a.top + a.height / 2 - b.top - b.height / 2, scaleX: a.width / b.width, scaleY: a.height / b.height }; };
  const open = i => { if (!shut) return; shut = false; k = i; onOpen(); fill(); dl.showModal(); bx.focus({ preventScroll: true }); if (still) return; lenis.stop(); dl.style.setProperty('--bd', 0); requestAnimationFrame(() => dl.style.setProperty('--bd', 1)); elOf(k).style.opacity = 0;
    gsap.fromTo(pc, { ...from(), rotationY: 180, rotation: gsap.utils.random(-8, 8) }, { x: 0, y: 0, scaleX: 1, scaleY: 1, rotationY: 0, rotation: 0, duration: .75, ease: 'back.out(1.15)', overwrite: true }); play(.3); };
  const close = go => { if (shut) return; shut = true; const done = () => { dl.close(); notesBack(); if (!go) onClose(); gsap.set(pc, { clearProps: 'transform' }); if (lenis) lenis.start(); if (go) { const y = yOf(go); if (y != null) goTo(y); } }; if (still) return done(); dl.style.setProperty('--bd', 0); gsap.to(pc, { ...from(), rotationY: -180, duration: .42, ease: 'power3.in', overwrite: true, onComplete: done }); };
  const notesBack = () => NOTES.forEach((_, i) => elOf(i).style.opacity = '');
  const turn = d => { if (shut) return; const go = () => { elOf(k).style.opacity = ''; k = (k + d + NOTES.length) % NOTES.length; if (!still) elOf(k).style.opacity = 0; fill(); }; if (still) return go();
    gsap.timeline({ overwrite: true }).to(pc, { rotationY: -88 * d, x: -30 * d, duration: .2, ease: 'power2.in', overwrite: true, onComplete() { go(); play(.1); } }).fromTo(pc, { rotationY: 88 * d, x: 30 * d }, { rotationY: 0, x: 0, duration: .5, ease: 'back.out(1.5)', immediateRender: false }); };
  bx.onclick = () => close(); bp.onclick = () => turn(-1); bn.onclick = () => turn(1); link.onclick = e => { e.preventDefault(); e.stopPropagation(); close(link.hash.slice(1)); };
  dl.addEventListener('cancel', e => { e.preventDefault(); close(); }); dl.addEventListener('keydown', e => { if (e.key === 'ArrowRight') turn(1); if (e.key === 'ArrowLeft') turn(-1); });
  // tap outside closes, a sideways swipe turns to the next note, the page behind stays put
  let s = null; dl.addEventListener('pointerdown', e => { s = { x: e.clientX, y: e.clientY, out: e.target === dl }; });
  dl.addEventListener('pointerup', e => { if (!s) return; const dx = e.clientX - s.x, dy = e.clientY - s.y; if (s.out && Math.hypot(dx, dy) < 10) close(); else if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.4) turn(dx < 0 ? 1 : -1); s = null; });
  dl.addEventListener('touchmove', e => { if (pc.scrollHeight <= pc.clientHeight + 1) e.preventDefault(); }, { passive: false }); dl.addEventListener('wheel', e => { if (pc.scrollHeight <= pc.clientHeight + 1) e.preventDefault(); }, { passive: false });
  return open;
}

/* ---------- hero: a pile of problems that sorts into results ---------- */
{
  const { Engine, Bodies, Body, Composite, Constraint, Sleeping } = Matter;
  const eng = Engine.create({ enableSleeping: true }); eng.gravity.y = 1.15;
  let sorted1 = false, W = 0, H = 0, N = 140, mode = 'mess', walls = [], running = false, grab = null, touched = false;
  const label = $('#sort span');
  const put = n => { n.el.style.transform = `translate3d(${n.x - N / 2}px,${n.y - N / 2}px,0) rotate(${n.r}rad)`; };
  const slot = n => {
    const cols = W >= 560 ? 4 : 3, g = Math.max(8, N * .07), row = n.i % 3;
    const cx = cols === 4 ? n.c : row, cy = cols === 4 ? row : n.c, rows = cols === 4 ? 3 : 4;
    const w = cols * N + (cols - 1) * g, h = rows * N + (rows - 1) * g;
    return { x: (cols === 4 ? W - w - pad() : (W - w) / 2) + N / 2 + cx * (N + g), y: H - h - (narrow() ? 54 : Math.max(14, (H - 84 - h) / 2)) + N / 2 + cy * (N + g), r: 0 };
  };
  const pad = () => parseFloat(getComputedStyle($('#hero')).paddingRight) * (innerWidth < 900 ? 1 : 0);
  function size() {
    W = pile.clientWidth; H = pile.clientHeight;
    const wide = W >= 560, p = pad();
    N = Math.floor(wide ? Math.min((W - p * 2) / 4.22, (H - (narrow() ? 142 : 106)) / 3.17, 190) : Math.min((W - 36) / 3.15, (H - 142) / 4.24));
    pile.style.setProperty('--n', N + 'px');
    Composite.remove(eng.world, walls);
    const o = { isStatic: true, friction: .8 };
    walls = [Bodies.rectangle(W / 2, H + 100 - (narrow() ? 50 : 0), W * 3, 200, o), Bodies.rectangle(-100, H / 2 - 900, 200, H + 2600, o), Bodies.rectangle(W + 100, H / 2 - 900, 200, H + 2600, o)]; if (narrow()) walls.push(Bodies.rectangle(W / 2, -160, W * 3, 200, o)); // a ceiling keeps notes off the headline
    Composite.add(eng.world, walls);
    notes.forEach(n => {
      const old = n.b; if (old) Composite.remove(eng.world, old);
      n.b = Bodies.rectangle(n.x, n.y, N * .97, N * .97, { restitution: .18, friction: .55, frictionAir: .012, density: .0012, chamfer: { radius: 4 }, angle: n.r });
    });
  }
  const tick = clock(eng), step = () => {
    tick();
    notes.forEach(n => { n.x = n.b.position.x; n.y = n.b.position.y; n.r = n.b.angle; if (n.x < -N || n.x > W + N || n.y > H + N) Body.setPosition(n.b, { x: W / 2, y: -N }); put(n); });
  };
  const run = on => { if (on === running || still) return; running = on; on ? gsap.ticker.add(step) : gsap.ticker.remove(step); };
  const drop = () => {
    mode = 'mess'; pile.classList.remove('sorted', 'shine'); label.textContent = 'Sort the mess';
    notes.forEach(n => { gsap.killTweensOf(n); n.el.classList.remove('f'); Body.setPosition(n.b, { x: n.x, y: n.y }); Body.setAngle(n.b, n.r); Sleeping.set(n.b, false);
      Body.setVelocity(n.b, { x: gsap.utils.random(-9, 9), y: narrow() ? gsap.utils.random(-9, -2) : gsap.utils.random(-15, -5) }); Body.setAngularVelocity(n.b, gsap.utils.random(-.16, .16)); });
    Composite.remove(eng.world, notes.map(n => n.b)); Composite.add(eng.world, notes.map(n => n.b)); run(true); idle = gsap.ticker.time; cast.dHero.busy = gsap.ticker.time + 2.2; cast.dHero.act('duck', 1500).say('Not again!'); gsap.delayedCall(1.55, () => mode === 'mess' && !cast.dHero.held && cast.dHero.act(gsap.utils.random(['cry', 'angry', 'shock']), 1500));
  };
  const sort = (now) => {
    mode = 'sorted'; sorted1 = true; run(false); pile.classList.add('sorted'); label.textContent = 'Mess it up again';
    Composite.remove(eng.world, notes.map(n => n.b));
    notes.forEach(n => {
      n.r = Math.atan2(Math.sin(n.r), Math.cos(n.r)); const t = slot(n), k = n.c * .07 + (n.i % 3) * .045;
      if (now) { Object.assign(n, t); put(n); n.el.classList.add('f', 'go'); return; }
      // lift, travel on a curve, settle
      gsap.killTweensOf(n); n.el.style.zIndex = 5; gsap.to(n, { x: t.x, duration: .8, delay: k, ease: 'power3.inOut', onUpdate: () => put(n), onComplete: () => n.el.style.zIndex = '' }); gsap.to(n, { y: t.y, duration: .8, delay: k, ease: 'back.inOut(1.25)' }); gsap.to(n, { r: 0, duration: .75, delay: k, ease: 'back.out(1.8)' });
      n.el.firstChild.animate([{ scale: 1 }, { scale: 1.13, offset: .45 }, { scale: 1 }], { duration: 850, delay: k * 1000, easing: 'ease-in-out' });
      gsap.delayedCall(k + .22, () => mode === 'sorted' && n.el.classList.add('f'));
    });
    notes.forEach(n => clearTimeout(n.back));
    if (!now) { gsap.delayedCall(1.25, () => mode === 'sorted' && pile.classList.add('shine')); cast.dHero.busy = gsap.ticker.time + 1.8; cast.dHero.act('cheer', 1700).say('Sorted!'); gsap.delayedCall(1.75, () => { const h = cast.dHero; if (mode === 'sorted' && !h.held) { h.busy = gsap.ticker.time + 2; h.act(gsap.utils.random(['cool', 'proud', 'wink']), 1900); } }); }
  };
  $('#sort').onclick = () => {
    touched = true;
    if (still) { const f = notes[0].el.classList.contains('f'); notes.forEach(n => n.el.classList.toggle('f', !f)); label.textContent = f ? 'Show the results' : 'Show the problems'; return; }
    mode === 'mess' ? sort() : drop();
  };

  // In the mess: a passing mouse shoves notes, or grab one and throw it.
  // Sorted: hover (or tap) a note to flip it and see the problem behind the result; pull one and it springs home.
  const at = e => { const b = pile.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  const busy = () => { touched = true; idle = gsap.ticker.time; }; let idle = 0, tug = null;
  const peek = (n, ms = 1500) => { if (mode !== 'sorted') return; n.el.classList.remove('f'); clearTimeout(n.back); n.back = setTimeout(() => mode === 'sorted' && n.el.classList.add('f'), ms); };
  const openNote = noteCard(k => notes[k].el, () => { touched = true; idle = gsap.ticker.time; }, () => { const d = cast.dHero; if (!d.held && !still) { d.busy = gsap.ticker.time + 2; d.act(gsap.utils.random(['proud', 'wink', 'love', 'cool']), 1900).say(gsap.utils.random(['Nice, right?', 'That was me.', 'Try another!']), 1700); } });
  const home = n => gsap.to(n, { ...slot(n), duration: .9, ease: 'elastic.out(1,.55)', overwrite: true, onUpdate: () => put(n), onComplete: () => n.el.style.zIndex = '' });
  let press = null;
  const take = (n, e) => {
    if (still || !n.b) return; busy(); const p = at(e); n.el.setPointerCapture(e.pointerId);
    if (mode === 'sorted') { tug = { n, x: p.x - n.x, y: p.y - n.y, sx: p.x, sy: p.y }; n.el.style.zIndex = 12; gsap.killTweensOf(n); return; }
    Sleeping.set(n.b, false); grab = Constraint.create({ pointA: p, bodyB: n.b, pointB: { x: p.x - n.b.position.x, y: p.y - n.b.position.y }, stiffness: .16, damping: .12, length: 0 });
    Composite.add(eng.world, grab); run(true);
  };
  notes.forEach(n => {
    n.el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openNote(n.i); } });
    // a finger landing on a note is usually the start of a scroll, so touch only grabs once it moves sideways
    n.el.addEventListener('pointerdown', e => { press = { n, x: e.clientX, y: e.clientY }; if (e.pointerType !== 'touch') take(n, e); });
    n.el.addEventListener('pointermove', e => { if (press && press.n === n && !grab && !tug && e.pointerType === 'touch' && Math.abs(e.clientX - press.x) > 9) take(n, e); });
    if (!still) { n.el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && mode === 'sorted' && !tug) { clearTimeout(n.back); n.el.classList.remove('f'); idle = gsap.ticker.time; } });
      n.el.addEventListener('pointerleave', () => { if (mode === 'sorted') peek(n, 350); }); }
  });
  // a press that never travels is a tap: open the note
  pile.addEventListener('pointerup', e => { const q = press; press = null; if (q && Math.hypot(e.clientX - q.x, e.clientY - q.y) < 8) openNote(q.n.i); });
  const end = e => { if (grab) { Composite.remove(eng.world, grab); grab = null; } if (tug) { const { n } = tug; tug = null; if (mode === 'sorted') home(n); } };
  pile.addEventListener('pointermove', e => {
    const p = at(e);
    if (grab) { grab.pointA = { x: p.x, y: p.y }; Sleeping.set(grab.bodyB, false); }
    else if (tug) { const n = tug.n; n.x = p.x - tug.x; n.y = p.y - tug.y; n.r = clamp(-.3, .3, (p.x - tug.sx) * .002); put(n); }
    else if (mode === 'mess' && !still && e.pointerType === 'mouse') { idle = gsap.ticker.time; shove(notes.map(n => n.b), p, { x: e.movementX, y: e.movementY }, N * 1.05); }
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => pile.addEventListener(t, end));

  // the character's life in the hero
  if (!still) {
    const d = cast.dHero, touch = !fine;
    // a stomp: everything jumps in a wave away from him
    const stomp = () => { gsap.timeline().to(d.el, { y: -d.el.offsetHeight * .3, duration: .28, ease: 'power2.out' }).to(d.el, { y: 0, duration: .22, ease: 'power2.in', onComplete: thud }); d.act('cheer', 900); return 1.8; };
    const thud = () => { if (mode === 'sorted') notes.forEach(n => { if (tug && tug.n === n) return; const s = slot(n); gsap.timeline({ delay: n.c * .07 + (n.i % 3) * .05, onUpdate: () => put(n) }).to(n, { y: s.y - N * .16, r: (n.i % 2 ? 1 : -1) * .06, duration: .16, ease: 'power2.out' }).to(n, { y: s.y, r: 0, duration: .5, ease: 'bounce.out' }); });
      else notes.forEach(n => { Sleeping.set(n.b, false); Body.setVelocity(n.b, { x: gsap.utils.random(-3, 3), y: gsap.utils.random(-11, -5) * (narrow() ? .7 : 1) }); }); };
    const kick = ({ walk, lane }) => { const t = walk(lane[1]); gsap.delayedCall(t + .1, () => { if (mode !== 'mess' || d.held) return; d.face(1).act('kick', 620).say(gsap.utils.random(['Hup!', 'Off you go!', 'Take that!']), 1100);
        const near = notes.slice().sort((a, b) => a.x - b.x).slice(0, 4); gsap.delayedCall(.16, () => near.forEach((n, i) => { Sleeping.set(n.b, false); Body.setVelocity(n.b, { x: gsap.utils.random(5, 11), y: gsap.utils.random(-17, -9) }); Body.setAngularVelocity(n.b, gsap.utils.random(-.2, .2)); })); }); return t + 1.4; };
    const showOne = ({ walk, lane }) => { const t = walk(lane[1]); gsap.delayedCall(t + .1, () => { if (mode !== 'sorted') return; d.act('point', 2000).say(touch ? 'Tap a note!' : 'Hover a note!', 2000); peek(gsap.utils.random(notes), 1700); }); return t + 2.3; };
    d.quip = () => gsap.utils.random(mode === 'mess' ? ['What a mess!', 'Shake them up!', touch ? 'Flick a note!' : 'Swipe through them!'] : ["Hi, I'm Shashank!", 'Nice and tidy.', touch ? 'Tap a note!' : 'Hover a note!']);
    d.onpoke = stomp; d.onland = h => h > 60 && thud();
    d.ondrag = e => { if (mode === 'mess') shove(notes.map(n => n.b), at(e), { x: e.movementX * 1.6, y: e.movementY * 1.6 }, N * 1.2); };
    // his bubble opens to the left when there is free floor there, so it never sits on the notes
    const say = d.say.bind(d), txt = $('.hc p'); d.say = (t, ms) => { if (!narrow()) { const a = document.createRange(); a.selectNodeContents(txt); const T = a.getBoundingClientRect().right, me = d.el.getBoundingClientRect(), gap = pile.getBoundingClientRect().left + Math.min(...notes.map(n => slot(n).x)) - N / 2 - T, bl = me.left + me.width * .38 - T > 225; d.el.classList.toggle('bl', bl); d.el.classList.toggle('tp', !bl && gap < 330); d.el.style.setProperty('--bw', Math.max(88, gap - 6) + 'px'); d.el.style.setProperty('--bx', (T + gap / 2 - me.left) + 'px'); } else { d.el.classList.remove('tp'); const b = d.el.getBoundingClientRect(); d.el.classList.toggle('bl', b.left + b.width / 2 > innerWidth / 2); } return say(t, ms); };
    direct(d, {
      lane: () => { const w = d.el.offsetWidth, b = pile.getBoundingClientRect(); // free floor beside the notes
        if (narrow()) return [Math.min(0, pad() - d.el.offsetLeft), 0];
        const a = document.createRange(); a.selectNodeContents(txt); const lo = Math.max($('.hc .act').lastElementChild.getBoundingClientRect().right, a.getBoundingClientRect().right) + 8 - w * .2 - b.left, hi = mode === 'sorted' ? Math.min(...notes.map(n => slot(n).x)) - N / 2 - w * .86 : -w * .8; return [Math.min(lo, hi), hi]; },
      scenes: () => {
        const quiet = performance.now() - lastMove > 25000;
        if (mode === 'mess') { if (sorted1 && gsap.ticker.time - idle > 11) { d.say('Fine, I will do it.'); d.act('stretch', 1200); gsap.delayedCall(1.3, () => mode === 'mess' && sort()); return [['self', () => 3]]; }
          return [['kick', kick], ['kick2', kick], strolls('panic', 'Aaaah!'), strolls('sneak', 'Shh.'), does('worry', 2, 'Where do I start?'), does('angry', 2, 'Who did this?'), does('inspect', 3, 'Interesting...'), does('think', 2.4), does('confused', 2.2, 'What even is this?'), ['stomp', stomp]]; }
        const up = () => narrow() ? 8 : Math.min(230, innerHeight * .28);
        return quiet ? [does('sleep', 7), does('bored', 3.6), does('zen', 6, 'Om.')] : [strolls(), strolls(), ['show', showOne], ['stomp', stomp], strolls('skate', 'Coming through!'), ...(narrow() ? [] : [flies('balloon', up, 'Wheee!')]), flies('hero', up, 'To the roadmap!'), flips('Watch this!'),
          does('juggle', 3.6, 'Look, no hands! Wait.'), does('coffee', 4.5, ['Coffee break.', 'Chai time.']), does('dance', 3, 'All sorted!'), does('music', 4.2), does('plane', 5.2, 'Fly!'), does('rope', 3.6, 'Cardio!'), does('lift', 5, 'One more rep.'), does('handstand', 3, 'Ta-da!'), does('zen', 5, 'Om.'), does('laptop', 5, ['Shipping...', 'One more prompt.']), does('selfie', 3.4, 'Say cheese!'), does('write', 3.6, 'Noted.'), does('love', 2.8, 'I love a tidy board.'), does('cool', 3), does('wink', 1.8), does('shy', 2.4, 'Hi, you.'), does('proud', 2.4), does('idea', 2.4, 'Got it!'), does('sit', 3.4), does('stretch', 2.6), does('look', 2)];
      },
    });
  }

  size();
  if (still) { sort(true); label.textContent = 'Show the problems'; }
  else {
    // the mess first, then one automatic sort so nobody misses the point
    const order = gsap.utils.shuffle(notes.slice());
    if (narrow()) { // phones: already scattered inside their own area, popping in one by one
      const cols = W >= 560 ? 4 : 3, rows = 12 / cols, top = Math.max(60, H - 54 - N * rows * 1.07), room = H - 54 - top;
      order.forEach((n, k) => { n.x = clamp(N * .58, W - N * .58, W * ((k % cols) + .5) / cols + gsap.utils.random(-.26, .26) * N); n.y = clamp(top + N * .5, H - 54 - N * .5, top + room * (Math.floor(k / cols) + .5) / rows + gsap.utils.random(-.2, .2) * N); n.r = gsap.utils.random(-.42, .42);
        Body.setPosition(n.b, n); Body.setAngle(n.b, n.r); put(n); n.el.classList.add('go'); n.el.firstChild.animate([{ scale: .2, opacity: 0 }, { scale: 1.12, opacity: 1, offset: .65 }, { scale: 1, opacity: 1 }], { duration: 520, delay: 350 + k * 55, fill: 'backwards', easing: 'cubic-bezier(.16,1,.3,1)' }); });
      Composite.add(eng.world, notes.map(n => n.b));
    } else {
      order.forEach((n, k) => { n.x = W * (.14 + .72 * ((k * .37) % 1)); n.y = -N - k * N * .62; n.r = gsap.utils.random(-.7, .7); Body.setPosition(n.b, n); Body.setAngle(n.b, n.r); n.el.classList.add('go'); });
      Composite.add(eng.world, notes.map(n => n.b)); run(true);
    }
    cast.dHero.busy = gsap.ticker.time + 4.5; gsap.delayedCall(.9, () => cast.dHero.act('wave', 1500).say(HELLO, 1500)); gsap.delayedCall(2.5, () => mode === 'mess' && (narrow() ? cast.dHero.act('shock', 1500) : cast.dHero.act('umbrella', 2300).say('It is raining problems!', 1900)));
    // sort once enough of the pile has been on screen for a moment; if it is scrolled past, it is sorted by the time you are back
    let wait = null; const seen = new IntersectionObserver(([e]) => { if (mode !== 'mess' || touched) return seen.disconnect();
      if (e.intersectionRatio > .3) wait = wait || gsap.delayedCall(narrow() ? 2.6 : 4.6, () => { if (!touched && mode === 'mess') sort(); seen.disconnect(); }); else if (wait && !e.isIntersecting) { wait.kill(); sort(true); seen.disconnect(); } }, { threshold: [0, .32] }); seen.observe(pile);
    ScrollTrigger.create({ trigger: pile, start: 'top bottom', end: 'bottom top', onToggle: s => mode === 'mess' && (touched || !narrow()) && run(s.isActive) });
  }
  let w0 = innerWidth, t;
  new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => {
    if (pile.clientWidth === W && pile.clientHeight === H) return;
    const was = mode; size(); w0 = innerWidth;
    if (was === 'sorted') notes.forEach(n => { gsap.killTweensOf(n); Object.assign(n, slot(n)); put(n); n.el.classList.add('f'); });
    else if (!touched && narrow()) sort(true); else { notes.forEach(n => { n.x = clamp(N, W - N, n.x); n.y = Math.min(n.y, H - N); Body.setPosition(n.b, n); }); Composite.add(eng.world, notes.map(n => n.b)); run(true); }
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

/* ---------- project scenes: each card plays its app in miniature ---------- */
const fit = new ResizeObserver(es => es.forEach(e => e.target.style.setProperty('--k', Math.min(e.contentRect.width / 476, e.contentRect.height / 316, 1.35))));
$$('.sc').forEach(c => fit.observe(c));
doodle('dEval', { color: '#ffd84d', lines: ['Next!', 'I am very fair.', 'Hmm. 9 out of 10.'] }); cast.dEval.rest = 'inspect'; cast.dEval.name = 'inspect';
if (!still) {
  // play only while visible; a click restarts the scene with the next example
  const scene = (el, make) => {
    let i = 0, tl = null, seen = false; const next = () => { tl = make(i++).eventCallback('onComplete', next); if (!seen) tl.pause(); };
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !tl) next(); else if (tl) seen ? tl.play() : tl.pause(); }, { threshold: .35 }).observe(el);
    el.addEventListener('click', e => { if (e.target.closest('.doodle') || !tl) return; tl.kill(); next(); });
  };
  const count = (tl, el, from, to, dur, at, fmt = v => Math.round(v)) => { const o = { v: from }; tl.to(o, { v: to, duration: dur, ease: 'power2.out', onUpdate: () => el.textContent = fmt(o.v) }, at); };

  // Resume Intelligence: scan both, one model is busy, the next connects the matches and scores them
  { const z = $('#rz'), q = (s, a = z) => $$(s, a), ring = $('.rg circle', z), num = $('.rg b', z), md = $('.md', z), C = 2 * Math.PI * 58; ring.style.strokeDasharray = C + ' 999';
    scene(z, i => { const sc = [86, 72, 91][i % 3], t = gsap.timeline();
      const say = (txt, c) => () => { $('span', md).textContent = txt; $('i', md).style.background = c; };
      t.set(ring, { strokeDashoffset: C + 9 }).call(() => num.textContent = 0).set(q('.dc i.k'), { '--f': 0 }).set(q('.ln path'), { strokeDasharray: 80, strokeDashoffset: 80 }).set(q('.cs span'), { scale: 0 }).call(say('Llama is reading', '#1f9d55'))
        .fromTo('.rz .d1', { x: -190, rotation: -30 }, { x: 0, rotation: 0, duration: .8, ease: 'back.out(1.4)' }, 0).fromTo('.rz .d2', { x: 190, rotation: 30 }, { x: 0, rotation: 0, duration: .8, ease: 'back.out(1.4)' }, .12).fromTo('.rz .rg', { scale: .7 }, { scale: 1, duration: .6, ease: 'back.out(2)' }, .3)
        .fromTo(q('.dc u'), { y: 0, opacity: 1 }, { y: 140, duration: 1.5, ease: 'sine.inOut' }, .9).to(q('.dc u'), { opacity: 0, duration: .15 }, 2.35)
        .call(say('Llama is busy', '#c4260b'), null, 1.5).to(md, { x: 7, duration: .07, repeat: 7, yoyo: true, ease: 'none' }, 1.5).set(md, { x: 0 }).fromTo(md, { scale: .86 }, { scale: 1, duration: .5, ease: 'back.out(3)' }, 2.4).call(say('Mistral is on it', '#1f9d55'), null, 2.4)
        .to(q('.dc i.k'), { '--f': 1, duration: .45, stagger: .11, ease: 'power2.out' }, 2.5).to(q('.ln path'), { strokeDashoffset: 0, duration: .5, stagger: .09, ease: 'power2.inOut' }, 3.1)
        .to(ring, { strokeDashoffset: C * (1 - sc / 100), duration: 1.4, ease: 'power2.out' }, 3.5);
      count(t, num, 0, sc, 1.4, 3.5);
      t.to('.rz .rg', { scale: 1.09, duration: .16, yoyo: true, repeat: 1 }, 4.85).to(q('.cs span'), { scale: 1, duration: .5, stagger: .09, ease: 'back.out(2.4)' }, 4.5)
        .to(q('.cs span:first-child'), { rotation: 4, duration: .09, yoyo: true, repeat: 5 }, 5.6).to({}, { duration: 1.9 }).to('.rz .d1', { x: -190, rotation: -20, duration: .5, ease: 'power2.in' }, '>').to('.rz .d2', { x: 190, rotation: 20, duration: .5, ease: 'power2.in' }, '<').to(q('.cs span'), { scale: 0, duration: .25, stagger: .03 }, '<');
      return t; }); }

  // DineFlow: scan, the ticket prints, the kitchen ticks it off, the bell rings, served
  { const z = $('#df'), q = s => $$(s, z), st = q('.pg span');
    const step = k => () => st.forEach((e, i) => { e.classList.toggle('on', i <= k); e.classList.toggle('cur', i === k); });
    const T = [['Table 7', '#042', 'Paneer tikka ×2', 'Garlic naan ×3', 'Masala soda ×2'], ['Table 3', '#043', 'Masala dosa ×2', 'Filter coffee ×2', 'Gulab jamun ×4'], ['Table 11', '#044', 'Veg biryani ×1', 'Raita ×1', 'Mango lassi ×2']];
    scene(z, i => { const o = T[i % 3], t = gsap.timeline(), ps = q('.tk p');
      t.call(() => { q('.tk h4 span').forEach((e, k) => e.textContent = o[k]); ps.forEach((p, k) => p.firstChild.textContent = o[k + 2] + ' '); step(0)(); })
        .set('.df .tk', { yPercent: -108, x: 0, rotation: 0, opacity: 1 }).set(q('.tk svg'), { '--on': 0 }).set('.df .tk em', { opacity: 0 }).set('.pg b', { '--p': .04 }).set('.bl2', { scale: 0 })
        .fromTo('.df .sl', { y: 0, opacity: 1 }, { y: 146, duration: .75, ease: 'sine.inOut', yoyo: true, repeat: 1 }, .2).to('.df .sl', { opacity: 0, duration: .1 }, 1.7).fromTo('.df .qb', { scale: 1 }, { scale: 1.07, duration: .13, yoyo: true, repeat: 1 }, 1.7)
        .call(step(1), null, 1.85).to('.pg b', { '--p': .32, duration: .6, ease: 'power2.inOut' }, 1.75).to('.df .sb', { y: 2, duration: .06, yoyo: true, repeat: 17 }, 1.9).to('.df .tk', { yPercent: 0, duration: 1.15, ease: 'steps(11)' }, 1.9)
        .call(step(2), null, 3.3).to('.pg b', { '--p': .66, duration: .6, ease: 'power2.inOut' }, 3.15);
      ps.forEach((p, k) => t.to($('svg', p), { '--on': 1, duration: .4, ease: 'back.out(3)' }, 3.6 + k * .5).fromTo(p, { x: 0 }, { x: 5, duration: .1, yoyo: true, repeat: 1 }, 3.6 + k * .5));
      t.to('.bl2', { scale: 1, duration: .4, ease: 'back.out(2.6)' }, 5.15).fromTo('.bl2 svg', { rotation: -24, transformOrigin: '50% 10%' }, { rotation: 24, duration: .09, repeat: 11, yoyo: true, ease: 'sine.inOut' }, 5.3).set('.bl2 svg', { rotation: 0 })
        .call(step(3), null, 6.3).to('.pg b', { '--p': 1, duration: .5, ease: 'power2.inOut' }, 6.1).fromTo('.df .tk em', { scale: 2.6, opacity: 0, rotation: -30 }, { scale: 1, opacity: 1, rotation: -9, duration: .32, ease: 'power3.in' }, 6.3).to('.df .tk', { y: 4, duration: .06, yoyo: true, repeat: 3 }, 6.62)
        .to({}, { duration: 1.7 }).to('.df .tk', { x: 60, yPercent: 116, rotation: 14, duration: .55, ease: 'power2.in' }).to('.bl2', { scale: 0, duration: .25 }, '<');
      return t; }); }

  // PocketSky: a bank message drops into the pocket, the sun dips, a coin pops out as a sorted expense
  { const z = $('#ps'), rows = $$('.r', z), tot = $('.ph h5 span', z), amt = [450, 200, 20, 640], who = ['Swiggy', 'Uber', 'Chai stall', 'Groceries'], cur = v => Math.round(v).toLocaleString('en-IN');
    let order = [1, 2, 3], sum = 860; const yy = k => 88 + k * 56; rows.forEach((r, i) => { r.style.transform = ''; gsap.set(r, { y: order.includes(i) ? yy(order.indexOf(i)) : -60 }); }); tot.textContent = cur(sum);
    scene(z, i => { const k = [0, 3, 2, 1][i % 4], t = gsap.timeline(), was = order.filter(n => n !== k), now = [k, ...was].slice(0, 4); if (i % 4 === 0) sum = order.reduce((a, n) => a + (n === k ? 0 : amt[n]), 0); const from = sum; sum += amt[k]; order = now;
      t.call(() => { $('.sm span', z).textContent = `₹${amt[k]} paid to ${who[k]}`; tot.textContent = cur(from); }).set(rows, { scale: 1, opacity: 1 }).set(was.map(n => rows[n]), { y: j => yy(j) }).set(rows[k], { y: -60 }).set('.ps .cn', { opacity: 0, x: 0, y: 0, scale: .5 })
        .fromTo('.ps .sm', { y: -90, x: 0, scale: 1, opacity: 1, rotation: 0 }, { y: 0, duration: .7, ease: 'bounce.out' }, 0).to('.ps .sm', { rotation: -3, duration: .1, yoyo: true, repeat: 3 }, .9)
        .to('.ps .sm', { x: -6, y: 146, scale: .08, rotation: 20, duration: .6, ease: 'power2.in' }, 1.5).set('.ps .sm', { opacity: 0 })
        .to('#ps .sun', { attr: { cy: 41 }, duration: .4, ease: 'power2.in' }, 1.75).fromTo('.ps .tl', { scaleX: 1, scaleY: 1 }, { scaleX: 1.08, scaleY: .92, duration: .13, yoyo: true, repeat: 1 }, 2.08).to('#ps .sun', { attr: { cy: 27 }, duration: .8, ease: 'back.out(2.2)' }, 2.25).to('#ps .ry', { rotation: '+=90', svgOrigin: '32 27', duration: 1.4, ease: 'power2.out' }, 2.2).fromTo('#ps .cl', { x: 0 }, { x: -7, duration: 1.6, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 1)
        .to('.ps .cn', { opacity: 1, scale: 1, y: -76, duration: .38, ease: 'power2.out' }, 2.3).to('.ps .cn', { x: 158, duration: .62, ease: 'none' }, 2.4).to('.ps .cn', { y: -44, duration: .42, ease: 'power2.in' }, 2.68).fromTo('.ps .cn', { rotationY: 0 }, { rotationY: 720, duration: .85 }, 2.3).to('.ps .cn', { opacity: 0, scale: .4, duration: .14 }, 3.06)
        .to(was.map(n => rows[n]), { y: j => yy(j + 1), duration: .5, stagger: .04, ease: 'back.out(1.4)' }, 2.95).fromTo(rows[k], { y: yy(0), scale: .6, opacity: 0 }, { scale: 1, opacity: 1, duration: .5, ease: 'back.out(1.8)' }, 3.08);
      count(t, tot, from, sum, .7, 3.1, cur); t.fromTo('.ph h5', { scale: 1 }, { scale: 1.08, transformOrigin: '0 50%', duration: .14, yoyo: true, repeat: 1 }, 3.15).to({}, { duration: 1.4 }); return t; }); }

  // Eval harness: answers from any AI product ride the belt, get scored, and weak ones go back
  { const z = $('#ev'), card = $('.an', z), em = $('em', card), sr = $('.sr', z), bars = $$('.mt2 i', z), d = cast.dEval, one = v => v.toFixed(1);
    const A = [['Chatbot', [.92, .84, .96], 9.1], ['Voice app', [.41, .6, .5], 5.2], ['Voice app', [.88, .9, .94], 9], ['Search', [.9, .82, .97], 8.9], ['Tutor', [.55, .38, .7], 5.6], ['Tutor', [.87, .92, .95], 9.2]];
    scene(z, i => { const [n, v, sc] = A[i % A.length], ok = sc > 7, back = i % A.length && A[i % A.length - 1][0] === n, t = gsap.timeline();
      t.call(() => { $('b', card).textContent = n; em.textContent = ok ? 'Pass' : 'Retry'; em.classList.toggle('no', !ok); sr.textContent = '0.0'; if (!d.held) d.act(gsap.utils.random(['inspect', 'write', 'think'])); }).set(em, { scale: 0 }).set(bars, { '--v': .04 })
        .fromTo(card, { x: -330, y: 0, rotation: 0 }, { x: 0, duration: 1.15, ease: 'power1.inOut' }, 0).fromTo('.ev .bt', { '--bx': '0px' }, { '--bx': '320px', duration: 1.15, ease: 'power1.inOut' }, 0).to(card, { y: -3, duration: .1, repeat: 9, yoyo: true, ease: 'none' }, .1)
        .to('.ev .bm', { opacity: 1, duration: .15 }, 1.2).to('.ev .bm', { opacity: .55, duration: .12, repeat: 7, yoyo: true }, 1.35).to(bars, { '--v': k => v[k], duration: .8, stagger: .16, ease: 'back.out(1.5)' }, 1.3);
      count(t, sr, 0, sc, 1.15, 1.3, one);
      t.to('.ev .bm', { opacity: 0, duration: .2 }, 2.55).to(em, { scale: 1, duration: .4, ease: 'back.out(3)' }, 2.5).call(() => { if (!d.held) d.act(ok ? gsap.utils.random(['cheer', 'love', 'wink', 'party', 'cool']) : gsap.utils.random(['angry', 'sad', 'shock', 'confused']), 1700).say(ok ? (back ? 'Better!' : 'Ship it!') : 'Try again.', 1500); }, null, 2.55).to({}, { duration: 1.1 });
      if (ok) t.to(card, { x: 330, duration: 1, ease: 'power1.in' }).to('.ev .bt', { '--bx': '620px', duration: 1, ease: 'power1.in' }, '<');
      else t.to(card, { rotation: -5, duration: .08, repeat: 5, yoyo: true }).to(card, { x: -330, duration: .9, ease: 'power1.in' }).to('.ev .bt', { '--bx': '20px', duration: .9, ease: 'power1.in' }, '<');
      return t; }); }
}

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
  if (ok) { burst($('#copy')); if (!still) cast.dBye.act('party', 2400).say('Got it!'); }
};

let roadmap = null;
/* ---------- thinking 1: every quick win lands on the roadmap and squeezes it ----------
   A stack that is laid out, not simulated, so it stays readable at any size. */
{
  const box = $('#debt'), tw = $('#twr'), d = doodle('dDebt', { color: '#a5d5ff', lines: ['Just one more?', 'Help.'] });
  const PLAN = ['Onboarding', 'Reporting', 'Permissions'], ASK = ['One-off export', 'Custom logo', 'Extra toggle', 'Just for one client', 'Hotfix', 'Special login', 'Manual report', 'One more field'], MAX = 8;
  const label = $('#mt span'), say = ['Room left on the roadmap', 'Still fine, probably', 'Support tickets are up', 'What does this product do again?', 'No room left. That is the tax.'];
  let q = [], n = 0, auto = !still, seen = false, G = {}, sway = null;
  const mk = (t, c) => { const el = document.createElement('div'); el.className = 'bk ' + c; el.textContent = t; tw.append(el); return el; };
  const plan = PLAN.map(t => mk(t, 'r'));
  const size = () => { const W = box.clientWidth, H = box.clientHeight, x0 = $('#dDebt').offsetWidth + 26, w = Math.min(330, W - x0 - 18), top = $('.top', box).offsetHeight + 34; G = { W, H, w, x: x0 + (W - x0 - 18 - w) / 2, top, floor: H - 14, room: H - 14 - top, qh: clamp(36, 48, (H - top) * .15) }; box.style.setProperty('--cx', G.x + w / 2 + 'px'); };
  const lay = (dur = .7) => { const rows = Math.ceil(q.length / 2), h = clamp(24, 68, (G.room - rows * G.qh - 14) / 3), go = (el, v, e) => still || !dur ? gsap.set(el, v) : gsap.to(el, { ...v, duration: dur, ease: e || 'elastic.out(1,.6)', overwrite: 'auto' });
    plan.forEach((el, i) => go(el, { x: G.x, y: G.floor - h * (i + 1), width: G.w, height: h, fontSize: clamp(13, 18, h * .36), rotation: 0 }));
    q.forEach((o, i) => { const r = Math.floor(i / 2), v = { x: G.x + G.w * (i % 2 ? .52 : .03) + ((i * 37) % 9 - 4), y: G.floor - h * 3 - G.qh * (r + 1) - 1, rotation: ((i * 53) % 11 - 5) * .9, width: G.w * .46, height: G.qh, opacity: 1, scale: 1 };
      if (o.fresh) { o.fresh = false; if (still) return gsap.set(o.el, v); gsap.set(o.el, { ...v, y: G.top - 24, scale: .7, opacity: 0, rotation: v.rotation * 5 }); gsap.to(o.el, { opacity: 1, scale: 1, duration: .16 }); gsap.to(o.el, { y: v.y, rotation: v.rotation, duration: .62, ease: 'bounce.out' }); } else if (!o.held) go(o.el, v); });
    const s = 1 - q.length / MAX; $('#mt').style.setProperty('--v', Math.max(.03, s)); $('#mt').classList.toggle('low', s < .4); label.textContent = say[Math.min(4, Math.ceil(q.length / 2))];
    if (still) return; const mood = ['idle', 'look', 'confused', 'worry', 'worry', 'scared', 'scared', 'duck', 'cry'][q.length]; d.rest = mood; if (!/^(stop|shock|cool)$/.test(d.name) || q.length) d.name = mood;
    if (sway) sway.kill(); const a = q.length > 2 ? q.length * .32 : 0; sway = gsap.timeline({ paused: !seen }).to(tw, { rotation: a, duration: .7, ease: 'sine.inOut' }).to(tw, { rotation: -a, duration: 1.3, ease: 'sine.inOut', repeat: a ? -1 : 0, yoyo: true }); if (!a) sway.to(tw, { rotation: 0, duration: .3 }); };
  const yes = () => { if (q.length >= MAX) { if (!still) { gsap.fromTo(box, { x: -7 }, { x: 0, duration: .5, ease: 'elastic.out(1.4,.2)' }); d.say('It is full!'); } return; }
    const o = { el: mk(ASK[n++ % ASK.length], 'q'), fresh: true }; hold(o); q.push(o); lay(); };
  const fling = (o, side, k = 0) => gsap.to(o.el, { x: `+=${side * (G.W * .7 + 80)}`, y: `-=${gsap.utils.random(20, 150)}`, rotation: side * gsap.utils.random(120, 320), duration: .6, delay: k * .045, ease: 'power2.in', overwrite: true, onComplete: () => o.el.remove() });
  const no = () => { const out = q; q = []; n = 0; if (still) out.forEach(o => o.el.remove()); else { out.reverse().forEach((o, k) => fling(o, 1, k)); d.act('stop', 1500).say('No. Here is why.'); gsap.delayedCall(1.55, () => { if (!q.length && !d.held) { d.busy = gsap.ticker.time + 2.2; d.act('cool', 2100); } }); }
    still ? lay() : gsap.delayedCall(out.length ? .35 : 0, () => { if (!q.length) { lay(1.1); label.textContent = 'Room for what matters'; } }); };
  // flick a note off the stack (or tap it) and the roadmap gets that room back
  function hold(o) { if (still) return; let p = null;
    o.el.addEventListener('pointerdown', e => { auto = false; p = { x: e.clientX, y: e.clientY, ex: +gsap.getProperty(o.el, 'x'), ey: +gsap.getProperty(o.el, 'y') }; o.held = true; gsap.killTweensOf(o.el); gsap.set(o.el, { scale: 1.06, opacity: 1, zIndex: 4 }); o.el.setPointerCapture(e.pointerId); });
    o.el.addEventListener('pointermove', e => p && gsap.set(o.el, { x: p.ex + e.clientX - p.x, y: p.ey + e.clientY - p.y, rotation: clamp(-14, 14, (e.clientX - p.x) * .12) }));
    o.el.addEventListener('pointerup', e => { if (!p) return; const dx = e.clientX - p.x, l = Math.hypot(dx, e.clientY - p.y); p = null; o.held = false; if (l < 8 || l > 44) { q = q.filter(k => k !== o); fling(o, dx < 0 ? -1 : 1); lay(); d.act('love', 900).say('Phew.', 1100); } else { gsap.set(o.el, { zIndex: '' }); lay(); } });
    o.el.addEventListener('pointercancel', () => { p = null; o.held = false; gsap.set(o.el, { zIndex: '' }); lay(); }); }
  const mine = () => { auto = false; label.setAttribute('aria-live', 'polite'); };
  $('#yes').onclick = () => { mine(); yes(); if (!still && n % 3 === 1) d.say(gsap.utils.random(['Sure, quick one!', 'Uh oh.', 'Again?'])); }; $('#no').onclick = () => { mine(); no(); };
  // the scroll asks for k quick wins; 0 after a full stack means the good no
  roadmap = { hold: v => { auto = v; }, to(k) { auto = false; if (k === q.length) return; if (!k && q.length > 1) return no(); while (q.length < k) { const o = { el: mk(ASK[n++ % ASK.length], 'q'), fresh: true }; hold(o); q.push(o); } while (q.length > k) { n = Math.max(0, n - 1); fling(q.pop(), 1); } lay(); if (k === MAX) d.say('It is full!'); } };
  size(); lay(0); if (still) { yes(); yes(); }
  // plays itself until someone takes over: six quick yeses, then one good no
  if (!still) { let k = 0; const loop = () => { if (!auto) return; if (!seen) return void gsap.delayedCall(.5, loop); k++; if (k < 7) { yes(); return void gsap.delayedCall(.85, loop); } if (k === 7) return void gsap.delayedCall(1.5, loop); no(); k = 0; gsap.delayedCall(5, loop); }; gsap.delayedCall(1, loop); }
  new IntersectionObserver(([e]) => { seen = e.intersectionRatio > .45; if (sway) sway.paused(!seen); }, { threshold: [0, .5] }).observe(box);
  let t; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => { if (box.clientWidth === G.W && box.clientHeight === G.H) return; size(); lay(0); }, 140); }).observe(box);
  direct(d, { scenes: () => q.length ? [['hold', () => 1]] : [does('laptop', 4), does('coffee', 4), does('idea', 2.2, 'Focus!'), does('zen', 4), does('think', 2.4), does('dance', 2.4, 'Room to breathe!'), does('music', 3.4)] });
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

/* ---------- experience: Shashank walks his own timeline; the scroll moves him, he does the acting ---------- */
const rail = (() => {
  const d = doodle('dRail', { color: '#ffd84d', lines: ['That was a good one.'] }), WEAR = ['#ff5b22', '#a5d5ff', '#ffd84d', '#ffb0cf'];
  const TALK = [['point', 'My desk today.'], ['write', 'Interview prep, with AI.'], ['selfie', 'My CRM days.'], ['inspect', 'My first PM job!']], WIN = ['cool', 'party', 'proud', 'cheer'];
  let was = null, idle = 0, key = '', at = 0, loose = false; d.walk = true; d.el.classList.add('drawn');
  // x: where he stands, job: -1 on the intro, won: his numbers are on screen
  const set = (x, job, won, away) => { const now = gsap.ticker.time; if (was === null) was = x; const dx = x - was; was = x; if (d.held) { loose = true; at = +gsap.getProperty(d.el, 'x'); } else { at = loose ? at + (x - at) * .14 : x; if (Math.abs(x - at) < 1) loose = false; gsap.set(d.el, { x: at }); } d.el.classList.toggle('bl', x > innerWidth * .5);
    if (d.held || d.busy > now) return; d.wear(job < 0 ? '#ffd84d' : WEAR[job]);
    if (Math.abs(dx) > .35) { idle = now; key = ''; d.face(dx > 0 ? 1 : -1); d.rest = d.name = Math.abs(dx) > 14 ? 'panic' : 'walk'; d.bub.classList.remove('up'); return; }
    if (now - idle < .12 || away) return; const k = job + (won ? 'w' : ''); if (k === key) return; key = k; d.face(1);
    if (job < 0) return void (d.rest = d.name = 'wave'); if (won) { d.rest = 'idle'; d.act(WIN[job], 2600); } else { d.rest = d.name = TALK[job][0]; d.say(TALK[job][1], 2000); } };
  return { d, set };
})();

/* ---------- on top of the numbers: he counts, checks and thinks ---------- */
doodle('dAbout', { color: '#ffb0cf', lines: ['Mind the edge!', 'Nice view.'] });
direct(cast.dAbout, { scenes: () => [does('inspect', 3, 'Four. I counted.'), does('think', 2.6), does('idea', 2.4, 'Aha!'), does('write', 3.4, 'Noted.'), does('look', 2), does('proud', 2.4), does('sit', 3.4, 'Nice view.'), does('coffee', 4), does('wink', 1.8), does('stretch', 2.4)] });

/* ---------- award seal ---------- */
$('#scal').setAttribute('d', Array.from({ length: 145 }, (_, i) => { const a = i / 144 * Math.PI * 2, r = 140 + 7 * Math.cos(a * 18); return (i ? 'L' : 'M') + (150 + r * Math.cos(a)).toFixed(1) + ' ' + (150 + r * Math.sin(a)).toFixed(1); }).join('') + 'Z');
$('#seal').onclick = () => { burst($('#seal')); if (!still) gsap.fromTo('#seal svg', { rotation: 0 }, { rotation: 360, duration: 1.2, ease: 'back.out(1.4)' }); };

/* ---------- skills and the closing headline: mess and sort ---------- */
/* What I work with: each group of skills circles Shashank like a slow helix. Every chip has its own height, so none
   of them ever overlap. Scrolling changes the group, dragging spins it. Positions are a pure function of scroll and time. */
const kit = (() => {
  const box = $('#kit'), sk = $('#skills'), wrap = $('#ks'), d = doodle('dKit', { color: '#a5d5ff', lines: ['Ask me about it!'] }), COL = ['#ffd84d', '#ffb0cf', '#a5d5ff', '#d6caff'], WEAR = ['#a5d5ff', '#ffd84d', '#ff5b22', '#ffb0cf'], mix = gsap.utils.interpolate(COL);
  const ACT = [['write', 'think', 'idea', 'point'], ['juggle', 'music', 'lift', 'proud'], ['inspect', 'think', 'idea', 'selfie'], ['laptop', 'cool', 'zen', 'love']];
  const G = $$('#gr>div').map(el => ({ el, h: $('h3', el), li: $$('li', el).map(e => ({ e })) })), ease = gsap.parseEase('power2.inOut'), pop = gsap.parseEase('back.out(1.5)');
  $('#kt').innerHTML = G.map(g => `<button type="button" aria-label="${g.h.textContent}">${g.h.textContent.split(' ')[0]}</button>`).join(''); const tabs = $$('#kt button');
  const K = { p: 0, enter: 0, on: false, go: null }; let W = 0, H = 0, hh = 0, low = false, dh = 0, row = 0, th = 0, spin = 0, cur = -1, next = 0, bg = '', grab = null, last = 0;
  const size = () => { W = box.clientWidth; H = box.clientHeight; hh = G[0].h.offsetHeight + 8; low = W < 760; dh = (H - hh) * (low ? .36 : .86); row = Math.min(58, (H - hh - (low ? dh * .8 : 0)) / 10); d.el.style.setProperty('--dw', Math.min(W * .4, dh / 1.45) + 'px'); const fs = clamp(14, 24, row * .41); box.style.setProperty('--fs', fs + 'px'); box.style.setProperty('--py', clamp(2, 10, (row - fs * 1.2) / 2 - 3) + 'px'); G.forEach(g => g.li.forEach(n => n.w = n.e.offsetWidth)); };
  const S = v => ease(clamp(0, 1, v));
  const draw = () => {
    if (!W) return; const now = gsap.ticker.time, dt = Math.min(.05, now - last); last = now; th += dt * (.32 + spin); spin *= Math.pow(.12, dt);
    const t = K.p * 4, c = Math.min(3, Math.floor(t + .1));
    if (c !== cur) { const first = cur < 0; cur = c; tabs.forEach((b, i) => b.classList.toggle('on', i === c)); d.wear(WEAR[c]); if (!d.held && !first) { d.act('cheer', 900); next = now + 1; } }
    else if (now > next && !d.held && !(d.busy > now)) { const a = ACT[c]; next = now + 3.4; d.rest = d.name = a[Math.floor(now / 3.4) % a.length]; }
    tabs.forEach((b, i) => b.style.setProperty('--v', clamp(0, 1, t - i).toFixed(3)));
    const m = mix((Math.min(3, Math.floor(t)) + (t < 3 ? S((t % 1 - .84) / .24) : 0)) / 3); if (m !== bg) { bg = m; sk.style.background = m; wrap.style.setProperty('--k', m); }
    G.forEach((g, i) => { const u = t - i, inn = i ? S((u + .14) / .34) : S(K.enter), out = i < 3 ? S((u - .8) / .22) : 0;
      if (inn <= 0 || out >= 1) { if (g.vis !== 0) { g.vis = 0; g.el.style.visibility = 'hidden'; } return; } if (g.vis !== 1) { g.vis = 1; g.el.style.visibility = 'visible'; }
      g.h.style.transform = `translateY(${((1 - inn) * 60 - out * 14).toFixed(1)}px) scaleX(${(.55 + .45 * inn).toFixed(3)})`; g.h.style.opacity = (inn * (1 - out)).toFixed(3);
      const n = g.li.length, y0 = hh + (low ? (H - hh - dh * .8 - row * n) : (H - hh - row * n) / 2); // on phones they whirl up out of his hands
      g.li.forEach((k, j) => { const e = clamp(0, 1, inn * 1.7 - j / n * .7), o = clamp(0, 1, out * 1.7 - j / n * .7), q = pop(e), a = th + j * .95 + K.p * 9 + (1 - e) * 2.8 + o * 2.4, z = Math.cos(a), R = Math.max(0, Math.min(W * .34, W / 2 - 12 - k.w * .54)) * (low ? 1 - .6 * Math.pow(j / (n - 1), 2) : 1) * (1 + (1 - e) * 1.3 + o * .8), sc = (.86 + .09 * (z + 1)) * q * (1 - o * .6);
        k.e.style.transform = `translate(-50%,0) translate3d(${(Math.sin(a) * R).toFixed(1)}px,${(y0 + j * row + z * row * .1 + (1 - e) * H * .35 - o * H * .5).toFixed(1)}px,0) scale(${Math.max(.01, sc).toFixed(3)})`; k.e.style.opacity = e < .02 ? 0 : (1 - o).toFixed(2); const top = y0 + j * row - (H - dh), zi = z > 0 && (low || top < -row || top > dh * .44) ? 6 : 2; // never across his face
        if (k.z !== zi) k.e.style.zIndex = k.z = zi; }); });
  };
  box.addEventListener('pointerdown', e => { if (K.on && !e.target.closest('.doodle')) grab = { x: e.clientX, l: e.clientX }; });
  addEventListener('pointermove', e => { if (!grab) return; const dx = e.clientX - grab.l; grab.l = e.clientX; th += dx * .007; spin = clamp(-7, 7, dx * .35); });
  ['pointerup', 'pointercancel'].forEach(t => addEventListener(t, () => grab = null));
  G.forEach(g => g.li.forEach(k => k.e.addEventListener('click', () => { if (still) return; if (!K.on) return void k.e.animate([{ scale: 1 }, { scale: 1.16, rotate: '-4deg' }, { scale: 1, rotate: '0deg' }], { duration: 420, easing: 'ease-out' }); k.e.animate([{ scale: 1 }, { scale: 1.24 }, { scale: .94 }, { scale: 1 }], { duration: 460, easing: 'ease-out' }); d.busy = gsap.ticker.time + 1.9; d.act(gsap.utils.random(['wink', 'love', 'proud']), 1700).say(gsap.utils.random(['Ask me about it!', 'Good pick.', 'One of my favourites.']), 1700); })));
  tabs.forEach((b, i) => b.onclick = () => K.go && K.go(i));
  K.size = size; K.draw = draw; K.reset = () => { K.on = false; cur = -1; bg = ''; gsap.ticker.remove(draw); [sk, box].forEach(e => e.removeAttribute('style')); wrap.style.setProperty('--k', COL[0]); G.forEach(g => { g.vis = -1; g.el.style.visibility = ''; g.h.removeAttribute('style'); g.li.forEach(k => { k.z = 0; k.e.removeAttribute('style'); }); }); };
  return K;
})();
const letters = mess($('.bd'), bigCh, { squash: .72, floor: () => 1e9, touch: () => clearTimeout(ltT), change: on => { flag($('#ltb'), on); $('.bd').classList.toggle('lt', on); if (!still) on ? cast.dBye.act('shock', 1500).say('My letters!') : cast.dBye.act('cheer', 1500).say('Much better.'); } });
let ltT; const bye = doodle('dBye', { color: '#ffd84d', wait: true, flip: false, lines: ['Say hi!', 'Hire me!', 'Bye!'] }); $('#dBye').classList.add('bl'); if (!still) bye.busy = 1e9; // he waits offstage for his entrance
direct(bye, { lane: () => { const b = $('.bd').getBoundingClientRect(), w = $$('.wd', $('#big'))[1].getBoundingClientRect(); return [Math.min(0, w.right + 24 - b.left - bye.el.offsetLeft), 0]; }, // he strolls along the top of the second line
  scenes: () => letters.on ? [does('worry', 2, 'Who did this?'), does('confused', 2, "Let's... what?"), does('angry', 2)] : [does('sign', 4), does('sign', 4), does('wave', 2.4, 'Say hi!'), strolls(), strolls('skate'), does('juggle', 3.4), does('dance', 2.8, 'Hire me!'), does('love', 2.6, 'You read it all!'), does('selfie', 3, 'Say cheese!'), does('party', 3), does('plane', 5.2, 'You have mail!'), does('music', 4), does('laptop', 4, 'Checking the inbox.'), does('coffee', 4), does('sit', 3.6), flips('One for the road!')] });
bye.sign = 'Hire me!';
$('#ltb').onclick = () => { clearTimeout(ltT); letters.toggle(); };
if (still) { $('#ltb').hidden = true; }

/* ---------- scroll choreography ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setNav(e.target.id); }), { rootMargin: '-45% 0px -50% 0px' });
$$('main section[id]').forEach(s => io.observe(s));

if (still) { layers.forEach((l, i) => l.style.transform = `translateZ(${(i - 2) * 80}px)`); }
else (document.fonts ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]) : Promise.resolve()).then(() => {
  // page load: letters stand up, then copy rises
  gsap.from(nameCh, { yPercent: 70, scaleY: .1, opacity: 0, duration: .9, stagger: .035, ease: 'expo.out' });
  gsap.from('#hc>*', { y: 28, opacity: 0, duration: .8, stagger: .08, delay: .35, ease: 'expo.out', clearProps: 'transform' });
  gsap.from('#sort', { scale: .9, opacity: 0, duration: .5, delay: 1.2, ease: 'power3.out', clearProps: 'all' });

  let railOff = null; const mm = gsap.matchMedia();
  // on touch screens the browser bar changes the height while you scroll, so height is read once per width/orientation, bars showing
  const probe = document.createElement('div'); probe.style.cssText = 'position:fixed;top:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none'; document.body.append(probe);
  const touchy = matchMedia('(hover:none) and (pointer:coarse)').matches;
  mm.add({ big: '(min-width:900px)', port: '(orientation:portrait)', high: touchy ? 'not all' : '(min-height:600px)', any: 'all' }, ctx => {
    const tall = touchy ? probe.offsetHeight >= 600 : ctx.conditions.high, wide = ctx.conditions.big && tall;
    root.classList.toggle('pin', !!tall);

    // hero drifts up as the white section takes over
    gsap.to('#name', { yPercent: -28, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });

    gsap.fromTo(pile, { '--ex': 0 }, { '--ex': 1, ease: 'none', scrollTrigger: { trigger: pile, start: 'center 45%', end: 'bottom top', scrub: .3 } });
    // curved edges flatten as each section takes over
    $$('.cv').forEach(c => gsap.fromTo(c, { scaleY: 1 }, { scaleY: 0, ease: 'none', scrollTrigger: { trigger: c.parentElement, start: 'top bottom', end: 'top 35%', scrub: true } }));

    // anything that is not tied to the scroll plays again each time you arrive, from above or from below
    const rep = (trigger, start) => ({ trigger, start, end: 'bottom top', toggleActions: 'play reset play reverse' });
    const pinned = el => ({ trigger: el.closest('.stick'), start: 'top top', end: 'bottom bottom', scrub: .5 });

    // about: words ink in, then the marker runs over the key phrases
    const sp = new SplitText('#stmt', { type: 'words' });
    const tl = gsap.timeline({ scrollTrigger: tall ? pinned($('#stmt')) : { trigger: '#stmt', start: 'top 82%', end: 'bottom 48%', scrub: .4 } });
    tl.from(sp.words, { opacity: .14, duration: .5, stagger: .1, ease: 'none' }, 0);
    $$('#stmt mark').forEach(m => { const i = sp.words.findIndex(w => m.contains(w)); tl.fromTo(m, { '--w': '0%' }, { '--w': '100%', duration: 1, ease: 'power2.out' }, i * .1 + .2); });

    // odometers: on tall screens the sentence hands the stage over to the numbers
    const roll = o => [$$('.d>i', o), { yPercent: 0 }, { yPercent: (i, el) => -100 * (el.parentElement.children.length - 1) }];
    if (tall) { const e = tl.duration(), u = e / 10; tl.to('#stmt', { y: -90, autoAlpha: 0, duration: u * 1.6, ease: 'power2.in' }, e + u * 1.4).from('.stats>div', { y: 130, autoAlpha: 0, duration: u * 1.8, stagger: u * .35, ease: 'power3.out' }, e + u * 3.1);
      $$('.od').forEach((o, i) => { const [a, f, t] = roll(o); tl.fromTo(a, f, { ...t, duration: u * 4, ease: 'power3.inOut' }, e + u * (3.3 + i * .4)); }); tl.to({}, { duration: u * 1.6 }); }
    else $$('.od').forEach(o => { const [a, f, t] = roll(o); gsap.fromTo(a, f, { ...t, duration: 1.9, ease: 'expo.inOut', scrollTrigger: rep(o, 'top 88%') }); });

    // experience
    const chart = (t, m, at, k = 1) => { // one metric: the picture draws, the number counts
      const z = $('.viz', m);
      if (z.classList.contains('sh')) t.from(z.children, { scale: .2, opacity: 0, duration: .35 * k, stagger: { each: .022 * k, from: 'start' }, ease: 'back.out(2)' }, at);
      else if (z.classList.contains('cu')) { const ln = $('path', z), L = 400; t.from(z.children, { scale: .7, opacity: 0, transformOrigin: '50% 50%', duration: .4 * k, stagger: .09 * k, ease: 'back.out(1.6)' }, at).from($$('i:first-child u', z), { scaleY: 0, duration: .4 * k, stagger: .06 * k, ease: 'power2.out' }, at + .15 * k).from($('i:nth-child(2) u', z), { rotation: -270, scale: .3, duration: .6 * k, ease: 'power2.out' }, at + .15 * k).fromTo(ln, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: .7 * k, ease: 'power2.inOut' }, at + .2 * k); }
      else t.from(z.children, { scaleY: 0, duration: .7 * k, stagger: .14 * k, ease: 'back.out(1.7)' }, at);
      const n = $('[data-n]', m); if (n) { const o = { v: 0 }; t.fromTo(o, { v: 0 }, { v: +n.dataset.n, duration: .8 * k, ease: 'power2.out', onUpdate: () => n.textContent = Math.round(o.v) }, at); }
      m.onclick = () => $('.viz', m).animate([{ scale: 1 }, { scale: '1.06 .9' }, { scale: '.97 1.08' }, { scale: 1 }], { duration: 480, easing: 'ease-out' });
    };
    const titles = jobs.map(j => new SplitText($('h3', j), { type: 'chars' }).chars);
    if (tall) {
      // each job: its colour opens from under his feet, the name stands up, then the work, then the numbers
      const rl = $('#rl i'), tabsB = $$('#tabs button'); let on = null;
      const xs = $('#xs'), xp = $('#experience'), low = narrow(), unit = low ? 3.9 : 2.7, lead = .9, end = lead + unit * 4 - .15; xs.style.setProperty('--len', low ? 640 : 520);
      const stop = i => { const b = tabsB[i].getBoundingClientRect(), o = xp.getBoundingClientRect(); return b.left - o.left + b.width / 2; }, foot = () => xp.clientHeight - 51, far = i => Math.hypot(Math.max(stop(i), innerWidth - stop(i)), foot()) + 8;
      let X = [], R = [], Y = 0, dw = 0; const read = () => { dw = $('#dRail').offsetWidth; Y = foot(); R = jobs.map((_, i) => far(i)); X = jobs.map((_, i) => stop(i) - dw / 2); }, open = gsap.parseEase('power2.in'); read();
      const place = p => { const t = p * end, i = Math.floor((t - lead) / unit), u = i < 0 ? 0 : t - lead - i * unit; // he arrives just before the colour opens
        let x, job = Math.min(3, i), away = false; const k = Math.min(3, i + 1), go = gsap.parseEase('sine.inOut');
        if (i < 0) { x = gsap.utils.interpolate(-dw - 12, X[0], go(clamp(0, 1, (t - .12) / .68))); away = t < .3; } else { const w = i < 3 ? go(clamp(0, 1, (u - (unit - .75)) / .7)) : 0; x = gsap.utils.interpolate(X[job], X[k], w); }
        jobs.forEach((j, n) => { const q = clamp(0, 1, (t - lead - n * unit) / .85), hide = !q || (n < 3 && t > lead + (n + 1) * unit + .86); j.style.visibility = hide ? 'hidden' : 'visible'; j.style.clipPath = q === 1 ? 'none' : `circle(${(open(q) * R[n]).toFixed(1)}px at ${(X[n] + dw / 2).toFixed(1)}px ${Y}px)`; });
        rail.set(x, job, u > (low ? 2.4 : 1.5), away); rl.style.transform = `scaleX(${((x + dw / 2) / innerWidth).toFixed(4)})`; if (job !== on) { on = job; tabsB.forEach((b, n) => b.classList.toggle('on', n === job)); } };
      let last = 0, wasY = 0;
      const t = gsap.timeline({ scrollTrigger: { ...pinned(xp), onRefresh: read } });
      t.from(new SplitText('.xi h2', { type: 'words' }).words, { yPercent: 60, opacity: 0, rotation: 5, duration: .01 }, 0); // already up when you get here
      jobs.forEach((j, i) => { const at = lead + i * unit, Q = s => $$(s, j);
        t.from(titles[i], { yPercent: 105, scaleY: .3, rotation: 14, opacity: 0, transformOrigin: '0% 100%', duration: .5, stagger: .045, ease: 'back.out(1.5)' }, at + .45)
          .from(Q('.when,.role,.say,.also'), { y: 34, opacity: 0, duration: .4, stagger: .09, ease: 'power3.out' }, at + .6);
        const ms = Q('.ms>div');
        if (low) { t.to($('.jb>div', j), { y: -46, autoAlpha: 0, duration: .35, ease: 'power2.in' }, at + 1.85).fromTo(ms, { y: 60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .4, stagger: .12, ease: 'power3.out' }, at + 2.1); gsap.set(ms, { autoAlpha: 0 }); ms.forEach((m, k) => chart(t, m, at + 2.2 + k * .14, .9)); }
        else ms.forEach((m, k) => { t.from(m, { y: 40, opacity: 0, duration: .35, ease: 'power3.out' }, at + .95 + k * .12); chart(t, m, at + 1.0 + k * .12, .8); });
      });
      t.to({}, { duration: Math.max(.01, end - t.duration()) }); panST = t.scrollTrigger; panST.at = jobs.map((_, i) => (lead + i * unit + 1.35) / end);
      const live = () => { if (panST && panST.isActive || last !== t.progress() || wasY !== Y || rail.d.held) { last = t.progress(); wasY = Y; place(last); } }; gsap.ticker.add(live); place(0); railOff = () => { gsap.ticker.remove(live); gsap.set('#dRail', { clearProps: 'transform' }); jobs.forEach(j => j.style.clipPath = j.style.visibility = ''); };
      tabsB.forEach((b, i) => b.onclick = () => goTo(jobY(i)));
    } else {
      panST = null;
      // short or sideways screens: the same story as plain panels, each playing when it arrives
      jobs.forEach((j, i) => {
        gsap.fromTo(j, { rotation: i % 2 ? -5 : 5, transformOrigin: i % 2 ? '0% 0%' : '100% 0%' }, { rotation: 0, ease: 'none', scrollTrigger: { trigger: j, start: 'top 100%', end: 'top 55%', scrub: .3 } });
        gsap.from(titles[i], { yPercent: 60, scaleY: .3, rotation: 12, opacity: 0, transformOrigin: '0% 100%', stagger: .045, duration: .9, ease: 'back.out(1.5)', scrollTrigger: rep(j, 'top 72%') });
        gsap.from($$('.say,.also,.role,.when', j), { y: 26, opacity: 0, duration: .7, stagger: .06, ease: 'expo.out', scrollTrigger: rep($('.jb', j), 'top 88%') });
        $$('.ms>div', j).forEach((m, k) => { const t = gsap.timeline({ scrollTrigger: rep(m, 'top 86%') }); chart(t, m, k * .12, 1.1); });
      });
    }

    // approach
    if (tall) {
      const o = { p: 0 };
      const t = gsap.to(o, { p: 1, ease: 'none', onUpdate: () => { loop(o.p); setStep(Math.min(4, Math.floor(o.p * 5 + .12))); },
        scrollTrigger: { trigger: $('#approach').parentElement, start: 'top top', end: 'bottom bottom', scrub: .5 } });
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
      scrollTrigger: tall ? { trigger: $('#inside').parentElement, start: 'top top', end: 'bottom bottom', scrub: .5 } : { trigger: '#vw', start: 'top 80%', end: 'bottom 30%', scrub: .5 } });
    ptl.to(P, { t: 1, duration: .16, ease: 'power2.inOut' }, 0).to(P, { open: 1, duration: .16, ease: 'power2.inOut' }, .05)
       .from('#dg circle', { scale: 0, transformOrigin: '50% 50%', duration: .12, stagger: { amount: .1, grid: [10, 13], from: 'center' } }, .36).from('#px rect', { scaleX: 0, transformOrigin: '0% 50%', duration: .08, stagger: .012 }, .52)
       .to(P, { open: 0, duration: .1, ease: 'power2.inOut' }, .9).to(P, { t: 0, duration: .1, ease: 'power2.inOut' }, .9);
    lyB.forEach((b, k) => b.onclick = () => { const s = ptl.scrollTrigger; goTo(s.start + (s.end - s.start) * (.22 + .136 * (k + .5))); });

    // headlines rise line by line from behind a mask
    $$('[data-t]').forEach(h => SplitText.create(h, { type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true, onSplit(s) {
      $$('.ln-mask', h).forEach(m => { m.style.paddingBottom = '.14em'; m.style.marginBottom = '-.14em'; });
      return gsap.from(s.lines, { yPercent: 115, rotation: 3, transformOrigin: '0 100%', duration: 1, stagger: .09, ease: 'expo.out', scrollTrigger: h.closest('.xi') && tall ? undefined : ((w = h.closest('.pin .stick') || (wide && h.parentElement.parentElement.querySelector(':scope>.pw') && h.parentElement.parentElement)) => rep(w || h, w ? 'top 60%' : 'top 90%'))() }); } }));
    // these arrive tipped over and out of line, then straighten themselves up
    $$('[data-j]').forEach(h => { const s = new SplitText(h, { type: 'words,chars' });
      gsap.from(s.chars, { y: () => gsap.utils.random(-.42, .42) + 'em', x: () => gsap.utils.random(-.08, .08) + 'em', rotation: () => gsap.utils.random(-38, 38), scale: () => gsap.utils.random(.8, 1.15), duration: .95, delay: .15, stagger: { each: .022, from: 'random' }, ease: 'back.out(1.6)', scrollTrigger: rep(h, 'top 82%') }); });

    // project cards unfold from a wipe
    $$('.cd').forEach((c, i) => {
      gsap.fromTo(c, { clipPath: 'inset(18% 9% 18% 9% round 40px)', y: 70 }, { clipPath: 'inset(0% 0% 0% 0% round 14px)', y: 0, ease: 'none', scrollTrigger: { trigger: c, start: 'top 100%', end: 'top 55%', scrub: .3 } });
    });
    // thinking: panels swing in, the prototype wipes itself in, the award text flips up word by word
    $$('.pn').forEach((n, i) => gsap.from(n, narrow() ? { y: 70, scale: .92, rotation: i ? 2.5 : -2.5, ease: 'none', scrollTrigger: { trigger: n.parentElement, start: 'top 100%', end: 'top 60%', scrub: .3 } } : { rotationY: i ? -28 : 28, rotationX: 8, y: 90, transformPerspective: 1300, transformOrigin: i ? '100% 50%' : '0% 50%', ease: 'none', scrollTrigger: { trigger: n.parentElement, start: 'top 100%', end: 'top 48%', scrub: .4 } }));
    if (tall) { // both stories are told by the scroll, forwards and backwards; touching them hands over control
      const inView = n => { const o = () => (innerHeight - n.offsetHeight) / 2 + 22; return { trigger: n.parentElement, start: () => 'top ' + o() + 'px', end: () => 'bottom ' + (o() + n.offsetHeight) + 'px', invalidateOnRefresh: true }; };
      let was = 0; roadmap.hold(false); ScrollTrigger.create({ ...inView($('#debt')), onUpdate: s => { const p = s.progress, k = p < .05 || p > .82 ? 0 : p > .68 ? 8 : Math.ceil((p - .05) / .63 * 8); if (k !== was) { was = k; roadmap.to(k); } }, onLeaveBack: () => { was = 0; roadmap.to(0); } });
      const cx = { v: 92 }; gsap.fromTo(cx, { v: 92 }, { v: 10, ease: 'sine.inOut', onUpdate: () => cmpTouched || setX(cx.v), scrollTrigger: { ...inView(cmp), scrub: .4 } });
    } else { const cx = { v: 88 }; gsap.fromTo(cx, { v: 88 }, { v: 34, duration: 1.8, ease: 'power3.inOut', onUpdate: () => cmpTouched || setX(cx.v), scrollTrigger: rep(cmp, 'top 55%') }); }
    const aw = new SplitText('#awp', { type: 'words' });
    if (tall) { // the award holds the screen: the seal rolls in, then the words stand up, forwards and backwards
      let won = false; gsap.timeline({ scrollTrigger: { trigger: '.aws', start: 'top 70%', end: 'bottom bottom', scrub: .5, onUpdate: s => { if (s.progress > .88 && !won) { won = true; burst($('#seal')); } else if (s.progress < .5) won = false; } } })
        .fromTo('#seal', { scale: .3, rotation: -200, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 4, ease: 'back.out(1.3)' }, 0)
        .from(aw.words, { rotationX: -95, y: 26, opacity: 0, transformOrigin: '50% 100%', duration: .9, stagger: .17, ease: 'power2.out' }, 3).to({}, { duration: 1.6 });
    } else {
      gsap.from('#seal', { scale: .3, rotation: -200, opacity: 0, duration: 1.3, ease: 'back.out(1.5)', scrollTrigger: rep('#seal', 'top 86%') });
      gsap.from(aw.words, { rotationX: -95, y: 26, opacity: 0, transformOrigin: '50% 100%', ease: 'none', stagger: .08, duration: .5, scrollTrigger: { trigger: '#awp', start: 'top 88%', end: 'bottom 62%', scrub: .4 } });
    }
    // skills
    if (tall) {
      const wrap = $('#ks'); kit.on = true; kit.size(); ScrollTrigger.addEventListener('refresh', kit.size);
      const st = gsap.to(kit, { p: 1, ease: 'none', scrollTrigger: pinned(wrap.firstElementChild) }).scrollTrigger;
      gsap.fromTo(kit, { enter: 0 }, { enter: 1, ease: 'none', scrollTrigger: { trigger: wrap, start: 'top 55%', end: 'top -12%', scrub: .5 } });
      kit.go = i => goTo(st.start + (st.end - st.start) * (i + .42) / 4);
      ScrollTrigger.create({ trigger: wrap, start: 'top bottom', end: 'bottom top', onToggle: s => { gsap.ticker.remove(kit.draw); if (s.isActive) gsap.ticker.add(kit.draw); } }); kit.draw();
    } else $$('#gr>div').forEach(g => gsap.from($$('h3,li', g), { x: () => gsap.utils.random(-60, 60), y: () => gsap.utils.random(20, 70), rotation: () => gsap.utils.random(-32, 32), scale: .5, opacity: 0, duration: .8, stagger: .045, ease: 'back.out(1.7)', scrollTrigger: rep(g, 'top 82%') }));
    const q = { p: 0 }; drawQR(0);
    const solve = () => gsap.fromTo(q, { p: 0 }, { p: 1, duration: 2.2, ease: 'power2.inOut', overwrite: true, onUpdate: () => drawQR(q.p) });
    ScrollTrigger.create({ trigger: qc, start: 'top 75%', end: 'bottom top', onEnter: solve, onEnterBack: solve });
    // skills: direction and speed follow the scroll, rows lean into it
    const rows = $$('.rw').map((r, i) => { const t = gsap.fromTo(r, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, duration: 92 + i * 14, ease: 'none', repeat: -1 }); t.totalTime(t.duration() * 10); return t; });
    const skew = gsap.quickTo('#mq', 'skewX', { duration: .5, ease: 'power3' }); let back;
    ScrollTrigger.create({ trigger: '#skills', start: 'top bottom', end: 'bottom top', onToggle: s => rows.forEach(t => s.isActive ? t.play() : t.pause()),
      onUpdate: s => { const v = s.getVelocity(), k = clamp(-7, 7, v / 260); rows.forEach(t => gsap.to(t, { timeScale: (v < 0 ? -1 : 1) * (1 + Math.abs(k)), duration: .3, overwrite: true })); skew(clamp(-9, 9, -v / 260));
        clearTimeout(back); back = setTimeout(() => { skew(0); rows.forEach(t => gsap.to(t, { timeScale: v < 0 ? -1 : 1, duration: 1, overwrite: true })); }, 90); } });

    // contact: the letters stand up, the links draw in, and he walks on to say hi
    const stand = gsap.from(bigCh, { yPercent: 60, scaleY: 0, transformOrigin: '50% 100%', duration: .9, stagger: .03, ease: 'back.out(1.7)', paused: true });
    ScrollTrigger.create({ trigger: '#big', start: 'top 74%', onEnter: () => letters.on || stand.restart(), onLeaveBack: () => letters.on || stand.reverse() });
    gsap.from('.lr li', { clipPath: 'inset(0% 100% 0% 0%)', duration: .9, stagger: .1, ease: 'expo.inOut', scrollTrigger: rep('.lr', 'top 88%') });
    const off = () => $('#dBye').offsetWidth + 160; gsap.set('#dBye', { x: off });
    ScrollTrigger.create({ trigger: '#big', start: 'top 62%',
      onEnter: () => { if (bye.held) return; $('#dBye').classList.add('drawn'); bye.on = true; bye.face(-1).act('walk'); bye.busy = gsap.ticker.time + 5; gsap.fromTo('#dBye', { x: off }, { x: 0, duration: 1.9, ease: 'none', overwrite: true, onComplete() { bye.face(1).act('sign', 3600); } }); },
      onLeaveBack: () => { if (bye.held) return; bye.busy = 1e9; bye.face(1).act('walk', 1200); gsap.to('#dBye', { x: off, duration: 1, ease: 'none', overwrite: true }); } });

    return () => { if (railOff) { railOff(); railOff = null; } ScrollTrigger.removeEventListener('refresh', kit.size); kit.reset(); roadmap.hold(true); gsap.set('#dBye', { clearProps: 'transform' }); root.classList.remove('pin'); steps.forEach(s => s.removeAttribute('style')); cur = 0; };
  });

  // nav hides going down, returns going up
  let last = 0; const bar = $('#pb'); lenis.on('scroll', ({ scroll, limit }) => { bar.style.transform = `scaleX(${limit ? scroll / limit : 0})`; if (Math.abs(scroll - last) < 6) return; $('#nav').classList.toggle('up', scroll > last && scroll > 500 && !document.body.classList.contains('open')); last = scroll; });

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
