// model.js — the budget data model for KasKeluarga: categories, the example
// month's entries, savings goals and bills, plus every total the pages show.
// State is kept in memory and mirrored to localStorage when available, so the
// site works from a plain file open as well as from any static server.

export const CATEGORIES = [
  { id: 'belanja', name: 'Belanja Dapur', color: '#2e7d4f', budget: 2200000 },
  { id: 'utilitas', name: 'Listrik, Air & Internet', color: '#2563eb', budget: 1250000 },
  { id: 'sekolah', name: 'Sekolah Anak', color: '#9333ea', budget: 900000 },
  { id: 'transport', name: 'Transport & BBM', color: '#d97706', budget: 800000 },
  { id: 'makan', name: 'Makan di Luar', color: '#dc2626', budget: 600000 },
  { id: 'kesehatan', name: 'Kesehatan', color: '#0891b2', budget: 500000 },
  { id: 'rumah', name: 'Rumah & Perawatan', color: '#65a30d', budget: 450000 },
  { id: 'hiburan', name: 'Hiburan & Lainnya', color: '#db2777', budget: 400000 },
];

export const INCOME_CATEGORY = { id: 'pemasukan', name: 'Pemasukan', color: '#0f766e' };

export function categoryById(id) {
  if (id === INCOME_CATEGORY.id) return INCOME_CATEGORY;
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

let nextId = 1000;
function entry(id, date, type, category, note, amount) {
  return { id, date, type, category, note, amount };
}

// A realistic November 2026 month for a family in Pontianak, West Kalimantan.
export function seedState() {
  return {
    month: '2026-11',
    entries: [
      entry(1, '2026-11-01', 'income', 'pemasukan', 'Gaji bulanan suami', 8500000),
      entry(2, '2026-11-03', 'income', 'pemasukan', 'Penjualan kue pesanan tetangga', 650000),
      entry(3, '2026-11-12', 'income', 'pemasukan', 'Jasa les privat (4 pertemuan)', 800000),
      entry(4, '2026-11-01', 'expense', 'belanja', 'Belanja bulanan di Pasar Flamboyan', 685000),
      entry(5, '2026-11-05', 'expense', 'belanja', 'Beras 10 kg, minyak, telur', 342000),
      entry(6, '2026-11-09', 'expense', 'belanja', 'Sayur, ikan tenggiri & ayam di pasar', 428000),
      entry(7, '2026-11-16', 'expense', 'belanja', 'Belanja mingguan: bumbu, susu, roti', 356000),
      entry(8, '2026-11-23', 'expense', 'belanja', 'Buah, camilan anak & kebutuhan dapur', 289000),
      entry(9, '2026-11-04', 'expense', 'utilitas', 'Token listrik PLN (prabayar)', 500000),
      entry(10, '2026-11-18', 'expense', 'utilitas', 'Token listrik PLN (isi ulang)', 200000),
      entry(11, '2026-11-10', 'expense', 'utilitas', 'Tagihan air PDAM Tirta Khatulistiwa', 118000),
      entry(12, '2026-11-20', 'expense', 'utilitas', 'Internet rumah IndiHome', 315000),
      entry(13, '2026-11-21', 'expense', 'utilitas', 'Pulsa & paket data dua nomor', 150000),
      entry(14, '2026-11-05', 'expense', 'sekolah', 'SPP sekolah anak (November)', 750000),
      entry(15, '2026-11-14', 'expense', 'sekolah', 'Buku tulis, alat tulis & fotokopi', 96000),
      entry(16, '2026-11-07', 'expense', 'transport', 'Pertalite mobil (SPBU Jl. Ahmad Yani)', 300000),
      entry(17, '2026-11-15', 'expense', 'transport', 'Pertalite motor & parkir', 175000),
      entry(18, '2026-11-22', 'expense', 'transport', 'Ojek online antar anak les', 88000),
      entry(19, '2026-11-08', 'expense', 'makan', 'Makan keluarga di Ayam Kalasan Cendrawasih', 186000),
      entry(20, '2026-11-19', 'expense', 'makan', 'Sate Antasari & kue ambon (untuk tamu)', 115000),
      entry(21, '2026-11-25', 'expense', 'makan', 'Cakwe, tausuan & ayam geprek', 153000),
      entry(22, '2026-11-11', 'expense', 'kesehatan', 'Obat & vitamin di apotek', 142000),
      entry(23, '2026-11-26', 'expense', 'kesehatan', 'Periksa gigi anak', 250000),
      entry(24, '2026-11-13', 'expense', 'rumah', 'Obat rumput & peralatan kebun', 85000),
      entry(25, '2026-11-27', 'expense', 'rumah', 'Gas LPG 3 kg (2 tabung) & galon air', 64000),
      entry(26, '2026-11-17', 'expense', 'hiburan', 'Streaming film keluarga', 65000),
      entry(27, '2026-11-24', 'expense', 'hiburan', 'Jajan & mainan kecil anak', 78000),
    ],
    goals: [
      { id: 'g1', name: 'Dana Darurat Keluarga', target: 10000000, saved: 6250000, note: 'Target 3 bulan pengeluaran, disimpan di tabungan terpisah.' },
      { id: 'g2', name: 'Biaya Masuk Tahun Ajaran Baru', target: 3500000, saved: 2100000, note: 'Seragam, buku dan daftar ulang untuk Juli 2027.' },
      { id: 'g3', name: 'Liburan Keluarga ke Singkawang', target: 5000000, saved: 1350000, note: 'Bensin, penginapan 2 malam dan kuliner saat Imlek.' },
    ],
    bills: [
      { id: 'b1', name: 'SPP Sekolah Anak (Desember)', amount: 750000, due: '2026-12-01', paid: false, note: 'Transfer ke rekening sekolah' },
      { id: 'b2', name: 'Token Listrik PLN', amount: 500000, due: '2026-12-04', paid: false, note: 'Beli sebelum meteran berbunyi' },
      { id: 'b3', name: 'Air PDAM Tirta Khatulistiwa', amount: 121000, due: '2026-12-10', paid: false, note: 'Periode pemakaian November' },
      { id: 'b4', name: 'BPJS Kesehatan Keluarga', amount: 420000, due: '2026-12-10', paid: false, note: 'Autodebit gagal bulan lalu, bayar manual' },
      { id: 'b5', name: 'Internet IndiHome', amount: 315000, due: '2026-12-20', paid: false, note: 'Paket 30 Mbps' },
      { id: 'b6', name: 'Cicilan Kulkas (ke-8 dari 12)', amount: 389000, due: '2026-11-25', paid: true, note: 'Sudah dibayar 24 November' },
    ],
  };
}

const STORAGE_KEY = 'kaskeluarga-state-v1';

export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.entries) && Array.isArray(parsed.goals) && Array.isArray(parsed.bills)) {
        return parsed;
      }
    }
  } catch (err) {
    // Storage can be unavailable (private mode, file open): fall back to seed.
  }
  return seedState();
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    // In-memory state still works for the session.
  }
}

export function resetState() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    // Nothing to clear.
  }
  return seedState();
}

export function newId(prefix) {
  nextId += 1;
  return prefix + '-' + Date.now().toString(36) + '-' + nextId;
}

export function totalIncome(state) {
  return state.entries.filter((e) => e.type === 'income').reduce((sum, e) => sum + e.amount, 0);
}

export function totalExpense(state) {
  return state.entries.filter((e) => e.type === 'expense').reduce((sum, e) => sum + e.amount, 0);
}

export function balance(state) {
  return totalIncome(state) - totalExpense(state);
}

export function spendingByCategory(state) {
  return CATEGORIES.map((cat) => {
    const spent = state.entries
      .filter((e) => e.type === 'expense' && e.category === cat.id)
      .reduce((sum, e) => sum + e.amount, 0);
    return { ...cat, spent };
  }).sort((a, b) => b.spent - a.spent);
}

export function upcomingBills(state, todayIso) {
  return [...state.bills].sort((a, b) => {
    if (a.paid !== b.paid) return a.paid ? 1 : -1;
    return a.due < b.due ? -1 : 1;
  }).map((bill) => ({ ...bill, daysLeft: bill.paid ? null : Math.round((new Date(bill.due + 'T00:00:00') - new Date(todayIso + 'T00:00:00')) / 86400000) }));
}

export function unpaidBillsTotal(state) {
  return state.bills.filter((b) => !b.paid).reduce((sum, b) => sum + b.amount, 0);
}
