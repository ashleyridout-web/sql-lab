// Shared result comparison (inlined into the page by build.js and used by test.js).
// A result is {columns:[], values:[[...]]}. Returns {ok, msg, detail}.
function normVal(v) {
  if (v === null || v === undefined) return "∅NULL";
  if (typeof v === "number") return "n:" + (Math.round(v * 100) / 100);
  const t = String(v).trim();
  if (t !== "" && !isNaN(Number(t)) && /^-?\d+(\.\d+)?$/.test(t)) return "n:" + (Math.round(Number(t) * 100) / 100);
  return "s:" + t;
}
function compareResults(got, exp, ordered) {
  if (!got) return { ok: false, msg: "Your query didn't return any rows or columns. If it was a SELECT, check the WHERE isn't filtering everything out." };
  const gc = got.columns.length, ec = exp.columns.length;
  if (gc !== ec) return { ok: false, msg: `You returned ${gc} column${gc === 1 ? "" : "s"}, the request needs ${ec}.`, cols: true };
  let gv = got.values.map(r => r.map(normVal));
  const ev = exp.values.map(r => r.map(normVal));
  // allow columns in any order: map each expected column to a got column with the same values
  const sig = (rows, i) => rows.map(r => r[i]).slice().sort().join("|");
  const esig = exp.columns.map((_, i) => sig(ev, i)), gsig = got.columns.map((_, i) => sig(gv, i));
  const used = new Set(), map = [];
  for (let i = 0; i < ec; i++) { let j = gsig.findIndex((s, k) => !used.has(k) && s === esig[i]); if (j < 0) j = -1; else used.add(j); map.push(j); }
  if (map.every(j => j >= 0)) gv = gv.map(r => map.map(j => r[j]));
  const key = r => JSON.stringify(r);
  if (gv.length !== ev.length) {
    const d = diffRows(gv, ev, key);
    return { ok: false, msg: `You returned ${gv.length} row${gv.length === 1 ? "" : "s"}, the answer has ${ev.length}.`, detail: d };
  }
  if (ordered) {
    const same = gv.every((r, i) => key(r) === key(ev[i]));
    if (same) return { ok: true };
    const sameSet = JSON.stringify(gv.map(key).sort()) === JSON.stringify(ev.map(key).sort());
    if (sameSet) return { ok: false, msg: "Right rows, wrong order. Check your ORDER BY (and the tie-breaker, if the request mentions one)." };
    return { ok: false, msg: "Right number of rows, but some values differ.", detail: diffRows(gv, ev, key) };
  }
  const a = gv.map(key).sort(), b = ev.map(key).sort();
  if (JSON.stringify(a) === JSON.stringify(b)) return { ok: true };
  return { ok: false, msg: "Right number of rows, but some values differ.", detail: diffRows(gv, ev, key) };
}
function diffRows(gv, ev, key) {
  const count = new Map();
  for (const r of ev) count.set(key(r), (count.get(key(r)) || 0) + 1);
  let extra = 0;
  for (const r of gv) { const k = key(r); if (count.get(k)) count.set(k, count.get(k) - 1); else extra++; }
  let missing = 0; for (const v of count.values()) missing += v;
  return { extra, missing };
}
if (typeof module !== "undefined") module.exports = { compareResults, normVal };
