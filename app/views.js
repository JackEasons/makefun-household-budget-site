// Hearth Ledger — the pages, as HTML strings built from the store.
//
// One function per page, each returning the HTML for its route. All values
// are escaped before they reach the page, and every chart is drawn by
// charts.js after the HTML lands, with the same numbers beside it as text.

import { CATEGORIES, GROUPS, GUIDES, HOUSEHOLD, SAMPLE_MONTH } from './data.js';
import {
  dailyCumulative,
  getState,
  groupTotals,
  money,
  money2,
  pct,
  prettyDate,
  remaining,
  spentByCategory,
  totalIncome,
  totalPlanned,
  totalSpent,
} from './store.js';

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function categoryName(id) {
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? c.name : id;
}

function kpi(label, value, sub) {
  return `<div class="kpi"><span class="kpi-label">${label}</span><strong class="kpi-value">${value}</strong><span class="kpi-sub">${sub}</span></div>`;
}

function categoryTable() {
  const spent = spentByCategory();
  const state = getState();
  const rows = CATEGORIES.filter((c) => c.id !== 'buffer')
    .map((c) => {
      const planned = Number(state.planned[c.id] ?? c.planned);
      const left = planned - spent[c.id];
      const over = spent[c.id] > planned;
      return `<tr>
        <td><a href="#/expenses?cat=${c.id}">${esc(c.name)}</a></td>
        <td class="num">${money(planned)}</td>
        <td class="num">${money(spent[c.id])}</td>
        <td class="num ${over ? 'over' : ''}">${over ? '−' : ''}${money(Math.abs(left))} ${over ? 'over' : 'left'}</td>
      </tr>`;
    })
    .join('');
  return `<table class="ledger">
    <thead><tr><th>Category</th><th class="num">Budget</th><th class="num">Spent</th><th class="num">Status</th></tr></thead>
    <tbody>${rows}</tbody></table>`;
}

// --- Dashboard: #/ ---

export function dashboard() {
  const state = getState();
  const spent = spentByCategory();
  const income = totalIncome();
  const spentTotal = totalSpent();
  const saved = spent.savings || 0;
  const left = remaining();
  const groups = groupTotals();
  const upcoming = state.bills.filter((b) => !b.paid).slice(0, 3);
  const recent = [...state.transactions].slice(0, 6);
  const donutSlices = CATEGORIES.filter((c) => c.id !== 'savings' && c.id !== 'buffer' && spent[c.id] > 0)
    .map((c) => ({ name: c.name, value: spent[c.id], color: c.color }));

  const billsHtml = upcoming.length
    ? `<ul class="plain">${upcoming.map((b) => `<li><strong>${esc(b.name)}</strong> — ${money2(b.amount)} due Nov ${b.due} <a href="#/bills">See bills →</a></li>`).join('')}</ul>`
    : '<p>All bills are paid for November. Nice work.</p>';

  return `<h1>November at a glance</h1>
  <p class="lede">${esc(HOUSEHOLD.name)} · ${esc(HOUSEHOLD.members)} · ${esc(HOUSEHOLD.note)}</p>
  <section class="kpis" aria-label="Month totals">
    ${kpi('Take-home pay', money(income), 'Maya $3,900 + Tom $2,950')}
    ${kpi('Spent so far', money(spentTotal), `of ${money(totalPlanned())} planned`)}
    ${kpi('Moved to savings', money(saved), `${pct(saved, income)}% of pay`)}
    ${kpi('Left to spend', money(left), '4 days left in November')}
  </section>

  <section class="panel">
    <h2>Where the money went</h2>
    <p class="hint">Bars show spent against budget — the dark tick is the budget line. Red means over.</p>
    <canvas id="chart-bars" width="880" height="420" aria-label="Bar chart of spending against budget by category"></canvas>
    ${categoryTable()}
  </section>

  <div class="duo">
    <section class="panel">
      <h2>Spending by category</h2>
      <canvas id="chart-donut" width="420" height="300" aria-label="Donut chart of spending by category"></canvas>
      <ul class="legend">${donutSlices.map((s) => `<li><span class="swatch" style="background:${s.color}"></span>${esc(s.name)} — ${money(s.value)}</li>`).join('')}</ul>
    </section>
    <section class="panel">
      <h2>Spending through the month</h2>
      <canvas id="chart-line" width="420" height="300" aria-label="Line chart of cumulative spending through November"></canvas>
      <p class="hint">Cumulative spending, savings transfers excluded. Biggest week after rent week: Nov 8–14, $634 out.</p>
    </section>
  </div>

  <div class="duo">
    <section class="panel">
      <h2>Bills coming up</h2>
      ${billsHtml}
    </section>
    <section class="panel">
      <h2>Latest spending</h2>
      <ul class="plain">${recent.map((t) => `<li>${prettyDate(t.date)} — ${esc(t.merchant)} <span class="num">${money2(t.amount)}</span></li>`).join('')}</ul>
      <p><a href="#/expenses">All ${state.transactions.length} transactions →</a></p>
    </section>
  </div>

  <section class="panel">
    <h2>The 50 / 30 / 20 split</h2>
    <p>Needs <strong>${pct(groups.needs?.planned || 0, income)}%</strong> · Wants <strong>${pct(groups.wants?.planned || 0, income)}%</strong> · Future you <strong>${pct(groups.future?.planned || 0, income)}%</strong> of take-home pay. The classic target is 50 / 30 / 20; this household runs 60 / 11 / 29 because rent is high — and still saves nearly a third. <a href="#/guide">How the rule works →</a></p>
  </section>`;
}

export function drawDashboardCharts() {
  const { drawBudgetBars, drawDonut, drawLine } = chartsApi;
  const state = getState();
  const spent = spentByCategory();
  const bars = document.getElementById('chart-bars');
  if (bars) {
    drawBudgetBars(bars, CATEGORIES.filter((c) => c.id !== 'buffer').map((c) => ({
      name: c.name,
      planned: Number(state.planned[c.id] ?? c.planned),
      spent: spent[c.id],
      color: c.color,
    })));
  }
  const donut = document.getElementById('chart-donut');
  if (donut) {
    drawDonut(donut, CATEGORIES.filter((c) => c.id !== 'savings' && c.id !== 'buffer' && spent[c.id] > 0)
      .map((c) => ({ name: c.name, value: spent[c.id], color: c.color })));
  }
  const line = document.getElementById('chart-line');
  if (line) drawLine(line, dailyCumulative());
}

// Charts are imported by main.js and handed in here so views.js stays free of
// direct chart imports (one job per file).
export let chartsApi = null;
export function setCharts(api) {
  chartsApi = api;
}

// --- Budget planner: #/budget ---

export function budget() {
  const state = getState();
  const spent = spentByCategory();
  const income = totalIncome();
  const planned = totalPlanned();
  const unassigned = income - planned;
  const groups = groupTotals();

  const groupRows = GROUPS.map((g) => {
    const t = groups[g.id] || { planned: 0, spent: 0 };
    return `<tr><td>${esc(g.name)}</td><td class="num">${pct(t.planned, income)}%</td><td class="num">${money(t.planned)}</td><td class="num">${money(t.spent)}</td><td>${esc(g.blurb)}</td></tr>`;
  }).join('');

  const catRows = CATEGORIES.map((c) => {
    const p = Number(state.planned[c.id] ?? c.planned);
    const left = p - spent[c.id];
    const over = spent[c.id] > p;
    return `<tr>
      <td><label for="plan-${c.id}">${esc(c.name)}</label></td>
      <td class="num"><input id="plan-${c.id}" name="${c.id}" type="number" min="0" step="5" value="${p}" data-planned-input></td>
      <td class="num">${money(spent[c.id])}</td>
      <td class="num ${over ? 'over' : ''}">${money(Math.abs(left))} ${over ? 'over' : 'left'}</td>
    </tr>`;
  }).join('');

  const incomeRows = state.income.map((s, i) => `<tr>
    <td><label for="inc-${i}">${esc(s.source)}</label></td>
    <td class="num"><input id="inc-${i}" name="income-${i}" type="number" min="0" step="10" value="${s.amount}" data-income-input></td>
  </tr>`).join('');

  return `<h1>Budget planner</h1>
  <p class="lede">Set the month's plan. Change a number and the totals move at once; saving happens when you press Save plan. Nothing leaves this browser.</p>

  <section class="panel">
    <h2>Income — ${money(income)} a month</h2>
    <table class="ledger"><tbody>${incomeRows}</tbody></table>
  </section>

  <section class="panel">
    <h2>The 50 / 30 / 20 check</h2>
    <table class="ledger">
      <thead><tr><th>Bucket</th><th class="num">Share</th><th class="num">Planned</th><th class="num">Spent</th><th>What it is</th></tr></thead>
      <tbody>${groupRows}</tbody>
    </table>
    <p class="hint">Target: needs 50%, wants 30%, future you 20%. This household: ${pct(groups.needs?.planned || 0, income)} / ${pct(groups.wants?.planned || 0, income)} / ${pct(groups.future?.planned || 0, income)}.</p>
  </section>

  <form id="budget-form">
    <section class="panel">
      <h2>Plan by category</h2>
      <table class="ledger">
        <thead><tr><th>Category</th><th class="num">Planned $</th><th class="num">Spent</th><th class="num">Status</th></tr></thead>
        <tbody>${catRows}</tbody>
      </table>
      <p class="totals">Planned <strong id="planned-total">${money(planned)}</strong> of ${money(income)} income — <strong id="unassigned" class="${unassigned < 0 ? 'over' : ''}">${money(Math.abs(unassigned))} ${unassigned < 0 ? 'over budget' : 'unassigned'}</strong></p>
      <p><button type="submit" class="btn">Save plan</button>
      <button type="button" class="btn ghost" data-action="reset-all">Reset sample data</button></p>
      <p class="hint" id="budget-saved" aria-live="polite"></p>
    </section>
  </form>`;
}

// --- Expenses: #/expenses ---

export function expenses(filterCat = '', query = '') {
  const state = getState();
  const cats = CATEGORIES.filter((c) => c.id !== 'buffer');
  const q = query.trim().toLowerCase();
  const list = state.transactions.filter((t) => {
    if (filterCat && t.category !== filterCat) return false;
    if (q && !(t.merchant.toLowerCase().includes(q) || categoryName(t.category).toLowerCase().includes(q))) return false;
    return true;
  });
  const total = list.reduce((s, t) => s + Number(t.amount || 0), 0);

  const options = `<option value="">All categories</option>` + cats.map((c) =>
    `<option value="${c.id}" ${filterCat === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('');

  const rows = list.map((t) => `<tr>
    <td>${prettyDate(t.date)}</td>
    <td>${esc(t.merchant)}</td>
    <td>${esc(categoryName(t.category))}</td>
    <td class="num">${money2(t.amount)}</td>
    <td><button type="button" class="linklike" data-action="delete-tx" data-id="${t.id}">Delete</button></td>
  </tr>`).join('');

  return `<h1>Expenses</h1>
  <p class="lede">${state.transactions.length} transactions in ${esc(SAMPLE_MONTH.label)} — showing ${list.length}, totalling <strong>${money2(total)}</strong>.</p>

  <form id="tx-form" class="panel">
    <h2>Add an expense</h2>
    <div class="formgrid">
      <label>Date <input name="date" type="date" value="2026-11-26" required></label>
      <label>What was it? <input name="merchant" type="text" placeholder="e.g. GreenMart supermarket" required maxlength="80"></label>
      <label>Category <select name="category">${cats.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label>
      <label>Amount $ <input name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></label>
    </div>
    <p><button type="submit" class="btn">Add expense</button> <span class="hint" id="tx-saved" aria-live="polite"></span></p>
  </form>

  <section class="panel">
    <h2>Find it</h2>
    <div class="formgrid">
      <label>Category <select id="filter-cat" data-filter>${options}</select></label>
      <label>Search <input id="filter-q" type="search" placeholder="merchant or category" value="${esc(query)}" data-filter></label>
    </div>
    <table class="ledger">
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>${rows || '<tr><td colspan="5">Nothing matches — try another category or search.</td></tr>'}</tbody>
    </table>
  </section>`;
}

// --- Savings goals: #/goals ---

export function goals() {
  const state = getState();
  const cards = state.goals.map((g) => {
    const done = pct(g.saved, g.target);
    return `<article class="goal panel">
      <h2>${esc(g.name)}</h2>
      <p class="hint">${esc(g.note || '')}</p>
      <div class="progress" role="progressbar" aria-valuenow="${done}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(g.name)} progress">
        <span style="width:${Math.min(done, 100)}%"></span>
      </div>
      <p><strong>${money(g.saved)}</strong> of ${money(g.target)} — ${done}% · ${money(Math.max(g.target - g.saved, 0))} to go</p>
      <form class="contribute" data-goal-form="${g.id}">
        <label>Add $ <input name="amount" type="number" min="1" step="1" value="50" required></label>
        <button type="submit" class="btn small">Add to goal</button>
      </form>
    </article>`;
  }).join('');

  return `<h1>Savings goals</h1>
  <p class="lede">Four pots, each with a job. Money added here moves the bar at once — and is saved in this browser.</p>
  <div class="goals">${cards}</div>
  <form id="goal-form" class="panel">
    <h2>Start a new goal</h2>
    <div class="formgrid">
      <label>Goal <input name="name" type="text" placeholder="e.g. Christmas fund" required maxlength="60"></label>
      <label>Target $ <input name="target" type="number" min="1" step="10" placeholder="1000" required></label>
      <label>Saved so far $ <input name="saved" type="number" min="0" step="10" value="0"></label>
    </div>
    <p><button type="submit" class="btn">Add goal</button></p>
  </form>`;
}

// --- Bills: #/bills ---

export function bills() {
  const state = getState();
  const paidTotal = state.bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  const dueTotal = state.bills.filter((b) => !b.paid).reduce((s, b) => s + b.amount, 0);
  const rows = [...state.bills].sort((a, b) => a.due - b.due).map((b) => `<tr>
    <td>${esc(b.name)}</td>
    <td class="num">${money2(b.amount)}</td>
    <td>Nov ${b.due}</td>
    <td>${b.paid ? '<span class="paid">Paid ✓</span>' : '<span class="due">Due</span>'}</td>
    <td><button type="button" class="linklike" data-action="toggle-bill" data-id="${b.id}">${b.paid ? 'Mark unpaid' : 'Mark paid'}</button></td>
  </tr>`).join('');

  return `<h1>Bills &amp; subscriptions</h1>
  <p class="lede">Every recurring bill for ${esc(SAMPLE_MONTH.label)}: <strong>${money2(paidTotal)} paid</strong>, <strong>${money2(dueTotal)} still due</strong>.</p>
  <section class="panel">
    <table class="ledger">
      <thead><tr><th>Bill</th><th class="num">Amount</th><th>Due</th><th>Status</th><th></th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </section>
  <form id="bill-form" class="panel">
    <h2>Add a bill</h2>
    <div class="formgrid">
      <label>Bill <input name="name" type="text" placeholder="e.g. Gym" required maxlength="60"></label>
      <label>Amount $ <input name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></label>
      <label>Day of month <input name="due" type="number" min="1" max="31" value="1" required></label>
    </div>
    <p><button type="submit" class="btn">Add bill</button></p>
  </form>`;
}

// --- Guide: #/guide ---

export function guide() {
  const cards = GUIDES.map((g) => `<article class="panel">
    <h2>${esc(g.title)}</h2>
    <p>${esc(g.body)}</p>
  </article>`).join('');
  return `<h1>Budgeting, in plain words</h1>
  <p class="lede">Six ideas that actually work for a household — no jargon, no guilt, each one usable this week.</p>
  ${cards}
  <section class="panel">
    <h2>A note on the numbers</h2>
    <p>The Alvarez household is fictional, and its figures are an example to explore — your own numbers will differ, and that is the point. A budget is not a diet: it is a plan you wrote, for money you earned, so that the month ends the way you chose.</p>
    <p><a href="#/budget">Build your own plan →</a></p>
  </section>`;
}

export function missing() {
  return `<h1>Not found</h1>
  <p>There is no page at this address. <a href="#/">Back to the dashboard</a>.</p>`;
}
