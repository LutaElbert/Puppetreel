// The film keeper: the one place that changes a film. The person's hands and the AI both go through it.
// Rules: every change can be undone on its own; the AI never changes a thing the person touched, unless the person allowed it.
const ROWS = ['shots', 'acts', 'lines', 'sounds'], item = (k) => k.split('|').slice(0, 2).join('|'), obj = (v) => v && typeof v === 'object' && !Array.isArray(v);
// A film as a flat list of facts, such as "lines|l5|text", so two versions can be compared fact by fact.
export const flat = (F) => { const m = new Map(), put = (k, v) => v !== undefined && m.set(k, JSON.stringify(v));
  for (const [k, v] of Object.entries(F)) { if (ROWS.includes(k)) for (const r of v) for (const f in r) put(`${k}|${r.id}|${f}`, r[f]); else if (obj(v)) for (const [a, b] of Object.entries(v)) { if (obj(b)) for (const c in b) put(`${k}|${a}|${c}`, b[c]); else put(`${k}|${a}`, b); } else put(k, v); } return m; };
export const diff = (a, b) => { const out = []; for (const [k, v] of a) if (b.get(k) !== v) out.push([k, v, b.get(k)]); for (const [k, v] of b) if (!a.has(k)) out.push([k, undefined, v]); return out; };
export const write = (F, sets) => { for (const [k, v] of sets) { const [a, b, c] = k.split('|'); if ([a, b, c].some((x) => x === '__proto__' || x === 'constructor' || x === 'prototype')) continue; const val = v === undefined ? undefined : JSON.parse(v); let o = F, f = a; if (ROWS.includes(a)) { o = F[a]?.find((r) => r.id === b); if (!o) { if (v === undefined) continue; (F[a] ??= []).push(o = { id: b }); } f = c; } else if (b) { if (!F[a] && v === undefined) continue; o = F[a] ??= {}; f = b; if (c) { o = o[b] ??= {}; f = c; } } if (val === undefined) delete o[f]; else o[f] = val; }
  for (const a of ROWS) if (F[a]) F[a] = F[a].filter((r) => r.id !== undefined).sort((x, y) => x.at - y.at); };

// "saved" is what dump() gave in an earlier session.
export function keeper(film, saved) {
  let open = null, n = saved?.n ?? 0; const list = (saved?.list ?? []).map((e) => ({ ...e, ch: e.ch?.map((c) => c.map((v) => v ?? undefined)) })), held = new Set(saved?.held), given = new Set(saved?.given); for (const e of list) if (e.of) e.of = list.find((x) => x.id === e.of);
  // The film just before a change, worked out by taking back that change and everything after it.
  const before = (e) => { const m = flat(film); for (const x of list.slice(list.indexOf(e)).reverse()) for (const [k, was] of x.ch ?? []) was === undefined ? m.delete(k) : m.set(k, was); return m; };
  const add = (e) => { e.id = ++n; list.push(e); return e; }, live = (e) => e.who === 'You' && !e.free && !e.undone && !e.of;
  // Protection starts with the first touch, not when the change is finished.
  const sync = () => { if (open && !open.e.free) diff(open.base, flat(film)).forEach(([k]) => held.add(item(k))); };
  const close = () => { if (!open) return; const { e, base } = open; open = null; e.ch = diff(base, flat(film)); if (!e.free) e.ch.forEach(([k]) => held.add(item(k))); };
  const K = { film, list, held, close, flat: () => flat(film),
    // What the film is, whoever made it. Two films with the same print look and sound the same.
    print: () => JSON.stringify([...flat(film)].filter(([k]) => !k.endsWith('|by')).sort((a, b) => (a[0] < b[0] ? -1 : 1))),
    // The person starts a change, then edits K.film directly. The same key within 2.5 s is one change. So is one drag, however long it takes.
    edit(who, label, why = '', { key, drag, free, about, now = Date.now() } = {}) { if (open && key && open.e.key === key && (now - open.e.at < 2500 || (drag && open.e.drag === drag))) { open.e.at = now; return null; } close(); const e = add({ who, label, why, key, drag, free, at: now, S: JSON.stringify(film) }); open = { e, base: flat(film) }; if (about) held.add(about); return e; },
    // The AI's change happens in one go. Things the person touched are put back, unless "may" allows them.
    ai(who, label, why, fn, { asked, may = [] } = {}) { sync(); const S = JSON.stringify(film), a = flat(film); fn(film); const kept = new Set(), had = new Set([...a.keys()].map(item)), all = diff(a, flat(film)), no = all.filter(([k]) => { const i = item(k), bad = held.has(i) && had.has(i) && may !== true && !may.includes(i); if (bad) kept.add(i); return bad; });
      write(film, no.map(([k, v]) => [k, v])); const ch = diff(a, flat(film)); if (open) for (const [k, , v] of ch) v === undefined ? open.base.delete(k) : open.base.set(k, v); return Object.assign(add({ who, label, why, asked, S, ch }), { kept: [...kept] }); },
    // Take back one change and leave everything after it. A fact that changed again since then stays as it is.
    undo(e) { close(); const now = flat(film), S = JSON.stringify(film), row = new Map(); for (const c of e.ch) { const i = item(c[0]); row.set(i, [...(row.get(i) || []), c]); } const sets = []; let left = 0;
      for (const [i, cs] of row) { const whole = cs.some(([k]) => ROWS.includes(k.split('|')[0]) && k.endsWith('|id')), same = ([k, , v]) => now.get(k) === v; if (whole ? !cs.every(same) || (cs[0][2] !== undefined && [...now.keys()].some((k) => item(k) === i && !cs.some((c) => c[0] === k))) : false) { left++; continue; } for (const c of cs) { if (!now.has(i + '|id') && ROWS.includes(i.split('|')[0]) && !whole) { left++; continue; } if (same(c)) sets.push([c[0], c[1]]); else if (!c[0].endsWith('|by')) left++; } }
      write(film, sets); const ch = diff(now, flat(film)); if (!ch.length) return { done: false, left }; const back = e.of; if (back) back.undone = false; e.undone = true; const u = add({ who: 'You', label: (back ? 'put back: ' : 'undid: ') + (back || e).label, why: '', S, ch, of: e, free: true });
      for (const i of row.keys()) if (e.who === 'You' && !back && !given.has(i) && !list.some((x) => live(x) && x.ch?.some(([k]) => item(k) === i))) held.delete(i); if (back && back.who === 'You') back.ch.forEach(([k]) => held.add(item(k))); return { done: true, left, u }; },
    // The person's own last change, or the last thing they asked for. Never work the AI did by itself.
    mine: () => list.findLast((e) => (live(e) || (e.asked && !e.undone)) && (e === open?.e || e.ch?.length)),
    // Rewind the whole film to just before a change. This can be undone too.
    back(e) { close(); const was = e.S ? null : before(e), u = K.edit('You', 'went back to before: ' + e.label, '', { free: true }), want = e.S ? flat(JSON.parse(e.S)) : was; write(film, diff(flat(film), want).map(([k, , v]) => [k, v])); close(); return u; },
    // Everything to keep for next time, except the film itself. A change still being made is included as it is now, and stays open.
    dump() { sync(); return { n, held: [...held], given: [...given], list: list.map(({ S, key, drag, ...e }) => ({ ...e, ...(e.of && { of: e.of.id }), ch: open?.e.id === e.id ? diff(open.base, flat(film)) : e.ch })) }; },
    // Theirs from before this session, so undo never takes that away.
    protect(i) { given.add(i); held.add(i); }, yours(i) { sync(); return held.has(i); }, allow(i) { close(); given.delete(i); held.delete(i); } };
  return K;
}
