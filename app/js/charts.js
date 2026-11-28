// charts.js — hand-drawn SVG charts for KasKeluarga: a donut of spending by
// category and a horizontal bar chart comparing spending with each budget.
// No chart library: the SVG is built here, arc by arc.

import { formatRupiah, formatRupiahShort } from './format.js';

function polar(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function arcPath(cx, cy, rOuter, rInner, startAngle, endAngle) {
  const [x1, y1] = polar(cx, cy, rOuter, startAngle);
  const [x2, y2] = polar(cx, cy, rOuter, endAngle);
  const [x3, y3] = polar(cx, cy, rInner, endAngle);
  const [x4, y4] = polar(cx, cy, rInner, startAngle);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return [
    'M', x1.toFixed(2), y1.toFixed(2),
    'A', rOuter, rOuter, 0, large, 1, x2.toFixed(2), y2.toFixed(2),
    'L', x3.toFixed(2), y3.toFixed(2),
    'A', rInner, rInner, 0, large, 0, x4.toFixed(2), y4.toFixed(2),
    'Z',
  ].join(' ');
}

// Donut chart: one slice per category with spending, centre shows the total.
export function donutChartSVG(rows, total) {
  const size = 260;
  const cx = size / 2;
  const cy = size / 2;
  const rOuter = 118;
  const rInner = 74;
  const active = rows.filter((r) => r.spent > 0);
  let angle = 0;
  let slices = '';
  if (total > 0) {
    for (const row of active) {
      const sweep = (row.spent / total) * 360;
      const end = angle + Math.max(sweep - 1.2, 0.5);
      slices += '<path d="' + arcPath(cx, cy, rOuter, rInner, angle, Math.min(end, angle + sweep)) + '" fill="' + row.color + '"><title>' + row.name + ': ' + formatRupiah(row.spent) + '</title></path>';
      angle += sweep;
    }
  } else {
    slices = '<circle cx="' + cx + '" cy="' + cy + '" r="' + ((rOuter + rInner) / 2) + '" fill="none" stroke="#e5e0d5" stroke-width="' + (rOuter - rInner) + '"/>';
  }
  return (
    '<svg viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="Diagram pengeluaran per kategori" class="donut">' +
    slices +
    '<text x="' + cx + '" y="' + (cy - 8) + '" text-anchor="middle" class="donut-label">Total Keluar</text>' +
    '<text x="' + cx + '" y="' + (cy + 22) + '" text-anchor="middle" class="donut-value">' + formatRupiahShort(total) + '</text>' +
    '</svg>'
  );
}

// Horizontal bars: spent vs budget per category, red when over budget.
export function budgetBarsHTML(rows) {
  return rows.map((row) => {
    const pct = row.budget > 0 ? Math.min(100, Math.round((row.spent / row.budget) * 100)) : 0;
    const over = row.spent > row.budget;
    const left = row.budget - row.spent;
    const status = over
      ? 'Lewat ' + formatRupiah(-left) + ' dari anggaran'
      : 'Sisa ' + formatRupiah(left) + ' dari anggaran ' + formatRupiah(row.budget);
    return (
      '<div class="bar-row">' +
      '<div class="bar-head"><span class="dot" style="background:' + row.color + '"></span>' +
      '<span class="bar-name">' + row.name + '</span>' +
      '<span class="bar-amount">' + formatRupiah(row.spent) + '</span></div>' +
      '<div class="bar-track"><div class="bar-fill' + (over ? ' over' : '') + '" style="width:' + pct + '%;background:' + (over ? '#dc2626' : row.color) + '"></div></div>' +
      '<div class="bar-note">' + status + ' · ' + (row.budget > 0 ? Math.round((row.spent / row.budget) * 100) : 0) + '% terpakai</div>' +
      '</div>'
    );
  }).join('');
}
