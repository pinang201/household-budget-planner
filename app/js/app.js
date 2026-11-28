// app.js — KasKeluarga page rendering and every button, form and link.
// Three views reached by the top navigation: Ringkasan (dashboard),
// Catatan Uang (income & expense entries) and Tujuan & Tagihan
// (savings goals and bills with due dates).

import {
  CATEGORIES, categoryById, loadState, saveState, resetState, newId,
  totalIncome, totalExpense, balance, spendingByCategory,
  upcomingBills, unpaidBillsTotal,
} from './model.js';
import { formatRupiah, formatDateShort, formatDateLong, monthName, percent } from './format.js';
import { donutChartSVG, budgetBarsHTML } from './charts.js';

let state = loadState();
let editingEntryId = null;
let filterType = 'all';
let filterCategory = 'all';

const todayIso = new Date().toISOString().slice(0, 10);

function esc(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
}

function persist() {
  saveState(state);
}

function monthTitle() {
  const [year, month] = state.month.split('-');
  return monthName(Number(month) - 1) + ' ' + year;
}

/* ---------------- Dashboard ---------------- */

function renderDashboard() {
  const income = totalIncome(state);
  const expense = totalExpense(state);
  const rest = balance(state);
  const savingRate = income > 0 ? Math.round((rest / income) * 100) : 0;
  const rows = spendingByCategory(state);
  const bills = upcomingBills(state, todayIso).filter((b) => !b.paid).slice(0, 4);
  const unpaid = unpaidBillsTotal(state);
  const recent = [...state.entries].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6);

  const legend = rows.filter((r) => r.spent > 0).map((r) =>
    '<li><span class="dot" style="background:' + r.color + '"></span>' + esc(r.name) +
    '<span class="amt">' + formatRupiah(r.spent) + '</span>' +
    '<span class="pct">' + (expense > 0 ? Math.round((r.spent / expense) * 100) : 0) + '%</span></li>'
  ).join('');

  const billList = bills.length ? bills.map((b) =>
    '<div class="bill"><div class="bill-main"><span class="bill-name">' + esc(b.name) + '</span>' +
    '<div class="bill-sub">Jatuh tempo ' + formatDateShort(b.due) + ' · ' + billBadge(b) + '</div></div>' +
    '<span class="bill-amt">' + formatRupiah(b.amount) + '</span></div>'
  ).join('') : '<p class="empty-note">Semua tagihan sudah lunas. Kerja bagus!</p>';

  const recentRows = recent.map((e) => entryRow(e, false)).join('');

  document.getElementById('view-dashboard').innerHTML =
    '<div class="page-head"><h1>Anggaran Keluarga — ' + monthTitle() + '</h1>' +
    '<p>Keluarga di Pontianak · diperbarui ' + formatDateLong(todayIso) + ' · semua angka dalam rupiah</p></div>' +

    '<div class="cards">' +
    '<div class="card income"><div class="label">Pemasukan Bulan Ini</div><div class="value">' + formatRupiah(income) + '</div><div class="sub">' + state.entries.filter((e) => e.type === 'income').length + ' catatan masuk</div></div>' +
    '<div class="card expense"><div class="label">Pengeluaran Bulan Ini</div><div class="value">' + formatRupiah(expense) + '</div><div class="sub">' + state.entries.filter((e) => e.type === 'expense').length + ' catatan keluar</div></div>' +
    '<div class="card balance"><div class="label">Sisa Saldo</div><div class="value">' + formatRupiah(rest) + '</div><div class="sub">Pemasukan dikurangi pengeluaran</div></div>' +
    '<div class="card saving"><div class="label">Rasio Menabung</div><div class="value">' + savingRate + '%</div><div class="sub">Dari pemasukan bulan ini</div></div>' +
    '</div>' +

    '<div class="tip"><strong>Rencana sisa bulan:</strong> setelah membayar semua tagihan yang belum lunas (' +
    formatRupiah(unpaid) + '), saldo keluarga diperkirakan tersisa <strong>' + formatRupiah(rest - unpaid) +
    '</strong>. Sisihkan dulu untuk Dana Darurat sebelum menambah belanja lain.</div>' +

    '<div class="grid-2">' +
    '<div class="panel"><h2>Pengeluaran per Kategori</h2><p class="hint">Bagian terbesar bulan ini: ' +
    esc(rows[0].name) + ' (' + formatRupiah(rows[0].spent) + ').</p>' +
    '<div class="chart-flex">' + donutChartSVG(rows, expense) + '<ul class="legend">' + legend + '</ul></div></div>' +

    '<div class="panel"><h2>Anggaran vs Realisasi</h2><p class="hint">Batas anggaran tiap kategori untuk satu bulan penuh.</p>' +
    budgetBarsHTML(rows) + '</div>' +
    '</div>' +

    '<div class="grid-2">' +
    '<div class="panel"><h2>Tagihan Terdekat</h2><p class="hint">Yang belum dibayar, urut dari jatuh tempo paling dekat.</p>' +
    billList +
    '<p style="margin:12px 0 0"><a class="btn btn-ghost btn-small" href="#/tujuan" style="text-decoration:none;display:inline-block">Kelola Tujuan &amp; Tagihan</a></p></div>' +

    '<div class="panel"><h2>Catatan Terakhir</h2><p class="hint">Enam catatan uang paling baru.</p>' +
    '<table><thead><tr><th>Tanggal</th><th>Keterangan</th><th class="num">Jumlah</th></tr></thead><tbody>' +
    recentRows + '</tbody></table>' +
    '<p style="margin:12px 0 0"><a class="btn btn-ghost btn-small" href="#/catatan" style="text-decoration:none;display:inline-block">Lihat Semua Catatan</a></p></div>' +
    '</div>';
}

function billBadge(bill) {
  if (bill.paid) return '<span class="badge paid">Sudah dibayar</span>';
  if (bill.daysLeft < 0) return '<span class="badge late">Lewat ' + Math.abs(bill.daysLeft) + ' hari</span>';
  if (bill.daysLeft === 0) return '<span class="badge soon">Jatuh tempo hari ini</span>';
  if (bill.daysLeft <= 7) return '<span class="badge soon">' + bill.daysLeft + ' hari lagi</span>';
  return '<span class="badge ok">' + bill.daysLeft + ' hari lagi</span>';
}

function entryRow(e, withActions) {
  const cat = categoryById(e.category);
  const sign = e.type === 'income' ? '+' : '−';
  const actions = withActions
    ? '<td class="row-actions"><button class="btn btn-ghost btn-small" data-edit="' + e.id + '">Ubah</button> ' +
      '<button class="btn btn-danger btn-small" data-delete="' + e.id + '">Hapus</button></td>'
    : '';
  return '<tr class="' + e.type + '-row"><td class="hide-phone">' + formatDateShort(e.date) + '</td>' +
    '<td><span class="tag" style="background:' + cat.color + '">' + esc(cat.name) + '</span> ' + esc(e.note) + '</td>' +
    '<td class="num">' + sign + ' ' + formatRupiah(e.amount) + '</td>' + actions + '</tr>';
}

/* ---------------- Entries view ---------------- */

function categoryOptions(selected, type) {
  const list = type === 'income'
    ? [{ id: 'pemasukan', name: 'Pemasukan' }]
    : CATEGORIES;
  return list.map((c) => '<option value="' + c.id + '"' + (c.id === selected ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('');
}

function renderCatatan() {
  const filtered = state.entries.filter((e) => {
    if (filterType !== 'all' && e.type !== filterType) return false;
    if (filterCategory !== 'all' && e.category !== filterCategory) return false;
    return true;
  }).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id - a.id));

  const editing = editingEntryId ? state.entries.find((e) => String(e.id) === String(editingEntryId)) : null;
  const formType = editing ? editing.type : 'expense';

  const rows = filtered.length
    ? filtered.map((e) => entryRow(e, true)).join('')
    : '<tr><td colspan="4" class="empty-note">Tidak ada catatan yang cocok dengan saringan ini.</td></tr>';

  const filterCats = [{ id: 'all', name: 'Semua kategori' }, { id: 'pemasukan', name: 'Pemasukan' }, ...CATEGORIES]
    .map((c) => '<option value="' + c.id + '"' + (c.id === filterCategory ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('');

  document.getElementById('view-catatan').innerHTML =
    '<div class="page-head"><h1>Catatan Uang — ' + monthTitle() + '</h1>' +
    '<p>Tambah, ubah, atau hapus catatan. Ringkasan dan diagram di halaman Ringkasan langsung mengikuti.</p></div>' +

    '<div class="panel"><h2>' + (editing ? 'Ubah Catatan' : 'Tambah Catatan Baru') + '</h2>' +
    '<form class="entry-form" id="entry-form">' +
    '<div class="field"><label for="f-type">Jenis</label><select id="f-type">' +
    '<option value="expense"' + (formType === 'expense' ? ' selected' : '') + '>Pengeluaran</option>' +
    '<option value="income"' + (formType === 'income' ? ' selected' : '') + '>Pemasukan</option></select></div>' +
    '<div class="field"><label for="f-date">Tanggal</label><input id="f-date" type="date" value="' + (editing ? editing.date : todayIso) + '" required></div>' +
    '<div class="field"><label for="f-category">Kategori</label><select id="f-category">' + categoryOptions(editing ? editing.category : 'belanja', formType) + '</select></div>' +
    '<div class="field wide"><label for="f-note">Keterangan</label><input id="f-note" type="text" placeholder="cth. Belanja sayur di Pasar Flamboyan" value="' + (editing ? esc(editing.note) : '') + '" required></div>' +
    '<div class="field"><label for="f-amount">Jumlah (Rp)</label><input id="f-amount" type="number" min="1" step="500" placeholder="50000" value="' + (editing ? editing.amount : '') + '" required></div>' +
    '<div class="field"><button class="btn" type="submit">' + (editing ? 'Simpan Perubahan' : 'Tambah Catatan') + '</button></div>' +
    (editing ? '<div class="field"><button class="btn btn-ghost" type="button" id="cancel-edit">Batal Ubah</button></div>' : '') +
    '<p class="form-error" id="entry-error"></p>' +
    '<p class="form-note">Contoh: gaji dan penjualan kue adalah Pemasukan; belanja dapur, token listrik, SPP, dan bensin adalah Pengeluaran.</p>' +
    '</form></div>' +

    '<div class="panel"><h2>Semua Catatan (' + filtered.length + ')</h2>' +
    '<form class="entry-form" id="filter-form" style="margin-bottom:8px">' +
    '<div class="field"><label for="flt-type">Saring Jenis</label><select id="flt-type">' +
    '<option value="all"' + (filterType === 'all' ? ' selected' : '') + '>Semua jenis</option>' +
    '<option value="income"' + (filterType === 'income' ? ' selected' : '') + '>Pemasukan saja</option>' +
    '<option value="expense"' + (filterType === 'expense' ? ' selected' : '') + '>Pengeluaran saja</option></select></div>' +
    '<div class="field wide"><label for="flt-cat">Saring Kategori</label><select id="flt-cat">' + filterCats + '</select></div>' +
    '</form>' +
    '<table><thead><tr><th class="hide-phone">Tanggal</th><th>Keterangan</th><th class="num">Jumlah</th><th></th></tr></thead><tbody>' +
    rows + '</tbody></table></div>';

  bindCatatan();
}

function bindCatatan() {
  const typeSelect = document.getElementById('f-type');
  typeSelect.addEventListener('change', () => {
    const cat = document.getElementById('f-category');
    cat.innerHTML = categoryOptions(typeSelect.value === 'income' ? 'pemasukan' : 'belanja', typeSelect.value);
  });

  document.getElementById('entry-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const amount = Number(document.getElementById('f-amount').value);
    const note = document.getElementById('f-note').value.trim();
    const date = document.getElementById('f-date').value;
    const error = document.getElementById('entry-error');
    if (!note || !date || !(amount > 0)) {
      error.textContent = 'Periksa lagi: keterangan, tanggal, dan jumlah (lebih dari Rp 0) wajib diisi.';
      error.classList.add('show');
      return;
    }
    const data = {
      type: typeSelect.value,
      category: document.getElementById('f-category').value,
      note, date, amount: Math.round(amount),
    };
    if (editingEntryId) {
      const target = state.entries.find((e) => String(e.id) === String(editingEntryId));
      if (target) Object.assign(target, data);
      editingEntryId = null;
    } else {
      state.entries.push({ id: newId('e'), ...data });
    }
    persist();
    renderAll();
  });

  const cancel = document.getElementById('cancel-edit');
  if (cancel) cancel.addEventListener('click', () => { editingEntryId = null; renderCatatan(); });

  document.querySelectorAll('[data-edit]').forEach((btn) => btn.addEventListener('click', () => {
    editingEntryId = btn.getAttribute('data-edit');
    renderCatatan();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }));
  document.querySelectorAll('[data-delete]').forEach((btn) => btn.addEventListener('click', () => {
    const id = btn.getAttribute('data-delete');
    state.entries = state.entries.filter((e) => String(e.id) !== String(id));
    if (String(editingEntryId) === String(id)) editingEntryId = null;
    persist();
    renderAll();
  }));

  document.getElementById('flt-type').addEventListener('change', (ev) => { filterType = ev.target.value; renderCatatan(); });
  document.getElementById('flt-cat').addEventListener('change', (ev) => { filterCategory = ev.target.value; renderCatatan(); });
}

/* ---------------- Goals & bills view ---------------- */

function renderTujuan() {
  const bills = upcomingBills(state, todayIso);
  const unpaid = unpaidBillsTotal(state);
  const unpaidCount = state.bills.filter((b) => !b.paid).length;

  const goals = state.goals.map((g) => {
    const pct = percent(g.saved, g.target);
    return '<div class="goal"><div class="goal-top"><h3>' + esc(g.name) + '</h3>' +
      '<span class="goal-amt">' + formatRupiah(g.saved) + ' / ' + formatRupiah(g.target) + '</span></div>' +
      '<p>' + esc(g.note) + '</p>' +
      '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%;background:#2e7d4f"></div></div>' +
      '<div class="goal-meta"><span>' + pct + '% terkumpul</span><span>Kurang ' + formatRupiah(Math.max(0, g.target - g.saved)) + ' lagi</span></div>' +
      '<form class="goal-add" data-goal-add="' + g.id + '">' +
      '<input type="number" min="1" step="1000" placeholder="Tambah tabungan (Rp)" aria-label="Tambah tabungan untuk ' + esc(g.name) + '">' +
      '<button class="btn btn-small" type="submit">Tambah Tabungan</button>' +
      '<button class="btn btn-danger btn-small" type="button" data-goal-delete="' + g.id + '">Hapus Tujuan</button>' +
      '</form></div>';
  }).join('');

  const billRows = bills.map((b) =>
    '<div class="bill' + (b.paid ? ' done' : '') + '"><div class="bill-main">' +
    '<span class="bill-name">' + esc(b.name) + '</span> ' + billBadge(b) +
    '<div class="bill-sub">Jatuh tempo ' + formatDateLong(b.due) + (b.note ? ' · ' + esc(b.note) : '') + '</div></div>' +
    '<span class="bill-amt">' + formatRupiah(b.amount) + '</span>' +
    '<span class="row-actions"><button class="btn ' + (b.paid ? 'btn-ghost' : '') + ' btn-small" data-bill-toggle="' + b.id + '">' + (b.paid ? 'Batalkan Lunas' : 'Tandai Lunas') + '</button> ' +
    '<button class="btn btn-danger btn-small" data-bill-delete="' + b.id + '">Hapus</button></span></div>'
  ).join('');

  document.getElementById('view-tujuan').innerHTML =
    '<div class="page-head"><h1>Tujuan Menabung &amp; Tagihan</h1>' +
    '<p>' + unpaidCount + ' tagihan belum lunas senilai ' + formatRupiah(unpaid) + ' · saldo bulan ini ' + formatRupiah(balance(state)) + '</p></div>' +

    '<div class="panel"><h2>Tujuan Menabung Keluarga</h2>' +
    '<p class="hint">Setiap tujuan punya target dan uang yang sudah terkumpul. Tambahkan tabungan kapan pun ada sisa uang.</p>' +
    goals +
    '<h2 style="margin-top:20px">Tambah Tujuan Baru</h2>' +
    '<form class="goal-form" id="goal-form">' +
    '<div class="field wide"><label for="g-name">Nama Tujuan</label><input id="g-name" type="text" placeholder="cth. Beli motor untuk antar anak" required></div>' +
    '<div class="field"><label for="g-target">Target (Rp)</label><input id="g-target" type="number" min="1" step="1000" placeholder="5000000" required></div>' +
    '<div class="field"><label for="g-saved">Sudah Terkumpul (Rp)</label><input id="g-saved" type="number" min="0" step="1000" placeholder="0"></div>' +
    '<div class="field wide"><label for="g-note">Catatan</label><input id="g-note" type="text" placeholder="Untuk apa dan kapan dibutuhkan"></div>' +
    '<div class="field"><button class="btn" type="submit">Tambah Tujuan</button></div>' +
    '<p class="form-error" id="goal-error"></p>' +
    '</form></div>' +

    '<div class="panel"><h2>Daftar Tagihan &amp; Jatuh Tempo</h2>' +
    '<p class="hint">Urut dari yang belum dibayar dan paling dekat jatuh temponya. Tandai lunas setelah membayar.</p>' +
    billRows +
    '<h2 style="margin-top:20px">Tambah Tagihan Baru</h2>' +
    '<form class="bill-form" id="bill-form">' +
    '<div class="field wide"><label for="b-name">Nama Tagihan</label><input id="b-name" type="text" placeholder="cth. Token listrik PLN" required></div>' +
    '<div class="field"><label for="b-amount">Jumlah (Rp)</label><input id="b-amount" type="number" min="1" step="500" placeholder="500000" required></div>' +
    '<div class="field"><label for="b-due">Jatuh Tempo</label><input id="b-due" type="date" required></div>' +
    '<div class="field wide"><label for="b-note">Catatan</label><input id="b-note" type="text" placeholder="cth. Bayar lewat m-banking"></div>' +
    '<div class="field"><button class="btn" type="submit">Tambah Tagihan</button></div>' +
    '<p class="form-error" id="bill-error"></p>' +
    '</form></div>';

  bindTujuan();
}

function bindTujuan() {
  document.querySelectorAll('[data-goal-add]').forEach((form) => form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const amount = Number(form.querySelector('input').value);
    if (!(amount > 0)) return;
    const goal = state.goals.find((g) => g.id === form.getAttribute('data-goal-add'));
    if (goal) goal.saved += Math.round(amount);
    persist();
    renderAll();
  }));
  document.querySelectorAll('[data-goal-delete]').forEach((btn) => btn.addEventListener('click', () => {
    state.goals = state.goals.filter((g) => g.id !== btn.getAttribute('data-goal-delete'));
    persist();
    renderAll();
  }));
  document.querySelectorAll('[data-bill-toggle]').forEach((btn) => btn.addEventListener('click', () => {
    const bill = state.bills.find((b) => b.id === btn.getAttribute('data-bill-toggle'));
    if (bill) bill.paid = !bill.paid;
    persist();
    renderAll();
  }));
  document.querySelectorAll('[data-bill-delete]').forEach((btn) => btn.addEventListener('click', () => {
    state.bills = state.bills.filter((b) => b.id !== btn.getAttribute('data-bill-delete'));
    persist();
    renderAll();
  }));

  document.getElementById('goal-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const name = document.getElementById('g-name').value.trim();
    const target = Number(document.getElementById('g-target').value);
    const saved = Number(document.getElementById('g-saved').value) || 0;
    const error = document.getElementById('goal-error');
    if (!name || !(target > 0)) {
      error.textContent = 'Nama tujuan dan target (lebih dari Rp 0) wajib diisi.';
      error.classList.add('show');
      return;
    }
    state.goals.push({ id: newId('g'), name, target: Math.round(target), saved: Math.round(saved), note: document.getElementById('g-note').value.trim() });
    persist();
    renderAll();
  });

  document.getElementById('bill-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const name = document.getElementById('b-name').value.trim();
    const amount = Number(document.getElementById('b-amount').value);
    const due = document.getElementById('b-due').value;
    const error = document.getElementById('bill-error');
    if (!name || !due || !(amount > 0)) {
      error.textContent = 'Nama tagihan, jumlah, dan tanggal jatuh tempo wajib diisi.';
      error.classList.add('show');
      return;
    }
    state.bills.push({ id: newId('b'), name, amount: Math.round(amount), due, paid: false, note: document.getElementById('b-note').value.trim() });
    persist();
    renderAll();
  });
}

/* ---------------- Routing ---------------- */

const VIEWS = { '': 'dashboard', '/': 'dashboard', '/catatan': 'catatan', '/tujuan': 'tujuan' };

function currentView() {
  const hash = window.location.hash.replace(/^#/, '');
  return VIEWS[hash] || 'dashboard';
}

function renderAll() {
  renderDashboard();
  renderCatatan();
  renderTujuan();
  showView();
}

function showView() {
  const view = currentView();
  for (const name of ['dashboard', 'catatan', 'tujuan']) {
    document.getElementById('view-' + name).classList.toggle('visible', name === view);
  }
  document.querySelectorAll('[data-nav]').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('data-nav') === view);
  });
}

document.getElementById('reset-data').addEventListener('click', () => {
  state = resetState();
  editingEntryId = null;
  filterType = 'all';
  filterCategory = 'all';
  renderAll();
});

window.addEventListener('hashchange', showView);
renderAll();
