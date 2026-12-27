// Deterministic, DOM-free interpreter. Programs contain a fixed vocabulary of tokens, never source code.
const QuestEngine = (() => {
  'use strict';

  const OFFSETS = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ];
  const COMPASS = ['上', '右', '下', '左'];
  const OPS = new Set(['F', 'L', 'R', 'IL', 'IR', 'A', '[2', '[3', '[4', '[5', '[6', ']']);
  const MAX_FRAMES = 1024;

  function initial(level) {
    const y = level.grid.findIndex((row) => row.includes('S'));
    return { x: level.grid[y].indexOf('S'), y, dir: level.dir, collected: [] };
  }

  function cost(program) {
    const slots = (list) => list.filter((op) => op !== ']').length;
    return slots(program.main) + slots(program.fn);
  }

  // Check both lists before executing any part, even if the robot could exit early.
  function validate(level, program) {
    if (!Array.isArray(program?.main) || !Array.isArray(program.fn)) return '指令格式有误，请清空后重试。';
    if (!program.main.length) return '先在主程序里添加指令。';
    if (program.main.length + program.fn.length > level.limit * 2 || cost(program) > level.limit) {
      return '指令超过 ' + level.limit + ' 格，请精简程序。';
    }
    for (const scope of ['main', 'fn']) {
      const list = program[scope];
      const name = scope === 'main' ? '主程序' : '函数 A';
      if (scope === 'fn' && list.length && !level.allowed.includes('A')) return '本关还没有解锁函数 A。';
      let open = -1;
      for (const [pc, op] of list.entries()) {
        if (!OPS.has(op) || !level.allowed.includes(op)) return name + '里有本关不能使用的指令。';
        if (op === 'A') {
          if (scope === 'fn') return '函数 A 里不能调用自己。';
          if (!program.fn.length) return '先给函数 A 添加指令，再调用它。';
        } else if (op.startsWith('[')) {
          if (open !== -1) return name + '里的循环不能嵌套。';
          open = pc;
        } else if (op === ']') {
          if (open === -1) return name + '里缺少循环开始。';
          if (open + 1 === pc) return '请在循环中添加要重复的指令。';
          open = -1;
        }
      }
      if (open !== -1) return name + '里的循环还没有结束。';
    }
    return '';
  }

  // A loop may call a function containing a loop. Recursion and same-list nesting are excluded above.
  // Yield lazily so winning or crashing stops expansion and each frame points to its original slot.
  function* instructions(program, scope = 'main', start = 0, end = program[scope].length) {
    const list = program[scope];
    for (let pc = start; pc < end; pc++) {
      const op = list[pc];
      if (op.startsWith('[')) {
        const close = list.indexOf(']', pc + 1);
        for (let iteration = 1; iteration <= Number(op[1]); iteration++) {
          yield { scope, pc, op, iteration };
          yield* instructions(program, scope, pc + 1, close);
        }
        pc = close;
      } else {
        yield { scope, pc, op };
        if (op === 'A') yield* instructions(program, 'fn');
      }
    }
  }

  function simulate(level, program) {
    const frames = [];
    let steps = 0;
    function result(status, message) {
      const stars =
        status === 'win' ? 1 + Number(cost(program) <= level.par) + Number(steps <= level.steps) : 0;
      return { status, message, frames, stars, steps };
    }
    const error = validate(level, program);
    if (error) return result('invalid', error);

    const total = level.grid.join('').split('*').length - 1;
    let { x, y, dir } = initial(level);
    const collected = new Set();
    for (const token of instructions(program)) {
      if (frames.length >= MAX_FRAMES) {
        frames.length = 0;
        steps = 0;
        return result('invalid', '运行时间太长，请减少循环或函数调用。');
      }
      const { op, iteration } = token;
      const [dx, dy] = OFFSETS[dir];
      const ahead = level.grid[y + dy]?.[x + dx];
      const blocked = !ahead || ahead === '#' || ahead === '~';
      const crash = op === 'F' && blocked;
      if (!iteration && op !== 'A') steps++;

      let note;
      if (iteration) {
        note = `循环第 ${iteration} / ${op[1]} 次。`;
      } else if (op === 'A') {
        note = '调用函数 A。';
      } else if (crash) {
        note = '前方没有路，试试先转向。';
      } else if (op === 'F') {
        x += dx;
        y += dy;
        const key = `${x},${y}`;
        note = `向${COMPASS[dir]}前进一格。`;
        if (ahead === '*' && !collected.has(key)) {
          collected.add(key);
          note = `收集星芯 ${collected.size} / ${total}。`;
        } else if (ahead === 'G' && collected.size < total) {
          note = `还差 ${total - collected.size} 颗星芯，收集后再回到旗帜。`;
        }
      } else if (op.startsWith('I') && !blocked) {
        note = '前方有路，保持方向。';
      } else {
        const left = op.endsWith('L');
        dir = (dir + (left ? 3 : 1)) % 4;
        const prefix = op.startsWith('I') ? '前方没路，' : '';
        note = `${prefix}${left ? '左转' : '右转'}，朝${COMPASS[dir]}。`;
      }
      const win = !crash && level.grid[y][x] === 'G' && collected.size === total;
      if (win) note = '星芯集齐，已抵达旗帜！';
      frames.push({ ...token, x, y, dir, collected: [...collected], steps, note });
      if (crash) return result('crash', note);
      if (win) return result('win', note);
    }
    const remaining = total - collected.size;
    return result(
      'incomplete',
      remaining ? '还差 ' + remaining + ' 颗星芯，检查一下路线。' : '星芯已集齐，再走到旗帜处！'
    );
  }

  // Render the validated program, not its unrolled execution trace. The game never runs this text.
  function toCode(program, lang) {
    const python = lang === 'python';
    const calls = { F: 'forward()', L: 'turn_left()', R: 'turn_right()', A: 'route_a()' };
    const lines = [];
    let depth = 0;
    const emit = (text) => lines.push((python ? '    ' : '  ').repeat(depth) + text);
    function begin(header) {
      emit(header + (python ? ':' : ' {'));
      depth++;
    }
    function end() {
      depth--;
      if (!python) emit('}');
    }
    function body(list) {
      for (const op of list) {
        if (op.startsWith('[')) {
          begin(python ? `for _ in range(${op[1]})` : `for (int i = 0; i < ${op[1]}; ++i)`);
        } else if (op === ']') {
          end();
        } else {
          const conditional = op === 'IL' || op === 'IR';
          if (conditional) begin(python ? 'if not path_ahead()' : 'if (!path_ahead())');
          emit(calls[conditional ? op[1] : op] + (python ? '' : ';'));
          if (conditional) end();
        }
      }
    }
    if (program.fn.length) {
      begin(python ? 'def route_a()' : 'void route_a()');
      body(program.fn);
      end();
      lines.push('');
    }
    if (!python) begin('int main()');
    body(program.main);
    if (!python) end();
    return lines.join('\n');
  }

  return { initial, cost, validate, simulate, toCode };
})();

if (typeof module !== 'undefined') module.exports = QuestEngine;
