// The simulation uses 9 × 6 cells. The renderer uses a 360 × 240 design space,
// independently rasterized for the physical pixels available on this display.
function createQuestBoard(canvas) {
  'use strict';
  const tile = 40,
    width = tile * 9,
    height = tile * 6;
  const backdrop = document.createElement('canvas');
  const terrain = backdrop.getContext('2d', { alpha: false });
  const ctx = canvas.getContext('2d', { alpha: false });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ink = '#101835';
  let level, state, world, transition, request, landscape, resolution;
  let destroyed = false,
    lastPaint = 0;

  // Keep both layers at the same resolution. A zoomed-in tab has a hard
  // limit of ~3.1 megapixels per layer to bound memory and fill rate.
  function fit() {
    const cssWidth = canvas.getBoundingClientRect().width;
    if (!cssWidth) return false;
    const pixels = Math.min(2160, Math.max(width, 3 * Math.ceil((cssWidth * devicePixelRatio) / 3)));
    if (pixels === canvas.width && landscape) return false;
    const scale = pixels / width;
    canvas.width = backdrop.width = pixels;
    canvas.height = backdrop.height = (pixels * 2) / 3;
    terrain.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    return true;
  }
  function refresh() {
    if (!destroyed && level && fit()) {
      landscape = drawQuestLandscape(terrain, level, world, tile);
      paint(performance.now());
    }
  }
  const observer = new ResizeObserver(refresh);
  observer.observe(canvas);
  // Moving a window to another display can change DPR without changing CSS width.
  function watchResolution() {
    resolution = matchMedia('(resolution: ' + devicePixelRatio + 'dppx)');
    resolution.addEventListener('change', watchResolution, { once: true });
    refresh();
  }
  watchResolution();

  function glow(x, y, r, color) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + '00');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function sparkle(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.quadraticCurveTo(x, y, x + r * Math.cos(a), y + r * Math.sin(a));
    }
    ctx.fill();
  }

  // Cache the fixed vector outlines. The pennant's moving edges use fresh paths.
  const spritePaths = new Map();
  function sprite(path, fill, edge, weight = 1) {
    if (typeof path === 'string') {
      if (!spritePaths.has(path)) spritePaths.set(path, new Path2D(path));
      path = spritePaths.get(path);
    }
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(path);
    }
    if (edge) {
      ctx.strokeStyle = edge;
      ctx.lineWidth = weight;
      ctx.stroke(path);
    }
  }
  function oval(x, y, rx, ry, fill, edge, weight) {
    const path = new Path2D();
    path.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
    sprite(path, fill, edge, weight);
  }
  function enamel(top, bottom, ...colors) {
    const g = ctx.createLinearGradient(0, top, 0, bottom);
    colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
    return g;
  }

  function jewel(x, y, t) {
    ctx.save();
    ctx.translate(x, y);
    const bob = Math.sin(t * 3 + x + y);
    oval(0, 8, 7 - bob, 1.8, '#5c382c44');
    ctx.translate(0, -5 - bob * 1.5);
    glow(0, 0, 20, '#ffbc32d6');
    ctx.lineJoin = 'round';
    const outline =
      'M-1.3 -10 Q0 -12.7 1.3 -10 L4.1 -5 10 -4 Q12.7 -3.5 10.7 -1.5 L6.5 2.8 7.4 8.5 Q7.8 11.4 5.4 10 L0 7.2 -5.4 10 Q-7.8 11.4 -7.4 8.5 L-6.5 2.8 -10.7 -1.5 Q-12.7 -3.5 -10 -4 L-4.1 -5 Z';
    ctx.translate(0, 1);
    sprite(outline, '#d0520e', '#76311e', 1.7);
    ctx.translate(0, -1);
    sprite(outline, enamel(-10, 10, '#ffffc1', '#ffea54', '#ff9b13'), '#a24a0b', 1.2);
    sprite('M0 -10 3.7 -4.1 10 -3 0 0 -6.4 8.6 -5.3 2.4Z', '#ffd425');
    sprite('M0 0 3.7 -4.1 10 -3 5.3 2.4 6.4 8.6 0 6Z', '#ffae10');
    sprite('M0 0 5.3 2.4 6.4 8.6Z M0 0 -6.4 8.6 0 6Z M0 0 3.7 -4.1 0 -10Z', '#ff8311');
    sprite('M0 -10 -3.7 -4.1 -10 -3 0 0Z M0 0 10 -3 5.3 2.4Z', '#fff88a');
    sprite('M-3.7 -4.1 0 -10 0 0Z M-5.3 2.4 0 0 -6.4 8.6Z', '#ffec32');
    for (const [u, v, r] of [
      [-4, -3.7, 3],
      [10, -9, 1.9 + bob],
      [-11, 5, 1.7 - bob],
    ]) {
      ctx.save();
      ctx.translate(u, v);
      ctx.scale(r, r);
      sprite('M0 -1 Q.1 -.1 1 0 Q.1 .1 0 1 Q-.1 .1 -1 0 Q-.1 -.1 0 -1', '#fff');
      ctx.restore();
    }
    ctx.restore();
  }

  function flag(x, y, t) {
    ctx.save();
    ctx.translate(x, Math.max(23, y));
    ctx.lineJoin = 'round';
    oval(0, 9, 13, 3.4, '#19265544');
    oval(0, 7, 11, 4, '#45547a', ink, 1.2);
    oval(0, 5.6, 11, 3.7, enamel(2, 9, '#f8ffff', '#9aaed2'), ink, 1.1);
    oval(0, 5, 7.2, 2, '#52638b');
    oval(0, 4.3, 6.5, 1.6, '#dce9fa');
    ctx.translate(-4, -17);
    sprite('M-1.5 0 H1.5 V21 Q0 22.4 -1.5 21Z', '#8095bd', ink, 1.2);
    sprite('M-.7 0 V20', null, '#fff');
    const tip = 4 + 1.7 * Math.sin(t * 4);
    const fold = 2 * Math.cos(t * 4);
    const wave = new Path2D(`M1 1 C8 -2 11 ${5 + fold} 19 ${tip} Q16 ${tip + 5} 10 10 Q6 11 1 14Z`);
    sprite(wave, enamel(0, 13, '#ffed68', '#ffb318', '#ff6815'), '#77321d', 1.2);
    ctx.save();
    ctx.clip(wave);
    sprite('M10 -1 Q8 6 10 11 L22 8 V0 Z', '#e648114d');
    ctx.restore();
    sprite('M2 2 Q6 .6 9 2.6 L8.5 4 Q6 2.5 2 3.6Z', '#ffffa1');
    sprite('M5.6 3.4 Q6 6 8 6.4 Q6 6.8 5.6 9.4 Q5.2 6.8 3.2 6.4 Q5.2 6 5.6 3.4', '#fff');
    oval(0, -0.6, 2.7, 2.7, enamel(-3, 2, '#ffffbd', '#ffb71e', '#e46809'), ink, 1.1);
    oval(-0.7, -1.6, 0.9, 0.7, '#fff');
    ctx.restore();
  }

  function robot(x, y, dir, t, jump) {
    // Leave room for the direction marker at the edges of the board.
    x = Math.max(dir === 3 ? 28 : 20, Math.min(width - (dir === 1 ? 28 : 20), x));
    const top = dir === 0 ? 30 : 26;
    y = Math.max(top, Math.min(height - (dir === 2 ? 21 : 18), y));
    ctx.save();
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.translate(x, y);
    oval(0, 9, 12 - jump * 0.65, 3.5, '#11264b52');
    oval(0, 9, 8 - jump * 0.5, 2, '#11264b44');
    ctx.translate(0, -Math.min(jump, y - top));
    ctx.scale(0.94, 0.94);

    const look = [0, 1.65, 0, -1.65][dir];
    const steel = enamel(-4, 7, '#45628c', '#192849', '#546f92');
    const pearl = enamel(-2, 7, '#fff', '#cee5ff', '#7a95c5');
    for (const sign of [-1, 1]) {
      ctx.save();
      ctx.scale(sign, 1);
      // Boots, shoulder joints and gauntlets.
      sprite('M1 4 H7 L8.3 7 Q9 10 6 10 H3 Q1 10 1 8Z', steel, ink, 1.2);
      sprite('M2 7 Q5 5 7.4 7 L7.8 8 H2Z', '#b9d6f6');
      ctx.rotate(-jump * 0.05);
      oval(8, 0, 3.6, 4.2, steel, ink, 1.2);
      sprite('M7 1 Q10 -2 12 1 L11.5 4 Q10 6 7 4Z', pearl, ink, 1.2);
      ctx.restore();
    }
    sprite('M-7 -4 H7 L6 4 Q5 8 0 7 Q-5 8 -6 4 Z', pearl, ink, 1.3);
    oval(look * 0.6, 2.8, 3, 2.2, '#243961');
    oval(look * 0.6, 2.8, 1.7, 1.2, '#59ffe1');

    // The head and visor follow the heading, keeping the eyes in view.
    ctx.save();
    ctx.translate(0, -0.42 * Math.sin(t * 2.5));
    if (dir !== 0) {
      ctx.save();
      ctx.translate(-look, -17);
      ctx.rotate(-look * 0.15);
      sprite('M0 0 V-5', null, ink, 2.1);
      oval(0, -6, 2.6, 2.6, '#25efc7', ink, 1.25);
      oval(-0.6, -6.8, 1, 0.8, '#fff');
      ctx.restore();
    }
    const shell = enamel(-18, 1, '#fff', '#effaff', '#bfd8f7', '#7290c1');
    sprite('M-12 -9 Q-12 -19 0 -19 Q12 -19 12 -9 V-6 Q12 1 0 1 Q-12 1 -12 -6Z', shell, ink, 1.4);
    sprite('M-8 -15 Q-5 -18 2 -17.6', null, '#fff', 1.2);
    for (const sign of [-1, 1]) {
      const u = sign * 12;
      oval(u, -8, 2.8, 5, shell, ink, 1.2);
      oval(u + sign * 0.5, -8, 1.35, 3.1, '#28628a');
      oval(u + sign * 0.5, -8.5, 0.68, 2, '#53ffe3');
    }
    ctx.translate(look, dir === 0 ? -1.3 : dir === 2 ? 0.6 : 0);
    const visor = enamel(-15, -2, '#456590', '#152847', '#081329', '#254166');
    sprite('M-9.5 -8 Q-9.5 -15 0 -15 Q9.5 -15 9.5 -8 Q9.5 -2 0 -2 Q-9.5 -2 -9.5 -8', visor, ink, 1);
    sprite('M-8 -9 Q-8 -14 1 -14 L-2 -11 Q-6 -11 -8 -9', '#b2e4ff48');
    const blink = t % 4.8 > 4.65;
    for (const sign of [-1, 1]) {
      const u = 3.9 * sign + look * 0.4;
      glow(u, -8, 4.4, '#06fff68a');
      oval(u, -8, 1.55, blink ? 0.55 : 2.8, '#57ffe0');
      if (!blink) oval(u - 0.25, -9.1, 0.85, 1.1, '#d7fffe');
    }
    ctx.restore();

    // An outlined compass chevron remains readable over any ground colour.
    ctx.translate(0, -4);
    ctx.rotate((dir * Math.PI) / 2);
    ctx.translate(0, -(dir === 0 ? 20 : dir === 2 ? 17 : 21) - 0.6 * Math.sin(t * 4));
    sprite('M-6 4 -7 .5 0 -5.5 7 .5 6 4 0 .2Z', '#1b5470', ink, 2.6);
    sprite('M-6 2 -6.5 .3 0 -5 6.5 .3 6 2 0 -.8Z', '#54ffda', '#aaffed', 1);
    ctx.restore();
  }

  function paint(now) {
    const t = reduced.matches ? 0 : now / 1000;
    const { ripples, sparks, light, crystals, goals } = landscape;
    ctx.drawImage(backdrop, 0, 0, width, height);
    ctx.lineCap = 'round';
    ctx.lineWidth = 0.65;
    ctx.strokeStyle = '#c8fbff9c';
    for (const [x, y, phase] of ripples) {
      const a = Math.sin(t * 1.6 + phase);
      if (a <= 0) continue;
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.moveTo(x + a, y);
      ctx.quadraticCurveTo(x + 3 * a, y + 0.6, x + 7 * a, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    for (const [x, y, phase] of sparks) {
      const a = Math.cos(phase + t * 1.3);
      if (a < 0) continue;
      const u = x + Math.sin(t + phase) * 4,
        v = y + a * 4;
      glow(u, v, 5, light + '54');
      sparkle(u, v, 0.45 + a * a * a * 1.95, light);
    }
    let hero = state;
    let x = hero.x,
      y = hero.y,
      jump = 0,
      burst = 0,
      bump = 0;
    if (transition) {
      const { to, start, duration } = transition;
      const progress = Math.min(1, Math.max(0, (now - start) / duration));
      const ease = progress * progress * (3 - 2 * progress);
      x += (to.x - x) * ease;
      y += (to.y - y) * ease;
      if (progress > 0.5) hero = to;
      if (state.x !== to.x || state.y !== to.y) {
        jump = Math.sin(progress * Math.PI) * 5;
        if (to.collected.length > state.collected.length) burst = Math.max(0, (progress - 0.5) * 2);
      } else if (to.op === 'F') {
        // The engine reports a blocked step at the current cell. Bounce off its edge.
        bump = Math.sin(progress * Math.PI);
        x += bump * 0.13 * [0, 1, 0, -1][hero.dir];
        y += bump * 0.13 * [-1, 0, 1, 0][hero.dir];
      } else if (state.dir !== to.dir) {
        jump = Math.sin(progress * Math.PI) * 2;
      }
      if (progress >= 1) {
        state = to;
        finish();
      }
    }
    for (const [u, v] of crystals) {
      if (!hero.collected.includes(Math.floor(u / tile) + ',' + Math.floor(v / tile))) jewel(u, v, t);
    }
    for (const [u, v] of goals) flag(u, v, t);
    robot((x + 0.5) * tile, (y + 0.5) * tile + 2, hero.dir, t, jump);
    if (burst > 0 && burst < 1) {
      for (let i = 0; i < 8; i++) {
        const theta = (i * Math.PI) / 4,
          r = 9 + burst * 19;
        const u = x * tile + 20 + r * Math.cos(theta),
          v = y * tile + 17 + r * Math.sin(theta);
        sparkle(u, v, (1 - burst) * 4, i % 2 ? '#fff499' : '#ffd444');
      }
    }
    if (bump > 0.2) {
      const u = x * tile + 20 + [0, 27, 0, -27][hero.dir],
        v = y * tile + 15 + [-27, 0, 27, 0][hero.dir];
      glow(u, v, 16, '#ff4938d0');
      ctx.strokeStyle = '#ffebd1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(u - 4, v - 4);
      ctx.lineTo(u + 4, v + 4);
      ctx.moveTo(u - 4, v + 4);
      ctx.lineTo(u + 4, v - 4);
      ctx.stroke();
    }
  }

  function finish() {
    transition?.resolve();
    transition = null;
  }
  function render(now) {
    if (reduced.matches || transition || !lastPaint || now - lastPaint >= 40) {
      paint(now);
      lastPaint = now;
    }
    if (!destroyed && (!reduced.matches || transition)) request = requestAnimationFrame(render);
  }
  function draw(map, pose, area) {
    if (destroyed) return;
    cancelAnimationFrame(request);
    finish();
    if (!landscape) fit();
    if (level !== map || world !== area) {
      level = map;
      world = area;
      landscape = drawQuestLandscape(terrain, level, world, tile);
    }
    state = pose;
    lastPaint = 0;
    render(performance.now());
  }
  function move(map, from, to, area, durationMs) {
    if (destroyed || reduced.matches || !(durationMs > 0)) {
      draw(map, to, area);
      return Promise.resolve();
    }
    draw(map, from, area);
    return new Promise((resolve) => {
      transition = { to, resolve, start: performance.now(), duration: durationMs };
    });
  }
  function motionChanged() {
    cancelAnimationFrame(request);
    lastPaint = 0;
    if (state) render(performance.now());
  }
  reduced.addEventListener('change', motionChanged);
  function destroy() {
    destroyed = true;
    observer.disconnect();
    resolution.removeEventListener('change', watchResolution);
    reduced.removeEventListener('change', motionChanged);
    cancelAnimationFrame(request);
    finish();
  }
  return { draw, move, destroy };
}
