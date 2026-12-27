// Pixel-space artwork: bake terrain once per map; animate only the actors and lights.
function createQuestBoard(canvas) {
  'use strict';
  const tile = 40,
    width = tile * 9,
    height = tile * 6;
  const backdrop = document.createElement('canvas');
  canvas.width = backdrop.width = width;
  canvas.height = backdrop.height = height;
  const front = canvas.getContext('2d', { alpha: false });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ink = '#101835';
  const themes = [
    {
      soil: ['#133d43', '#16544a', '#20634b', '#287450', '#3d8752', '#86ba52'],
      leaves: ['#0b293a', '#0c4042', '#0d6051', '#188462', '#48ae63', '#9cd858'],
      water: ['#104674', '#105986', '#10769b', '#20a2b3', '#6ce2d4'],
      stone: ['#172b3d', '#31535a', '#55837b', '#8eae89', '#c7dca7', '#eff5c4'],
      flower: '#ffb764',
      light: '#ffef86',
    },
    {
      soil: ['#555035', '#88843f', '#a8a352', '#bfc05b', '#dbd773', '#ffe88a'],
      leaves: ['#073b46', '#0b5a52', '#188564', '#46aa4f', '#a1d950', '#f9f78b'],
      water: ['#15518c', '#14679d', '#0d88ac', '#19bcc2', '#97fff0'],
      stone: ['#242342', '#694755', '#b47956', '#dfae78', '#ffe1a3', '#fff6d4'],
      flower: '#ff6245',
      light: '#dbffff',
    },
    {
      soil: ['#252454', '#342f67', '#45397f', '#58418b', '#704d9c', '#b682cc'],
      leaves: ['#1c1c4a', '#393373', '#594591', '#8862bc', '#c887dc', '#f1b5e7'],
      water: ['#191a47', '#252564', '#35358f', '#5551ad', '#9b91ff'],
      stone: ['#1c1a40', '#4d3b6e', '#836299', '#b090cf', '#ddc5f1', '#ffebff'],
      flower: '#ff8fbb',
      light: '#fabdff',
    },
    {
      soil: ['#111c44', '#142456', '#1a2f64', '#203d77', '#2c5792', '#5296bb'],
      leaves: ['#0d1639', '#172958', '#203b80', '#275ca0', '#4394bf', '#6eddd8'],
      water: ['#060e29', '#0a1436', '#101d49', '#1c3264', '#456ab0'],
      stone: ['#111838', '#27406c', '#4075a2', '#739cbe', '#a4ddea', '#d2fffa'],
      flower: '#6cf8ff',
      light: '#9affe8',
    },
  ];
  let ctx,
    level,
    state,
    theme,
    world,
    transition,
    request,
    seed,
    destroyed = false;
  let ripples, sparks, goals, crystals;
  let lastPaint = 0;

  // A map always grows the same forest, including after a retry.
  function random(n) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((seed / 4294967296) * n);
  }
  function box(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function bevel(x, y, w, h, r, color) {
    box(x + r, y, w - r * 2, h, color);
    box(x, y + r, w, h - r * 2, color);
    for (let i = 1; i < r; i++) {
      box(x + r - i, y + i, w - 2 * (r - i), h - 2 * i, color);
    }
  }
  function glow(x, y, r, color) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + '00');
    box(x - r, y - r, 2 * r, 2 * r, g);
  }
  function sparkle(x, y, r, color) {
    box(x - r, y, 2 * r + 1, 1, color);
    box(x, y - r, 1, 2 * r + 1, color);
  }
  function land(x, y) {
    return level.grid[Math.max(0, Math.min(5, y))][Math.max(0, Math.min(8, x))] === '#' ? 1 : 0;
  }

  // Sample a continuous coastline between the wilderness cells. The lower
  // contour adds a vertical bank so the grassy islands stand above the stream.
  function shore(x, y) {
    const u = x / tile - 0.5,
      v = y / tile - 0.5;
    const i = Math.floor(u),
      j = Math.floor(v);
    const a = u - i,
      b = v - j;
    return (
      (land(i, j) * (1 - a) + land(i + 1, j) * a) * (1 - b) +
      (land(i, j + 1) * (1 - a) + land(i + 1, j + 1) * a) * b +
      0.035 * Math.sin(x * 0.31 + y * 0.52) +
      0.07 * Math.sin(y * 0.14 - x * 0.24)
    );
  }
  function terrain() {
    const { soil, water, leaves } = theme;
    const field = [];
    // Upload the terrain in one pass. Each sample paints a pair of pixels
    // and the row is doubled, so the texture stays coarser than the sprites.
    const terrainImage = ctx.createImageData(width, height);
    const pixels = terrainImage.data;
    const swatches = {};
    for (const color of [...soil, ...water]) {
      const rgb = color
        .slice(1)
        .match(/../g)
        .map((hex) => parseInt(hex, 16));
      swatches[color] = new Uint8ClampedArray([...rgb, 255, ...rgb, 255]);
    }
    for (let y = 0; y < height; y += 2) {
      const row = [];
      for (let x = 0; x < width; x += 2) {
        const edge = shore(x, y);
        row.push(edge);
        const depth = Math.max(edge, field.at(-1)?.[x / 2] || 0, field.at(-2)?.[x / 2] || 0);
        const pattern = Math.sin(x * 0.06 + y * 0.13) + Math.sin(x * 0.13 - y * 0.09);
        let color;
        if (edge > 0.48) {
          color = edge < 0.55 ? soil[5] : soil[pattern > 0.9 ? 4 : pattern > -0.4 ? 3 : 2];
        } else if (depth > 0.48) color = soil[0];
        else if (depth > 0.38) color = water[4];
        else if (edge > 0.23) color = water[3];
        else color = water[pattern > 0.65 ? 2 : 1];
        pixels.set(swatches[color], (y * width + x) * 4);
      }
      pixels.copyWithin((y + 1) * width * 4, y * width * 4, (y + 1) * width * 4);
      field.push(row);
    }
    ctx.putImageData(terrainImage, 0, 0);
    for (let i = 0; i < 1120; i++) {
      const x = random(width),
        y = random(height);
      const terrain = shore(x, y);
      if (terrain > 0.53) {
        const light = soil[random(3) + 3];
        box(x, y, 4 + random(3), 2, soil[1]);
        box(x + 1, y - 1, 3, 2, light);
        box(x, y - 2, 1, 2, light);
        if (!random(3)) box(x + 3, y - 3, 2, 3, light);
        if (!random(9)) {
          box(x, y - 4, 3, 3, theme.flower);
          box(x, y - 4, 2, 1, '#fff2bb');
        }
      } else if (terrain < 0.24 && world !== 3) {
        box(x, y, random(9) + 1, 1 + random(2), water[random(3)]);
        if (!random(9)) {
          const phase = random(10);
          if (x % tile < 26 && level.grid[Math.floor(y / tile)][Math.floor(x / tile)] === '~')
            ripples.push([x, y, phase]);
        }
        if (!random(35) && world === 0) {
          bevel(x - 5, y, 10, 5, 1, leaves[1]);
          bevel(x - 5, y - 1, 10, 4, 1, leaves[4]);
          box(x - 3, y - 1, 5, 1, leaves[5]);
          box(x - 1, y + 1, 2, 2, water[1]);
          if (random(2)) sparkle(x + 1, y - 2, 2, '#ffb8ca');
        }
      } else if (world === 3 && !random(4)) {
        sparkle(x, y, random(10) ? 0 : 1, random(2) ? '#adbeff' : '#6376ba');
      }
    }
  }

  function bush(x, y, r) {
    const c = theme.leaves;
    bevel(x - r, y - 3, 2 * r, 6, 3, c[0]);
    for (const [a, b] of [
      [-1, 0],
      [1, 0],
      [0, -1],
    ]) {
      const i = x + Math.round(a * r * 0.5) - 5,
        j = y + Math.round(b * r * 0.48) - 8;
      bevel(i, j, 11, 10, 3, c[1]);
      bevel(i, j, 10, 8, 3, c[2]);
      bevel(i, j, 8, 6, 2, c[3 + random(2)]);
      box(i + 2, j, 4, 2, c[5]);
      box(i, j + 2, 2, 2, c[4]);
      if (!random(2)) box(i + 6, j + 3, 2, 2, theme.flower);
    }
  }

  function pine(x, y, h) {
    const c = theme.leaves;
    bevel(x - 8, y - 5, 22, 8, 3, '#09172f77');
    box(x - 4, y - 12, 8, 13, c[0]);
    box(x - 2, y - 9, 4, 9, '#69403c');
    box(x - 2, y - 7, 2, 6, '#ba7350');
    // Draw each bough from the tips inward, with sun on its left edge.
    for (let k = 0; k < 3; k++) {
      const r = Math.round(h * (0.38 - k * 0.06));
      const base = y - 7 - Math.round(k * h * 0.23);
      const rows = Math.floor(h * 0.19);
      for (let j = 0; j < rows; j++) {
        const w = Math.ceil(r * (1 - j / rows));
        const a = x - w,
          b = base - j * 2;
        box(a - 1, b, 2 * w + 2, j === 0 ? 3 : 2, c[0]);
        box(a, b, 2 * w, 2, c[1]);
        box(a, b, Math.max(1, Math.ceil(w * 1.56)), 2, c[2]);
        box(a, b, w + random(2), 2, c[3]);
        box(a, b, Math.ceil(w * 0.48) + 1, 2, c[4]);
        if (random(3)) box(a, b, 2, 2, c[5]);
        if (!j) {
          for (let i = -w; i < w - 2; i += 4) {
            const len = random(3) + 1;
            box(x + i, b + 1, 3, len + 1, c[0]);
            box(x + i, b + 1, 2, len, c[i < 0 ? 3 : 1]);
          }
        } else if (w > 5) {
          box(x + random(w) - 3, b, 2, 3, c[2]);
          box(x - w + random(w), b - 1, 2, 2, c[4]);
        }
      }
    }
  }

  function palm(x, y) {
    const c = theme.leaves;
    bevel(x - 7, y, 14, 4, 2, '#2c294e66');
    for (let j = 0; j < 9; j++) {
      const a = x + Math.floor(j * j * 0.073) - 4,
        b = y - j * 3;
      box(a, b, 6, 4, '#653844');
      box(a + 1, b, 4, 3, '#ae633f');
      box(a + 1, b, 2, 2, '#ffbe68');
    }
    // Three curling fronds spread from each side of the trunk.
    for (const sign of [-1, 1]) {
      for (const [length, slope] of [
        [13, -0.57],
        [18, 0.08],
        [10, 0.93],
      ]) {
        for (let i = 0; i < length; i++) {
          const u = x + 4 + sign * i;
          const f = i / length;
          const v = y - 25 + Math.round(f * (f - 1) * 22 + i * slope);
          const len = 2 + Math.round(Math.sin(f * Math.PI) * 7) - (i % 4 === 3 ? 2 : 0);
          box(u, v, 1, len + 1, c[0]);
          box(u, v, 1, len, c[2]);
          box(u, v, 1, Math.ceil(len * 0.6), c[3]);
          box(u, v, 1, 2, c[4]);
          if (i < length * 0.65) box(u, v, 1, 1, c[5]);
        }
      }
      bevel(x + sign * 2, y - 24, 5, 5, 1, '#703c39');
      box(x + sign * 2 + 1, y - 24, 2, 2, '#e99548');
    }
  }

  function rocks(x, y) {
    const c = world === 2 ? theme.leaves : ['#14243a', '#243d54', '#405671', '#577485', '#98aaa3', '#b6cdc1'];
    for (const i of [2, 0, 1]) {
      const r = 5 + random(5);
      const a = x - 16 + i * 8,
        b = y - r * 2 - (i === 2 ? 5 : 0);
      const h = world === 2 ? r * 3 : r * 2;
      bevel(a, b, 2 * r, h, 3, c[0]);
      bevel(a + 1, b + 1, 2 * r - 2, h - 3, 3, c[1]);
      bevel(a + 1, b + 1, r + 1, h - 4, 2, c[2]);
      bevel(a + 1, b + 1, r + 2, r - 1, 2, c[3]);
      box(a + 3, b + 1, r - 1, 2, c[4]);
      box(a + 1, b + 3, 2, 2, c[5]);
    }
  }

  function ruin(x, y) {
    const c = theme.leaves;
    bevel(x - 9, y - 30, 18, 30, 3, c[0]);
    box(x - 7, y - 30, 14, 28, c[1]);
    box(x - 7, y - 30, 3, 28, c[3]);
    for (const b of [y - 31, y - 6]) {
      bevel(x - 12, b, 24, 7, 2, c[0]);
      bevel(x - 11, b, 22, 4, 1, c[3]);
      box(x - 10, b, 18, 1, c[4]);
    }
    glow(x, y - 16, 14, '#52edff6b');
    for (let j = -4; j <= 4; j++) {
      const r = 4 - Math.abs(j);
      box(x - r, y - 16 + j, 2, 1, c[5]);
      box(x + r, y - 16 + j, 2, 1, c[5]);
    }
  }

  function slab(x, y, cell) {
    const c = theme.stone;
    bevel(x - 19, y - 15, 39, 38, 3, '#08173377');
    bevel(x - 20, y - 20, 40, 41, 3, c[0]);
    bevel(x - 19, y - 18, 38, 38, 2, c[1]);
    for (let j = 0; j < 4; j++) {
      const edge = x - 18 + j * 9;
      box(edge, y + 13, 8, 4 + random(3), c[2]);
      box(edge, y + 13, 3, 5, c[3]);
    }
    bevel(x - 19, y - 19, 38, 34, 2, c[3]);
    bevel(x - 18, y - 18, 36, 30, 2, c[4]);
    box(x - 16, y - 18, 32, 2, c[5]);
    box(x - 18, y - 16, 2, 24, c[5]);
    for (let j = 0; j < 5; j++) {
      const u = x - 14 + random(27),
        v = y - 13 + random(21);
      box(u, v, 2 + random(4), 2, j % 2 ? c[5] : c[3]);
    }
    for (const i of [-1, 1]) {
      box(x + i * 14 - 1, y - 14, 2, 2, c[3]);
      box(x + i * 14 - 1, y + 8, 2, 2, c[3]);
    }
    if (cell === '*') crystals.push([x, y]);
    if (cell === 'G') goals.push([x, y]);
  }

  function scenery() {
    ctx = backdrop.getContext('2d', { alpha: false });
    seed = world + 1;
    for (const row of level.grid) {
      for (const cell of row) seed = Math.imul(seed, 31) + cell.charCodeAt(0);
    }
    ripples = [];
    crystals = [];
    goals = [];
    sparks = [];
    terrain();
    const tiles = [];
    level.grid.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = i * tile + 20,
          y = j * tile + 20;
        if (row[i] === '#') {
          const variation = random(10);
          const a = x - 4 + random(10),
            b = y + 9 + random(8);
          if (variation < 2) rocks(a, b);
          else if (variation < 4) bush(a, b - 5, 10);
          else if (world === 1) palm(a, b);
          else if (world === 3 && variation < 8) ruin(a, b);
          else pine(a, b, 32 + random(12));
          if (random(3)) bush(a - 16 + random(30), b + 4, 6);
        } else if (row[i] !== '~') tiles.push([x, y, row[i]]);
      }
    });
    for (let i = 0; i < 42; i++) {
      const x = random(width),
        y = random(height);
      if ('#~'.includes(level.grid[Math.floor(y / tile)][Math.floor(x / tile)])) {
        sparks.push([x, y, random(35)]);
      }
    }
    const shade = ctx.createRadialGradient(180, 120, 50, 180, 120, 220);
    shade.addColorStop(0, '#090f2b00');
    shade.addColorStop(1, '#080a2aa8');
    box(0, 0, width, height, shade);
    if (world !== 3) {
      for (const u of [62, 94, 210, 300]) {
        for (let y = 0; y < 158; y += 2) {
          ctx.globalAlpha = (1 - y / 158) * 0.08;
          box(u - y * 0.56, y, u === 94 ? 9 : 27, 2, '#fff69f');
        }
      }
      ctx.globalAlpha = 1;
    }
    tiles.forEach(([x, y]) => bevel(x - 21, y - 18, 43, 43, 3, '#06163473'));
    tiles.forEach((args) => slab(...args));
  }

  const star = [
    '         ###         ',
    '        #yyy#        ',
    '        #wyj#        ',
    '       #wwyyj#       ',
    '       #wyyyj#       ',
    ' ######wyyyyj######  ',
    ' #wwwwwyyyyyyyyyyj## ',
    ' #wyyyyyyyyyyyyyjjj# ',
    '  #wyyyyyyyyyyyjjj#  ',
    '   #wyyyyyyyyyjjj#   ',
    '    #yyyyyyyyjjj#    ',
    '     #yyyyyyyjj#     ',
    '     #yyyyyyyyj#     ',
    '    #wyyyyyyyyjj#    ',
    '    #wyjyjjjyjjj#    ',
    '    #yjjj###jjjj#    ',
    '   #jjj##   ##jjj#   ',
    '   #j##       ##j#   ',
    '   ##           ##   ',
  ];
  function jewel(x, y, t) {
    bevel(x - 7, y + 6, 14, 4, 2, '#54405759');
    y += Math.round(Math.sin(t * 3 + x) * 2) - 7;
    glow(x, y, 23, '#ffc432ce');
    const colors = { '#': '#783527', w: '#fffeba', y: '#ffdf25', j: '#f58919' };
    star.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ' ') box(x + i - 10, y + j - 9, 1, 1, colors[row[i]]);
      }
    });
    sparkle(x - 4, y - 2, 2, '#fffce1');
    sparkle(x + 10, y - 8, Math.round(1 + Math.sin(t * 4)), '#fffcef');
    sparkle(x - 11, y + 4, Math.round(1 - Math.sin(t * 4)), '#fffcef');
  }

  function flag(x, y, t) {
    bevel(x - 12, y + 5, 24, 7, 2, ink);
    bevel(x - 11, y + 4, 22, 5, 2, '#53658b');
    bevel(x - 8, y + 2, 16, 5, 1, '#9db4cf');
    box(x - 7, y + 2, 13, 2, '#e8f2f8');
    box(x - 6, y - 18, 4, 23, ink);
    box(x - 5, y - 18, 1, 22, '#f4efc7');
    for (let i = 0; i < 18; i++) {
      const h = Math.round(7 * (1 - i / 18));
      const u = x - 2 + i,
        v = y - 10 + Math.round((Math.sin(t * 4 - i * 0.27) * i) / 14);
      box(u, v - h - 1, 1, 2 * h + 3, '#70302b');
      box(u, v - h, 1, 2 * h + 1, i < 4 ? '#ff9c17' : '#ffb527');
      box(u, v - h, 1, h + 1, '#ffe253');
    }
    bevel(x - 7, y - 21, 6, 6, 1, ink);
    bevel(x - 6, y - 20, 4, 4, 1, '#ffb422');
    box(x - 6, y - 20, 2, 2, '#ffffc6');
  }

  function robot(x, y, dir, t, jump) {
    const white = '#f8fdff',
      shell = '#c4daf0',
      shadow = '#768bb7',
      mint = '#4bffcf';
    // Keep the sprite and arrow on screen at the outermost cells.
    x = Math.max(dir === 3 ? 28 : 20, Math.min(width - (dir === 1 ? 28 : 20), Math.round(x)));
    y = Math.max(dir === 0 ? 31 : 28, Math.min(height - (dir === 2 ? 26 : 18), Math.round(y)));
    bevel(x - 12, y + 6, 25, 6, 3, '#16284566');
    y -= Math.min(y - 28, Math.round(jump));
    // Boots and little pressure suit
    for (const sign of [-1, 1]) {
      const u = x + sign * 5;
      bevel(u - 4, y + 3, 8, 7, 1, ink);
      box(u - 3, y + 5, 5, 3, shadow);
      box(u - 3, y + 5, 5, 1, shell);
      bevel(x + sign * 9 - 3, y - 4, 6, 10, 2, ink);
      bevel(x + sign * 9 - 2, y - 3, 4, 7, 1, shadow);
      box(x + sign * 9 - 2, y - 3, 3, 5, white);
    }
    bevel(x - 8, y - 5, 16, 12, 3, ink);
    bevel(x - 6, y - 3, 12, 8, 2, shell);
    box(x - 4, y, 8, 4, shadow);
    box(x - 2, y + 1, 4, 2, mint);
    // The offset visor follows the heading. Keep the face visible on northward turns.
    y += Math.round(0.65 * Math.sin(t * 2));
    const look = [0, 2, 0, -2][dir];
    if (dir !== 0) {
      box(x - 3, y - 23, 2, 7, ink);
      bevel(x - 5, y - 26, 6, 6, 1, ink);
      box(x - 4, y - 25, 4, 4, mint);
      box(x - 4, y - 25, 2, 2, white);
    }
    bevel(x - 13, y - 19, 26, 20, 4, ink);
    bevel(x - 11, y - 18, 22, 17, 3, shadow);
    bevel(x - 11, y - 18, 21, 15, 3, shell);
    bevel(x - 10, y - 18, 18, 12, 3, white);
    bevel(x - 9 + look, y - 15, 18, 13, 3, ink);
    bevel(x - 8 + look, y - 14, 16, 8, 2, '#212b51');
    box(x - 6 + look, y - 14, 6, 1, '#465177');
    const blink = t % 4.8 > 4.65;
    for (const sign of [-1, 1]) {
      const u = x + sign * 4 + look;
      glow(u, y - 8, 6, '#25ffe242');
      bevel(u - 1, y - 10 + (blink ? 2 : 0), 3, blink ? 1 : 5, blink ? 0 : 1, mint);
      const ear = x + sign * 12;
      bevel(ear - 3, y - 13, 6, 10, 2, ink);
      bevel(ear - 2, y - 12, 4, 8, 1, shell);
      box(ear - 1, y - 10, 2, 4, '#27bcbd');
    }
    // A dark-outlined cursor stays legible against both grass and stone.
    ctx.save();
    ctx.translate(x, y - 4);
    ctx.rotate((dir * Math.PI) / 2);
    const offset = dir === 0 ? Math.min(y - 10, 24) : 22;
    for (let j = -6; j <= 6; j++) {
      const h = Math.floor(Math.abs(j) * 0.85);
      box(j, -offset + h - 4, 1, 8, ink);
      if (Math.abs(j) < 6) box(j, -offset + h - 2, 1, 4, mint);
    }
    ctx.restore();
  }

  function paint(now) {
    const t = reduced.matches ? 0 : now / 1000;
    ctx = front;
    ctx.drawImage(backdrop, 0, 0);
    for (const [x, y, phase] of ripples) {
      const a = Math.sin(t * 2 + phase);
      if (a > 0) box(x + a * 4, y, 1 + Math.floor(a * 6), 1, theme.water[4]);
    }
    for (const [x, y, phase] of sparks) {
      const a = Math.cos(phase + t * 1.3);
      if (a < 0) continue;
      const u = x + Math.round(Math.sin(t + phase) * 4),
        v = y + Math.round(a * 4);
      glow(u, v, 6, theme.light + '36');
      sparkle(u, v, a > 0.97 ? 1 : 0, theme.light);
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
    robot(x * tile + 20, y * tile + 22, hero.dir, t, jump);
    if (burst > 0 && burst < 1) {
      for (let i = 0; i < 8; i++) {
        const theta = (i * Math.PI) / 4,
          r = 9 + burst * 19;
        const u = x * tile + 20 + r * Math.cos(theta),
          v = y * tile + 17 + r * Math.sin(theta);
        sparkle(u, v, Math.round((1 - burst) * 3), i % 2 ? '#fff499' : '#ffd444');
      }
    }
    if (bump > 0.2) {
      const u = x * tile + 20 + [0, 27, 0, -27][hero.dir],
        v = y * tile + 15 + [-27, 0, 27, 0][hero.dir];
      glow(u, v, 16, '#ff4938d0');
      for (let i = -4; i <= 4; i++) {
        box(u + i, v + i, 2, 2, '#ffebd1');
        box(u - i, v + i, 2, 2, '#ffebd1');
      }
    }
  }

  function finish() {
    transition?.resolve();
    transition = null;
  }
  function render(now) {
    if (reduced.matches || transition || !lastPaint || now - lastPaint >= 65) {
      paint(now);
      lastPaint = now;
    }
    if (!destroyed && (!reduced.matches || transition)) request = requestAnimationFrame(render);
  }
  function draw(map, pose, area) {
    if (destroyed) return;
    cancelAnimationFrame(request);
    finish();
    if (level !== map || world !== area) {
      level = map;
      world = area;
      theme = themes[area];
      scenery();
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
  function destroy() {
    destroyed = true;
    cancelAnimationFrame(request);
    finish();
  }
  return { draw, move, destroy };
}
