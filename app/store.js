// Hearth Ledger — the household's state.
//
// The sample figures in data.js are the starting point. Everything the
// visitor changes — a budget amount, a new expense, a bill marked paid, money
// added to a goal — is kept in the browser's localStorage under one key, so
// the site remembers it between visits and never sends it anywhere. Resetting
// returns to the sample data. All money is stored as numbers (dollars).

import { BILLS, CATEGORIES, GOALS, INCOME_SOURCES, TRANSACTIONS } from './data.js';

const KEY = 'hearth-ledger-v1';

function freshState() {
  return {
    income: INCOME_SOURCES.map((s) => ({ ...s })),
    planned: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.planned])),
    transactions: TRANSACTIONS.map((t) => ({ ...t })),
    bills: BILLS.map((b) => ({ ...b })),
    goals: GOALS.map((g) => ({ ...g })),
  };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshState();
    const saved = JSON.parse(raw);
    const base = freshState();
    return {
      income: Array.isArray(saved.income) && saved.income.length ? saved.income : base.income,
      planned: { ...base.planned, ...(saved.planned || {}) },
      transactions: Array.isArray(saved.transactions) ? saved.transactions : base.transactions,
      bills: Array.isArray(saved.bills) ? saved.bills : base.bills,
      goals: Array.isArray(saved.goals) ? saved.goals : base.goals,
    };
  } catch {
    return freshState();
  }
}

let state = load();

export function getState() {
  return state;
}

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // A full or blocked store just means this visit is not remembered.
  }
}

export function resetAll() {
  state = freshState();
  save();
}

// --- Derived figures. Every page reads these, so all pages always agree. ---

export function totalIncome() {
  return state.income.reduce((sum, s) => sum + Number(s.amount || 0), 0);
}

export function totalPlanned() {
  return CATEGORIES.reduce((sum, c) => sum + Number(state.planned[c.id] ?? c.planned), 0);
}

export function spentByCategory() {
  const spent = Object.fromEntries(CATEGORIES.map((c) => [c.id, 0]));
  for (const t of state.transactions) {
    if (spent[t.category] !== undefined) spent[t.category] += Number(t.amount || 0);
  }
  return spent;
}

export function totalSpent() {
  return state.transactions.reduce((sum, t) => sum + Number(t.amount || 0), 0);
}

export function remaining() {
  return totalIncome() - totalSpent();
}

export function groupTotals() {
  const spent = spentByCategory();
  const out = {};
  for (const c of CATEGORIES) {
    const g = c.group;
    out[g] = out[g] || { planned: 0, spent: 0 };
    out[g].planned += Number(state.planned[c.id] ?? c.planned);
    out[g].spent += spent[c.id];
  }
  return out;
}

// Cumulative spending through the month, one point per day that has spending,
// for the dashboard's line chart. Savings transfers are left out: moving money
// to savings is not spending it.
export function dailyCumulative() {
  const days = [];
  let running = 0;
  const byDay = {};
  for (const t of state.transactions) {
    if (t.category === 'savings') continue;
    byDay[t.date] = (byDay[t.date] || 0) + Number(t.amount || 0);
  }
  for (const date of Object.keys(byDay).sort()) {
    running += byDay[date];
    days.push({ date, total: Math.round(running * 100) / 100 });
  }
  return days;
}

// --- Mutations. Each one saves at once. ---

export function setPlanned(categoryId, amount) {
  state.planned[categoryId] = Math.max(0, Math.round(Number(amount) * 100) / 100 || 0);
  save();
}

export function setIncome(index, amount) {
  if (state.income[index]) {
    state.income[index].amount = Math.max(0, Math.round(Number(amount) * 100) / 100 || 0);
    save();
  }
}

export function addTransaction({ date, merchant, category, amount }) {
  const id = `u${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
  state.transactions.push({ id, date, merchant, category, amount });
  state.transactions.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  save();
  return id;
}

export function removeTransaction(id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  save();
}

export function toggleBill(id) {
  const bill = state.bills.find((b) => b.id === id);
  if (bill) {
    bill.paid = !bill.paid;
    save();
  }
}

export function addBill({ name, amount, due }) {
  const id = `b${Date.now().toString(36)}`;
  state.bills.push({ id, name, amount, due, paid: false });
  state.bills.sort((a, b) => a.due - b.due);
  save();
  return id;
}

export function contributeToGoal(id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (goal) {
    goal.saved = Math.min(goal.target, Math.round((goal.saved + amount) * 100) / 100);
    save();
  }
}

export function addGoal({ name, target, saved }) {
  const id = `g${Date.now().toString(36)}`;
  state.goals.push({ id, name, target, saved: saved || 0, note: '' });
  save();
  return id;
}

// --- Formatting. ---

export function money(n) {
  const value = Math.round(Number(n || 0) * 100) / 100;
  return `$${value.toLocaleString('en-US', { minimumFractionDigits: value % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
}

export function money2(n) {
  return `$${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

export function prettyDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[m - 1]} ${d}, ${y}`;
}
