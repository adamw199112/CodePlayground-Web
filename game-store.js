// Independent from the course record. Unfinished loops are valid drafts.
const QuestStore = (() => {
  'use strict';
  const key = 'codeplayground:quest:v1';
  const blank = () => ({ main: [], fn: [] });
  const fresh = () => ({ version: 1, index: 0, stars: [], drafts: {}, speed: 1, sound: false });

  function openLoop(list) {
    return list.findLastIndex((op) => op.startsWith('[')) > list.lastIndexOf(']');
  }

  function validDraft(level, draft) {
    if (!Array.isArray(draft?.main) || !Array.isArray(draft.fn)) return false;
    if (draft.main.length + draft.fn.length > level.limit * 2) return false;
    if (!level.allowed.includes('A') && draft.fn.length) return false;
    let slots = 0;
    for (const scope of ['main', 'fn']) {
      let inside = false;
      for (const op of draft[scope]) {
        if (!level.allowed.includes(op) || (op === 'A' && scope === 'fn')) return false;
        if (op !== ']') slots++;
        if (op.startsWith('[')) {
          if (inside) return false;
          inside = true;
        }
        if (op === ']') {
          if (!inside) return false;
          inside = false;
        }
      }
    }
    return slots <= level.limit;
  }

  function decode(levels, text) {
    if (typeof text !== 'string' || text.length > 65536) throw Error('存档过大');
    const raw = JSON.parse(text);
    if (
      raw?.version !== 1 ||
      !Array.isArray(raw.stars) ||
      raw.stars.length > levels.length ||
      !raw.stars.every((n) => [1, 2, 3].includes(n)) ||
      !Number.isInteger(raw.index) ||
      raw.index < 0 ||
      raw.index > raw.stars.length ||
      !levels[raw.index] ||
      !raw.drafts ||
      typeof raw.drafts !== 'object' ||
      Array.isArray(raw.drafts)
    ) {
      throw Error('无效的星芯远征存档');
    }
    const record = fresh();
    record.index = raw.index;
    record.stars = raw.stars;
    record.speed = [1, 2, 4].includes(raw.speed) ? raw.speed : 1;
    record.sound = raw.sound === true;
    for (const [id, draft] of Object.entries(raw.drafts)) {
      if (
        !/^(0|[1-9]\d*)$/.test(id) ||
        +id > record.stars.length ||
        !levels[id] ||
        !validDraft(levels[id], draft)
      )
        throw Error('存档中的指令有误');
      record.drafts[id] = { main: draft.main, fn: draft.fn };
    }
    return record;
  }

  function merge(record, other) {
    const stars = record.stars.slice();
    other.stars.forEach((score, i) => {
      stars[i] = Math.max(stars[i] || 0, score);
    });
    const index = other.stars.length > record.stars.length ? other.index : record.index;
    return { ...record, index, stars, drafts: { ...other.drafts, ...record.drafts } };
  }
  return { key, blank, fresh, openLoop, decode, merge };
})();
if (typeof module !== 'undefined') module.exports = QuestStore;
