// Runs every solution against the seed with sql.js, checks they return data,
// that each solution passes its own check, and that wrong answers fail.
const fs = require("fs"), path = require("path");
const initSqlJs = require("./sql-wasm.js");
const { compareResults } = require("./compare.js");
const L = require("./content.js");
const seed = fs.readFileSync(path.join(__dirname, "..", "seed.txt"), "utf8");
const verbose = process.argv.includes("-v");

function last(res) { return res.length ? res[res.length - 1] : null; }
(async () => {
  const SQL = await initSqlJs();
  const base = new SQL.Database(); base.run(seed); const bytes = base.export();
  const fresh = () => new SQL.Database(bytes);
  const run = (task, sql) => {
    const db = fresh();
    try {
      if (task.kind === "write") { db.exec(sql); return task.check.map(c => last(db.exec(c))); }
      return [last(db.exec(sql))];
    } finally { db.close(); }
  };
  let bad = 0, n = 0;
  for (const lv of L) for (const t of lv.tasks) {
    n++;
    let r;
    try { r = run(t, t.sol); } catch (e) { console.log("ERROR", t.id, e.message); bad++; continue; }
    const rows = r[0] ? r[0].values.length : 0;
    if (!rows) { console.log("EMPTY", t.id); bad++; }
    const self = r.every((x, i) => compareResults(x, run(t, t.sol)[i], t.ordered).ok);
    if (!self) { console.log("SELF-FAIL", t.id); bad++; }
    if (verbose || t.ordered) {
      const v = r[0].values;
      console.log(t.id, `${rows} rows`, JSON.stringify(v.slice(0, t.ordered ? 12 : 3)));
    }
  }
  // a few deliberate wrong answers that must fail
  const find = id => L.flatMap(l => l.tasks).find(t => t.id === id);
  const wrong = [
    ["6.4", "SELECT ca.name FROM campaigns ca LEFT JOIN email_events e ON e.campaign_id = ca.campaign_id WHERE e.event_type = 'click' AND e.event_id IS NULL"],
    ["9.5", "SELECT COUNT(customer_id) FROM email_events WHERE event_type = 'click'"],
    
    ["12.2", "UPDATE customers SET email_opt_in = 0"],
    ["14.2", "SELECT c.source, COUNT(*), COUNT(o.order_id), ROUND(100.0*COUNT(o.order_id)/COUNT(*),1) AS conv FROM customers c LEFT JOIN orders o ON o.customer_id=c.customer_id WHERE c.email NOT LIKE '%@test.com' GROUP BY c.source ORDER BY conv DESC"]];
  for (const [id, sql] of wrong) {
    const t = find(id); const g = run(t, sql), e = run(t, t.sol);
    const ok = g.every((x, i) => compareResults(x, e[i], t.ordered).ok);
    console.log("wrong", id, ok ? "PASSED (BAD)" : "failed as expected: " + compareResults(g[0], e[0], t.ordered).msg);
    if (ok) bad++;
  }
  // alternative right answers that must pass
  const alt = [["1.2", "SELECT email, first_name FROM customers"], ["6.2", "SELECT customer_id, email FROM customers WHERE customer_id NOT IN (SELECT customer_id FROM orders)"],
    ["14.2", "SELECT c.source, COUNT(DISTINCT c.customer_id) s, COUNT(DISTINCT o.customer_id) b, ROUND(100.0*COUNT(DISTINCT o.customer_id)/COUNT(DISTINCT c.customer_id),1) AS conv FROM customers c LEFT JOIN orders o ON o.customer_id=c.customer_id WHERE c.email NOT LIKE '%@test.com' GROUP BY c.source ORDER BY conv DESC, c.source"],
    ["7.5", "SELECT first_name, IFNULL(phone,'none') FROM customers"]];
  for (const [id, sql] of alt) {
    const t = find(id); const g = run(t, sql), e = run(t, t.sol);
    const ok = g.every((x, i) => compareResults(x, e[i], t.ordered).ok);
    console.log("alt", id, ok ? "passes" : "FAILED (BAD) " + compareResults(g[0], e[0], t.ordered).msg);
    if (!ok) bad++;
  }
  console.log(`${n} tasks, ${bad} problems`);
})();
