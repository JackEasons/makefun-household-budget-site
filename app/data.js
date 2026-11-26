// Hearth Ledger — the sample household's November 2026 figures.
//
// Everything here is a made-up example for one fictional household (Maya and
// Tom Alvarez and their two children), so a visitor can see the site working
// with real-looking numbers before entering their own. Nothing is fetched from
// anywhere: the site runs entirely from its own files, and every figure on a
// page comes from this file or from the visitor's own edits, which the browser
// keeps in localStorage. Amounts are US dollars; the month is November 2026.

export const SAMPLE_MONTH = { year: 2026, month: 11, label: 'November 2026' };

export const HOUSEHOLD = {
  name: 'The Alvarez household',
  members: 'Maya & Tom + two children',
  note: 'Sample data — a fictional household, so you can try every tool before adding your own numbers.',
};

export const INCOME_SOURCES = [
  { source: 'Maya — teaching salary (take-home)', amount: 3900 },
  { source: 'Tom — warehouse shifts (take-home)', amount: 2950 },
];

// One row per budget category. `group` is the 50/30/20 bucket the category
// belongs to; `planned` is the month's budget; `spent` is what the
// transactions in data.js add up to — keep the two in step when editing.
export const CATEGORIES = [
  { id: 'housing', name: 'Housing', group: 'needs', planned: 1950, spent: 1950, color: '#2f6b4f' },
  { id: 'groceries', name: 'Groceries', group: 'needs', planned: 780, spent: 612, color: '#4d8a68' },
  { id: 'transport', name: 'Transport', group: 'needs', planned: 420, spent: 301, color: '#7ba05b' },
  { id: 'utilities', name: 'Utilities', group: 'needs', planned: 310, spent: 268, color: '#a3b86b' },
  { id: 'health', name: 'Health', group: 'needs', planned: 160, spent: 142, color: '#5b8a72' },
  { id: 'kids', name: 'Kids', group: 'needs', planned: 240, spent: 178, color: '#3e7a5e' },
  { id: 'household', name: 'Household', group: 'needs', planned: 180, spent: 96, color: '#6f9e7a' },
  { id: 'clothing', name: 'Clothing', group: 'needs', planned: 90, spent: 64, color: '#8aa888' },
  { id: 'dining', name: 'Dining out', group: 'wants', planned: 220, spent: 187, color: '#c2703d' },
  { id: 'fun', name: 'Fun & outings', group: 'wants', planned: 150, spent: 121, color: '#d99a4e' },
  { id: 'savings', name: 'Savings', group: 'future', planned: 1900, spent: 1900, color: '#1d4a38' },
  { id: 'giving', name: 'Giving', group: 'future', planned: 100, spent: 100, color: '#8a6d3b' },
  { id: 'buffer', name: 'Buffer (unassigned)', group: 'wants', planned: 350, spent: 0, color: '#b7b3a4' },
];

export const GROUPS = [
  { id: 'needs', name: 'Needs', target: 50, blurb: 'The must-pays: a roof, food, getting around, health.' },
  { id: 'wants', name: 'Wants', target: 30, blurb: 'The nice-to-haves: eating out, fun, and a little slack.' },
  { id: 'future', name: 'Future you', target: 20, blurb: 'Savings and giving — pay yourself first.' },
];

// Every transaction of the month. The per-category totals match the `spent`
// figures above; the expenses page recomputes them from this list.
export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', merchant: 'Landlord — November rent', category: 'housing', amount: 1950.0 },
  { id: 't02', date: '2026-11-01', merchant: 'Auto-transfer to savings', category: 'savings', amount: 950.0 },
  { id: 't03', date: '2026-11-02', merchant: 'GreenMart supermarket', category: 'groceries', amount: 148.2 },
  { id: 't04', date: '2026-11-03', merchant: 'Fuel — Shell on Route 9', category: 'transport', amount: 42.0 },
  { id: 't05', date: '2026-11-03', merchant: 'City food bank', category: 'giving', amount: 100.0 },
  { id: 't06', date: '2026-11-04', merchant: 'City electric', category: 'utilities', amount: 96.4 },
  { id: 't07', date: '2026-11-05', merchant: 'Noodle house — family dinner', category: 'dining', amount: 34.5 },
  { id: 't08', date: '2026-11-06', merchant: 'GreenMart supermarket', category: 'groceries', amount: 96.4 },
  { id: 't09', date: '2026-11-06', merchant: 'Pharmacy — prescriptions', category: 'health', amount: 24.6 },
  { id: 't10', date: '2026-11-07', merchant: 'Metro card top-up', category: 'transport', amount: 30.0 },
  { id: 't11', date: '2026-11-07', merchant: 'Hardware store — tap washer', category: 'household', amount: 32.4 },
  { id: 't12', date: '2026-11-08', merchant: 'Internet — monthly bill', category: 'utilities', amount: 59.0 },
  { id: 't13', date: '2026-11-08', merchant: 'Pizza night', category: 'dining', amount: 28.75 },
  { id: 't14', date: '2026-11-08', merchant: 'Cinema — Saturday movie', category: 'fun', amount: 36.0 },
  { id: 't15', date: '2026-11-09', merchant: 'Corner Market', category: 'groceries', amount: 54.75 },
  { id: 't16', date: '2026-11-09', merchant: 'School lunch top-up', category: 'kids', amount: 60.0 },
  { id: 't17', date: '2026-11-10', merchant: 'Fuel — Shell on Route 9', category: 'transport', amount: 45.5 },
  { id: 't18', date: '2026-11-11', merchant: 'Water — monthly bill', category: 'utilities', amount: 41.2 },
  { id: 't19', date: '2026-11-12', merchant: 'Ride-share to the depot', category: 'transport', amount: 30.0 },
  { id: 't20', date: '2026-11-12', merchant: 'Dentist — check-up co-pay', category: 'health', amount: 85.0 },
  { id: 't21', date: '2026-11-13', merchant: 'GreenMart supermarket', category: 'groceries', amount: 132.1 },
  { id: 't22', date: '2026-11-14', merchant: 'Parking — town centre', category: 'transport', amount: 18.0 },
  { id: 't23', date: '2026-11-14', merchant: 'Art supplies for school', category: 'kids', amount: 43.5 },
  { id: 't24', date: '2026-11-15', merchant: 'Auto-transfer to savings', category: 'savings', amount: 950.0 },
  { id: 't25', date: '2026-11-15', merchant: 'Café lunch with Maya', category: 'dining', amount: 22.4 },
  { id: 't26', date: '2026-11-15', merchant: 'Board game — family night', category: 'fun', amount: 42.0 },
  { id: 't27', date: '2026-11-16', merchant: 'Cleaning supplies', category: 'household', amount: 27.85 },
  { id: 't28', date: '2026-11-17', merchant: 'Farmers market', category: 'groceries', amount: 38.5 },
  { id: 't29', date: '2026-11-17', merchant: 'Fuel — Shell on Route 9', category: 'transport', amount: 39.75 },
  { id: 't30', date: '2026-11-17', merchant: 'Work shirts for Tom', category: 'clothing', amount: 64.0 },
  { id: 't31', date: '2026-11-18', merchant: 'Sushi — anniversary treat', category: 'dining', amount: 58.0 },
  { id: 't32', date: '2026-11-19', merchant: 'Phone — monthly bill', category: 'utilities', amount: 71.4 },
  { id: 't33', date: '2026-11-20', merchant: 'GreenMart supermarket', category: 'groceries', amount: 89.3 },
  { id: 't34', date: '2026-11-20', merchant: 'Kids’ shoes — winter pair', category: 'kids', amount: 74.5 },
  { id: 't35', date: '2026-11-21', merchant: 'Metro card top-up', category: 'transport', amount: 30.0 },
  { id: 't36', date: '2026-11-21', merchant: 'Vitamins', category: 'health', amount: 32.4 },
  { id: 't37', date: '2026-11-22', merchant: 'Bakery & coffee', category: 'dining', amount: 18.9 },
  { id: 't38', date: '2026-11-22', merchant: 'Film rental — movie night', category: 'fun', amount: 12.99 },
  { id: 't39', date: '2026-11-23', merchant: 'Light bulbs & batteries', category: 'household', amount: 35.75 },
  { id: 't40', date: '2026-11-24', merchant: 'Corner Market', category: 'groceries', amount: 52.75 },
  { id: 't41', date: '2026-11-24', merchant: 'Fuel — Shell on Route 9', category: 'transport', amount: 44.25 },
  { id: 't42', date: '2026-11-24', merchant: 'Arcade — kids’ afternoon', category: 'fun', amount: 30.01 },
  { id: 't43', date: '2026-11-25', merchant: 'Takeaway — busy evening', category: 'dining', amount: 24.45 },
  { id: 't44', date: '2026-11-25', merchant: 'Car wash', category: 'transport', amount: 12.0 },
  { id: 't45', date: '2026-11-26', merchant: 'Toll — motorway', category: 'transport', amount: 9.5 },
];

// Recurring bills. `paid` is this month's state in the sample data.
export const BILLS = [
  { id: 'b1', name: 'Rent', amount: 1950.0, due: 1, paid: true },
  { id: 'b2', name: 'Electric', amount: 96.4, due: 4, paid: true },
  { id: 'b3', name: 'Internet', amount: 59.0, due: 8, paid: true },
  { id: 'b4', name: 'Water', amount: 41.2, due: 11, paid: true },
  { id: 'b5', name: 'Phone', amount: 71.4, due: 19, paid: true },
  { id: 'b6', name: 'Car insurance', amount: 128.0, due: 27, paid: false },
  { id: 'b7', name: 'Gym', amount: 45.0, due: 28, paid: false },
  { id: 'b8', name: 'Streaming', amount: 15.99, due: 30, paid: false },
];

// Savings goals. `saved` is what the household has put aside so far.
export const GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 10000, saved: 6400, note: 'Six months of essentials, for the month nobody plans.' },
  { id: 'g2', name: 'Summer holiday', target: 1800, saved: 950, note: 'A week by the coast in July — booked once the fund is full.' },
  { id: 'g3', name: 'Next family car', target: 8000, saved: 2300, note: 'The old one has 140,000 miles on it. No loan if we can help it.' },
  { id: 'g4', name: 'Kids’ college starter', target: 5000, saved: 1150, note: 'A little each month, started early, so it has years to grow.' },
];

// Short guides, written for this site. Each is one idea a household can use.
export const GUIDES = [
  {
    id: 'fifty-thirty-twenty',
    title: 'The 50 / 30 / 20 rule',
    body: 'Split take-home pay three ways: about 50% for needs, 30% for wants, 20% for savings and paying off debt. It is a compass, not a law — a family with high rent may sit at 60 / 10 / 30, like the sample household here, and still be doing fine. The point is to see the split and choose it on purpose, once a month, instead of discovering it at the end of one.',
  },
  {
    id: 'pay-yourself-first',
    title: 'Pay yourself first',
    body: 'Move savings out of the current account on payday, before anything else gets a chance at it. The sample household moves $950 on the 1st and $950 on the 15th, automatically, so saving is a bill they pay to themselves — not whatever happens to be left over, which is usually nothing.',
  },
  {
    id: 'envelopes',
    title: 'Envelopes for the wobbly categories',
    body: 'Groceries and fun are the two categories that blow up most often, because every trip feels small. Give each a fixed amount for the month — cash in an envelope, or a separate pot in the app — and when it is empty, the category is done until next month. The limit does the saying-no for you.',
  },
  {
    id: 'sinking-funds',
    title: 'Sinking funds: save for the certain bills',
    body: 'Some bills are not surprises: car insurance in November, school trips in spring, a new pair of shoes every winter. Divide each one by twelve and put that much aside every month, so the bill arrives as a transfer from a pot that is already full, not as a hole in the month.',
  },
  {
    id: 'money-date',
    title: 'A weekly money date',
    body: 'Twenty minutes, once a week, same chair: open the ledger together, check what went out, and move money between categories before small overspends become big ones. Households that do this argue about money less, because the numbers are on the table while they are still small.',
  },
  {
    id: 'one-percent',
    title: 'The one-percent trick',
    body: 'If a budget feels too tight to start, start with one percent: save 1% of take-home pay this month, then add one percent each month. In a year you are saving 12% and you never felt a sudden squeeze. Small, steady beats grand and abandoned.',
  },
];
