// Hearth Ledger — the charts, drawn by hand on <canvas>.
//
// No chart library: three small functions, each with the same shape — take a
// canvas and some numbers, draw crisp lines and bars at the device's pixel
// ratio, and leave the numbers readable as text beside the chart, so nothing
// is chart-only. The caller sets window.__shotReady after drawing.

function setup(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || canvas.width;
  const height = canvas.clientHeight || canvas.height;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  return { ctx, width, height };
}

function moneyShort(n) {
  if (n >= 1000) return `$${(n / 1000).toFixed(n % 1000 ? 1 : 0)}k`;
  return `$${Math.round(n)}`;
}

// Horizontal bars: planned (pale) with spent laid over it (solid), so an
// over-budget category sticks out past its pale bar at a glance.
export function drawBudgetBars(canvas, rows) {
  const { ctx, width, height } = setup(canvas);
  const labelW = 92;
  const rowH = 30;
  const top = 8;
  const max = Math.max(...rows.map((r) => Math.max(r.planned, r.spent)), 1);
  const barW = width - labelW - 64;

  ctx.font = '12px system-ui, sans-serif';
  rows.forEach((row, i) => {
    const y = top + i * rowH;
    ctx.fillStyle = '#3a3a32';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(row.name, labelW - 10, y + 9);
    // Planned: pale track.
    ctx.fillStyle = '#e6e2d4';
    ctx.fillRect(labelW, y, barW, 18);
    // Spent: solid bar; over budget it runs past the track in red.
    const spentW = (row.spent / max) * barW;
    ctx.fillStyle = row.spent > row.planned ? '#b3402a' : row.color || '#2f6b4f';
    ctx.fillRect(labelW, y, Math.max(spentW, 2), 18);
    // Planned marker: a dark tick at the budget line.
    const plannedX = labelW + (row.planned / max) * barW;
    ctx.fillStyle = '#1d4a38';
    ctx.fillRect(plannedX - 1, y - 2, 2, 22);
    ctx.fillStyle = '#3a3a32';
    ctx.textAlign = 'left';
    ctx.fillText(moneyShort(row.spent), labelW + spentW + 6, y + 9);
  });
  ctx.fillStyle = '#6b675c';
  ctx.textAlign = 'left';
  ctx.fillText('Bar = spent · dark tick = budget', labelW, height - 4);
}

// Donut: one slice per category, with the biggest slice labelled.
export function drawDonut(canvas, slices) {
  const { ctx, width, height } = setup(canvas);
  const cx = width / 2;
  const cy = height / 2;
  const outer = Math.min(width, height) / 2 - 8;
  const inner = outer * 0.58;
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  let angle = -Math.PI / 2;
  for (const slice of slices) {
    const sweep = (slice.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = slice.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#1d4a38';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(moneyShort(total), cx, cy - 8);
  ctx.fillStyle = '#6b675c';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('spent so far', cx, cy + 12);
}

// Line: cumulative spending through the month, with a dot per day.
export function drawLine(canvas, points) {
  const { ctx, width, height } = setup(canvas);
  const padL = 44;
  const padR = 12;
  const padT = 12;
  const padB = 26;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const max = Math.max(...points.map((p) => p.total), 1);

  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = '#6b675c';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let g = 0; g <= 4; g++) {
    const value = (max / 4) * g;
    const y = padT + plotH - (value / max) * plotH;
    ctx.strokeStyle = '#e6e2d4';
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(width - padR, y);
    ctx.stroke();
    ctx.fillText(moneyShort(value), padL - 6, y);
  }

  const xFor = (i) => padL + (points.length <= 1 ? plotW / 2 : (i / (points.length - 1)) * plotW);
  const yFor = (v) => padT + plotH - (v / max) * plotH;

  ctx.strokeStyle = '#1d4a38';
  ctx.lineWidth = 2;
  ctx.beginPath();
  points.forEach((p, i) => {
    const x = xFor(i);
    const y = yFor(p.total);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.lineWidth = 1;

  points.forEach((p, i) => {
    ctx.beginPath();
    ctx.arc(xFor(i), yFor(p.total), 3, 0, Math.PI * 2);
    ctx.fillStyle = '#c2703d';
    ctx.fill();
  });

  ctx.fillStyle = '#6b675c';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const first = points[0];
  const last = points[points.length - 1];
  if (first) ctx.fillText(first.date.slice(5), xFor(0) + 14, height - 20);
  if (last) ctx.fillText(last.date.slice(5), xFor(points.length - 1) - 14, height - 20);
  ctx.textAlign = 'left';
  ctx.fillText('Cumulative spending (excl. savings)', padL, height - 20);
}
