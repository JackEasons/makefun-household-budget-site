// Hearth Ledger — the router and the wiring.
//
// Hash routes, one per page; every page is reached by a link:
//   #/            dashboard
//   #/budget      budget planner
//   #/expenses    expenses (optional ?cat=<id> filter)
//   #/goals       savings goals
//   #/bills       bills & subscriptions
//   #/guide       budgeting guides
//
// After a page renders, its charts are drawn and window.__shotReady is set
// to true, so a screenshot script knows the page is finished. The app listens
// for clicks and form submits on #app, so every control on every page works.

import * as charts from './charts.js';
import { addBill, addGoal, addTransaction, contributeToGoal, getState, money, removeTransaction, resetAll, setIncome, setPlanned, toggleBill } from './store.js';
import { budget, dashboard, drawDashboardCharts, expenses, goals, bills, guide, missing, setCharts } from './views.js';

setCharts(charts);

const app = document.getElementById('app');

function route() {
  const raw = location.hash || '#/';
  const [pathPart, queryPart] = raw.slice(2).split('?');
  const path = `/${pathPart}`;
  const query = new URLSearchParams(queryPart || '');
  window.__shotReady = false;

  let html = '';
  let after = null;
  if (path === '/' || path === '') {
    html = dashboard();
    after = drawDashboardCharts;
  } else if (path === '/budget') {
    html = budget();
  } else if (path === '/expenses') {
    html = expenses(query.get('cat') || '', query.get('q') || '');
  } else if (path === '/goals') {
    html = goals();
  } else if (path === '/bills') {
    html = bills();
  } else if (path === '/guide') {
    html = guide();
  } else {
    html = missing();
  }

  app.innerHTML = html;
  document.title = `${document.querySelector('h1')?.textContent || 'Hearth Ledger'} | Hearth Ledger`;
  if (after) after();
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function rerender() {
  route();
}

// Live totals on the budget page while a number is typed.
function refreshBudgetTotals() {
  const form = document.getElementById('budget-form');
  if (!form) return;
  const state = getState();
  let planned = 0;
  form.querySelectorAll('[data-planned-input]').forEach((input) => {
    planned += Number(input.value || 0);
  });
  let income = 0;
  document.querySelectorAll('[data-income-input]').forEach((input) => {
    income += Number(input.value || 0);
  });
  const unassigned = income - planned;
  const plannedEl = document.getElementById('planned-total');
  const unassignedEl = document.getElementById('unassigned');
  if (plannedEl) plannedEl.textContent = money(planned);
  if (unassignedEl) {
    unassignedEl.textContent = `${money(Math.abs(unassigned))} ${unassigned < 0 ? 'over budget' : 'unassigned'}`;
    unassignedEl.classList.toggle('over', unassigned < 0);
  }
}

app.addEventListener('input', (event) => {
  if (event.target.matches('[data-planned-input], [data-income-input]')) refreshBudgetTotals();
});

app.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  if (action === 'delete-tx') {
    removeTransaction(button.dataset.id);
    rerender();
  } else if (action === 'toggle-bill') {
    toggleBill(button.dataset.id);
    rerender();
  } else if (action === 'reset-all') {
    if (window.confirm('Reset everything to the sample household’s figures? Your changes will be lost.')) {
      resetAll();
      rerender();
    }
  }
});

app.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);

  if (form.id === 'budget-form') {
    form.querySelectorAll('[data-planned-input]').forEach((input) => setPlanned(input.name, input.value));
    document.querySelectorAll('[data-income-input]').forEach((input, i) => setIncome(i, input.value));
    const note = document.getElementById('budget-saved');
    if (note) note.textContent = 'Saved — your plan is kept in this browser.';
    rerender();
    const saved = document.getElementById('budget-saved');
    if (saved) saved.textContent = 'Saved — your plan is kept in this browser.';
  } else if (form.id === 'tx-form') {
    addTransaction({
      date: String(data.get('date') || '2026-11-26'),
      merchant: String(data.get('merchant') || '').trim(),
      category: String(data.get('category') || 'groceries'),
      amount: Math.round(Number(data.get('amount') || 0) * 100) / 100,
    });
    rerender();
    const saved = document.getElementById('tx-saved');
    if (saved) saved.textContent = 'Added — the totals above already include it.';
  } else if (form.id === 'bill-form') {
    addBill({
      name: String(data.get('name') || '').trim(),
      amount: Math.round(Number(data.get('amount') || 0) * 100) / 100,
      due: Math.min(31, Math.max(1, Number(data.get('due') || 1))),
    });
    rerender();
  } else if (form.id === 'goal-form') {
    addGoal({
      name: String(data.get('name') || '').trim(),
      target: Math.round(Number(data.get('target') || 0)),
      saved: Math.round(Number(data.get('saved') || 0)),
    });
    rerender();
  } else if (form.dataset.goalForm) {
    contributeToGoal(form.dataset.goalForm, Math.round(Number(data.get('amount') || 0)));
    rerender();
  }
});

app.addEventListener('change', (event) => {
  if (!event.target.matches('[data-filter]')) return;
  const cat = document.getElementById('filter-cat')?.value || '';
  const q = document.getElementById('filter-q')?.value || '';
  const params = new URLSearchParams();
  if (cat) params.set('cat', cat);
  if (q) params.set('q', q);
  const suffix = params.toString() ? `?${params}` : '';
  location.hash = `#/expenses${suffix}`;
});

app.addEventListener('input', (event) => {
  if (event.target.id !== 'filter-q') return;
  clearTimeout(window.__filterTimer);
  window.__filterTimer = setTimeout(() => {
    const cat = document.getElementById('filter-cat')?.value || '';
    const q = event.target.value || '';
    const params = new URLSearchParams();
    if (cat) params.set('cat', cat);
    if (q) params.set('q', q);
    const suffix = params.toString() ? `?${params}` : '';
    if (location.hash !== `#/expenses${suffix}`) location.hash = `#/expenses${suffix}`;
  }, 400);
});

window.addEventListener('hashchange', route);
route();
