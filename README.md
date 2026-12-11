# SQL Lab

A SQL trainer built around real CRM work. Every task is a request you'd get in a CRM or lifecycle marketing team, written as a message from the Head of CRM, Finance or the founder of a fictional supplement subscription brand called Rooted.

Try it in your browser at https://ashleyridout-web.github.io/sql-lab/

## Why I built it

SQL kept coming up in CRM job adverts, and the free courses I tried used examples that had nothing to do with marketing. I learn faster when the practice looks like the job, so I built a trainer where every query answers a real business question, such as who signed up last month, which customers lapsed or what each channel brings in.

## What's in it

- **14 levels and 68 tasks.** Levels 1 to 13 follow the order of the SQLBolt lessons (SELECT, filtering, sorting, joins, aggregates, INSERT, UPDATE, DELETE, CREATE TABLE). Level 14, "The real job", mixes everything together like an interview take-home.
- **A real database in the browser.** SQLite runs in the page through [sql.js](https://github.com/sql-js/sql.js), so your queries run against real tables of customers, orders, campaigns and email events.
- **Answer checking.** Your query and a hidden reference solution both run on a fresh copy of the data, and the results are compared. Column order doesn't matter, row order only matters when the task says so, and numbers are compared to 2 decimal places. Tasks that change data (INSERT, UPDATE, DELETE) are checked by comparing the table afterwards.
- **Opt-in hints and a "Show answer" button**, because this is a learning tool.
- **Sam, an AI coach.** In the version I use, Sam can nudge you, explain why a query is wrong, review your SQL like a senior analyst or ask you an interview question about the task. Sam runs on Claude, so it is switched off in this public copy. Everything else works.

Progress and drafts save in your browser.

## The data

All the data is made up. `build/gen-data.js` generates the Rooted dataset: 120 customers, 199 orders, 14 email campaigns and about 1,350 email events, plus a messy "old import" table for clean-up tasks. Names and email addresses are randomly generated.

## How it's built

| File | What it does |
| --- | --- |
| `build/content.js` | The lessons, tasks, hints and reference solutions |
| `build/template.html` | The page: editor, results table, checking and coach |
| `build/compare.js` | Compares your results with the reference solution |
| `build/gen-data.js` | Generates the fictional dataset into `seed.txt` |
| `build/test.js` | Runs every reference solution, checks that wrong answers fail and alternative correct answers pass |
| `build/build.js` | Puts it all together into `index.html` |

To rebuild after changing tasks:

```
cd build
node test.js
node build.js
```

Built with Claude Code.
