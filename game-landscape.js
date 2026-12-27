// Vector scenery is painted just once per map or display size. Every detail
// uses map coordinates and a seeded generator, so a resize never moves a tree.
function drawQuestLandscape(ctx, level, world, tile) {
  'use strict';
  const themes = [
    {
      ocean: ['#24b6b5', '#066598', '#07416e'],
      surf: '#5ee5d5',
      bank: ['#193c47', '#537455', '#b9de62'],
      ground: ['#87bf46', '#45a550', '#137057'],
      leaves: ['#092f3f', '#075650', '#068162', '#4cc364', '#d5f077'],
      stone: ['#253b46', '#62877b', '#a8baa0', '#dfe6bc', '#fff7d8'],
      blossom: '#ffac53',
      light: '#fff891',
    },
    {
      ocean: ['#05ccce', '#058ebd', '#0e529f'],
      surf: '#6bfff8',
      bank: ['#794c48', '#c5874f', '#fff5b4'],
      ground: ['#fff0a2', '#ffc971', '#f8a05c'],
      leaves: ['#07324c', '#05645f', '#0c9963', '#81ce40', '#ecff81'],
      stone: ['#4f3946', '#ac6844', '#df9c64', '#ffdda0', '#fff8d1'],
      blossom: '#ff6464',
      light: '#cbfffd',
    },
    {
      ocean: ['#686dd3', '#393384', '#1b1954'],
      surf: '#9595f5',
      bank: ['#271e58', '#644fa0', '#e7a7e3'],
      ground: ['#cb75bd', '#764da3', '#512d87'],
      leaves: ['#231a55', '#4e298a', '#834acd', '#da7bdc', '#ffccfc'],
      stone: ['#36285c', '#725094', '#bc91ce', '#ead1f1', '#fff1ff'],
      blossom: '#ff90ac',
      light: '#ffcbff',
    },
    {
      ocean: ['#193675', '#0b1745', '#040b2b'],
      surf: '#3d77bc',
      bank: ['#091838', '#24438a', '#40cbd9'],
      ground: ['#2f74a2', '#224d93', '#152655'],
      leaves: ['#0b153b', '#123263', '#145db3', '#249edf', '#93f4fc'],
      stone: ['#172343', '#34618d', '#7ebbd0', '#bae6ec', '#edfdff'],
      blossom: '#47f1ef',
      light: '#abfaff',
    },
  ];
  const { ocean, surf, bank, ground, leaves, stone, blossom, light } = themes[world];
  const { grid } = level;
  const width = grid[0].length * tile,
    height = grid.length * tile;
  const ripples = [],
    sparks = [],
    goals = [],
    crystals = [],
    tiles = [];
  let seed = world + 1;
  for (const cell of grid.join('')) seed = Math.imul(seed, 31) + cell.charCodeAt(0);
  function rand(limit = 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return (seed / 4294967296) * limit;
  }
  function ramp(x, y, u, v, colors) {
    const gradient = ctx.createLinearGradient(x, y, u, v);
    colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
    return gradient;
  }
  function draw(path, fill, edge, weight = 1) {
    if (typeof path === 'string') path = new Path2D(path);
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
  function oval(x, y, w, h, color, angle = 0) {
    const p = new Path2D();
    p.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
    draw(p, color);
  }
  function panel(x, y, w, h, r, color, edge, weight) {
    const p = new Path2D();
    p.roundRect(x, y, w, h, r);
    draw(p, color, edge, weight);
  }
  function mist(x, y, w, h, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(w, h);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + '00');
    ctx.fillStyle = g;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  function place(x, y, scale, paint) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    paint();
    ctx.restore();
  }
  // Walk exposed edges with land on the right. At diagonal contacts take
  // the right turn to keep islands separate. The curves round off grid corners.
  function coastline() {
    const edges = new Map(),
      outline = new Path2D();
    const stride = grid[0].length + 1,
      delta = [1, stride, -1, -stride];
    function add(vertex, dir) {
      if (!edges.has(vertex)) edges.set(vertex, new Set());
      edges.get(vertex).add(dir);
    }
    grid.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] !== '#') continue;
        const v = y * stride + x;
        if (grid[y - 1]?.[x] !== '#') add(v, 0);
        if (row[x + 1] !== '#') add(v + 1, 1);
        if (grid[y + 1]?.[x] !== '#') add(v + 1 + stride, 2);
        if (row[x - 1] !== '#') add(v + stride, 3);
      }
    });
    function extend(x, end) {
      return x === 0 ? -18 : x === end ? x + 18 : x;
    }
    while (edges.size) {
      const start = edges.keys().next().value;
      let v = start,
        dir = edges.get(v).values().next().value;
      const points = [];
      do {
        const choices = edges.get(v);
        if (points.length && choices.size === 2) dir = (dir + 1) % 4;
        else dir = choices.values().next().value;
        choices.delete(dir);
        if (!choices.size) edges.delete(v);
        const x = extend((v % stride) * tile, width);
        const y = extend(Math.floor(v / stride) * tile, height);
        points.push([x + rand(12) - 6, y + rand(12) - 6]);
        v += delta[dir];
        const nextX = extend((v % stride) * tile, width);
        const nextY = extend(Math.floor(v / stride) * tile, height);
        points.push([(x + nextX) / 2 + rand(8) - 4, (y + nextY) / 2 + rand(8) - 4]);
      } while (v !== start);
      // Soften right angles without losing the irregularities of the bank.
      const contour = points.map(([x, y], i) => {
        const [ax, ay] = points.at(i - 1);
        const [bx, by] = points[(i + 1) % points.length];
        return [(ax + 4 * x + bx) / 6, (ay + 4 * y + by) / 6];
      });
      const [u, v0] = contour.at(-1);
      outline.moveTo((u + contour[0][0]) / 2, (v0 + contour[0][1]) / 2);
      contour.forEach(([x, y], i) => {
        const [a, b] = contour[(i + 1) % contour.length];
        outline.quadraticCurveTo(x, y, (x + a) / 2, (y + b) / 2);
      });
      outline.closePath();
    }
    return outline;
  }

  function flower() {
    for (let i = 0; i < 5; i++) {
      oval(0, -1.4, 0.85, 1.35, blossom);
      ctx.rotate(Math.PI * 0.4);
    }
    oval(0, 0, 0.84, 0.84, '#fffbc1');
  }
  function water() {
    ctx.fillStyle = ramp(0, 0, width * 0.42, height, ocean);
    ctx.fillRect(0, 0, width, height);
    for (let i = 0; i < 110; i++) {
      mist(rand(width), rand(height), 12 + rand(46), 7 + rand(19), i % 2 ? surf + '33' : '#06104132');
    }
    for (let i = 0; i < 425; i++) {
      const x = rand(width),
        y = rand(height);
      const open = grid[Math.floor(y / tile)][Math.floor(x / tile)] === '~';
      if (world === 3) {
        const r = 0.18 + rand(0.6);
        oval(x, y, r, r, i % 4 ? '#b7daffb8' : '#faf0ff');
        continue;
      }
      oval(x, y, 1 + rand(6), 0.15 + rand(0.52), i % 3 ? '#c7fff936' : '#12366735', rand(0.16) - 0.08);
      if (!open) continue;
      if (rand() < 0.23) ripples.push([x, y, rand(10)]);
      if (world === 0 && rand() < 0.09) {
        place(x, y, 0.56 + rand(0.66), () => {
          oval(0, 1, 5, 2.7, '#034266aa');
          draw('M0 0L5 -.7C4 -4 -5 -4 -5 0C-5 3 4 4 5 .6Z', '#79c450', '#145f55', 0.65);
          draw('M-4 -1Q-1 -3 3 -1.5', null, '#d5f884', 0.65);
          if (rand() < 0.5) place(0, -2, 0.73, flower);
        });
      }
    }
  }

  function islands() {
    const coast = coastline();
    // Each shelf follows exactly the same curve as the grass above it.
    ctx.save();
    ctx.translate(0, 5);
    for (const reach of [22, 17, 13, 10, 8, 7, 5, 4]) draw(coast, null, surf + '33', reach);
    if (world !== 3) draw(coast, null, '#cafff99c', 2.8);
    draw(coast, bank[0]);
    ctx.translate(0, -1.6);
    draw(coast, bank[1]);
    ctx.translate(0, -3.4);
    draw(coast, ramp(0, 0, width * 0.7, height, ground), bank[2], 1.45);
    ctx.clip(coast);
    for (let i = 0; i < 170; i++) {
      mist(rand(width), rand(height), 12 + rand(26), 7 + rand(21), i % 2 ? '#fffdb430' : '#04163b40');
    }
    for (let i = 0; i < 740; i++) {
      const x = rand(width),
        y = rand(height);
      if (world === 1 || rand() < 0.45) {
        oval(x, y, rand(1.6) + 0.3, 0.55, i % 3 ? '#fff9c94a' : '#10243c44');
      } else {
        place(x, y, rand(0.6) + 0.5, () => {
          draw(
            'M0 0Q-2 -3 -3 -3L-.6 0Q-1 -3 0 -5L.5 -1Q1 -3 3 -3L1 0Z',
            i % 3 ? '#10274354' : bank[2] + '99'
          );
        });
      }
      if (rand() < 0.09) place(x, y, 0.32 + rand(0.48), flower);
    }
    ctx.restore();
  }
  function bush() {
    oval(1, 1, 11, 3, '#07183663');
    for (const [x, y, s] of [
      [-5, -3, 4.4],
      [0, -5, 6],
      [5, -3, 4.4],
    ]) {
      oval(x, y, s + 1, s * 0.93, leaves[0]);
      oval(x, y - 1, s, s * 0.87, ramp(x - 1, y - s, x + 2, y + s * 0.5, [leaves[3], leaves[2], leaves[1]]));
      for (let i = 0; i < 6; i++) {
        const dx = rand(s * 1.3) - s * 0.65;
        oval(
          x + dx,
          y - s * 0.9 + rand(s * 0.72),
          1.65,
          0.85,
          i % 2 ? leaves[3] : leaves[4] + 'bc',
          dx * 0.35
        );
      }
    }
    if (rand() < 0.62) place(1, -6, 0.87, flower);
  }

  function pine() {
    ctx.rotate(rand(0.16) - 0.08);
    ctx.scale(0.85 + rand(0.25), 1);
    oval(2, 0, 13, 3, '#07274556');
    draw('M-4 -13H3L4 0Q-1 2 -4 0Z', '#704232', leaves[0]);
    draw('M-2 -1L-2 -10 0 -5 -1 -1Z', '#d88844');
    // Three tiers of curved boughs, with light falling from the upper left.
    const edge =
      'M0 -21 Q-5 -11 -15 -4 L-11 -4 -15 0 Q-9 0 -6 -2 L-8 1 Q-4 1 -1 -1 L0 2 Q4 2 7 -1 L6 1 Q11 2 16 0 L12 -4 15 -4 Q6 -10 0 -21Z';
    for (let k = 0; k < 3; k++) {
      place(0, -6 - k * 8, 1 - k * 0.18, () => {
        draw(edge, ramp(-5, -18, 4, 0, [leaves[3], leaves[2], leaves[1]]), leaves[0], 1.65);
        draw('M0 -20Q7 -9 14 -5L10 -6 15 0 6 -2 7 -5 1 -3 3 -6 -1 -7Z', '#03143555');
        draw(
          'M0 -20Q-7 -9 -14 -5L-9 -6 -13 -1 -6 -5 -7 -3 -2 -7 -2 -4 2 -8 -1 -8 2 -12Z',
          ramp(-5, -16, 0, -4, [leaves[4], leaves[3], leaves[2]])
        );
        draw('M-12 -5L-7 -9 -8 -7 -4 -9 M-8 -3L-4 -5 M-4 -12L0 -18', null, leaves[4] + 'b0', 0.72);
      });
    }
  }

  function palm() {
    oval(2, 0, 10, 3, '#7042356b');
    draw('M-5 0Q2 -15 2 -27L6 -27Q6 -10 1 1Z', '#ae633d', '#68323b', 1.3);
    draw('M-4 0Q2 -14 3 -25', null, '#ffb958', 1.6);
    draw('M-2 -7L3 -6M0 -13L5 -12M2 -19L6 -18', null, '#7e3741', 1);
    ctx.translate(3, -26);
    for (const a of [-1, 1]) {
      ctx.save();
      ctx.scale(a, 1);
      for (const angle of [-0.52, 0.17, 0.95]) {
        ctx.save();
        ctx.rotate(angle);
        draw(
          'M0 0Q12 -12 21 3L16 1 13 -2 14 1 10 0 7 -3 7 0Q3 1 0 0Z',
          ramp(9, -6, 10, 2, [leaves[4], leaves[2], leaves[1]]),
          leaves[0],
          0.9
        );
        draw('M1 0Q11 -7 19 1', null, leaves[3], 1.25);
        ctx.restore();
      }
      oval(1.75 * a, 1.5, 2, 2.6, '#76352a');
      oval(1.75 * a - 0.45, 0.7, 0.98, 1.12, '#f7a741');
      ctx.restore();
    }
  }

  function mushroom() {
    oval(0, 0, 3, 1.2, '#17324966');
    draw('M-1 0Q0 -4 -1 -6H1L1.5 0Z', '#fff2ca', '#6a4038', 0.5);
    draw(
      'M-4 -4Q-3 -9 0 -9Q3 -9 4 -4Q0 -2 -4 -4Z',
      ramp(-2, -8, 2, -4, ['#ffc66a', '#f34e40', '#ad323d']),
      '#70273c',
      0.6
    );
    oval(-1, -7, 0.95, 0.7, '#fffad2');
    oval(2, -5.5, 0.6, 0.6, '#fffad2');
  }

  function rock() {
    const c = world === 2 ? ['#442876', '#ab68d5', '#f2b5ff'] : ['#253956', '#658297', '#b8c7bb'];
    oval(1, 0, 10, 3, '#11224155');
    draw('M-9 -2L-7 -9 -2 -13 6 -11 9 -4 6 0 -5 1Z', ramp(-5, -9, 5, 0, [c[1], c[0]]), '#162542', 1);
    draw('M-7 -9L-2 -13 6 -11 2 -7 -4 -7Z', c[2]);
    draw('M-4 -7L2 -7 0 -2 -5 0Z', c[1]);
    draw('M-7 -9L-2 -12 2 -11', null, '#f0ffff9a', 0.8);
  }
  function crystalOutcrop() {
    mist(0, -10, 22, 28, '#e990ff9a');
    for (const [x, tilt, s] of [
      [-3, -0.55, 0.71],
      [4, 0.53, 0.64],
      [0, 0.08, 1],
    ]) {
      place(x, 0, s, () => {
        ctx.rotate(tilt);
        draw(
          'M-6 -1L-7 -21 0 -31 6 -21 5 -2 0 1Z',
          ramp(0, -30, 0, 0, ['#ffcefc', '#b478ff', '#5023a1']),
          '#391866',
          1.4
        );
        draw('M-7 -21L0 -31 -2 -19 -5 -3Z', '#ffe7ff');
        draw('M0 -31L6 -21 -2 -19Z', '#f8a1fc');
        draw('M-2 -19L6 -21 5 -2 0 1Z', '#7532cd70');
        draw('M-2 -19L0 -4M-7 -21L-2 -19 5 -21', null, '#ffdaff', 0.85);
      });
    }
  }

  function ruin() {
    const marble = ramp(-8, 0, 8, 0, ['#73b0dc', '#2d5599', '#0b295c']);
    panel(-8, -28, 16, 25, 1, marble, leaves[0]);
    for (const y of [-32, -7]) {
      panel(-11, y, 22, 7, 1.8, marble, leaves[0], 1.3);
      panel(-10, y + 0.2, 20, 1.2, 0.6, '#7bc4ea');
    }
    draw('M-5 -24V-9 M5 -24V-9', null, '#113052', 0.85);
    mist(0, -16, 14, 14, '#3becffb0');
    draw('M0 -21L3 -16 0 -11 -3 -16Z', '#21a9de', '#9ffff7', 1.2);
    draw('M-9 -31L-2 -29 -5 -25 -12 -26Z', leaves[2]);
    oval(-8, -29, 4, 1, leaves[3]);
  }
  function scenery() {
    const objects = [];
    const tree = [pine, palm, crystalOutcrop, ruin][world];
    grid.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = (i + 0.5) * tile,
          y = (j + 0.5) * tile;
        if (row[i] === '#') {
          const a = x + rand(12) - 6,
            b = y + 5 + rand(9),
            n = rand();
          const main = n < 0.14 ? rock : n < 0.3 ? bush : tree;
          // Leave a little air in front of the path. Tall objects drawn
          // immediately below the trail should keep their tips visible.
          const belowPath = j && !'#~'.includes(grid[j - 1][i]);
          const size = belowPath ? 0.71 + rand(0.15) : 0.74 + rand(0.5);
          objects.push([a, b, size, main]);
          if (world === 0 && rand() < 0.45) {
            objects.push([a - 12, b + 1, 0.6 + rand(0.5), mushroom]);
            objects.push([a - 8, b + 1, 0.46 + rand(0.22), mushroom]);
          }
          if (world === 0 && !belowPath && rand() < 0.35)
            objects.push([a + 12, b - 5, 0.55 + rand(0.23), pine]);
          if (world === 2 && rand() < 0.37) objects.push([a + 11, b - 3, 0.58 + rand(0.25), pine]);
          if (rand() < 0.86)
            objects.push([
              a + (rand() < 0.5 ? -10 : 10),
              b + 3,
              0.48 + rand(0.38),
              rand() < 0.24 ? rock : bush,
            ]);
          if (main === rock) objects.push([a - 9, b - 2, 0.7, rock]);
        } else if (row[i] !== '~') {
          tiles.push([x, y]);
          if (row[i] === '*') crystals.push([x, y]);
          if (row[i] === 'G') goals.push([x, y]);
        }
      }
    });
    for (const [x, y, s, object] of objects.sort((a, b) => a[1] - b[1])) {
      mist(x + 4, y, 19 * s, 5 * s, '#021c3a9c');
      place(x, y, s, object);
    }
    for (let i = 0; i < 36; i++) {
      const x = rand(width),
        y = rand(height);
      if ('#~'.includes(grid[Math.floor(y / tile)][Math.floor(x / tile)])) sparks.push([x, y, rand(12)]);
    }
  }

  function trailStone(x, y) {
    ctx.save();
    ctx.translate(x, y);
    panel(-19.45, -18, 38.9, 38, 5, ramp(-19, 8, 19, 17, [stone[2], stone[1], stone[0]]), stone[0], 1.25);
    draw('M-15 14V19M-6 14V19M7 14V19M15 14V19', null, '#15294b5c', 1.1);
    draw('M-13 15V18M-5 15V18M8 15V18', null, '#ffffff5e', 1);
    panel(-19.45, -19.35, 38.9, 34.6, 4.8, stone[2], stone[0], 1.25);
    panel(-18.75, -18.6, 37.5, 31.65, 4.1, ramp(-11, -18, 9, 13, [stone[4], stone[3], stone[2]]));
    panel(-17, -17, 34.2, 28.7, 3, ramp(-9, -13, 8, 19, [stone[4], stone[3]]), stone[2], 0.5);
    draw('M-18 -5V-13Q-18 -18 -13 -18H11', null, '#ffffffc0', 1.25);
    for (const u of [-14.2, 14.2]) {
      for (const v of [-14, 9]) {
        oval(u, v + 0.65, 0.96, 0.96, '#ffffffa6');
        oval(u, v, 0.96, 0.96, stone[2]);
      }
    }
    draw('M-3 -2.5L0 -5.5 3 -2.5 0 .5Z', stone[2] + '65', stone[4], 0.6);
    ctx.restore();
  }
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  water();
  islands();
  scenery();
  if (world !== 3) {
    for (const [x, w] of [
      [82, 24],
      [115, 8],
      [210, 36],
      [310, 18],
    ]) {
      const shaft = ramp(x, 0, x - 68, 130, ['#ffffbe24', '#fffaae00']);
      draw(`M${x} 0h${w}l-79 140h${-w * 1.5}Z`, shaft);
    }
  }
  const shade = ctx.createRadialGradient(180, 112, 44, 180, 112, 217);
  shade.addColorStop(0, '#02152c0f');
  shade.addColorStop(0.72, '#05163a40');
  shade.addColorStop(1, '#060e2caa');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, height);
  for (const [x, y] of tiles) {
    panel(x - 21, y - 17, 43, 41, 6, '#03173869');
    panel(x - 20, y - 17, 41, 39, 5, '#04163166');
  }
  for (const [x, y] of tiles) trailStone(x, y);
  ctx.restore();
  return { ripples, sparks, goals, crystals, light };
}
