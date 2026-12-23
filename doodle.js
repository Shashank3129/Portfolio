/* Doodle: a hand-sketched character drawn from a tiny skeleton.
   Lines are redrawn with fresh jitter about 11 times a second, so he looks like pencil animation.
   new Doodle(el, {color, act, flip}) ; d.act('wave') ; d.say('Hi!') ; d.jump() */
class Doodle {
  static NS = 'http://www.w3.org/2000/svg';
  // hip, hands, feet are targets in a 200 x 290 box (ground at y=280); elbows and knees are solved
  static base = { hx: 100, hy: 194, lean: 0, dx: 0, dy: 0, tilt: 0, lx: 58, ly: 196, rx: 142, ry: 196, ax: 82, ay: 278, bx: 118, by: 278, mouth: .6, brow: 0, lid: 1, prop: 0 };
  static acts = {
    idle: t => ({ hy: 194 + Math.sin(t * 2.4) * 2, dy: Math.sin(t * 2.4 + .5) * 2, lx: 60 + Math.sin(t * 1.2) * 3, rx: 140 - Math.sin(t * 1.2) * 3 }),
    wave: t => ({ hy: 194 + Math.sin(t * 5) * 2, tilt: 6 + Math.sin(t * 5) * 3, rx: 168 + Math.sin(t * 11) * 15, ry: 74, mouth: 1, lean: -4 }),
    cheer: t => ({ hy: 190 - Math.abs(Math.sin(t * 7)) * 15, ay: 278 - Math.abs(Math.sin(t * 7)) * 15, by: 278 - Math.abs(Math.sin(t * 7)) * 15, lx: 38 + Math.sin(t * 9) * 8, ly: 74, rx: 162 - Math.sin(t * 9) * 8, ry: 74, mouth: 1.2, brow: -4 }),
    duck: t => ({ hy: 226, ax: 74, bx: 126, lx: 72 + Math.sin(t * 22) * 2, ly: 122, rx: 128 + Math.sin(t * 22) * 2, ry: 122, dy: 10, dx: Math.sin(t * 24) * 2, mouth: -1, brow: 5, lid: .25 }),
    worry: t => ({ hy: 200, lx: 66, ly: 134 + Math.sin(t * 9) * 2, rx: 134, ry: 134 + Math.cos(t * 9) * 2, dx: Math.sin(t * 8) * 3, mouth: -.8, brow: 6, tilt: Math.sin(t * 3) * 4 }),
    stop: t => ({ lean: 8, rx: 180, ry: 124 + Math.sin(t * 3) * 2, lx: 66, ly: 190, mouth: .1, brow: 3, bx: 126, tilt: -2 }),
    point: t => ({ rx: 182 + Math.sin(t * 6) * 5, ry: 128, tilt: 5, mouth: .9, lx: 70, ly: 188 }),
    walk: t => { const s = Math.sin(t * 9), c = Math.cos(t * 9); return { hy: 192 - Math.abs(c) * 5, lean: 7, ax: 100 + s * 30, ay: 278 - Math.max(0, c) * 18, bx: 100 - s * 30, by: 278 - Math.max(0, -c) * 18, lx: 100 - s * 38, ly: 184, rx: 104 + s * 38, ry: 184, mouth: .7 }; },
    panic: t => { const s = Math.sin(t * 15), c = Math.cos(t * 15); return { hy: 190 - Math.abs(c) * 7, lean: 14, ax: 100 + s * 40, ay: 278 - Math.max(0, c) * 26, bx: 100 - s * 40, by: 278 - Math.max(0, -c) * 26, lx: 54 + s * 10, ly: 74 + c * 10, rx: 150 - s * 10, ry: 72 - c * 10, mouth: -1.3, brow: -6, lid: 1.25 }; },
    sweep: t => { const s = Math.sin(t * 13), c = Math.cos(t * 13), w = Math.sin(t * 9); return { hy: 196 - Math.abs(c) * 4, lean: 16, ax: 96 + s * 30, ay: 278 - Math.max(0, c) * 18, bx: 96 - s * 30, by: 278 - Math.max(0, -c) * 18, lx: 132 + w * 9, ly: 158, rx: 152 + w * 12, ry: 196, mouth: .9, prop: 1 }; },
  };
  constructor(el, { color = '#fff', act = 'idle', flip = false } = {}) {
    this.el = el; el.classList.add('doodle'); el.setAttribute('aria-hidden', 'true');
    this.svg = document.createElementNS(Doodle.NS, 'svg'); this.svg.setAttribute('viewBox', '0 0 200 290');
    this.p = {};
    const add = (k, fill, stroke, w) => { const e = document.createElementNS(Doodle.NS, 'path'); e.setAttribute('fill', fill); e.setAttribute('stroke', stroke); e.setAttribute('stroke-width', w); e.setAttribute('stroke-linecap', 'round'); e.setAttribute('stroke-linejoin', 'round'); if (stroke !== 'none') { e.setAttribute('pathLength', 1); e.classList.add('ink'); } else e.classList.add('wash'); this.svg.append(e); this.p[k] = e; };
    const I = '#1a100c';
    add('legs', 'none', I, 5.5); add('shoes', I, 'none', 0); add('broom', 'none', I, 5); add('brush', '#fff', I, 3);
    add('armB', 'none', I, 5.5); add('bodyF', color, 'none', 0); add('body', 'none', I, 4.5); add('body2', 'none', I, 1.8);
    add('headF', '#fff', 'none', 0); add('head', 'none', I, 4.5); add('head2', 'none', I, 1.8); add('hair', 'none', I, 4.5); add('eyes', I, 'none', 0); add('face', 'none', I, 4); add('armF', 'none', I, 5.5); add('hands', '#fff', I, 3.5);
    this.p.eyes.classList.remove('wash'); this.p.shoes.classList.remove('wash');
    el.append(this.svg); this.bub = document.createElement('span'); this.bub.className = 'bub'; el.append(this.bub);
    if (flip) this.svg.style.transform = 'scaleX(-1)'; this.flip = flip;
    this.name = act; this.s = { ...Doodle.base, ...Doodle.acts[act](0) }; this.t = 0; this.last = 0; this.look = [0, 0]; this.blink = 2; this.on = false;
    this.draw();
  }
  act(name, ms) { this.name = name; clearTimeout(this.back); if (ms) this.back = setTimeout(() => this.name = this.rest || 'idle', ms); return this; }
  say(txt, ms = 2200) { this.bub.textContent = txt; this.bub.classList.add('up'); clearTimeout(this.hush); this.hush = setTimeout(() => this.bub.classList.remove('up'), ms); return this; }
  tick(time) { // gsap ticker, seconds
    if (!this.on || time - this.last < .088) return;
    const dt = Math.min(.12, time - this.last); this.last = time; this.t += dt; this.blink -= dt; if (this.blink < -.12) this.blink = 1.6 + Math.random() * 3;
    const goal = { ...Doodle.base, ...Doodle.acts[this.name](this.t) }, k = /walk|panic|sweep/.test(this.name) ? .85 : .5;
    for (const i in goal) this.s[i] += (goal[i] - this.s[i]) * k; this.s.prop = goal.prop; this.draw();
  }
  draw() {
    const s = this.s, J = a => (Math.random() - .5) * a, f = n => n.toFixed(1);
    const line = (pts, j = 2.4, close) => { // smooth curve through jittered points
      const q = pts.map(([x, y]) => [x + J(j), y + J(j)]), n = q.length; let d = `M${f(q[0][0])} ${f(q[0][1])}`;
      for (let i = 0; i < (close ? n : n - 1); i++) { const g = m => q[close ? (m + n) % n : Math.max(0, Math.min(n - 1, m))], a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2); d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`; } return d + (close ? 'Z' : ''); };
    const joint = (x1, y1, x2, y2, l, side) => { let dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1; const m = Math.min(d, l * 2 - 1), h = Math.sqrt(l * l - m * m / 4); return [x1 + dx / 2 - dy / d * h * side, y1 + dy / 2 + dx / d * h * side]; };
    const oval = (cx, cy, rx, ry, n = 9, r = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, x = Math.cos(a) * rx, y = Math.sin(a) * ry; return [cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]; });
    const set = (k, d) => this.p[k].setAttribute('d', d);
    const cx = s.hx + s.lean, cy = s.hy - 60, hx = cx + s.dx + s.lean * .3, hy = cy - 40 + s.dy, r = s.tilt * Math.PI / 180;
    // legs and shoes
    const kA = joint(s.hx - 9, s.hy, s.ax, s.ay, 45, -1), kB = joint(s.hx + 9, s.hy, s.bx, s.by, 45, -1);
    set('legs', line([[s.hx - 9, s.hy - 4], kA, [s.ax, s.ay - 3]]) + line([[s.hx + 9, s.hy - 4], kB, [s.bx, s.by - 3]]));
    set('shoes', line(oval(s.ax + 5, s.ay - 3, 13, 6.5, 7), 1.6, 1) + line(oval(s.bx + 5, s.by - 3, 13, 6.5, 7), 1.6, 1));
    // hoodie: fill printed slightly off the line, like a cheap poster
    const B = [[cx - 21, cy + 2], [cx, cy - 5], [cx + 21, cy + 2], [cx + 25, cy + 30], [s.hx + 23, s.hy + 3], [s.hx, s.hy + 7], [s.hx - 23, s.hy + 3], [cx - 25, cy + 30]];
    set('bodyF', line(B.map(([x, y]) => [x + 4, y + 3]), 0, 1)); set('body', line(B, 2.6, 1)); set('body2', line(B, 5, 1) + line([[cx - 12, s.hy - 20], [cx, s.hy - 15], [cx + 12, s.hy - 20]], 2));
    // arms
    const out = (x, y, tx, ty, dir) => { const a = joint(x, y, tx, ty, 38, 1), b = joint(x, y, tx, ty, 38, -1); return (a[0] - b[0]) * dir > 0 ? a : b; }; // elbows always point away from the body
    const eL = out(cx - 21, cy + 8, s.lx, s.ly, -1), eR = out(cx + 21, cy + 8, s.rx, s.ry, 1);
    set('armB', line([[cx - 21, cy + 8], eL, [s.lx, s.ly]])); set('armF', line([[cx + 21, cy + 8], eR, [s.rx, s.ry]])); set('hands', line(oval(s.lx, s.ly, 7, 7, 6), 1.8, 1) + line(oval(s.rx, s.ry, 7, 7, 6), 1.8, 1));
    // broom
    if (s.prop) { const a = [s.lx - 12, s.ly - 44], b = [s.rx + 22, 262]; set('broom', line([a, b], 1.5)); set('brush', line([[b[0] - 9, b[1] - 6], [b[0] + 13, b[1] - 9], [b[0] + 27, 279], [b[0] - 13, 280]], 3, 1)); } else { set('broom', ''); set('brush', ''); }
    // head, hair, face
    const H = oval(hx, hy, 37, 35, 10, r), P = (x, y) => [hx + x * Math.cos(r) - y * Math.sin(r), hy + x * Math.sin(r) + y * Math.cos(r)];
    set('headF', line(H.map(([x, y]) => [x + 3, y + 2]), 0, 1)); set('head', line(H, 2.6, 1)); set('head2', line(H, 5, 1));
    set('hair', line([P(-31, -20), P(-27, -43), P(-16, -31), P(-9, -52), P(1, -34), P(12, -53), P(17, -32), P(30, -41), P(31, -18)], 3));
    const lx = this.look[0] * (this.flip ? -1 : 1) * 5, ly = this.look[1] * 4, o = this.blink < 0 ? .12 : s.lid;
    set('eyes', line(oval(...P(-12 + lx, -2 + ly), 4.6, 6.6 * o, 7), .8, 1) + line(oval(...P(14 + lx, -2 + ly), 4.6, 6.6 * o, 7), .8, 1));
    const m = s.mouth; set('face', line([P(-10 + lx, 15 - m * 2), P(1 + lx, 15 + m * 6), P(12 + lx, 15 - m * 2)], 1.4) + line([P(-18 + lx, -15 + s.brow * -.6), P(-8 + lx, -17 - s.brow * .8)], 1.4) + line([P(9 + lx, -17 - s.brow * .8), P(20 + lx, -15 + s.brow * -.6)], 1.4));
  }
}
