// SQL Lab curriculum. Each level maps to SQLBolt lessons; each task is a request
// you'd get in a CRM/lifecycle role at Rooted. Solutions are checked by build.js.
// kind: "select" (result compared with the solution's) or "write" (tables compared after).
// ordered: true when row order is part of the ask.

const L = [];

L.push({
  id: "l1", n: 1, bolt: "Lesson 1", title: "Pulling columns", short: "SELECT, FROM",
  learn: `
<p>A table is a spreadsheet tab. Every row is one thing (one customer, one order, one email event) and every column is one fact about it. <code>SELECT</code> says which columns you want, <code>FROM</code> says which table they live in.</p>
<pre>SELECT first_name, email
FROM customers;</pre>
<p>Read it out loud as "give me first name and email from the customers table". The database hands back every row, but only those two columns.</p>
<pre>SELECT *
FROM campaigns;</pre>
<p>The star means "every column". It's handy for a first look at a table you don't know yet. In real work you name the columns, because exports with 40 columns nobody asked for annoy everyone.</p>
<h4>In a CRM job</h4>
<p>This is the "can you pull me a list" request. In Klaviyo or ActiveCampaign you'd export a segment; with SQL you go straight to the source and choose the columns.</p>
<h4>Rules that trip people up</h4>
<ul><li>Columns are separated by commas, with no comma after the last one.</li><li>Column and table names must match exactly. Look at the Schema panel on the right whenever you're unsure.</li><li>The semicolon ends the query. Most tools forgive you if you forget it.</li></ul>`,
  tasks: [
    { id: "1.1", from: "Head of CRM", ask: "Before our planning meeting, can you show me everything in the campaigns table? I want to see every column for every campaign we've sent.", sol: "SELECT * FROM campaigns;", hints: ["You want every column, so you don't need to list them.", "SELECT * FROM table_name;"] },
    { id: "1.2", from: "Email Exec", ask: "I'm checking a mail merge. Can you pull the first name and email of every customer?", sol: "SELECT first_name, email FROM customers;", hints: ["Two columns, one table.", "SELECT column_a, column_b FROM customers;"] },
    { id: "1.3", from: "Copywriter", ask: "I'm reviewing our subject lines. Give me the campaign name and subject line for every campaign.", sol: "SELECT name, subject_line FROM campaigns;", hints: ["Check the Schema panel for the exact column names in campaigns.", "The columns are called name and subject_line."] },
    { id: "1.4", from: "Finance", ask: "Send me order id, order date and amount for every order.", sol: "SELECT order_id, order_date, amount FROM orders;", hints: ["Three columns from the orders table."] },
  ]
});

L.push({
  id: "l2", n: 2, bolt: "Lesson 2", title: "Filtering numbers and dates", short: "WHERE, =, >, BETWEEN, IN",
  learn: `
<p><code>WHERE</code> keeps only the rows that pass a test. It goes after <code>FROM</code>.</p>
<pre>SELECT order_id, amount
FROM orders
WHERE amount > 50;</pre>
<table class="ref"><tr><th>Operator</th><th>Means</th><th>Example</th></tr>
<tr><td><code>=  !=  &lt;  &lt;=  &gt;  &gt;=</code></td><td>compare</td><td><code>amount &gt;= 29</code></td></tr>
<tr><td><code>BETWEEN a AND b</code></td><td>in a range, both ends included</td><td><code>amount BETWEEN 20 AND 30</code></td></tr>
<tr><td><code>IN (a, b, c)</code></td><td>matches any value in the list</td><td><code>customer_id IN (12, 27, 45)</code></td></tr>
<tr><td><code>AND</code> / <code>OR</code></td><td>combine tests</td><td><code>amount &gt; 20 AND quantity = 2</code></td></tr></table>
<h4>Dates</h4>
<p>Dates in this database are text written year-month-day, like <code>'2026-10-01'</code>. Because that format sorts in time order, ordinary comparisons work. Put dates in single quotes.</p>
<pre>WHERE signup_date >= '2026-10-01'
  AND signup_date <= '2026-10-31'</pre>
<h4>In a CRM job</h4>
<p>Every segment you've built in an ESP is a <code>WHERE</code> clause underneath: "placed an order over £50", "signed up in the last 30 days", "is in this list of ids".</p>`,
  tasks: [
    { id: "2.1", from: "Head of CRM", ask: "Which orders were over £50? Show order_id, customer_id and amount.", sol: "SELECT order_id, customer_id, amount FROM orders WHERE amount > 50;", hints: ["Filter with WHERE on the amount column.", "WHERE amount > 50"] },
    { id: "2.2", from: "Growth Manager", ask: "Who signed up in October 2026? Show customer_id, first_name and signup_date.", sol: "SELECT customer_id, first_name, signup_date FROM customers WHERE signup_date BETWEEN '2026-10-01' AND '2026-10-31';", hints: ["October runs from '2026-10-01' to '2026-10-31'. Dates go in quotes.", "WHERE signup_date BETWEEN '2026-10-01' AND '2026-10-31'"] },
    { id: "2.3", from: "Customer Service", ask: "Three customers have complained about a late delivery: ids 12, 27 and 45. Show every column of every order they've placed.", sol: "SELECT * FROM orders WHERE customer_id IN (12, 27, 45);", hints: ["IN lets you match a list of values.", "WHERE customer_id IN (12, 27, 45)"] },
    { id: "2.4", from: "Head of CRM", ask: "List the campaigns sent before 1 June 2026: name and send_date.", sol: "SELECT name, send_date FROM campaigns WHERE send_date < '2026-06-01';", hints: ["'Before' means strictly less than.", "WHERE send_date < '2026-06-01'"] },
    { id: "2.5", from: "Pricing Analyst", ask: "Show order_id and amount for orders between £20 and £30, including orders of exactly £20 or £30.", sol: "SELECT order_id, amount FROM orders WHERE amount BETWEEN 20 AND 30;", hints: ["BETWEEN includes both ends."] },
  ]
});

L.push({
  id: "l3", n: 3, bolt: "Lesson 3", title: "Filtering text", short: "=, !=, LIKE, %, AND/OR",
  learn: `
<p>Text values go in single quotes. <code>WHERE status = 'cancelled'</code> finds exact matches. In this database text matching is case sensitive with <code>=</code>, so <code>'Cancelled'</code> finds nothing.</p>
<h4>LIKE and wildcards</h4>
<p><code>LIKE</code> matches a pattern. <code>%</code> means "any number of characters (including none)" and <code>_</code> means "exactly one character".</p>
<table class="ref"><tr><th>Pattern</th><th>Matches</th></tr>
<tr><td><code>email LIKE '%@gmail.com'</code></td><td>ends with @gmail.com</td></tr>
<tr><td><code>subject_line LIKE '%sleep%'</code></td><td>contains "sleep" anywhere</td></tr>
<tr><td><code>first_name LIKE 'J%'</code></td><td>starts with J</td></tr></table>
<p>In SQLite (the engine here) <code>LIKE</code> ignores upper and lower case for plain letters. Other databases, like PostgreSQL, don't, so you'd use <code>ILIKE</code> there.</p>
<h4>Combining tests</h4>
<p><code>AND</code> needs both to be true. <code>OR</code> needs either. When you mix them, use brackets so it means what you think:</p>
<pre>WHERE status = 'active'
  AND (city = 'Leeds' OR city = 'Manchester')</pre>
<p>Without the brackets, SQL does the AND first and you'd get every Manchester customer whatever their status. A shorter way to write the brackets part is <code>city IN ('Leeds', 'Manchester')</code>.</p>
<h4>In a CRM job</h4>
<p>Gmail-only sends during a deliverability problem, everyone except one source, subject line audits. All text filters.</p>`,
  tasks: [
    { id: "3.1", from: "Retention Lead", ask: "Pull the first_name and email of every cancelled customer.", sol: "SELECT first_name, email FROM customers WHERE status = 'cancelled';", hints: ["The status column holds values like 'active' and 'cancelled', all lower case."] },
    { id: "3.2", from: "Deliverability", ask: "Gmail is bouncing some of our mail. Show customer_id and email for everyone with a Gmail address.", sol: "SELECT customer_id, email FROM customers WHERE email LIKE '%@gmail.com';", hints: ["You need emails that END with @gmail.com.", "WHERE email LIKE '%@gmail.com'"] },
    { id: "3.3", from: "Growth Manager", ask: "Show customer_id and source for everyone who did NOT come from Instagram.", sol: "SELECT customer_id, source FROM customers WHERE source != 'Instagram';", hints: ["Not equal is != (or <>)."] },
    { id: "3.4", from: "Copywriter", ask: "Which campaigns mention sleep anywhere in the subject line? Show name and subject_line.", sol: "SELECT name, subject_line FROM campaigns WHERE subject_line LIKE '%sleep%';", hints: ["Wildcards on both sides find the word anywhere.", "LIKE ignores case here, so '%sleep%' also finds 'Sleep'."] },
    { id: "3.5", from: "Events Team", ask: "We're running a London event for referral fans. Show first_name, email for ACTIVE customers in London who came from Referral.", sol: "SELECT first_name, email FROM customers WHERE status = 'active' AND city = 'London' AND source = 'Referral';", hints: ["Three conditions, all must be true.", "Join them with AND."] },
    { id: "3.6", from: "Events Team", ask: "Now the north: first_name, city for active customers in Manchester or Leeds.", sol: "SELECT first_name, city FROM customers WHERE status = 'active' AND city IN ('Manchester', 'Leeds');", hints: ["Careful mixing AND with OR. Use brackets or IN.", "WHERE status = 'active' AND city IN ('Manchester', 'Leeds')"] },
  ]
});

L.push({
  id: "l4", n: 4, bolt: "Lessons 4 and 5", title: "Sorting and top lists", short: "DISTINCT, ORDER BY, LIMIT, OFFSET",
  learn: `
<p><code>DISTINCT</code> removes duplicate rows, so <code>SELECT DISTINCT city FROM customers</code> lists each city once.</p>
<p><code>ORDER BY</code> sorts the result. <code>ASC</code> (smallest first, A to Z, oldest date first) is the default; <code>DESC</code> flips it. You can sort by several columns: the second only matters when the first is tied.</p>
<pre>SELECT order_id, amount
FROM orders
ORDER BY amount DESC, order_id ASC
LIMIT 10;</pre>
<p><code>LIMIT 10</code> keeps the first 10 rows after sorting. <code>OFFSET 10</code> skips 10 first, which is how apps page through results.</p>
<h4>Order of the clauses</h4>
<p>Always write them in this order: <code>SELECT … FROM … WHERE … ORDER BY … LIMIT … OFFSET</code>.</p>
<h4>Why tie-breakers matter</h4>
<p>If ten orders are all £78 and you ask for the top 5, which 5 you get is luck. Real analysts add a second sort column so the answer is the same every time. Some tasks here ask for one.</p>
<h4>In a CRM job</h4>
<p>"Top 20 customers", "the most recent signups", "what sources do we even have?" all live here.</p>`,
  tasks: [
    { id: "4.1", from: "Head of CRM", ask: "What acquisition sources do we have? Each source once, please.", sol: "SELECT DISTINCT source FROM customers;", hints: ["DISTINCT goes straight after SELECT."] },
    { id: "4.2", from: "Finance", ask: "Show the 10 biggest orders: order_id, customer_id, amount. Largest first. If two have the same amount, the lower order_id comes first.", sol: "SELECT order_id, customer_id, amount FROM orders ORDER BY amount DESC, order_id ASC LIMIT 10;", ordered: true, hints: ["Sort by two columns, then limit.", "ORDER BY amount DESC, order_id ASC LIMIT 10"] },
    { id: "4.3", from: "Founder", ask: "Who are our 5 newest signups? first_name, signup_date, newest first.", sol: "SELECT first_name, signup_date FROM customers ORDER BY signup_date DESC LIMIT 5;", ordered: true, hints: ["Newest date first is DESC."] },
    { id: "4.4", from: "Ops", ask: "List the cities we have customers in, each once, A to Z.", sol: "SELECT DISTINCT city FROM customers ORDER BY city;", ordered: true, hints: ["DISTINCT and ORDER BY together."] },
    { id: "4.5", from: "Developer", ask: "I'm testing pagination. Give me page 2 of customers when each page shows 10, sorted by customer_id: customer_id and email.", sol: "SELECT customer_id, email FROM customers ORDER BY customer_id LIMIT 10 OFFSET 10;", ordered: true, hints: ["Page 2 skips the first 10.", "LIMIT 10 OFFSET 10"] },
  ]
});

L.push({
  id: "l5", n: 5, bolt: "Lesson 6", title: "Joining tables", short: "INNER JOIN … ON",
  learn: `
<p>Real data is split across tables so nothing is stored twice. Orders don't repeat the customer's name; they store <code>customer_id</code>, which points at a row in <code>customers</code>. A join puts them back together.</p>
<pre>SELECT orders.order_id, customers.first_name, orders.amount
FROM orders
INNER JOIN customers
  ON orders.customer_id = customers.customer_id;</pre>
<p>The <code>ON</code> line says which columns should match. An <code>INNER JOIN</code> keeps only rows that have a match on both sides.</p>
<h4>Aliases save typing</h4>
<pre>SELECT o.order_id, c.first_name, o.amount
FROM orders o
JOIN customers c ON o.customer_id = c.customer_id;</pre>
<p><code>JOIN</code> on its own means <code>INNER JOIN</code>. When both tables have a column with the same name (like <code>customer_id</code>), you must say which one you mean: <code>c.customer_id</code>.</p>
<h4>The tables here</h4>
<p><code>orders.customer_id</code> → <code>customers.customer_id</code><br><code>email_events.customer_id</code> → <code>customers.customer_id</code><br><code>email_events.campaign_id</code> → <code>campaigns.campaign_id</code></p>
<p>You can chain joins: start from one table and add a <code>JOIN … ON</code> line for each extra table.</p>
<h4>In a CRM job</h4>
<p>Almost everything interesting needs a join: who clicked what, what each segment spent, which campaign drove the order.</p>`,
  tasks: [
    { id: "5.1", from: "Customer Service", ask: "Show every order with the customer's first name: order_id, first_name, amount.", sol: "SELECT o.order_id, c.first_name, o.amount FROM orders o JOIN customers c ON o.customer_id = c.customer_id;", hints: ["orders.customer_id matches customers.customer_id.", "FROM orders o JOIN customers c ON o.customer_id = c.customer_id"] },
    { id: "5.2", from: "Email Exec", ask: "List every click with the name of the campaign it came from: campaign name and customer_id.", sol: "SELECT c.name, e.customer_id FROM email_events e JOIN campaigns c ON e.campaign_id = c.campaign_id WHERE e.event_type = 'click';", hints: ["Join email_events to campaigns on campaign_id, then filter event_type.", "WHERE e.event_type = 'click'"] },
    { id: "5.3", from: "Growth Manager", ask: "Is TikTok bringing buyers? Show order_id and amount for every order placed by a customer whose source is TikTok.", sol: "SELECT o.order_id, o.amount FROM orders o JOIN customers c ON o.customer_id = c.customer_id WHERE c.source = 'TikTok';", hints: ["The source lives on customers, the amount on orders."] },
    { id: "5.4", from: "Head of CRM", ask: "Who unsubscribed from the 'Halloween Flash Sale' campaign? Show first_name and email.", sol: "SELECT cu.first_name, cu.email FROM email_events e JOIN campaigns ca ON e.campaign_id = ca.campaign_id JOIN customers cu ON e.customer_id = cu.customer_id WHERE ca.name = 'Halloween Flash Sale' AND e.event_type = 'unsubscribe';", hints: ["Three tables: email_events in the middle, campaigns for the name, customers for the email.", "Two JOIN lines, then WHERE ca.name = 'Halloween Flash Sale' AND e.event_type = 'unsubscribe'"] },
  ]
});

L.push({
  id: "l6", n: 6, bolt: "Lesson 7", title: "Keeping rows with no match", short: "LEFT JOIN, finding what's missing",
  learn: `
<p>An <code>INNER JOIN</code> drops rows that have no partner. Leads with no orders vanish. Often those are exactly the people you're after.</p>
<p><code>LEFT JOIN</code> keeps every row from the first (left) table. Where there's no match, the columns from the right table come back empty (<code>NULL</code>).</p>
<pre>SELECT c.customer_id, c.first_name, o.order_id
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.customer_id;</pre>
<h4>The "never did X" pattern</h4>
<p>Left join, then keep only rows where the right side is empty. This is one of the most used patterns in CRM work.</p>
<pre>SELECT c.customer_id, c.email
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.customer_id
WHERE o.order_id IS NULL;</pre>
<p>That's "signed up but never bought".</p>
<h4>ON versus WHERE</h4>
<p>A condition about the right table in <code>WHERE</code> runs after the join and throws away the empty rows. Put it in <code>ON</code> instead when you want to match only some rows but still keep everyone:</p>
<pre>LEFT JOIN email_events e
  ON e.campaign_id = ca.campaign_id
 AND e.event_type = 'click'</pre>
<p><code>RIGHT JOIN</code> and <code>FULL JOIN</code> exist too, but you can nearly always swap the table order and use <code>LEFT JOIN</code>, which is what most analysts do.</p>`,
  tasks: [
    { id: "6.1", from: "Analyst", ask: "Show every customer with their orders, including customers who have never ordered: customer_id, first_name, order_id.", sol: "SELECT c.customer_id, c.first_name, o.order_id FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id;", hints: ["Start FROM customers so they're all kept.", "FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id"] },
    { id: "6.2", from: "Head of CRM", ask: "I want a nurture flow for people who signed up but never bought. Show customer_id and email of everyone with no orders at all.", sol: "SELECT c.customer_id, c.email FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id WHERE o.order_id IS NULL;", hints: ["Left join to orders, then keep rows where the order side is empty.", "WHERE o.order_id IS NULL"] },
    { id: "6.3", from: "Deliverability", ask: "Which customers have never been sent a single email? Show customer_id, email and email_opt_in. Each customer once.", sol: "SELECT c.customer_id, c.email, c.email_opt_in FROM customers c LEFT JOIN email_events e ON e.customer_id = c.customer_id WHERE e.event_id IS NULL;", hints: ["Same pattern as 6.2, but against email_events."] },
    { id: "6.4", from: "Email Exec", ask: "Which campaigns got zero clicks? Show the campaign name.", sol: "SELECT ca.name FROM campaigns ca LEFT JOIN email_events e ON e.campaign_id = ca.campaign_id AND e.event_type = 'click' WHERE e.event_id IS NULL;", hints: ["Put the click condition in the ON line, not WHERE.", "LEFT JOIN email_events e ON e.campaign_id = ca.campaign_id AND e.event_type = 'click' WHERE e.event_id IS NULL"] },
  ]
});

L.push({
  id: "l7", n: 7, bolt: "Lesson 8", title: "Missing values", short: "NULL, IS NULL, COALESCE",
  learn: `
<p><code>NULL</code> means "no value". It isn't zero and it isn't an empty string. It's unknown.</p>
<p>Because it's unknown, <code>phone = NULL</code> is never true, not even for missing phones. You must write <code>IS NULL</code> or <code>IS NOT NULL</code>.</p>
<pre>SELECT first_name FROM customers
WHERE phone IS NULL;</pre>
<p>Another trap: <code>WHERE discount_code != 'BF25'</code> also drops the rows where <code>discount_code</code> is NULL, because "unknown is not BF25" is unknown, not true.</p>
<h4>COALESCE fills the gaps</h4>
<p><code>COALESCE(a, b)</code> returns <code>a</code> unless it's NULL, then <code>b</code>. Great for clean exports:</p>
<pre>SELECT first_name, COALESCE(phone, 'none') AS phone
FROM customers;</pre>
<h4>In a CRM job</h4>
<p>Missing data is the job: no phone means no SMS, no cancel reason means a broken exit survey, no last order means a lead. Data-quality checks are mostly NULL checks.</p>`,
  tasks: [
    { id: "7.1", from: "SMS Lead", ask: "How big is our SMS gap? Show customer_id and first_name of everyone with no phone number.", sol: "SELECT customer_id, first_name FROM customers WHERE phone IS NULL;", hints: ["Use IS NULL, never = NULL."] },
    { id: "7.2", from: "SMS Lead", ask: "For an SMS test I need customers who have a phone number AND are opted in to email: first_name, phone.", sol: "SELECT first_name, phone FROM customers WHERE phone IS NOT NULL AND email_opt_in = 1;", hints: ["IS NOT NULL plus a second condition. email_opt_in is 1 for yes, 0 for no."] },
    { id: "7.3", from: "Finance", ask: "Which orders used a discount code? Show order_id, discount_code, amount.", sol: "SELECT order_id, discount_code, amount FROM orders WHERE discount_code IS NOT NULL;", hints: ["Orders without a code have NULL there."] },
    { id: "7.4", from: "Retention Lead", ask: "Our exit survey might be broken. Show customer_id and email of cancelled customers who left no cancel reason.", sol: "SELECT customer_id, email FROM customers WHERE status = 'cancelled' AND cancel_reason IS NULL;", hints: ["Two conditions: the status, and the missing reason."] },
    { id: "7.5", from: "Ops", ask: "Export first_name and phone for every customer, but where the phone is missing show the text 'none' instead.", sol: "SELECT first_name, COALESCE(phone, 'none') FROM customers;", hints: ["COALESCE(phone, 'none')"] },
  ]
});

L.push({
  id: "l8", n: 8, bolt: "Lesson 9", title: "Calculated columns", short: "maths, AS, ||, dates",
  learn: `
<p>You can calculate in <code>SELECT</code> and in <code>WHERE</code>. <code>AS</code> gives the result a readable column name.</p>
<pre>SELECT order_id, ROUND(amount / 1.2, 2) AS amount_ex_vat
FROM orders;</pre>
<table class="ref"><tr><th>You want</th><th>SQLite</th></tr>
<tr><td>maths</td><td><code>+ - * /</code>, <code>ROUND(x, 2)</code></td></tr>
<tr><td>join text</td><td><code>first_name || ' ' || last_name</code></td></tr>
<tr><td>upper / lower case</td><td><code>UPPER(x)</code>, <code>LOWER(x)</code></td></tr>
<tr><td>part of text</td><td><code>SUBSTR(signup_date, 1, 7)</code> gives '2026-10'</td></tr>
<tr><td>a date 60 days before</td><td><code>DATE('2026-11-01', '-60 days')</code></td></tr>
<tr><td>days between two dates</td><td><code>JULIANDAY(b) - JULIANDAY(a)</code></td></tr></table>
<h4>Watch out for whole-number division</h4>
<p>In SQLite <code>3 / 4</code> is <code>0</code>, because both are whole numbers. Write <code>3.0 / 4</code> or multiply by <code>100.0</code> first to get decimals. This bites everyone working out rates.</p>
<h4>Date functions vary by database</h4>
<p>SQLite uses <code>DATE()</code> and <code>JULIANDAY()</code>. Others use <code>DATEADD</code>, <code>DATEDIFF</code> or <code>INTERVAL</code>. The idea is the same; look up the spelling for whichever database a job uses. Treat "today" as <b>1 November 2026</b> in this lab.</p>`,
  tasks: [
    { id: "8.1", from: "Finance", ask: "Show order_id, amount, and the amount without 20% VAT rounded to 2 decimal places.", sol: "SELECT order_id, amount, ROUND(amount / 1.2, 2) AS amount_ex_vat FROM orders;", hints: ["Price without VAT is the amount divided by 1.2.", "ROUND(amount / 1.2, 2)"] },
    { id: "8.2", from: "Email Exec", ask: "I need a single full name column (first and last name with a space between) plus email, for every customer.", sol: "SELECT first_name || ' ' || last_name AS full_name, email FROM customers;", hints: ["|| joins text together. Don't forget the space in quotes."] },
    { id: "8.3", from: "Retention Lead", ask: "For active customers, show customer_id, last_order_date and how many days it's been since their last order, as of 2026-11-01, as a whole number.", sol: "SELECT customer_id, last_order_date, CAST(JULIANDAY('2026-11-01') - JULIANDAY(last_order_date) AS INTEGER) AS days_since FROM customers WHERE status = 'active';", hints: ["JULIANDAY('2026-11-01') - JULIANDAY(last_order_date) gives days.", "Wrap it in CAST(... AS INTEGER) for a whole number."] },
    { id: "8.4", from: "Analyst", ask: "Show customer_id and the signup month in the format YYYY-MM (like 2026-10) for every customer.", sol: "SELECT customer_id, SUBSTR(signup_date, 1, 7) AS signup_month FROM customers;", hints: ["The first 7 characters of '2026-10-14' are '2026-10'.", "SUBSTR(signup_date, 1, 7)"] },
    { id: "8.5", from: "Head of CRM", ask: "Find our quietly lapsing customers: active customers whose last order was more than 60 days before 2026-11-01. Show customer_id, first_name, last_order_date.", sol: "SELECT customer_id, first_name, last_order_date FROM customers WHERE status = 'active' AND last_order_date < DATE('2026-11-01', '-60 days');", hints: ["DATE('2026-11-01', '-60 days') gives the cut-off date.", "WHERE status = 'active' AND last_order_date < DATE('2026-11-01', '-60 days')"] },
  ]
});

L.push({
  id: "l9", n: 9, bolt: "Lesson 10", title: "Counting and totals", short: "COUNT, SUM, AVG, MIN, MAX",
  learn: `
<p>Aggregate functions squash many rows into one number.</p>
<table class="ref"><tr><th>Function</th><th>Gives</th></tr>
<tr><td><code>COUNT(*)</code></td><td>number of rows</td></tr>
<tr><td><code>COUNT(phone)</code></td><td>number of rows where phone is not NULL</td></tr>
<tr><td><code>COUNT(DISTINCT customer_id)</code></td><td>number of different customers</td></tr>
<tr><td><code>SUM(amount)</code>, <code>AVG(amount)</code></td><td>total, average</td></tr>
<tr><td><code>MIN(x)</code>, <code>MAX(x)</code></td><td>smallest, largest (works on dates too)</td></tr></table>
<pre>SELECT COUNT(*) AS orders, SUM(amount) AS revenue
FROM orders
WHERE order_date >= '2026-10-01';</pre>
<h4>Rows versus people</h4>
<p>The biggest reporting mistake in email data: counting events when you meant people. Someone who opens an email three times creates three open events. "How many people opened" is <code>COUNT(DISTINCT customer_id)</code>.</p>
<h4>In a CRM job</h4>
<p>Every number on a weekly report is one of these: list size, revenue, AOV (average order value), unique clickers.</p>`,
  tasks: [
    { id: "9.1", from: "Founder", ask: "How many rows are in the customers table? One number.", sol: "SELECT COUNT(*) FROM customers;", hints: ["COUNT(*)"] },
    { id: "9.2", from: "Finance", ask: "Total revenue from all orders, and the average order value rounded to 2 decimal places. Two columns, one row.", sol: "SELECT SUM(amount) AS revenue, ROUND(AVG(amount), 2) AS aov FROM orders;", hints: ["SUM and AVG in the same SELECT, separated by a comma."] },
    { id: "9.3", from: "SMS Lead", ask: "How many customers have a phone number? Use COUNT on the column, not a WHERE.", sol: "SELECT COUNT(phone) FROM customers;", hints: ["COUNT(column) skips NULLs."] },
    { id: "9.4", from: "Analyst", ask: "What are the first and the most recent order dates? Two columns.", sol: "SELECT MIN(order_date), MAX(order_date) FROM orders;", hints: ["MIN and MAX work on dates."] },
    { id: "9.5", from: "Head of CRM", ask: "How many different customers have ever clicked an email? People, not clicks.", sol: "SELECT COUNT(DISTINCT customer_id) FROM email_events WHERE event_type = 'click';", hints: ["COUNT(DISTINCT customer_id) with a WHERE on event_type."] },
  ]
});

L.push({
  id: "l10", n: 10, bolt: "Lesson 11", title: "Grouping", short: "GROUP BY, HAVING",
  learn: `
<p><code>GROUP BY</code> runs the aggregate once per group instead of once for the whole table.</p>
<pre>SELECT source, COUNT(*) AS customers
FROM customers
GROUP BY source;</pre>
<p>One row per source, each with its own count. The rule: every column in <code>SELECT</code> is either in the <code>GROUP BY</code> or inside an aggregate like <code>COUNT</code> or <code>SUM</code>.</p>
<h4>HAVING filters groups</h4>
<p><code>WHERE</code> filters rows before grouping. <code>HAVING</code> filters the groups after, so it can use aggregates:</p>
<pre>SELECT customer_id, COUNT(*) AS orders
FROM orders
GROUP BY customer_id
HAVING COUNT(*) >= 5;</pre>
<p>You can't write <code>WHERE COUNT(*) >= 5</code>; the counting hasn't happened yet at that point.</p>
<h4>In a CRM job</h4>
<p>Revenue by product, list growth by month, performance by campaign, customers by source. Most report tables are a <code>GROUP BY</code>.</p>`,
  tasks: [
    { id: "10.1", from: "Growth Manager", ask: "How many customers came from each source? source and the count.", sol: "SELECT source, COUNT(*) FROM customers GROUP BY source;", hints: ["GROUP BY source"] },
    { id: "10.2", from: "Founder", ask: "Revenue by product, highest revenue first. product and total revenue.", sol: "SELECT product, SUM(amount) AS revenue FROM orders GROUP BY product ORDER BY revenue DESC;", ordered: true, hints: ["SUM(amount) grouped by product, then ORDER BY the total."] },
    { id: "10.3", from: "Email Exec", ask: "How many opens did each campaign get? campaign_id and the number of open events.", sol: "SELECT campaign_id, COUNT(*) FROM email_events WHERE event_type = 'open' GROUP BY campaign_id;", hints: ["Filter to opens with WHERE first, then group."] },
    { id: "10.4", from: "Head of CRM", ask: "We're launching a VIP tier. Which customers have placed 4 or more orders? customer_id and their number of orders.", sol: "SELECT customer_id, COUNT(*) FROM orders GROUP BY customer_id HAVING COUNT(*) >= 4;", hints: ["Group by customer, then filter groups with HAVING."] },
    { id: "10.5", from: "Retention Lead", ask: "Which cancel reasons came up more than twice? cancel_reason and the count. Ignore customers with no reason.", sol: "SELECT cancel_reason, COUNT(*) FROM customers WHERE cancel_reason IS NOT NULL GROUP BY cancel_reason HAVING COUNT(*) > 2;", hints: ["WHERE removes the NULLs, HAVING removes the small groups."] },
  ]
});

L.push({
  id: "l11", n: 11, bolt: "Lesson 12", title: "Real reports", short: "CASE, everything together",
  learn: `
<h4>The order SQL actually runs in</h4>
<p>You write <code>SELECT</code> first, but the database works in this order:</p>
<ol class="flow"><li><code>FROM</code> and <code>JOIN</code>: build the rows</li><li><code>WHERE</code>: drop rows</li><li><code>GROUP BY</code>: make groups</li><li><code>HAVING</code>: drop groups</li><li><code>SELECT</code>: calculate the columns</li><li><code>DISTINCT</code></li><li><code>ORDER BY</code></li><li><code>LIMIT</code> / <code>OFFSET</code></li></ol>
<p>That's why an alias made in <code>SELECT</code> can be used in <code>ORDER BY</code> but not in <code>WHERE</code>.</p>
<h4>CASE: counting several things at once</h4>
<p><code>CASE</code> is an IF statement inside a query. Wrapped in <code>SUM</code> it counts only the rows that match, so one query can count sends, opens and clicks side by side:</p>
<pre>SELECT campaign_id,
  SUM(CASE WHEN event_type = 'sent' THEN 1 ELSE 0 END) AS sends,
  SUM(CASE WHEN event_type = 'open' THEN 1 ELSE 0 END) AS opens
FROM email_events
GROUP BY campaign_id;</pre>
<p>Rates come from dividing those, remembering the whole-number trap: <code>ROUND(100.0 * opens / sends, 1)</code>.</p>
<h4>Build big queries in steps</h4>
<p>Get the join right and look at the rows. Add the <code>WHERE</code>. Then group. Then the rates. Check the numbers look sane at each step: an open rate of 340% means you've double counted.</p>`,
  tasks: [
    { id: "11.1", from: "Head of CRM", ask: "Campaign report for my weekly update: campaign name, sends, opens, clicks and open rate as a percentage to 1 decimal place. Order by send_date, oldest first.", sol: "SELECT ca.name, SUM(CASE WHEN e.event_type='sent' THEN 1 ELSE 0 END) AS sends, SUM(CASE WHEN e.event_type='open' THEN 1 ELSE 0 END) AS opens, SUM(CASE WHEN e.event_type='click' THEN 1 ELSE 0 END) AS clicks, ROUND(100.0 * SUM(CASE WHEN e.event_type='open' THEN 1 ELSE 0 END) / SUM(CASE WHEN e.event_type='sent' THEN 1 ELSE 0 END), 1) AS open_rate FROM campaigns ca JOIN email_events e ON e.campaign_id = ca.campaign_id GROUP BY ca.campaign_id, ca.name ORDER BY ca.send_date;", ordered: true, hints: ["Join campaigns to email_events, group by campaign, count each event type with SUM(CASE ...).", "Open rate = ROUND(100.0 * opens / sends, 1). Repeat the SUM(CASE ...) expressions inside the division.", "ORDER BY ca.send_date"] },
    { id: "11.2", from: "Growth Manager", ask: "Which source brings the most valuable customers? For each source: number of customers who have ordered, total revenue, and revenue per buying customer to 2 decimal places. Highest revenue per customer first.", sol: "SELECT c.source, COUNT(DISTINCT c.customer_id) AS buyers, SUM(o.amount) AS revenue, ROUND(SUM(o.amount) / COUNT(DISTINCT c.customer_id), 2) AS rev_per_buyer FROM customers c JOIN orders o ON o.customer_id = c.customer_id GROUP BY c.source ORDER BY rev_per_buyer DESC;", ordered: true, hints: ["Join customers to orders (inner join, so only buyers), group by source.", "Buyers = COUNT(DISTINCT c.customer_id), because one customer has many orders."] },
    { id: "11.3", from: "Finance", ask: "Monthly revenue for 2026: month as YYYY-MM and total revenue, in month order.", sol: "SELECT SUBSTR(order_date, 1, 7) AS month, SUM(amount) FROM orders WHERE order_date >= '2026-01-01' GROUP BY month ORDER BY month;", ordered: true, hints: ["SUBSTR(order_date, 1, 7) gives the month. Filter to 2026 with WHERE, group by the month."] },
    { id: "11.4", from: "Founder", ask: "Who are our top 5 customers by lifetime spend? first_name, email and total spend, biggest first.", sol: "SELECT c.first_name, c.email, SUM(o.amount) AS ltv FROM customers c JOIN orders o ON o.customer_id = c.customer_id GROUP BY c.customer_id ORDER BY ltv DESC LIMIT 5;", ordered: true, hints: ["Join, group by customer, sum, sort, limit."] },
    { id: "11.5", from: "Retention Lead", ask: "Churn by plan: for customers with a plan, show plan, number of customers, number cancelled, and the cancelled percentage to 1 decimal place.", sol: "SELECT plan, COUNT(*) AS customers, SUM(CASE WHEN status='cancelled' THEN 1 ELSE 0 END) AS cancelled, ROUND(100.0 * SUM(CASE WHEN status='cancelled' THEN 1 ELSE 0 END) / COUNT(*), 1) AS churn_pct FROM customers WHERE plan IS NOT NULL GROUP BY plan;", hints: ["Leads have no plan, so filter them out first.", "SUM(CASE WHEN status='cancelled' THEN 1 ELSE 0 END) counts the cancelled ones."] },
  ]
});

L.push({
  id: "l12", n: 12, bolt: "Lessons 13 to 15", title: "Changing data", short: "INSERT, UPDATE, DELETE",
  learn: `
<p>These change what's stored. Each task here runs on a fresh copy of the database, so you can't break anything, but at work you'd be very careful.</p>
<pre>INSERT INTO customers (customer_id, first_name, email, status)
VALUES (121, 'Nina', 'nina.ross@gmail.com', 'lead');</pre>
<p>Columns you leave out become NULL.</p>
<pre>UPDATE customers
SET email_opt_in = 0
WHERE customer_id = 33;</pre>
<pre>DELETE FROM customers
WHERE email LIKE '%@test.com';</pre>
<h4>The golden rule</h4>
<p>An <code>UPDATE</code> or <code>DELETE</code> without a <code>WHERE</code> changes every row in the table. Before you run one, run the same <code>WHERE</code> as a <code>SELECT</code> first and check you're hitting the rows you expect. Run the SELECT here too: the Run button shows what your statement did.</p>
<h4>In a CRM job</h4>
<p>Honest answer: in most CRM roles you'll read data far more than you change it, and changes often go through the ESP or an engineer. Knowing these lets you fix test records, clean imports and talk to developers in their language.</p>`,
  tasks: [
    { id: "12.1", from: "Events Team", ask: "Add a new lead from the London event: customer_id 121, first_name 'Nina', last_name 'Ross', email 'nina.ross@gmail.com', city 'London', signup_date '2026-11-01', source 'Event', status 'lead', email_opt_in 1.", kind: "write", check: ["SELECT * FROM customers ORDER BY customer_id"], sol: "INSERT INTO customers (customer_id, first_name, last_name, email, city, signup_date, source, status, email_opt_in) VALUES (121, 'Nina', 'Ross', 'nina.ross@gmail.com', 'London', '2026-11-01', 'Event', 'lead', 1);", hints: ["List the columns, then VALUES in the same order.", "Text in quotes, numbers without."] },
    { id: "12.2", from: "Customer Service", ask: "Customer 33 replied asking to stop all marketing email. Set their email_opt_in to 0.", kind: "write", check: ["SELECT * FROM customers ORDER BY customer_id"], sol: "UPDATE customers SET email_opt_in = 0 WHERE customer_id = 33;", hints: ["UPDATE ... SET ... WHERE. Don't forget the WHERE."] },
    { id: "12.3", from: "Deliverability", ask: "Some emails were imported with capital letters, which breaks matching. Make every email in customers lower case.", kind: "write", check: ["SELECT * FROM customers ORDER BY customer_id"], sol: "UPDATE customers SET email = LOWER(email) WHERE email != LOWER(email);", hints: ["SET email = LOWER(email)", "Adding WHERE email != LOWER(email) touches only the rows that need it, which is good practice."] },
    { id: "12.4", from: "Head of CRM", ask: "An old integration left test records in customers. Delete every customer whose email ends in @test.com.", kind: "write", check: ["SELECT * FROM customers ORDER BY customer_id"], sol: "DELETE FROM customers WHERE email LIKE '%@test.com';", hints: ["SELECT them first to check, then DELETE with the same WHERE."] },
    { id: "12.5", from: "Retention Lead", ask: "Paused customers whose last order was before 2026-06-01 should become 'cancelled' with cancel_reason 'Paused too long'.", kind: "write", check: ["SELECT * FROM customers ORDER BY customer_id"], sol: "UPDATE customers SET status = 'cancelled', cancel_reason = 'Paused too long' WHERE status = 'paused' AND last_order_date < '2026-06-01';", hints: ["You can SET two columns at once, separated by a comma.", "SET status = 'cancelled', cancel_reason = 'Paused too long' WHERE ..."] },
  ]
});

L.push({
  id: "l13", n: 13, bolt: "Lessons 16 to 18", title: "Building tables", short: "CREATE, ALTER, DROP",
  learn: `
<pre>CREATE TABLE sms_consent (
  customer_id INTEGER,
  consent_date TEXT,
  consent_source TEXT
);</pre>
<p>Each column gets a name and a type. Common types: <code>INTEGER</code>, <code>REAL</code> (decimals), <code>TEXT</code>. Other databases add <code>DATE</code>, <code>VARCHAR(255)</code>, <code>BOOLEAN</code> and more.</p>
<p>You can also make a table straight from a query, which is how analysts save a segment:</p>
<pre>CREATE TABLE vip AS
SELECT customer_id, email FROM customers WHERE ...;</pre>
<pre>ALTER TABLE customers ADD COLUMN loyalty_tier TEXT;</pre>
<pre>DROP TABLE old_import;</pre>
<p><code>DROP</code> deletes the whole table and its data. There's no undo.</p>
<h4>In a CRM job</h4>
<p>You'll rarely design tables, but you might save segments, build a staging table for an import, or ask an engineer for a new column. Knowing the words helps.</p>`,
  tasks: [
    { id: "13.1", from: "SMS Lead", ask: "Create a table called sms_consent with three columns: customer_id (INTEGER), consent_date (TEXT) and consent_source (TEXT).", kind: "write", check: ["SELECT name FROM pragma_table_info('sms_consent') ORDER BY cid"], sol: "CREATE TABLE sms_consent (customer_id INTEGER, consent_date TEXT, consent_source TEXT);", hints: ["CREATE TABLE name (column TYPE, column TYPE, ...);"] },
    { id: "13.2", from: "Head of CRM", ask: "Add a loyalty_tier column (TEXT) to the customers table.", kind: "write", check: ["SELECT name FROM pragma_table_info('customers') ORDER BY cid"], sol: "ALTER TABLE customers ADD COLUMN loyalty_tier TEXT;", hints: ["ALTER TABLE ... ADD COLUMN ..."] },
    { id: "13.3", from: "Head of CRM", ask: "Save a segment: create a table called vip_customers holding customer_id and email of customers with 4 or more orders.", kind: "write", check: ["SELECT * FROM vip_customers ORDER BY customer_id"], sol: "CREATE TABLE vip_customers AS SELECT c.customer_id, c.email FROM customers c JOIN orders o ON o.customer_id = c.customer_id GROUP BY c.customer_id HAVING COUNT(*) >= 4;", hints: ["CREATE TABLE vip_customers AS followed by a SELECT.", "The SELECT is the VIP query from task 10.4, joined to customers for the email."] },
    { id: "13.4", from: "Ops", ask: "The old_import table is from a shop we closed in 2024. Remove it completely.", kind: "write", check: ["SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name"], sol: "DROP TABLE old_import;", hints: ["DROP TABLE name;"] },
  ]
});

L.push({
  id: "l14", n: 14, bolt: "After SQLBolt", title: "The real job", short: "Mixed requests, no lesson to lean on",
  learn: `
<p>These are the kind of requests that turn up in a CRM or lifecycle role, and in take-home tasks at interview. None of them say which technique to use. Work it out the way you would at work:</p>
<ol class="flow"><li>Say the question back in plain English. Who exactly counts?</li><li>Which tables hold the facts you need?</li><li>Build it in steps and look at the rows each time.</li><li>Sense-check the answer. Does the number make sense for a list this size?</li></ol>
<p>Hints are still here if you're stuck, but try to get there without them. When you're done, ask Sam to review your query the way a senior analyst would.</p>`,
  tasks: [
    { id: "14.1", from: "Head of CRM", ask: "Build the win-back list: ACTIVE customers who are opted in to email and whose last order was between 60 and 120 days before 2026-11-01 (inclusive). Show customer_id, first_name, email and days since last order as a whole number. Longest gap first; ties by customer_id.", sol: "SELECT customer_id, first_name, email, CAST(JULIANDAY('2026-11-01') - JULIANDAY(last_order_date) AS INTEGER) AS days_since FROM customers WHERE status = 'active' AND email_opt_in = 1 AND JULIANDAY('2026-11-01') - JULIANDAY(last_order_date) BETWEEN 60 AND 120 ORDER BY days_since DESC, customer_id;", ordered: true, hints: ["Calculate days since last order, then filter it with BETWEEN 60 AND 120.", "You can't use the alias in WHERE, so repeat the calculation there."] },
    { id: "14.2", from: "Growth Manager", ask: "Lead-to-buyer conversion by source. For each source: everyone who signed up, how many have placed at least one order, and the conversion rate as a percentage to 1 decimal place. Leave out the @test.com records. Best conversion first; ties by source A to Z.", sol: "SELECT c.source, COUNT(*) AS signups, SUM(CASE WHEN EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id) THEN 1 ELSE 0 END) AS buyers, ROUND(100.0 * SUM(CASE WHEN EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id) THEN 1 ELSE 0 END) / COUNT(*), 1) AS conv FROM customers c WHERE c.email NOT LIKE '%@test.com' GROUP BY c.source ORDER BY conv DESC, c.source;", ordered: true, hints: ["A buyer is anyone with a row in orders. Joining straight to orders would count each customer once per order, so be careful.", "One way: LEFT JOIN orders, then signups = COUNT(DISTINCT c.customer_id) and buyers = COUNT(DISTINCT o.customer_id).", "COUNT(DISTINCT o.customer_id) ignores the NULLs from people with no orders, which is exactly what you want."] },
    { id: "14.3", from: "Finance", ask: "Are we training people to wait for discounts? List customers with 3 or more orders where more than half of their orders used a discount code. Show customer_id, total orders, discounted orders.", sol: "SELECT customer_id, COUNT(*) AS orders, COUNT(discount_code) AS discounted FROM orders GROUP BY customer_id HAVING COUNT(*) >= 3 AND COUNT(discount_code) * 2 > COUNT(*);", hints: ["COUNT(discount_code) counts only orders with a code.", "Both conditions go in HAVING. 'More than half' is discounted * 2 > orders, or 1.0 * discounted / orders > 0.5."] },
    { id: "14.4", from: "Head of CRM", ask: "Which 3 campaigns had the best click-through rate (unique clickers as a percentage of people sent), to 1 decimal place? Show name and the rate, best first, ties by name A to Z.", sol: "SELECT ca.name, ROUND(100.0 * COUNT(DISTINCT CASE WHEN e.event_type='click' THEN e.customer_id END) / COUNT(DISTINCT CASE WHEN e.event_type='sent' THEN e.customer_id END), 1) AS ctr FROM campaigns ca JOIN email_events e ON e.campaign_id = ca.campaign_id GROUP BY ca.campaign_id ORDER BY ctr DESC, ca.name LIMIT 3;", ordered: true, hints: ["COUNT(DISTINCT CASE WHEN e.event_type = 'click' THEN e.customer_id END) counts unique clickers. CASE without ELSE gives NULL, which COUNT skips.", "Do the same for 'sent', divide, multiply by 100.0, round, sort, limit 3."] },
    { id: "14.5", from: "Founder", ask: "What's our repeat purchase rate? Of customers who have ordered at all, what percentage have ordered 2 or more times? One number, 1 decimal place.", sol: "SELECT ROUND(100.0 * SUM(CASE WHEN n >= 2 THEN 1 ELSE 0 END) / COUNT(*), 1) FROM (SELECT customer_id, COUNT(*) AS n FROM orders GROUP BY customer_id);", hints: ["Two steps: first count orders per customer, then work out the share with 2 or more.", "You can put a query inside FROM: SELECT ... FROM (SELECT customer_id, COUNT(*) AS n FROM orders GROUP BY customer_id)."] },
    { id: "14.6", from: "Deliverability", ask: "Unsubscribe rate by campaign type: type, sends, unsubscribes, and unsubscribes per 100 sends to 2 decimal places. Worst first.", sol: "SELECT ca.type, SUM(CASE WHEN e.event_type='sent' THEN 1 ELSE 0 END) AS sends, SUM(CASE WHEN e.event_type='unsubscribe' THEN 1 ELSE 0 END) AS unsubs, ROUND(100.0 * SUM(CASE WHEN e.event_type='unsubscribe' THEN 1 ELSE 0 END) / SUM(CASE WHEN e.event_type='sent' THEN 1 ELSE 0 END), 2) AS unsub_rate FROM campaigns ca JOIN email_events e ON e.campaign_id = ca.campaign_id GROUP BY ca.type ORDER BY unsub_rate DESC;", ordered: true, hints: ["Same shape as the campaign report in 11.1, grouped by type instead of campaign."] },
  ]
});

module.exports = L;
