/* Shashank, hand-sketched: drawn from a tiny skeleton, with feelings.
   The pose moves smoothly; only the pencil line is re-jittered, about 8 times a second.
   new Doodle(el, {color, act, flip}) ; d.act('love', 2000) ; d.say('Hi!') */
class Doodle {
  static NS = 'http://www.w3.org/2000/svg';
  // hip, hands, feet are targets in a 200 x 290 box (ground at y=280); elbows and knees are solved.
  // face: mouth = curve, open = how far, lid = eyes open, ba = brow angle (+ worried, - cross), bh = brow height, red = flushed
  static base = { hx: 100, hy: 200, lean: 0, dx: 0, dy: 0, tilt: 0, lx: 60, ly: 200, rx: 140, ry: 200, ax: 83, ay: 276, bx: 117, by: 276, mouth: .7, open: 0, mw: 11, lid: 1, ba: 0, bh: 0, red: 0, gx: 0, gy: 0, up: 0, rot: 0, cross: 0 };
  static acts = (() => {
    const S = Math.sin, C = Math.cos, A = Math.abs, M = Math.max, cl = (a, b, v) => Math.min(b, Math.max(a, v));
    const run = (t, w, stride, lift) => { const s = S(t * w), c = C(t * w); return { ax: 100 + s * stride, ay: 276 - M(0, c) * lift, bx: 100 - s * stride, by: 276 - M(0, -c) * lift, s, c }; };
    const sit = { hy: 256, ax: 62, bx: 138 };
    return {
      // everyday
      idle: t => ({ hx: 100 + S(t * .9) * 3, hy: 200 + S(t * 2.4) * 1.6, dy: S(t * 2.4 + .5) * 1.6, tilt: S(t * .7) * 3, lx: 62 + S(t * 1.2) * 3, rx: 138 - S(t * 1.2) * 3 }),
      wave: t => ({ hy: 200 + S(t * 5) * 2, tilt: 6 + S(t * 5) * 3, rx: 166 + S(t * 11) * 14, ry: 82, mouth: 1, open: .7, lean: -4, bh: 3 }),
      walk: t => { const r = run(t, 9, 28, 16); return { ...r, hy: 198 - A(r.c) * 5, lean: 6, lx: 100 - r.s * 36, ly: 188, rx: 104 + r.s * 36, ry: 188, mouth: .9, tilt: r.s * 3 }; },
      sneak: t => { const r = run(t, 5, 24, 26); return { ...r, hy: 210 - A(r.c) * 6, lean: 14, lx: 120 + r.s * 6, ly: 146, rx: 146 + r.s * 6, ry: 146, mouth: .3, mw: 6, bh: 2, gx: 1 }; },
      look: t => ({ dx: S(t * 1.5) * 7, tilt: S(t * 1.5) * 7, gx: S(t * 1.5) * 1.4, lx: 66, ly: 194, rx: 134, ry: 194, bx: 121, by: 276 - M(0, S(t * 9)) * 6 }),
      point: t => ({ rx: 180 + S(t * 6) * 5, ry: 132, tilt: 5, mouth: 1, open: .55, lx: 68, ly: 192, bh: 3, gx: 1 }),
      stop: t => ({ lean: 6, rx: 178, ry: 128 + S(t * 3) * 2, lx: 68, ly: 194, mouth: -.1, ba: -5, bx: 126, tilt: -2 }),
      stretch: (t, u) => ({ hy: 194, lean: S(t * 2.2) * 13, lx: 52 + S(t * 2.2) * 16, ly: 74, rx: 148 + S(t * 2.2) * 16, ry: 74, eye: 'shut', mouth: 0, open: cl(0, 1, S(u * 1.6) * 1.4), mw: 8 }),
      sit: t => ({ ...sit, lx: 58, ly: 246, rx: 142, ry: 246, tilt: S(t * 1.4) * 6, gx: S(t * .8), ay: 276 - M(0, S(t * 5)) * 7 }),
      hang: t => ({ hx: 100 + S(t * 6) * 6, hy: 192, lean: -S(t * 6) * 5, ax: 80 + S(t * 9) * 16, ay: 266, bx: 120 + C(t * 9) * 16, by: 262, lx: 44 + S(t * 13) * 9, ly: 104, rx: 156 + C(t * 13) * 9, ry: 104, mouth: 0, open: 1, mw: 8, ba: 4, bh: 6, lid: 1.25, air: 'sweat' }),
      kick: t => { const k = M(0, S(t * 9)); return { lean: -11 * k - 2, hy: 198, bx: 117 + k * 56, by: 276 - k * 50, lx: 50, ly: 154, rx: 150 - k * 34, ry: 176, mouth: 1, open: .6 * k, ba: -5 }; },
      sweep: t => { const r = run(t, 13, 28, 16), w = S(t * 9); return { ...r, hy: 202 - A(r.c) * 4, lean: 14, lx: 130 + w * 9, ly: 164, rx: 150 + w * 12, ry: 200, mouth: 1, open: .4, prop: 'broom' }; },
      panic: t => { const r = run(t, 15, 38, 24); return { ...r, hy: 196 - A(r.c) * 7, lean: 12, lx: 54 + r.s * 10, ly: 80 + r.c * 10, rx: 150 - r.s * 10, ry: 78 - r.c * 10, mouth: -.6, open: 1, mw: 12, ba: 6, bh: 6, lid: 1.25, air: 'sweat' }; },
      duck: t => ({ hy: 226, ax: 74, bx: 126, lx: 68 + S(t * 22) * 2, ly: 128, rx: 132 + S(t * 22) * 2, ry: 128, dy: 9, dx: S(t * 24) * 2, eye: 'squeeze', mt: 'wavy', ba: 5, air: 'sweat' }),
      // feelings
      cheer: t => ({ hy: 196 - A(S(t * 7)) * 15, ay: 276 - A(S(t * 7)) * 15, by: 276 - A(S(t * 7)) * 15, up: A(S(t * 7)), lx: 40 + S(t * 9) * 8, ly: 82, rx: 160 - S(t * 9) * 8, ry: 82, mouth: 1.3, open: 1, eye: 'happy', bh: 4 }),
      laugh: t => ({ hy: 201 - A(S(t * 13)) * 5, lx: 88, ly: 178, rx: 112, ry: 178, tilt: -7 + S(t * 13) * 3, eye: 'happy', mouth: 1.4, open: 1, mw: 13, bh: 4, air: 'joy' }),
      love: t => ({ hy: 199 + S(t * 6) * 2, lx: 84, ly: 166, rx: 116, ry: 166, tilt: S(t * 3) * 8, eye: 'heart', mouth: 1.2, open: .6, bh: 4, red: .35, air: 'hearts', bx: 122, by: 276 - M(0, S(t * 3)) * 12 }),
      proud: t => ({ hy: 197, lean: -3, dy: -4, lx: 66, ly: 196, rx: 134, ry: 196, ax: 76, bx: 124, eye: 'shut', mouth: 1.2, tilt: -7 + S(t * 2) * 2, bh: 4, air: 'spark' }),
      shy: t => ({ hx: 100 + S(t * 2) * 4, lx: 92, ly: 192, rx: 108, ry: 192, tilt: 11, dx: 3, gx: -1.4, gy: 1.2, mouth: .8, mw: 7, red: .4, ba: 3, bx: 112 + S(t * 4) * 7, by: 276 }),
      sad: t => ({ hy: 206, dy: 8, dx: 3, tilt: 9, lean: 5, lx: 74, ly: 214, rx: 138, ry: 214, lid: .7, gy: 1.4, mouth: -1.1, ba: 7, air: 'tear' }),
      cry: t => ({ ...sit, dy: 5 + A(S(t * 8)) * 3, lx: 66, ly: 214, rx: 134, ry: 214, eye: 'squeeze', mouth: -1.2, open: 1, mw: 13, ba: 8, red: .4, air: 'flood' }),
      angry: t => ({ hx: 100 + S(t * 30) * 1.4, hy: 203, lx: 58, ly: 206, rx: 142, ry: 206, dy: 3, mt: 'grit', ba: -11, bh: -2, lid: .8, red: 1, air: 'steam', bx: 120, by: 276 - M(0, S(t * 10)) * 10 }),
      worry: t => ({ hy: 206, lx: 70, ly: 146 + S(t * 9) * 2, rx: 130, ry: 146 + C(t * 9) * 2, dx: S(t * 8) * 2.5, mt: 'wavy', ba: 8, bh: 3, tilt: S(t * 3) * 4, gx: S(t * 4), air: 'sweat' }),
      scared: t => ({ hx: 100 + S(t * 34) * 1.6, hy: 212, lx: 82, ly: 152, rx: 118, ry: 152, ax: 90, bx: 110, lid: 1.35, small: 1, mt: 'grit', ba: 9, bh: 6, air: 'sweat' }),
      shock: (t, u) => ({ up: M(0, 1 - u * 2.4), hy: 200 - M(0, 1 - u * 2.4) * 34, ay: 276 - M(0, 1 - u * 2.4) * 34, by: 276 - M(0, 1 - u * 2.4) * 34, lx: 46, ly: 158, rx: 154, ry: 158, lid: 1.4, small: 1, mouth: 0, open: 1, mw: 7, bh: 10, air: 'bang' }),
      think: t => ({ lx: 118, ly: 192, rx: 114, ry: 146 + S(t * 3) * 1.5, tilt: -7, gx: 1.2, gy: -1.5, mouth: -.1, mw: 6, ba: -3, bh: 3, bx: 121, by: 276 - M(0, S(t * 5)) * 5, air: 'dots' }),
      confused: t => ({ lx: 50, ly: 158, rx: 150, ry: 158, tilt: 14 + S(t * 2) * 3, mouth: -.5, mw: 7, ba: 4, bh: 5, gx: -.6, one: 1, air: 'what' }),
      idea: (t, u) => ({ hy: 197 - M(0, S(u * 9)) * (u < .7 ? 14 : 0), rx: 146, ry: 92, lx: 66, ly: 194, mouth: 1.2, open: .9, bh: 9, lid: 1.15, prop: 'bulb' }),
      wink: t => ({ rx: 150, ry: 142, lx: 66, ly: 194, tilt: 8, eye: 'wink', mouth: 1.2, bh: 3, prop: 'thumb', air: 'spark' }),
      cool: (t, u) => ({ lx: 112, ly: 176, rx: 88, ry: 170, lean: -4, tilt: -5 + A(S(t * 2.6)) * 5, mouth: .7, mw: 8, bx: 126, bh: 4, prop: 'shades', drop: cl(0, 1, u * 2.2) }),
      dizzy: t => ({ dx: C(t * 6) * 8, dy: S(t * 6) * 4, tilt: C(t * 6) * 11, lean: C(t * 6) * 5, lx: 50, ly: 186, rx: 150, ry: 186, eye: 'spiral', mt: 'wavy', ba: 4, air: 'stars' }),
      bored: (t, u) => ({ hy: 204, dy: 4, tilt: 8, lx: 74, ly: 212, rx: 126, ry: 160, lid: .45, mouth: -.2, open: cl(0, 1, S(u * 1.7) * 1.5 - .3), mw: 8, bh: 1 }),
      sleep: t => ({ ...sit, lx: 80, ly: 242, rx: 120, ry: 242, dy: 7 + S(t * 1.6) * 3, dx: 6, tilt: 13, eye: 'shut', mouth: 0, open: .3 + S(t * 1.6) * .2, mw: 5, air: 'zzz' }),
      // things to do
      dance: t => { const a = S(t * 7), b = C(t * 7); return { hx: 100 + a * 9, hy: 200 - A(b) * 8, lean: -a * 9, tilt: a * 11, lx: 46 + a * 14, ly: 122 - a * 42, rx: 154 + a * 14, ry: 122 + a * 42, ax: 80, ay: 276 - M(0, a) * 13, bx: 120, by: 276 - M(0, -a) * 13, mouth: 1.3, open: .7, eye: 'happy', bh: 3, air: 'music' }; },
      music: t => { const b = A(S(t * 5.6)); return { hy: 200 + b * 4, dy: b * 5, tilt: S(t * 2.8) * 9, lx: 62 + b * 6, ly: 182, rx: 138 - b * 6, ry: 182, eye: 'shut', mouth: 1, by: 276 - (1 - b) * 6, bx: 121, prop: 'phones', air: 'music' }; },
      juggle: t => ({ lx: 62 + S(t * 7) * 6, ly: 180 + C(t * 7) * 7, rx: 138 - S(t * 7) * 6, ry: 180 - C(t * 7) * 7, tilt: S(t * 3.5) * 5, mouth: .9, open: .3, bh: 4, gx: S(t * 6), gy: -1.6, prop: 'juggle' }),
      coffee: t => { const sip = S(t * 1.3) > .35; return { rx: sip ? 116 : 146, ry: sip ? 134 : 172, tilt: sip ? -8 : 2, eye: sip ? 'shut' : 'dot', lx: 66, ly: 196, mouth: sip ? .1 : 1.1, prop: 'mug' }; },
      laptop: t => ({ ...sit, lx: 84 + S(t * 26) * 2, ly: 232, rx: 116 + C(t * 29) * 2, ry: 232, dy: 4, tilt: S(t * 1.1) * 3, gy: 1.3, gx: S(t * 2) * .8, mouth: .5, mw: 7, ba: -2, prop: 'laptop', air: 'code' }),
      selfie: t => ({ rx: 162, ry: 88, lx: 60, ly: 130, tilt: 9, lean: -5, gx: 1.2, gy: -.8, eye: S(t * 1.6) > .7 ? 'wink' : 'dot', mouth: 1.2, open: .6, bh: 3, prop: 'phone' }),
      write: t => ({ lx: 82, ly: 176, rx: 112 + S(t * 12) * 5, ry: 172 + C(t * 17) * 3, dy: 4, tilt: -5, gy: 1.4, mouth: .5, mw: 6, open: .15, ba: -2, prop: 'write' }),
      inspect: t => ({ lean: 8, hy: 206, rx: 150 + S(t * 1.7) * 16, ry: 138 + C(t * 1.7) * 12, lx: 68, ly: 196, tilt: 5, gx: 1.2, one: 1, mouth: .1, mw: 6, ba: -3, bh: 2, prop: 'glass' }),
      plane: (t, u) => { const c = u % 2.6, th = cl(0, 1, (c - .7) * 6); return { rx: 146 + th * 32, ry: 84 + th * 44, lx: 66, ly: 190, lean: -8 + th * 16, bh: 3, mouth: 1, open: th * .7, gx: th ? 1.5 : -.5, gy: -.6, prop: 'plane', pt: c }; },
      rope: t => { const w = t * 7, h = M(0, S(w)) * 20; return { hy: 199 - h, ay: 276 - h, by: 276 - h, ax: 90, bx: 110, up: h / 34, lx: 52, ly: 178 - h, rx: 148, ry: 178 - h, mouth: 1.1, open: .5, bh: 3, prop: 'rope', w }; },
      lift: t => { const k = (1 - C(t * 2.6)) / 2; return { hy: 204 - k * 5, lx: 50, ly: 142 - k * 74, rx: 150, ry: 142 - k * 74, ax: 74, bx: 126, mt: k > .15 ? 'grit' : '', mouth: 1, ba: -6 * k, red: k * .7, eye: k > .8 ? 'squeeze' : 'dot', prop: 'bar', air: k > .5 ? 'sweat' : '' }; },
      zen: t => ({ hy: 238 - S(t * 1.8) * 5, ax: 122, ay: 259 - S(t * 1.8) * 5, bx: 72, by: 259 - S(t * 1.8) * 5, cross: 1, up: .5 + S(t * 1.8) * .12, lx: 48, ly: 214 - S(t * 1.8) * 5, rx: 152, ry: 214 - S(t * 1.8) * 5, eye: 'shut', mouth: .7, mw: 7, air: 'om' }),
      handstand: t => ({ rot: 180, up: 0, hy: 208, lx: 46, ly: 34, rx: 154, ry: 34, ax: 82 + S(t * 5) * 13, ay: 276, bx: 118 + S(t * 5 + 1) * 13, by: 276, dy: 4, mouth: .9, open: .4, red: .5, lean: S(t * 3) * 3 }),
      skate: t => ({ hy: 200 + S(t * 6) * 3, lean: 11, ax: 76, ay: 258, bx: 128, by: 258, lx: 46, ly: 142 + S(t * 6) * 8, rx: 156, ry: 146 - S(t * 6) * 8, mouth: 1.2, open: .7, bh: 3, gx: 1, prop: 'board', wind: 1 }),
      balloon: t => ({ up: 1, hx: 100 + S(t * 2) * 7, hy: 200, rx: 152, ry: 84, lx: 58, ly: 176, ax: 84 + S(t * 3) * 10, ay: 270, bx: 112 + S(t * 3 + .7) * 12, by: 274, lean: S(t * 2) * 5, mouth: 1.1, open: .7, bh: 5, gy: 1.2, prop: 'balloon' }),
      hero: t => ({ up: 1, lean: 16, rx: 168, ry: 62, lx: 66, ly: 190, ax: 58, ay: 256 + S(t * 9) * 5, bx: 80, by: 270 - S(t * 9) * 5, mouth: 1.2, open: .4, ba: -5, bh: 1, prop: 'cape', wind: 1 }),
      umbrella: t => ({ rx: 126, ry: 146, lx: 74, ly: 194, hy: 204, tilt: S(t * 2) * 4, gy: -1.4, gx: S(t * 3), mouth: .4, mw: 7, ba: 3, bh: 4, prop: 'umbrella' }),
      party: t => ({ hy: 197 - A(S(t * 8)) * 11, ay: 276 - A(S(t * 8)) * 11, by: 276 - A(S(t * 8)) * 11, up: A(S(t * 8)) * .7, lx: 42, ly: 90 + S(t * 8) * 10, rx: 158, ry: 90 - S(t * 8) * 10, tilt: S(t * 4) * 8, mouth: 1.4, open: 1, eye: 'star', bh: 5, prop: 'hat', air: 'confetti' }),
      sign: t => ({ lx: 72, ly: 96, rx: 128, ry: 96, hy: 200 + S(t * 4) * 2, tilt: S(t * 2) * 4, mouth: 1.2, open: .6, bh: 4, prop: 'sign', gy: S(t * 1.2) }),
    };
  })();
  constructor(el, { color = '#ffd84d', act = 'idle', flip = false } = {}) {
    this.el = el; el.classList.add('doodle'); el.setAttribute('aria-hidden', 'true'); this.color = color;
    this.svg = document.createElementNS(Doodle.NS, 'svg'); this.svg.setAttribute('viewBox', '0 0 200 290'); this.g = document.createElementNS(Doodle.NS, 'g');
    this.p = {}; this.c = {}; const I = '#1a100c', SK = '#ffcfa3', JE = '#3f5fa8';
    const add = (k, fill, stroke, w, to = this.g) => { const e = document.createElementNS(Doodle.NS, 'path'); e.setAttribute('fill', fill); e.setAttribute('stroke', stroke); e.setAttribute('stroke-width', w); e.setAttribute('stroke-linecap', 'round'); e.setAttribute('stroke-linejoin', 'round');
      if (fill === 'none' && w < 7) { e.setAttribute('pathLength', 1); e.classList.add('ink'); } else e.classList.add('wash'); to.append(e); this.p[k] = e; };
    add('shadow', 'rgba(26,16,12,.16)', 'none', 0, this.svg); this.svg.append(this.g);
    for (let i = 0; i < 3; i++) add('b' + i, 'none', I, 3.5.toString()); // things behind him
    add('hood', color, I, 4); add('armL0', 'none', I, 16); add('armL1', 'none', color, 9); add('handL', SK, I, 3.6);
    add('legs0', 'none', I, 17); add('legs1', 'none', JE, 10); add('shoes', '#fff', I, 3.8); add('soles', 'none', I, 2.4);
    add('body', color, I, 4.4); add('pocket', 'none', I, 2.6); add('strings', 'none', I, 2.8);
    add('ears', SK, I, 3.8); add('head', SK, I, 4.4); add('blush', '#ff8f86', 'none', 0); add('hair', I, I, 3.5); add('shine', 'none', 'rgba(255,255,255,.55)', 3.2);
    add('white', '#fff', I, 2.6); add('pupil', I, 'none', 0); add('glint', '#fff', 'none', 0); add('eyeL', 'none', I, 4.2); add('eyeF', '#e0263c', I, 2.4);
    add('brow', 'none', I, 4.6); add('nose', 'none', I, 2.8); add('mouth', '#7a1620', I, 3.4); add('tongue', '#ff8f9b', 'none', 0); add('smile', 'none', I, 3.8);
    add('f0', 'none', I, 3.5); add('f1', 'none', I, 3.5); add('f2', 'none', I, 3.5); add('f3', 'none', I, 3.5);
    add('armR0', 'none', I, 16); add('armR1', 'none', color, 9); add('handR', SK, I, 3.6);
    for (let i = 4; i < 8; i++) add('f' + i, 'none', I, 3.5); for (let i = 0; i < 4; i++) add('a' + i, 'none', I, 3);
    ['b0', 'b1', 'b2', 'f0', 'f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'a0', 'a1', 'a2', 'a3', 'eyeL', 'smile'].forEach(k => { const e = this.p[k]; e.removeAttribute('pathLength'); e.classList.remove('ink'); e.classList.add('wash'); });
    this.txt = document.createElementNS(Doodle.NS, 'text'); this.txt.setAttribute('text-anchor', 'middle'); this.txt.setAttribute('style', "font:700 25px var(--hand,cursive);fill:#1a100c"); this.g.append(this.txt); this.sign = 'Hire me!';
    el.append(this.svg); this.bub = document.createElement('span'); this.bub.className = 'bub'; el.append(this.bub);
    this.seed = Float32Array.from({ length: 997 }, () => Math.random() - .5); this.off = 0; this.lag = [0, 0]; this.vel = [0, 0]; this.was = null;
    this.face(flip ? -1 : 1);
    this.name = act; this.t = 0; this.t0 = 0; this.s = { ...Doodle.base, ...Doodle.acts[act](0, 0) }; this.goal = this.s; this.last = 0; this.boil = 0; this.look = [0, 0]; this.blink = 2; this.on = false;
    this.draw();
  }
  wear(c) { if (c === this.color) return this; this.color = c; for (const k of ['hood', 'body']) this.p[k].setAttribute('fill', c); for (const k of ['armL1', 'armR1']) this.p[k].setAttribute('stroke', c); return this; } // a fresh hoodie
  face(d) { this.dir = d; this.svg.style.transform = d < 0 ? 'scaleX(-1)' : ''; return this; }
  set name(n) { if (n !== this._n) { this._n = n; this.t0 = this.t || 0; } } get name() { return this._n; }
  act(name, ms) { this._n = null; this.name = name; clearTimeout(this.back); if (ms) this.back = setTimeout(() => this.name = this.rest || 'idle', ms); return this; }
  say(txt, ms = 2200) { this.bub.textContent = txt; this.bub.classList.add('up'); clearTimeout(this.hush); this.hush = setTimeout(() => this.bub.classList.remove('up'), ms); return this; }
  tick(time) { // gsap ticker, seconds
    if (!this.on || time - this.last < .03) return;
    const dt = Math.min(.1, time - this.last); this.last = time; this.t += dt; this.blink -= dt; if (this.blink < -.13) this.blink = Math.random() < .2 ? .16 : 1.4 + Math.random() * 3.2; // sometimes a double blink
    this.boil += dt; if (this.boil > .125) { this.boil = 0; this.off = Math.random() * 997 | 0; }
    const g = this.goal = { ...Doodle.base, eye: 'dot', air: '', prop: '', mt: '', ...Doodle.acts[this.name](this.t, this.t - this.t0) }, k = 1 - Math.exp(-dt * (/walk|panic|sweep|kick|dance|rope|skate|cheer|party|juggle|music/.test(this.name) ? 26 : 11));
    for (const i in g) if (typeof g[i] === 'number') { const v = this.s[i]; this.s[i] = v === undefined ? g[i] : v + (g[i] - v) * k; } else this.s[i] = g[i];
    this.draw(dt);
  }
  draw(dt = 0) {
    const s = this.s, T = this.t, u = this.t - this.t0, I = '#1a100c'; let n = this.off;
    const J = a => this.seed[n++ % 997] * a, f = v => v.toFixed(1);
    const line = (pts, j = 1.6, close) => { // smooth curve through jittered points
      const q = pts.map(([x, y]) => [x + J(j), y + J(j)]), N = q.length; let d = `M${f(q[0][0])} ${f(q[0][1])}`;
      for (let i = 0; i < (close ? N : N - 1); i++) { const g = m => q[close ? (m + N) % N : Math.max(0, Math.min(N - 1, m))], a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2); d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`; } return d + (close ? 'Z' : ''); };
    const poly = (pts, j = 1.4, open) => pts.map(([x, y], i) => (i ? 'L' : 'M') + f(x + J(j)) + ' ' + f(y + J(j))).join('') + (open ? '' : 'Z');
    const joint = (x1, y1, x2, y2, l, side) => { const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1, m = Math.min(d, l * 2 - 1), h = Math.sqrt(l * l - m * m / 4); return [x1 + dx / 2 - dy / d * h * side, y1 + dy / 2 + dx / d * h * side]; };
    const oval = (cx, cy, rx, ry, N = 9, r = 0) => Array.from({ length: N }, (_, i) => { const a = i / N * 6.283, x = Math.cos(a) * rx, y = Math.sin(a) * ry; return [cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]; });
    const set = (k, d, fill, stroke, w) => { const e = this.p[k], c = this.c[k] || (this.c[k] = {}); if (c.d !== d) e.setAttribute('d', c.d = d); if (fill && c.f !== fill) e.setAttribute('fill', c.f = fill); if (stroke && c.s !== stroke) e.setAttribute('stroke', c.s = stroke); if (w && c.w !== w) e.setAttribute('stroke-width', c.w = w); };
    const heart = (x, y, z) => `M${f(x)} ${f(y + z)}C${f(x - z * 1.7)} ${f(y - z * .1)} ${f(x - z * .8)} ${f(y - z * 1.25)} ${f(x)} ${f(y - z * .35)}C${f(x + z * .8)} ${f(y - z * 1.25)} ${f(x + z * 1.7)} ${f(y - z * .1)} ${f(x)} ${f(y + z)}Z`;
    const star = (x, y, z, a = 0) => Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? z * .45 : z, q = a + i * .6283 - 1.571; return (i ? 'L' : 'M') + f(x + Math.cos(q) * r) + ' ' + f(y + Math.sin(q) * r); }).join('') + 'Z';
    const drop = (x, y, z) => `M${f(x)} ${f(y - z * 1.5)}C${f(x + z * .3)} ${f(y - z * .7)} ${f(x + z)} ${f(y - z * .2)} ${f(x + z)} ${f(y + z * .3)}A${f(z)} ${f(z)} 0 1 1 ${f(x - z)} ${f(y + z * .3)}C${f(x - z)} ${f(y - z * .2)} ${f(x - z * .3)} ${f(y - z * .7)} ${f(x)} ${f(y - z * 1.5)}Z`;
    this.g.setAttribute('transform', Math.abs(s.rot) > 1 ? `rotate(${f(s.rot)} 100 154)` : '');
    const cx = s.hx + s.lean, cy = s.hy - 58, hx = cx + s.dx + s.lean * .3, hy = cy - 40 + s.dy, r = s.tilt * Math.PI / 180;
    // hair and strings trail behind the head
    if (this.was && dt) { const a = [(hx - this.was[0]) / dt, (hy - this.was[1]) / dt]; for (const i of [0, 1]) { this.vel[i] += (-a[i] * .035 - this.lag[i]) * 90 * dt - this.vel[i] * 9 * dt; this.lag[i] = Math.max(-11, Math.min(11, this.lag[i] + this.vel[i] * dt)); } } this.was = [hx, hy];
    const gx = this.lag[0] + (s.wind || 0) * -9, gy = this.lag[1];
    const w = 1 - Math.min(1, s.up) * .4; set('shadow', line(oval(s.rot > 90 ? 100 : (s.ax + s.bx) / 2 + 2, 283, 44 * w, 6.5 * w, 8), 0, 1));
    // legs and sneakers
    const leg = (x, tx, ty) => { const a = joint(x, s.hy, tx, ty, 37.5, -1), b = joint(x, s.hy, tx, ty, 37.5, 1); return s.hy > 232 && b[1] < a[1] ? b : a; }; // sitting: knees up
    const kX = s.cross > .5, kA = kX ? [s.hx - 44, s.hy + 9] : leg(s.hx - 10, s.ax, s.ay - 6), kB = kX ? [s.hx + 44, s.hy + 9] : leg(s.hx + 10, s.bx, s.by - 6), L = line([[s.hx - 10, s.hy - 4], kA, [s.ax, s.ay - 8]], 1) + line([[s.hx + 10, s.hy - 4], kB, [s.bx, s.by - 8]], 1);
    set('legs0', L); set('legs1', L);
    const shoe = (x, y) => line([[x - 11, y - 8], [x - 2, y - 13], [x + 7, y - 8], [x + 18, y - 4], [x + 18, y + 3], [x + 3, y + 4], [x - 11, y + 3]], 1.2, 1); set('shoes', shoe(s.ax, s.ay) + shoe(s.bx, s.by)); set('soles', line([[s.ax - 10, s.ay - .5], [s.ax + 17, s.ay - .5]], 1) + line([[s.bx - 10, s.by - .5], [s.bx + 17, s.by - .5]], 1));
    // hoodie
    set('hood', line([[cx - 26, cy + 8], [cx - 23, cy - 9], [cx, cy - 15], [cx + 23, cy - 9], [cx + 26, cy + 8], [cx, cy + 12]], 1.4, 1));
    set('body', line([[cx - 23, cy + 3], [cx - 9, cy - 3], [cx + 9, cy - 3], [cx + 23, cy + 3], [cx + 27, cy + 32], [s.hx + 26, s.hy + 1], [s.hx + 12, s.hy + 7], [s.hx - 12, s.hy + 7], [s.hx - 26, s.hy + 1], [cx - 27, cy + 32]], 1.8, 1));
    set('pocket', line([[s.hx - 15, s.hy + 1], [s.hx - 10, s.hy - 15], [s.hx + 10, s.hy - 15], [s.hx + 15, s.hy + 1]], 1.4) + line([[cx - 14, cy + 1], [cx, cy + 9], [cx + 14, cy + 1]], 1.2));
    set('strings', line([[cx - 7, cy + 6], [cx - 8 + gx * .3, cy + 22 + gy * .3]], 1) + line([[cx + 7, cy + 6], [cx + 8 + gx * .3, cy + 20 + gy * .3]], 1));
    // arms: elbows always point away from the body
    const out = (x, y, tx, ty, d) => { const a = joint(x, y, tx, ty, 37, 1), b = joint(x, y, tx, ty, 37, -1); return Math.hypot(tx - x, ty - y) < 44 ? (a[1] > b[1] ? a : b) : (a[0] - b[0]) * d > 0 ? a : b; };
    const eL = out(cx - 20, cy + 11, s.lx, s.ly, -1), eR = out(cx + 20, cy + 11, s.rx, s.ry, 1), AL = line([[cx - 20, cy + 11], eL, [s.lx, s.ly]], 1), AR = line([[cx + 20, cy + 11], eR, [s.rx, s.ry]], 1);
    set('armL0', AL); set('armL1', AL); set('armR0', AR); set('armR1', AR); set('handL', line(oval(s.lx, s.ly, 8.6, 8.2, 7), 1.2, 1)); set('handR', line(oval(s.rx, s.ry, 8.6, 8.2, 7), 1.2, 1) + (s.prop === 'thumb' ? line([[s.rx - 4, s.ry - 6], [s.rx - 5, s.ry - 18], [s.rx + 1, s.ry - 20], [s.rx + 4, s.ry - 7]], 1) : s.name === 'idea' ? '' : ''));
    // head
    const P = (x, y) => [hx + x * Math.cos(r) - y * Math.sin(r), hy + x * Math.sin(r) + y * Math.cos(r)], Q = a => a.map(([x, y]) => P(x, y));
    const skin = s.red > .05 ? `rgb(255,${Math.round(207 - s.red * 66)},${Math.round(163 - s.red * 42)})` : '#ffcfa3';
    set('ears', line(oval(...P(-41, 3), 7, 9, 7, r), 1, 1) + line(oval(...P(41, 3), 7, 9, 7, r), 1, 1), skin);
    set('head', line(Q([[-40, -6], [-33, -29], [0, -39], [33, -29], [40, -6], [37, 16], [22, 32], [0, 37], [-22, 32], [-37, 16]]), 1.6, 1), skin);
    set('blush', line(oval(...P(-26, 14), 7.5, 4.6, 7), .4, 1) + line(oval(...P(28, 14), 7.5, 4.6, 7), .4, 1));
    const h = (x, y, k) => { const p = P(x, y); return [p[0] + gx * k, p[1] + gy * k]; };
    set('hair', line([h(-41, 2, 0), h(-46, -20, .2), h(-38, -36, .5), h(-37, -53, 1), h(-22, -46, .6), h(-12, -64, 1.3), h(1, -49, .6), h(16, -63, 1.3), h(22, -46, .6), h(39, -48, 1), h(39, -32, .4), h(46, -18, .2), h(41, 2, 0), h(35, -13, 0), h(20, -21, .1), h(7, -14, .2), h(-6, -24, .1), h(-22, -15, .1), h(-35, -12, 0)], 1.4, 1));
    set('shine', line([h(-28, -33, .5), h(-20, -37, .6), h(-13, -36, .6)], .8));
    // eyes: they follow the pointer unless the mood says otherwise
    const E = s.eye || 'dot', lk = [this.look[0] * this.dir, this.look[1]], ex = Math.max(-1.5, Math.min(1.5, lk[0] + (s.gx || 0))), ey = Math.max(-1.5, Math.min(1.5, lk[1] + (s.gy || 0))), fx = ex * 2.2, fy = ey * 1.2, lid = this.blink < 0 && E === 'dot' ? .05 : s.lid;
    let W = '', PU = '', GL = '', SL = '', EF = '';
    [-15, 17].forEach((x, i) => { const [X, Y] = P(x + fx, 1 + fy), z = E === 'wink' ? (i ? 'happy' : 'dot') : E;
      if (z === 'dot' && lid > .22) { const big = s.one && i ? 1.22 : 1, a = 9.4 * big, b = 11.6 * big * Math.min(1.25, lid), pr = (s.small ? 3.4 : 6) * big; W += line(oval(X, Y, a, b, 9), .7, 1); PU += line(oval(X + ex * 2.5, Y + ey * 2.8, pr, Math.min(b * .8, pr * 1.12), 8), .4, 1); GL += line(oval(X + ex * 2.5 + pr * .35, Y + ey * 2.8 - pr * .42, pr * .34, pr * .34, 6), 0, 1); }
      else if (z === 'dot' || z === 'shut') SL += line([[X - 9, Y - 1], [X, Y + 4], [X + 9, Y - 1]], .8);
      else if (z === 'happy') SL += line([[X - 9, Y + 4], [X, Y - 6], [X + 9, Y + 4]], .8);
      else if (z === 'squeeze') SL += poly(i ? [[X + 8, Y - 6], [X - 6, Y], [X + 8, Y + 6]] : [[X - 8, Y - 6], [X + 6, Y], [X - 8, Y + 6]], .8, 1);
      else if (z === 'heart') EF += heart(X, Y, 9.5 + Math.sin(T * 9) * 1.4); else if (z === 'star') EF += star(X, Y, 12, Math.sin(T * 5) * .3);
      else if (z === 'spiral') SL += line(Array.from({ length: 13 }, (_, k) => { const a = k * .85 + T * 7 * (i ? 1 : -1), q = 1 + k * .75; return [X + Math.cos(a) * q, Y + Math.sin(a) * q]; }), .2); });
    set('white', W); set('pupil', PU); set('glint', GL); set('eyeL', SL, null, null, E === 'spiral' ? 2.6 : 4.2); set('eyeF', EF, E === 'star' ? '#ffd84d' : '#e0263c');
    const B = (x, d) => Q([[x - 9 * d + fx * .6, -16 - s.bh + s.ba * .35], [x + fx * .6, -20 - s.bh], [x + 9 * d + fx * .6, -17 - s.bh - s.ba * .75]]); set('brow', line(B(-16, 1), 1) + line(B(18, -1), 1));
    set('nose', line(Q([[1 + fx * 1.3, 8 + fy], [5 + fx * 1.3, 12 + fy], [0 + fx * 1.3, 13 + fy]]), .8));
    // mouth
    const m = s.mouth, mw = s.mw, my = 21 + fy, o = s.open, mx = 1 + fx; let MO = '', TO = '', SM = '';
    if (s.mt === 'wavy') SM = line(Q([[-11, 1], [-6, -2], [-1, 2], [4, -2], [9, 2], [13, -1]].map(([x, y]) => [x + fx, y + my + 1])), .8);
    else if (s.mt === 'grit') { MO = line(Q([[-11, -4], [12, -4], [13, 5], [-12, 5]].map(([x, y]) => [x + fx, y + my])), .8, 1); SM = [-5, 1, 7].map(x => line(Q([[x + fx, my - 5], [x + fx, my + 5]]), .5)).join(''); }
    else if (o > .1) { const top = my - 3 - Math.max(0, m) * 1.5, up = m < 0 ? -m * 4 : 0, dn = 5 + o * 12; MO = line(Q([[mx - mw, top + up], [mx, top - up * .8 + (m > 0 ? 2 : 0)], [mx + mw, top + up], [mx + mw * .7, top + dn * (m > .2 ? .72 : .8)], [mx, top + dn], [mx - mw * .7, top + dn * (m > .2 ? .72 : .8)]]), .8, 1); if (o > .45) TO = line(oval(...P(mx, top + dn - 3.4), mw * .48, 3 * o, 7, r), .4, 1); }
    else SM = line(Q([[mx - mw, my - m * 2.5], [mx, my + m * 5], [mx + mw, my - m * 2.5]]), 1);
    set('mouth', MO, s.mt === 'grit' ? '#fff' : '#7a1620'); set('tongue', TO); set('smile', SM);
    // ---- things he holds. b = behind him, f0-f3 = under the right arm, f4-f7 = in front
    const D = {}, put = (k, d, fill = 'none', st = I, wd = 3.5) => D[k] = [d, fill, st, wd], q = s.prop, [Rx, Ry, Lx, Ly] = [s.rx, s.ry, s.lx, s.ly]; let label = '';
    const box = (x, y, w2, h2, a = 0) => [[-w2, -h2], [w2, -h2], [w2, h2], [-w2, h2]].map(([i, j]) => [x + i * Math.cos(a) - j * Math.sin(a), y + i * Math.sin(a) + j * Math.cos(a)]);
    if (q === 'broom') { const a = [Lx - 4, Ly - 24], b = [Rx + 22, 258]; put('f0', line([a, b], 1), 'none', I, 5); put('f1', poly([[b[0] - 9, b[1] - 6], [b[0] + 13, b[1] - 9], [b[0] + 28, 279], [b[0] - 14, 280]], 2), '#ffd84d'); }
    if (q === 'juggle') ['#ffd84d', '#ffb0cf', '#a5d5ff'].forEach((c, i) => { const v = (T * .95 + i / 3) % 1, d = i % 2 ? 1 : -1; put('f' + (4 + i), poly(box(cx + d * (40 - 80 * v), 172 - Math.sin(v * Math.PI) * 164, 10.5, 10.5, T * 5 + i)), c, I, 3); });
    if (q === 'mug') { put('f4', poly(box(Rx + 5, Ry - 8, 10, 10, -s.tilt * .03)) + line([[Rx + 15, Ry - 13], [Rx + 23, Ry - 13], [Rx + 23, Ry - 3], [Rx + 15, Ry - 2]], 1), '#fff'); put('f5', line([[Rx, Ry - 25], [Rx + 5, Ry - 32], [Rx, Ry - 40]], 2.4) + line([[Rx + 9, Ry - 25], [Rx + 14, Ry - 33], [Rx + 9, Ry - 42]], 2.4), 'none', I, 2.6); }
    if (q === 'laptop') { put('f4', poly([[68, 214], [134, 214], [138, 252], [64, 252]]), '#e9e2dd'); put('f5', line(oval(101, 233, 5.5, 5.5, 7), .8, 1), '#ff5b22', I, 2.4); }
    if (q === 'phone') { put('f4', poly(box(Rx + 4, Ry - 15, 9, 16, .14)), '#d6caff'); if (Math.sin(T * 1.6) > .93) put('f5', star(Rx + 4, Ry - 26, 26, T), '#fff', I, 2.5); }
    if (q === 'write') { put('f0', poly(box(Lx + 14, Ly - 6, 17, 17, -.08)) + `M${f(Lx + 5)} ${f(Ly - 12)}h17M${f(Lx + 5)} ${f(Ly - 5)}h${f(6 + (T * 9) % 11)}`, '#a5d5ff', I, 3); put('f4', line([[Rx - 5, Ry + 5], [Rx + 11, Ry - 19]], .8), 'none', I, 5.5); put('f5', line([[Rx - 1, Ry - 1], [Rx + 9, Ry - 16]], .4), 'none', '#ff5b22', 2.5); }
    if (q === 'glass') { put('f4', line([[Rx, Ry], [Rx + 4, Ry - 14]], .8), 'none', I, 6); put('f5', line(oval(Rx + 9, Ry - 30, 17, 17, 10), 1, 1), 'rgba(255,255,255,.62)', I, 4); put('f6', line([[Rx + 1, Ry - 36], [Rx + 7, Ry - 41]], .6), 'none', '#fff', 3.4); }
    if (q === 'plane') { const c = u % 2.6, fly = Math.max(0, c - .85), px = fly ? Rx + fly * 210 : Rx + 6, py = fly ? Ry - 14 - Math.sin(fly * 2.4) * 66 : Ry - 12, a = fly ? -Math.cos(fly * 2.4) * .5 : -.2, R = ([x, y]) => [px + x * Math.cos(a) - y * Math.sin(a), py + x * Math.sin(a) + y * Math.cos(a)]; if (c < 2.35) { put('f4', poly([[24, 0], [-18, -14], [-10, 0], [-18, 11]].map(R)), '#fff', I, 3); put('f5', poly([[24, 0], [-10, 0]].map(R), .6, 1), 'none', I, 2.4); } }
    if (q === 'rope') { const a = Math.sin(s.w + 1.4), z = Math.cos(s.w + 1.4), dd = line([[Lx, Ly], [Lx - 26, Ly + a * 62], [100, Ly + 12 + a * 104], [Rx + 26, Ry + a * 62], [Rx, Ry]], 1); put(z > 0 ? 'f7' : 'b0', dd, 'none', I, 3.4); }
    if (q === 'bar') { const y = (Ly + Ry) / 2; put('f4', line([[14, y], [186, y]], .8), 'none', I, 5); put('f5', poly(box(24, y, 6, 24)) + poly(box(176, y, 6, 24)), '#ff5b22'); put('f6', poly(box(12, y, 5, 16)) + poly(box(188, y, 5, 16)), '#a5d5ff'); }
    if (q === 'board') { put('b0', line([[42, 266], [56, 272], [150, 272], [166, 264]], 1), 'none', I, 9); put('b1', line([[44, 266], [57, 271.5], [149, 271.5], [164, 265]], 1), 'none', '#ffb0cf', 3.6); put('b2', line(oval(68, 280, 5.5, 5.5, 7), .6, 1) + line(oval(138, 280, 5.5, 5.5, 7), .6, 1), '#fff', I, 3); }
    if (q === 'balloon') { const bx = Rx + 6 + Math.sin(T * 2.2) * 8, by = Ry - 88; put('b0', line([[Rx, Ry], [Rx + 7, Ry - 24], [bx, by + 30]], .8), 'none', I, 2.4); put('b1', line([[bx - 25, by - 6], [bx - 15, by - 28], [bx + 9, by - 31], [bx + 25, by - 8], [bx + 12, by + 20], [bx, by + 29], [bx - 14, by + 19]], 1.2, 1), '#ffb0cf', I, 4); put('b2', line([[bx - 13, by - 10], [bx - 7, by - 20]], .6), 'none', '#fff', 4); }
    if (q === 'cape') put('b0', line([[cx - 20, cy + 4], [cx - 62, cy + 38 + Math.sin(T * 11) * 7], [cx - 92, cy + 76 + Math.sin(T * 11 + 1) * 11], [cx - 58, cy + 88 + Math.sin(T * 11 + 2) * 8], [cx - 8, cy + 62], [cx + 16, cy + 4]], 1.4, 1), '#e0263c', I, 4);
    if (q === 'umbrella') { const ux = Rx, uy = Ry - 106; put('b0', line([[Rx, Ry + 16], [ux, uy]], .8), 'none', I, 4.4); put('f4', line([[ux - 72, uy + 32], [ux - 52, uy - 4], [ux, uy - 25], [ux + 52, uy - 4], [ux + 72, uy + 32], [ux + 48, uy + 23], [ux + 24, uy + 32], [ux, uy + 23], [ux - 24, uy + 32], [ux - 48, uy + 23]], 1.2, 1), '#a5d5ff', I, 4); put('f5', line([[ux, uy - 25], [ux - 24, uy + 32]], .8) + line([[ux, uy - 25], [ux + 24, uy + 32]], .8), 'none', I, 2.4); }
    if (q === 'shades') { const y = (1 - (s.drop || 0)) * -80; put('f0', poly(Q([[-28, -9], [-2, -9], [-5, 10], [-24, 10]].map(([a, b]) => [a + fx, b + y])), .8) + poly(Q([[4, -9], [31, -9], [27, 10], [8, 10]].map(([a, b]) => [a + fx, b + y])), .8), I, I, 4); put('f1', line(Q([[-37, -7 + y], [38, -7 + y]]), .6), 'none', I, 4.6); put('f2', line(Q([[-21 + fx, 4 + y], [-14 + fx, -5 + y]]), .4) + line(Q([[12 + fx, 4 + y], [19 + fx, -5 + y]]), .4), 'none', '#fff', 3); }
    if (q === 'phones') { put('f0', line(Q([[-42, 0], [-41, -32], [0, -54], [41, -32], [42, 0]]), .8), 'none', I, 6); put('f1', line(oval(...P(-43, 4), 8, 13, 8, r), .8, 1) + line(oval(...P(43, 4), 8, 13, 8, r), .8, 1), '#ff5b22', I, 4); }
    if (q === 'hat') { put('f0', poly(Q([[-17, -48], [15, -50], [2, -92]])), '#a5d5ff', I, 4); put('f1', line(oval(...P(2, -93), 7, 7, 7), 2, 1), '#ffb0cf', I, 3); put('f2', line(Q([[-11, -62], [10, -56]]), .8) + line(Q([[-6, -74], [7, -69]]), .8), 'none', '#ff5b22', 3.5); }
    if (q === 'bulb') { const by = hy - 92 - Math.sin(T * 3) * 3; put('f4', line([[hx - 8, by + 17], [hx - 17, by + 2], [hx - 12, by - 15], [hx + 4, by - 19], [hx + 18, by - 9], [hx + 17, by + 5], [hx + 9, by + 17]], .8, 1), '#ffd84d', I, 3.6); put('f5', line([[hx - 7, by + 23], [hx + 8, by + 23]], .8) + line([[hx - 4, by + 29], [hx + 5, by + 29]], .8), 'none', I, 3.4); put('f6', [-2.4, -1.57, -.75, -3.2, .05].map(a => `M${f(hx + Math.cos(a) * 29)} ${f(by + Math.sin(a) * 29)}L${f(hx + Math.cos(a) * (37 + Math.sin(T * 12) * 3))} ${f(by + Math.sin(a) * (37 + Math.sin(T * 12) * 3))}`).join(''), 'none', I, 3.4); }
    if (q === 'sign') { const a = Math.sin(T * 2) * .05, x = 100 + s.hx - 100, y = 58; put('b0', '', 'none'); put('f4', poly(box(x, y, 72, 29, a)), '#fff', I, 4); label = this.sign; this.txt.setAttribute('transform', `translate(${f(x)} ${f(y + 9)}) rotate(${f(a * 57)})${this.dir < 0 ? ' scale(-1 1)' : ''}`); }
    // ---- what he feels, floating around him
    const air = s.air, loop = (k, i, m = 3) => (T * k + i / m) % 1, zz = (x, y, z) => `M${f(x)} ${f(y)}h${f(z)}L${f(x)} ${f(y + z)}h${f(z)}`, idx = [0, 1, 2];
    if (air === 'zzz') put('a0', idx.map(i => { const v = loop(.45, i); return zz(hx + 40 + v * 34, hy - 26 - v * 62, 8 + v * 13); }).join(''), 'none', I, 3.4);
    if (air === 'hearts') idx.forEach(i => { const v = loop(.55, i); put('a' + i, heart(hx + [-48, 50, 8][i] + Math.sin(v * 7 + i) * 7, hy - 14 - v * 66, 9 * Math.sin(Math.min(1, v * 1.25) * Math.PI) + .1), '#ff4d6d', I, 2.6); });
    if (air === 'spark') idx.forEach(i => { const v = loop(.7, i), z = 11 * Math.sin(v * Math.PI), x = hx + [-54, 52, 40][i], y = hy + [-26, -36, 8][i]; put('a' + i, `M${f(x)} ${f(y - z)}Q${f(x)} ${f(y)} ${f(x + z)} ${f(y)}Q${f(x)} ${f(y)} ${f(x)} ${f(y + z)}Q${f(x)} ${f(y)} ${f(x - z)} ${f(y)}Q${f(x)} ${f(y)} ${f(x)} ${f(y - z)}Z`, '#fff', I, 2.4); });
    if (air === 'sweat') idx.slice(0, 2).forEach(i => { const v = loop(.8, i, 2); put('a' + i, drop(hx + (i ? 49 : -49) + (i ? 1 : -1) * v * 9, hy - 16 + v * 26, 6 * Math.min(1, (1 - v) * 3)), '#a5d5ff', I, 2.6); });
    if (air === 'tear') { const v = loop(.6, 0, 1), [x, y] = P(-17, 12); put('a0', drop(x, y + v * 34, 6 * Math.min(1, v * 5, (1 - v) * 4)), '#a5d5ff', I, 2.6); }
    if (air === 'joy') idx.slice(0, 2).forEach(i => { const [x, y] = P(i ? 38 : -36, 2); put('a' + i, drop(x + Math.sin(T * 13 + i) * 1.5, y, 6), '#a5d5ff', I, 2.6); });
    if (air === 'flood') idx.slice(0, 2).forEach(i => { const [x, y] = P(i ? 20 : -18, 6), d = i ? 1 : -1; put('a' + i, line([[x, y], [x + d * 24, y - 12 + Math.sin(T * 14) * 3], [x + d * 44, y + 26], [x + d * 36, y + 26], [x + d * 21, y - 1], [x, y + 8]], 1.4, 1), '#a5d5ff', I, 2.8); });
    if (air === 'steam') { idx.slice(0, 2).forEach(i => { const v = loop(1.3, i, 2), d = i ? 1 : -1; put('a' + i, line(oval(hx + d * (54 + v * 20), hy - 6 - v * 10, 5 + v * 9, 4 + v * 7, 7), 1.6, 1), '#fff', I, 2.6); }); const [x, y] = P(27, -40); put('a2', `M${f(x - 8)} ${f(y - 3)}q6 0 6-7M${f(x + 3)} ${f(y - 10)}q0 7 7 7M${f(x - 8)} ${f(y + 3)}q6 0 6 7M${f(x + 3)} ${f(y + 10)}q0-7 7-7`, 'none', '#e0263c', 4); }
    if (air === 'bang') put('a0', poly([[hx + 50, hy - 62], [hx + 62, hy - 60], [hx + 53, hy - 30], [hx + 48, hy - 31]]) + line(oval(hx + 49, hy - 20, 4.5, 4.5, 7), .6, 1), '#ffd84d', I, 3);
    if (air === 'what') put('a0', line([[hx + 44, hy - 48], [hx + 50, hy - 60], [hx + 63, hy - 58], [hx + 63, hy - 46], [hx + 53, hy - 38], [hx + 52, hy - 29]], 1) + `M${f(hx + 51)} ${f(hy - 18)}h.6`, 'none', I, 5.5);
    if (air === 'dots') { const c = Math.floor(T * 2.6) % 4; put('a0', idx.slice(0, c).map(i => line(oval(hx + 44 + i * 12, hy - 34 - i * 11, 3 + i * 1.8, 3 + i * 1.8, 7), .5, 1)).join(''), '#fff', I, 2.8); }
    if (air === 'music') idx.slice(0, 2).forEach(i => { const v = loop(.6, i, 2), x = hx + (i ? 50 : -58) + Math.sin(v * 8) * 6, y = hy - 4 - v * 58, z = Math.min(1, v * 5, (1 - v) * 4); put('a' + i, z < .1 ? '' : line(oval(x, y, 6 * z, 4.5 * z, 7), .3, 1) + `M${f(x + 5 * z)} ${f(y)}v${f(-21 * z)}q${f(9 * z)} ${f(3 * z)} ${f(8 * z)} ${f(11 * z)}`, i ? '#ff5b22' : I, I, 3); });
    if (air === 'code') { const v = loop(.5, 0, 1), x = 146 + v * 10, y = 214 - v * 60; if (v < .9) put('a0', `M${f(x)} ${f(y - 7)}l-8 7l8 7M${f(x + 14)} ${f(y - 7)}l8 7l-8 7M${f(x + 9)} ${f(y - 9)}l-5 18`, 'none', I, 3.2); }
    if (air === 'stars') idx.forEach(i => { const a = T * 5 + i * 2.1; put('a' + i, star(hx + Math.cos(a) * 46, hy - 46 + Math.sin(a) * 10, 8), '#ffd84d', I, 2.4); });
    if (air === 'om') put('a0', [34, 46].map((z, i) => `M${f(hx - z - 14)} ${f(hy - 20)}A${z + 14} ${z + 14} 0 0 1 ${f(hx + z + 14)} ${f(hy - 20)}`).join(''), 'none', 'rgba(255,255,255,.75)', 3 + Math.sin(T * 3));
    if (air === 'confetti') ['#ffd84d', '#ffb0cf', '#a5d5ff', '#fff'].forEach((c, i) => put('a' + i, [0, 1, 2].map(k => { const v = (T * .7 + k / 3 + i * .13) % 1; return poly(box(cx + ((i * 4 + k) * 47 % 170) - 85, 20 + v * 210, 4.5, 3, T * 6 + i + k), 0); }).join(''), c, I, 1.8));
    for (const k of ['b0', 'b1', 'b2', 'f0', 'f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'a0', 'a1', 'a2', 'a3']) { const v = D[k]; v ? set(k, v[0], v[1], v[2], v[3]) : set(k, ''); }
    if (this.label !== label) this.txt.textContent = this.label = label;
  }
}
