// Generates the fictional Rooted database (supplement subscription brand) as SQL text.
// Deterministic: same seed, same data. Output: ../seed.txt
const fs = require("fs");
const path = require("path");

let s = 20261119;
const rnd = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
const pick = a => a[Math.floor(rnd() * a.length)];
const wpick = pairs => { const t = pairs.reduce((a, p) => a + p[1], 0); let r = rnd() * t; for (const [v, w] of pairs) { if ((r -= w) < 0) return v; } return pairs[pairs.length - 1][0]; };
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const D = str => new Date(str + "T00:00:00Z");
const fmt = d => d.toISOString().slice(0, 10);
const addDays = (d, n) => new Date(d.getTime() + n * 86400000);
const q = v => v === null ? "NULL" : typeof v === "number" ? String(v) : "'" + String(v).replace(/'/g, "''") + "'";

const FIRST = ["Sarah","James","Priya","Tom","Emma","Daniel","Aisha","Ben","Chloe","Liam","Hannah","Mohammed","Grace","Ryan","Sophie","Kwame","Lucy","Jack","Zara","Oliver","Megan","Harry","Amira","Callum","Ella","Joe","Isla","Nathan","Freya","Sam","Leah","Adam","Ruby","Kieran","Jess","Dev","Molly","Luke","Nadia","Owen","Holly","Ethan","Rosie","Marcus","Anya","Rhys","Faye","Theo","Maya","Connor"];
const LAST = ["Smith","Patel","Jones","Khan","Williams","Brown","Taylor","Davies","Evans","Wilson","Thomas","Roberts","Ahmed","Walker","Wright","Green","Hall","Wood","Clarke","Hughes","Edwards","Mensah","Lewis","Turner","Hill","O'Brien","Murphy","Reid","Shah","Cooper"];
const DOMAINS = [["gmail.com",40],["hotmail.co.uk",22],["outlook.com",14],["yahoo.co.uk",10],["icloud.com",14]];
const CITIES = [["London",30],["Manchester",14],["Leeds",10],["Bristol",11],["Birmingham",10],["Edinburgh",8],["Brighton",9],["Cardiff",8]];
const SOURCES = [["Instagram",28],["Google",22],["Referral",14],["Pop-up",16],["TikTok",12],["Podcast",8]];
const REASONS = ["Too expensive","Not seeing results","Too much stock","Switched brand","Moving abroad"];
const PRODUCTS = [["Daily Greens",29,34],["Omega 3",18,14],["Magnesium Sleep",22,18],["Gut Health",26,16],["Starter Bundle",49,8],["Quarterly Box",78,10]];
const CODES = [["WELCOME15",0.15],["BF25",0.25],["COMEBACK20",0.20],["FRIEND10",0.10]];
const TODAY = D("2026-11-01");

const customers = [];
const used = new Set();
for (let id = 1; id <= 117; id++) {
  let fn, ln;
  do { fn = pick(FIRST); ln = pick(LAST); } while (used.has(fn + ln));
  used.add(fn + ln);
  const dom = wpick(DOMAINS);
  let email = (fn + "." + ln).toLowerCase().replace(/'/g, "") + (rnd() < 0.3 ? int(1, 99) : "") + "@" + dom;
  if ([14, 41, 77, 102].includes(id)) email = fn + "." + ln.replace(/'/g, "") + "@" + dom.charAt(0).toUpperCase() + dom.slice(1);
  const signup = addDays(D("2025-01-06"), int(0, 662));
  let status = wpick([["lead",25],["active",45],["paused",8],["cancelled",22]]);
  if (signup > D("2026-09-15") && status !== "lead") status = rnd() < 0.5 ? "lead" : "active";
  const plan = status === "lead" ? null : (rnd() < 0.7 ? "Monthly" : "Quarterly");
  customers.push({
    customer_id: id, first_name: fn, last_name: ln, email,
    city: wpick(CITIES), signup_date: fmt(signup), source: wpick(SOURCES), status, plan,
    email_opt_in: rnd() < 0.86 ? 1 : 0,
    phone: rnd() < 0.55 ? "07" + String(int(100000000, 999999999)) : null,
    cancel_reason: status === "cancelled" ? (rnd() < 0.7 ? pick(REASONS) : null) : null,
    last_order_date: null
  });
}
// test records left behind by an old integration
[["Test","User","test.user@test.com"],["Test","Account","qa+1@test.com"],["Dev","Testing","dev.testing@test.com"]].forEach((t, i) => {
  customers.push({ customer_id: 118 + i, first_name: t[0], last_name: t[1], email: t[2], city: "London", signup_date: "2025-03-0" + (i + 2), source: "Google", status: "lead", plan: null, email_opt_in: 0, phone: null, cancel_reason: null, last_order_date: null });
});

const orders = [];
let oid = 1001;
for (const c of customers) {
  if (c.status === "lead") continue;
  const n = c.status === "active" ? int(2, 9) : c.status === "paused" ? int(1, 5) : int(1, 4);
  let d = addDays(D(c.signup_date), int(0, 6));
  // a share of active customers are quietly lapsing: their orders stop 60-150 days ago
  const stopAt = c.status === "active" && rnd() < 0.3 ? addDays(TODAY, -int(60, 150)) : addDays(TODAY, -1);
  for (let k = 0; k < n; k++) {
    if (d > stopAt) break;
    const prod = c.plan === "Quarterly" && rnd() < 0.6 ? PRODUCTS[5] : wpick(PRODUCTS.slice(0, 5).map(p => [p, p[2]]));
    let code = null, amount = prod[1];
    const qty = prod[0] === "Quarterly Box" ? 1 : (rnd() < 0.15 ? 2 : 1);
    amount *= qty;
    if (rnd() < (k === 0 ? 0.45 : 0.2)) { const cd = k === 0 && rnd() < 0.6 ? CODES[0] : pick(CODES.slice(1)); code = cd[0]; amount = amount * (1 - cd[1]); }
    amount = Math.round(amount * 100) / 100;
    orders.push({ order_id: oid++, customer_id: c.customer_id, order_date: fmt(d), product: prod[0], quantity: qty, amount, discount_code: code, channel: wpick([["web",60],["email",30],["sms",10]]) });
    d = addDays(d, prod[0] === "Quarterly Box" ? int(85, 95) : int(24, 40));
  }
  const mine = orders.filter(o => o.customer_id === c.customer_id);
  if (!mine.length) { // make sure every non-lead has at least one order
    orders.push({ order_id: oid++, customer_id: c.customer_id, order_date: fmt(addDays(D(c.signup_date), 2)), product: "Starter Bundle", quantity: 1, amount: 41.65, discount_code: "WELCOME15", channel: "web" });
  }
  c.last_order_date = orders.filter(o => o.customer_id === c.customer_id).map(o => o.order_date).sort().pop();
}
// sort orders by date and renumber so order_id follows time, like a real shop
orders.sort((a, b) => a.order_date.localeCompare(b.order_date) || a.customer_id - b.customer_id);
orders.forEach((o, i) => o.order_id = 1001 + i);

const campaigns = [
  ["Black Friday Preview","2025-11-20","promo","engaged","Early access: 25% off starts now"],
  ["New Year Reset","2026-01-05","newsletter","all","5 small habits for a better gut in 2026"],
  ["Magnesium Sleep Launch","2026-02-10","product launch","all","Meet Magnesium Sleep: deeper sleep, naturally"],
  ["February Newsletter","2026-02-24","newsletter","all","What we learned from 1,000 sleep diaries"],
  ["Spring Restock","2026-03-18","promo","all","Your spring restock: free delivery this week"],
  ["We Miss You","2026-04-07","win-back","lapsed","It's been a while. Here's 20% off"],
  ["April Newsletter","2026-04-22","newsletter","engaged","Is your multivitamin doing anything?"],
  ["Refer a Friend","2026-05-12","promo","engaged","Give £10, get £10"],
  ["Summer Energy","2026-06-16","promo","all","Low energy in summer? Try this"],
  ["July Newsletter","2026-07-14","newsletter","all","The sleep routine our founder swears by"],
  ["Last Chance Win-back","2026-08-04","win-back","lapsed","Last chance: your 20% off ends Sunday"],
  ["Gut Health Week","2026-09-08","product launch","all","Gut Health Week: the science, simply"],
  ["October Newsletter","2026-10-06","newsletter","engaged","Better sleep as the clocks change"],
  ["Halloween Flash Sale","2026-10-29","promo","all","48 hours only: 30% off everything"]
].map((c, i) => ({ campaign_id: i + 1, name: c[0], send_date: c[1], type: c[2], audience: c[3], subject_line: c[4] }));

const events = [];
let eid = 1;
const OPEN = { "promo": 0.38, "newsletter": 0.44, "product launch": 0.47, "win-back": 0.26 };
const CLICK = { "promo": 0.30, "newsletter": 0.16, "product launch": 0.26, "win-back": 0.18 };
for (const cp of campaigns) {
  const sd = D(cp.send_date);
  let rec = customers.filter(c => c.email_opt_in === 1 && D(c.signup_date) < sd && !c.email.endsWith("@test.com"));
  if (cp.audience === "lapsed") rec = rec.filter(c => c.status === "cancelled" || c.status === "paused");
  if (cp.audience === "engaged") rec = rec.filter(c => c.status !== "cancelled");
  for (const c of rec) {
    events.push([eid++, cp.campaign_id, c.customer_id, "sent", cp.send_date]);
    const opened = rnd() < OPEN[cp.type];
    if (opened) {
      events.push([eid++, cp.campaign_id, c.customer_id, "open", fmt(addDays(sd, int(0, 2)))]);
      // Last Chance Win-back got no clicks at all (broken link in the email)
      if (cp.name !== "Last Chance Win-back" && rnd() < CLICK[cp.type]) events.push([eid++, cp.campaign_id, c.customer_id, "click", fmt(addDays(sd, int(0, 2)))]);
    }
    if (rnd() < (cp.type === "promo" ? 0.025 : 0.012)) events.push([eid++, cp.campaign_id, c.customer_id, "unsubscribe", fmt(addDays(sd, int(0, 3)))]);
  }
}

const out = [];
out.push(`CREATE TABLE customers (
  customer_id INTEGER PRIMARY KEY,
  first_name TEXT, last_name TEXT, email TEXT, city TEXT,
  signup_date TEXT, source TEXT, status TEXT, plan TEXT,
  email_opt_in INTEGER, phone TEXT, cancel_reason TEXT, last_order_date TEXT);`);
out.push(`CREATE TABLE orders (
  order_id INTEGER PRIMARY KEY, customer_id INTEGER, order_date TEXT,
  product TEXT, quantity INTEGER, amount REAL, discount_code TEXT, channel TEXT);`);
out.push(`CREATE TABLE campaigns (
  campaign_id INTEGER PRIMARY KEY, name TEXT, send_date TEXT,
  type TEXT, audience TEXT, subject_line TEXT);`);
out.push(`CREATE TABLE email_events (
  event_id INTEGER PRIMARY KEY, campaign_id INTEGER, customer_id INTEGER,
  event_type TEXT, event_date TEXT);`);
out.push(`CREATE TABLE old_import (import_id INTEGER, raw_email TEXT, imported_on TEXT);`);
const ins = (t, cols, rows) => { for (let i = 0; i < rows.length; i += 200) out.push(`INSERT INTO ${t} (${cols.join(",")}) VALUES\n` + rows.slice(i, i + 200).map(r => "(" + r.map(q).join(",") + ")").join(",\n") + ";"); };
const CC = ["customer_id","first_name","last_name","email","city","signup_date","source","status","plan","email_opt_in","phone","cancel_reason","last_order_date"];
ins("customers", CC, customers.map(c => CC.map(k => c[k])));
const OC = ["order_id","customer_id","order_date","product","quantity","amount","discount_code","channel"];
ins("orders", OC, orders.map(o => OC.map(k => o[k])));
const PC = ["campaign_id","name","send_date","type","audience","subject_line"];
ins("campaigns", PC, campaigns.map(c => PC.map(k => c[k])));
ins("email_events", ["event_id","campaign_id","customer_id","event_type","event_date"], events);
ins("old_import", ["import_id","raw_email","imported_on"], [[1,"SARAH@OLDSHOP.COM","2024-11-02"],[2,"tom_w@oldshop.com","2024-11-02"],[3,"not-an-email","2024-11-02"]]);

fs.writeFileSync(path.join(__dirname, "..", "seed.txt"), out.join("\n"));
console.log(`customers ${customers.length}, orders ${orders.length}, campaigns ${campaigns.length}, events ${events.length}`);
