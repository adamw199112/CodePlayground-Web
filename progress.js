// Browser-local progress. A draft is limited by textarea UTF-16 units,
// while backups and submitted source have separate byte limits.
const ProgressStore = (() => {
  const MAX_DRAFT_UNITS = 32000;
  const MAX_BACKUP_BYTES = 3 * 1024 * 1024;
  const fresh = () => ({ done: [], wrong: [], projects: [], drafts: {} });
  const encoder = new TextEncoder();

  // Well-formed UTF-8 uses at most three bytes per input UTF-16 code unit.
  // Normal editor saves need no temporary byte array, even with 12 full drafts.
  function tooLarge(text) {
    return (
      text.length > MAX_BACKUP_BYTES ||
      (text.length * 3 > MAX_BACKUP_BYTES && encoder.encode(text).length > MAX_BACKUP_BYTES)
    );
  }

  function codec(lessonIDs, projectIDs) {
    function valid(items = [], ids) {
      if (!Array.isArray(items)) throw Error('进度列表格式无效');
      return [...new Set(items.filter((id) => typeof id === 'string' && ids.has(id)))];
    }

    function normalize(d) {
      if (
        !d ||
        typeof d !== 'object' ||
        Array.isArray(d) ||
        !['done', 'wrong', 'projects', 'drafts'].some((key) => Object.hasOwn(d, key))
      ) {
        throw Error('无效进度');
      }
      const drafts = {};
      if (d.drafts !== undefined) {
        if (!d.drafts || typeof d.drafts !== 'object' || Array.isArray(d.drafts)) {
          throw Error('项目草稿格式无效');
        }
        for (const [id, value] of Object.entries(d.drafts)) {
          if (!projectIDs.has(id)) continue;
          if (typeof value !== 'string' || value.length > MAX_DRAFT_UNITS) {
            throw Error('项目草稿格式或长度无效：' + id);
          }
          drafts[id] = value;
        }
      }
      return {
        done: valid(d.done, lessonIDs),
        wrong: valid(d.wrong, lessonIDs),
        projects: valid(d.projects, projectIDs),
        drafts,
      };
    }

    function decode(text) {
      if (typeof text !== 'string' || tooLarge(text)) throw Error('文件过大（上限 3 MiB）');
      return normalize(JSON.parse(text));
    }

    function encode(d) {
      const text = JSON.stringify(normalize(d));
      if (tooLarge(text)) throw Error('备份超过 3 MiB');
      return text;
    }

    function merge(current, incoming) {
      current = normalize(current);
      incoming = normalize(incoming);
      const union = (a, b) => [...new Set([...a, ...b])];
      return {
        done: union(current.done, incoming.done),
        wrong: union(current.wrong, incoming.wrong),
        projects: union(current.projects, incoming.projects),
        drafts: { ...incoming.drafts, ...current.drafts },
      };
    }

    return { normalize, decode, encode, merge };
  }

  return { MAX_DRAFT_UNITS, MAX_BACKUP_BYTES, fresh, codec };
})();
if (typeof module !== 'undefined') module.exports = ProgressStore;
