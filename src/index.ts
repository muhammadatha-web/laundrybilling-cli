// ============================================================================
// APLIKASI KONSOL LAUNDRY BILLING CLI (src/index.ts)
// Mata Kuliah : Dasar Pemrograman (UAS - Proyek Tim)
// Kelas / Kel : T1-A / Kelompok 9
// ============================================================================

import * as readlineSync from 'readline-sync';

// ============================================================================
// 1. DEFINISI TIPE DATA & DATA AWAL (SEED DATA)
// ============================================================================

type OrderStatus = 'Menunggu' | 'Diproses' | 'Selesai' | 'Diambil';
type ServiceType = 'Cuci Komplit' | 'Cuci Kering' | 'Setrika Saja';
type PaymentMethod = 'Cash' | 'QRIS' | 'Transfer';

export interface LaundryOrder {
  id: string;
  customerName: string;
  serviceType: ServiceType;
  weightKg: number;
  pricePerKg: number;
  paymentMethod: PaymentMethod;
  paymentFee: number;
  subtotal: number;
  discount: number;
  totalPrice: number;
  paymentAmount: number;
  change: number;
  status: OrderStatus;
}

const SERVICE_PRICES: Record<ServiceType, number> = {
  'Cuci Komplit': 7000,
  'Cuci Kering': 6000,
  'Setrika Saja': 5000,
};

const PAYMENT_FEES: Record<PaymentMethod, number> = {
  Cash: 0,
  QRIS: 1000,
  Transfer: 1000,
};

export const laundryOrders: LaundryOrder[] = [
  {
    id: 'ORD-001',
    customerName: 'Atha',
    serviceType: 'Cuci Komplit',
    weightKg: 3,
    pricePerKg: 7000,
    paymentMethod: 'Cash',
    paymentFee: 0,
    subtotal: 21000,
    discount: 0,
    totalPrice: 21000,
    paymentAmount: 25000,
    change: 4000,
    status: 'Diproses',
  },
  {
    id: 'ORD-002',
    customerName: 'Naila',
    serviceType: 'Setrika Saja',
    weightKg: 2,
    pricePerKg: 5000,
    paymentMethod: 'QRIS',
    paymentFee: 1000,
    subtotal: 11000,
    discount: 0,
    totalPrice: 11000,
    paymentAmount: 15000,
    change: 4000,
    status: 'Menunggu',
  },
];

// ============================================================================
// 2. FUNGSI HELPER VALIDASI, ID OTOMATIS & PERHITUNGAN BIAYA
// ============================================================================

function formatRupiah(amount: number): string {
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

function generateOrderId(): string {
  let maxNum = 0;
  for (const order of laundryOrders) {
    const match = order.id.match(/ORD-(\d+)/i);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > maxNum) maxNum = num;
    }
  }
  return `ORD-${String(maxNum + 1).padStart(3, '0')}`;
}

function readRequiredText(prompt: string): string {
  while (true) {
    const value = readlineSync.question(prompt).trim();
    if (!value) {
      console.log('⚠️ Input tidak boleh kosong. Silakan coba lagi.');
      continue;
    }
    return value;
  }
}

function readPositiveNumber(prompt: string): number {
  while (true) {
    const raw = readlineSync.question(prompt).trim().replace(',', '.');
    if (!raw) {
      console.log('⚠️ Input angka tidak boleh kosong.');
      continue;
    }
    const num = Number(raw);
    if (!Number.isFinite(num) || num <= 0) {
      console.log('⚠️ Input harus berupa angka lebih dari 0.');
      continue;
    }
    return num;
  }
}

function selectServiceType(): { serviceType: ServiceType; pricePerKg: number } {
  while (true) {
    console.log('\nPilih Jenis Layanan:');
    console.log('1. Cuci Komplit (Rp 7.000/kg)');
    console.log('2. Cuci Kering  (Rp 6.000/kg)');
    console.log('3. Setrika Saja (Rp 5.000/kg)');

    const choice = readlineSync.question('Masukkan pilihan layanan (1-3): ').trim();

    switch (choice) {
      case '1':
        return { serviceType: 'Cuci Komplit', pricePerKg: SERVICE_PRICES['Cuci Komplit'] };
      case '2':
        return { serviceType: 'Cuci Kering', pricePerKg: SERVICE_PRICES['Cuci Kering'] };
      case '3':
        return { serviceType: 'Setrika Saja', pricePerKg: SERVICE_PRICES['Setrika Saja'] };
      default:
        console.log('⚠️ Pilihan layanan tidak valid. Masukkan angka 1-3.');
    }
  }
}

function selectPaymentMethod(): { paymentMethod: PaymentMethod; paymentFee: number } {
  while (true) {
    console.log('\nPilih Metode Pembayaran:');
    console.log('1. Cash     (Biaya Admin Rp 0)');
    console.log('2. QRIS     (Biaya Admin Rp 1.000)');
    console.log('3. Transfer (Biaya Admin Rp 1.000)');

    const choice = readlineSync.question('Masukkan pilihan pembayaran (1-3): ').trim();

    if (choice === '1') return { paymentMethod: 'Cash', paymentFee: PAYMENT_FEES.Cash };
    if (choice === '2') return { paymentMethod: 'QRIS', paymentFee: PAYMENT_FEES.QRIS };
    if (choice === '3') return { paymentMethod: 'Transfer', paymentFee: PAYMENT_FEES.Transfer };

    console.log('⚠️ Pilihan metode pembayaran tidak valid. Masukkan angka 1-3.');
  }
}

/**
 * Rumus Perhitungan Sesuai Bab 1.3:
 * ILC = LW * PPK | SUB = ILC + PMF | D = 10% (jika SUB >= 50.000) | TP = SUB - D
 */
function calculateTotal(weightKg: number, pricePerKg: number, paymentFee: number) {
  const initialLaundryCost = weightKg * pricePerKg; // ILC
  const subtotal = initialLaundryCost + paymentFee; // SUB
  const discount = subtotal >= 50000 ? subtotal * 0.1 : 0; // D
  const totalPrice = subtotal - discount; // TP
  return { subtotal, discount, totalPrice };
}

// ============================================================================
// 3. FITUR UTAMA (CREATE, READ, UPDATE, DELETE, SEARCH, SUMMARY)
// ============================================================================

// [1] CREATE - Tambah Pesanan Baru
export function createLaundryOrder(): void {
  console.log('\n--------------------------------------------------');
  console.log('         --- TAMBAH PESANAN LAUNDRY ---           ');
  console.log('--------------------------------------------------');

  const customerName = readRequiredText('Masukkan Nama Pelanggan: ');
  const { serviceType, pricePerKg } = selectServiceType();
  const weightKg = readPositiveNumber('Masukkan Berat Cucian (kg): ');
  const { paymentMethod, paymentFee } = selectPaymentMethod();

  const { subtotal, discount, totalPrice } = calculateTotal(weightKg, pricePerKg, paymentFee);

  console.log('\n--- Rincian Tagihan ---');
  console.log(`Subtotal    : ${formatRupiah(subtotal)}`);
  console.log(`Diskon (10%): ${formatRupiah(discount)}`);
  console.log(`Total Bayar : ${formatRupiah(totalPrice)}`);

  let paymentAmount = 0;
  do {
    paymentAmount = readPositiveNumber('Masukkan Jumlah Uang Bayar (Rp): ');
    if (paymentAmount < totalPrice) {
      console.log(`⚠️ Uang bayar kurang. Minimal ${formatRupiah(totalPrice)}.`);
    }
  } while (paymentAmount < totalPrice);

  const change = paymentAmount - totalPrice; // CH = PA - TP
  const newOrder: LaundryOrder = {
    id: generateOrderId(),
    customerName,
    serviceType,
    weightKg,
    pricePerKg,
    paymentMethod,
    paymentFee,
    subtotal,
    discount,
    totalPrice,
    paymentAmount,
    change,
    status: 'Menunggu',
  };

  laundryOrders.push(newOrder);

  console.log(`\n✅ Pesanan baru berhasil ditambahkan dengan ID "${newOrder.id}"!`);
  console.table([newOrder]);
}

// [2] READ - Lihat Semua Pesanan atau Detail by ID
export function showLaundryOrders(): void {
  console.log('\n--------------------------------------------------');
  console.log('         --- DAFTAR PESANAN LAUNDRY ---           ');
  console.log('--------------------------------------------------');

  if (laundryOrders.length === 0) {
    console.log('ℹ️ Belum ada data pesanan yang tersimpan.');
    return;
  }

  console.log('1. Tampilkan Semua Pesanan');
  console.log('2. Cari Detail Berdasarkan ID');
  const mode = readlineSync.question('Pilih tampilan (1-2): ').trim();

  if (mode === '2') {
    const idInput = readRequiredText('Masukkan ID Pesanan (cth: ORD-001): ');
    const found = laundryOrders.find((o) => o.id.toLowerCase() === idInput.toLowerCase());
    if (!found) {
      console.log(`❌ Pesanan dengan ID "${idInput}" tidak ditemukan.`);
      return;
    }
    console.table([found]);
    return;
  }

  console.table(laundryOrders);
}

// [3] UPDATE - Perbarui Data Pesanan
export function updateLaundryOrder(): void {
  console.log('\n--------------------------------------------------');
  console.log('         --- PERBARUI DATA PESANAN ---            ');
  console.log('--------------------------------------------------');

  if (laundryOrders.length === 0) {
    console.log('ℹ️ Belum ada data pesanan untuk diperbarui.');
    return;
  }

  const idInput = readRequiredText('Masukkan ID Pesanan yang ingin diubah (cth: ORD-001): ');
  const order = laundryOrders.find((o) => o.id.toLowerCase() === idInput.toLowerCase());

  if (!order) {
    console.log(`❌ Pesanan dengan ID "${idInput}" tidak ditemukan.`);
    return;
  }

  console.log('\nData pesanan saat ini:');
  console.table([order]);

  const newName = readlineSync
    .question(`Nama baru (kosongkan jika tetap "${order.customerName}"): `)
    .trim();
  if (newName) {
    order.customerName = newName;
  }

  const changeWeight = readlineSync
    .question('Ubah berat cucian? (y/n): ')
    .trim()
    .toLowerCase();
  if (changeWeight === 'y' || changeWeight === 'ya') {
    order.weightKg = readPositiveNumber('Masukkan Berat Cucian baru (kg): ');
    const recalculated = calculateTotal(order.weightKg, order.pricePerKg, order.paymentFee);
    order.subtotal = recalculated.subtotal;
    order.discount = recalculated.discount;
    order.totalPrice = recalculated.totalPrice;

    let newPay = 0;
    do {
      newPay = readPositiveNumber(`Total baru ${formatRupiah(order.totalPrice)}. Masukkan Uang Bayar baru: `);
      if (newPay < order.totalPrice) {
        console.log(`⚠️ Uang bayar kurang dari ${formatRupiah(order.totalPrice)}.`);
      }
    } while (newPay < order.totalPrice);

    order.paymentAmount = newPay;
    order.change = newPay - order.totalPrice;
  }

  console.log('\nPilih Status Baru:');
  console.log('1. Menunggu | 2. Diproses | 3. Selesai | 4. Diambil | Enter = Tetap');
  const statusChoice = readlineSync.question('Pilihan status: ').trim();
  if (statusChoice === '1') order.status = 'Menunggu';
  else if (statusChoice === '2') order.status = 'Diproses';
  else if (statusChoice === '3') order.status = 'Selesai';
  else if (statusChoice === '4') order.status = 'Diambil';

  console.log(`\n✅ Pesanan ${order.id} berhasil diperbarui!`);
  console.table([order]);
}

// [4] DELETE - Hapus Pesanan
export function deleteLaundryOrder(): void {
  console.log('\n--------------------------------------------------');
  console.log('         --- HAPUS PESANAN LAUNDRY ---            ');
  console.log('--------------------------------------------------');

  if (laundryOrders.length === 0) {
    console.log('ℹ️ Belum ada pesanan untuk dihapus.');
    return;
  }

  const idInput = readRequiredText('Masukkan ID Pesanan yang ingin dihapus (cth: ORD-001): ');
  const orderIndex = laundryOrders.findIndex(
    (order) => order.id.toLowerCase() === idInput.toLowerCase()
  );

// UPDATE
function updateOrder(): void {
  console.log("\n--- UPDATE PESANAN LAUNDRY ---");

  const id = promptNonEmptyText("Masukkan ID Pesanan: ").toUpperCase();
  const index = laundryOrders.findIndex((order) => order.id === id);

  if (index === -1) {
    console.log("[ERROR] Pesanan tidak ditemukan.");
    return;
  }

  const order = laundryOrders[index];

  if (order === undefined) {
    console.log("[ERROR] Data pesanan tidak tersedia.");
    return;
  }

  const targetOrder = laundryOrders[orderIndex];
  console.log('\nPesanan yang akan dihapus:');
  console.table([targetOrder]);

  const confirm = readlineSync
    .question('Yakin ingin menghapus pesanan ini? (y/n): ')
    .trim()
    .toLowerCase();

  if (confirm !== 'y' && confirm !== 'ya') {
    console.log('ℹ️ Penghapusan pesanan dibatalkan.');
    return;
  }

  laundryOrders.splice(orderIndex, 1);
  console.log(`\n🗑️ Pesanan ${targetOrder.id} milik "${targetOrder.customerName}" berhasil dihapus.`);
}

// [5] SEARCH - Cari Pesanan Berdasarkan Kata Kunci & Filter Status
export function searchLaundryOrders(): void {
  console.log('\n--------------------------------------------------');
  console.log('         --- CARI PESANAN LAUNDRY ---             ');
  console.log('--------------------------------------------------');

  if (laundryOrders.length === 0) {
    console.log('ℹ️ Data pesanan masih kosong.');
    return;
  }

  const keyword = readRequiredText('Masukkan kata kunci (ID / Nama Pelanggan / Layanan): ').toLowerCase();

  const results = laundryOrders.filter(
    (order) =>
      order.id.toLowerCase().includes(keyword) ||
      order.customerName.toLowerCase().includes(keyword) ||
      order.serviceType.toLowerCase().includes(keyword)
  );

  if (results.length === 0) {
    console.log(`❌ Tidak ditemukan pesanan dengan kata kunci "${keyword}".`);
    return;
  }

  console.log(`\n✅ Ditemukan ${results.length} pesanan yang cocok:`);
  console.table(results);
}

// [6] SUMMARY - Ringkasan & Statistik
export function showSummary(): void {
  console.log('\n--------------------------------------------------');
  console.log('       --- RINGKASAN & STATISTIK LAUNDRY ---      ');
  console.log('--------------------------------------------------');

  let totalRevenue = 0;
  let totalWeight = 0;
  let completedCount = 0;

  for (let i = 0; i < laundryOrders.length; i++) {
    totalRevenue += laundryOrders[i].totalPrice;
    totalWeight += laundryOrders[i].weightKg;
    if (laundryOrders[i].status === 'Selesai' || laundryOrders[i].status === 'Diambil') {
      completedCount++;
    }
  }

  console.log(`Total Pesanan   : ${laundryOrders.length} transaksi`);
  console.log(`Pesanan Selesai : ${completedCount} transaksi`);
  console.log(`Total Berat     : ${totalWeight} kg`);
  console.log(`Total Pendapatan: ${formatRupiah(totalRevenue)}`);
}

// ============================================================================
// 4. LOOP MENU UTAMA (0 - 6)
// ============================================================================

function mainMenu(): void {
  let isRunning = true;

  while (isRunning) {
    console.log('\n==================================================');
    console.log('           APLIKASI LAUNDRY BILLING CLI           ');
    console.log('==================================================');
    console.log('1. Create    - Tambah Pesanan Laundry');
    console.log('2. Read      - Lihat Data Pesanan');
    console.log('3. Update    - Perbarui Data Pesanan');
    console.log('4. Delete    - Hapus Data Pesanan');
    console.log('5. Search    - Cari Data Pesanan');
    console.log('6. Ringkasan - Lihat Status & Statistik');
    console.log('0. Exit      - Keluar dari Aplikasi');
    console.log('==================================================');

    const choice = readlineSync.question('Pilih menu (0-6): ').trim();

    switch (choice) {
      case '1':
        createLaundryOrder();
        break;
      case '2':
        showLaundryOrders();
        break;
      case '3':
        updateLaundryOrder();
        break;
      case '4':
        deleteLaundryOrder();
        break;
      case '5':
        searchLaundryOrders();
        break;
      case '6':
        showSummary();
        break;
      case '0':
        console.log('\nTerima kasih telah menggunakan Aplikasi Laundry Billing CLI!');
        isRunning = false;
        break;
      default:
        console.log('\n[ERROR] Pilihan menu tidak valid. Silakan masukkan angka 0 sampai 6.');
        break;
    }
  }
}

mainMenu();
