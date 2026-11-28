// format.js — number and date formatting helpers for KasKeluarga.
// Everything is formatted by hand so the site needs no locale data or network.

export function formatRupiah(amount) {
  const rounded = Math.round(Number(amount) || 0);
  const sign = rounded < 0 ? '-' : '';
  const digits = String(Math.abs(rounded));
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return sign + 'Rp ' + grouped;
}

export function formatRupiahShort(amount) {
  const value = Math.abs(Number(amount) || 0);
  if (value >= 1000000) {
    const millions = value / 1000000;
    return 'Rp ' + (millions % 1 === 0 ? String(millions) : millions.toFixed(1).replace('.', ',')) + ' jt';
  }
  if (value >= 1000) return 'Rp ' + Math.round(value / 1000) + ' rb';
  return formatRupiah(amount);
}

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export function monthName(monthIndex) {
  return MONTH_NAMES[monthIndex] || '';
}

export function formatDateLong(isoDate) {
  const d = new Date(isoDate + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return isoDate;
  return DAY_NAMES[d.getDay()] + ', ' + d.getDate() + ' ' + MONTH_NAMES[d.getMonth()] + ' ' + d.getFullYear();
}

export function formatDateShort(isoDate) {
  const d = new Date(isoDate + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.getDate() + ' ' + MONTH_NAMES[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear();
}

export function daysUntil(isoDate, todayIso) {
  const a = new Date(isoDate + 'T00:00:00');
  const b = new Date(todayIso + 'T00:00:00');
  return Math.round((a - b) / 86400000);
}

export function percent(part, whole) {
  if (!whole) return 0;
  return Math.min(100, Math.round((part / whole) * 100));
}
