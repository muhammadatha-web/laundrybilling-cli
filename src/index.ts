// ============================================================================
// APLIKASI KONSOL LAUNDRY BILLING CLI
// Fitur: Create & Delete Order (Naila)
// Kelompok 9 / T1-A - Dasar Pemrograman
// ============================================================================

import * as readlineSync from 'readline-sync';

// ==========================================
// 1. DATA ENTITY & INITIAL SEED DATA
// ==========================================

interface LaundryOrder {
  id: string;
  customerName: string;
  serviceType: string;
  weightKg: number;
  pricePerKg: number;
  paymentMethod: string;
  paymentFee: number;
  subtotal: number;
  discount: number;
  totalPrice: number;
  paymentAmount: number;
  change: number;
  status: 'Menunggu' | 'Diproses' | 'Selesai';
}

const orders: LaundryOrder[] = [
  {
    id: 'ORD-001',
    customerName: 'Budi Santoso',
    serviceType: 'Cuci Komplit',
    weightKg: 4,
    pricePerKg: 7000,
    paymentMethod: 'Cash',
    paymentFee: 0,
    subtotal: 28000,
    discount: 0,
    totalPrice: 28000,
    paymentAmount: 30000,
    change: 2000,
    status: 'Selesai',
  },
  {
    id: 'ORD-002',
    customerName: 'Siti Aminah',
    serviceType: 'Cuci Kering',
    weightKg: 9,
    pricePerKg: 6000,
    paymentMethod: 'QRIS',
    paymentFee: 1000,
    subtotal: 55000,
    discount: 5500,
    totalPrice: 49500,
    paymentAmount: 50000,
    change: 500,
    status: 'Diproses',
  },
];

// ==========================================
// 2. VALIDATION & CALCULATION HELPERS
// ==========================================

function formatRupiah(amount: number): string {
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

function readRequiredText(prompt: string): string {
  while (true) {
    const value = readlineSync.question(prompt).trim();
    if (value.length === 0) {
      console.log('[ERROR] Input tidak boleh kosong. Silakan coba lagi.');
      continue;
    }
    return value;
  }
}

function readUniqueId(prompt: string): string {
  while (true) {
    const id = readRequiredText(prompt).toUpperCase();
    const exists = orders.some((o) => o.id.toUpperCase() === id);
    if (exists) {
      console.log(`[ERROR] ID "${id}" sudah terdaftar. Gunakan ID lain.`);
      continue;
    }
    return id;
  }
}

function readPositiveNumber(prompt: string): number {
  while (true) {
    const raw = readlineSync.question(prompt).trim();
    if (raw.length === 0) {
      console.log('[ERROR] Input angka tidak boleh kosong.');
      continue;
    }
    const num = Number(raw);
    if (Number.isNaN(num) || num <= 0) {
      console.log('[ERROR] Masukkan angka yang valid dan lebih dari 0.');
      continue;
    }
    return num;
  }
}

function selectService(): { serviceType: string; pricePerKg: number } {
  while (true) {
    console.log('\nPilih Jenis Layanan:');
    console.log('1. Cuci Komplit (Rp 7.000/kg)');
    console.log('2. Cuci Kering  (Rp 6.000/kg)');
    console.log('3. Setrika Saja (Rp 5.000/kg)');
    const choice = readlineSync.question('Masukkan pilihan layanan (1-3): ').trim();

    switch (choice) {
      case '1':
        return { serviceType: 'Cuci Komplit', pricePerKg: 7000 };
      case '2':
        return { serviceType: 'Cuci Kering', pricePerKg: 6000 };
      case '3':
        return { serviceType: 'Setrika Saja', pricePerKg: 5000 };
      default:
        console.log('[ERROR] Pilihan layanan tidak valid (pilih 1-3).');
    }
  }
}

function selectPaymentMethod(): { paymentMethod: string; paymentFee: number } {
  while (true) {
    console.log('\nPilih Metode Pembayaran:');
    console.log('1. Cash     (Biaya Admin Rp 0)');
    console.log('2. QRIS     (Biaya Admin Rp 1.000)');
    console.log('3. Transfer (Biaya Admin Rp 1.000)');
    const choice = readlineSync.question('Masukkan pilihan pembayaran (1-3): ').trim();

    if (choice === '1') return { paymentMethod: 'Cash', paymentFee: 0 };
    if (choice === '2') return { paymentMethod: 'QRIS', paymentFee: 1000 };
    if (choice === '3') return { paymentMethod: 'Transfer', paymentFee: 1000 };

    console.log('[ERROR] Pilihan metode pembayaran tidak valid (pilih 1-3).');
  }
}

/**
 * Implements Section 1.3 Formulas:
 * ILC = LW * PPK | SUB = ILC + PMF | TP = SUB - D
 */
function calculateTotal(weightKg: number, pricePerKg: number, paymentFee: number) {
  const initialCost = weightKg * pricePerKg; // ILC
  const subtotal = initialCost + paymentFee; // SUB
  const discount = subtotal >= 50000 ? subtotal * 0.1 : 0; // D (10% if SUB >= 50.000)
  const totalPrice = subtotal - discount; // TP
  return { subtotal, discount, totalPrice };
}

// ==========================================
// 3. CRUD, SEARCH & SUMMARY FEATURES
// ==========================================

function createOrder(): void {
  console.log('\n-----------------------------------------');
  console.log('       --- TAMBAH PESANAN LAUNDRY ---    ');
  console.log('-----------------------------------------');

  const id = readUniqueId('Masukkan ID Pesanan (contoh: ORD-003): ');
  const customerName = readRequiredText('Masukkan Nama Pelanggan: ');
  const { serviceType, pricePerKg } = selectService();
  const weightKg = readPositiveNumber('Masukkan Berat Cucian (kg): ');
  const { paymentMethod, paymentFee } = selectPaymentMethod();

  const { subtotal, discount, totalPrice } = calculateTotal(weightKg, pricePerKg, paymentFee);

  console.log('\n--- Rincian Tagihan ---');
  console.log(`Subtotal   : ${formatRupiah(subtotal)}`);
  console.log(`Diskon     : ${formatRupiah(discount)}`);
  console.log(`Total Bayar: ${formatRupiah(totalPrice)}`);

  let paymentAmount = 0;
  do {
    paymentAmount = readPositiveNumber('Masukkan Jumlah Uang Bayar (PA): ');
    if (paymentAmount < totalPrice) {
      console.log(`[ERROR] Uang bayar kurang. Minimal ${formatRupiah(totalPrice)}.`);
    }
  } while (paymentAmount < totalPrice);

  const change = paymentAmount - totalPrice; // CH = PA - TP

  const newOrder: LaundryOrder = {
    id,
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

  orders.push(newOrder);
  console.log(`\n[SUKSES] Pesanan baru berhasil ditambahkan dengan ID "${newOrder.id}"!`);
  console.table([newOrder]);
}

function showOrders(): void {
  console.log('\n=== DAFTAR DATA PESANAN LAUNDRY ===');
  if (orders.length === 0) {
    console.log('Belum ada data pesanan.');
    return;
  }

  for (const order of orders) {
    console.log(
      `[${order.id}] ${order.customerName} | ${order.serviceType} (${order.weightKg} kg) | Total: ${formatRupiah(order.totalPrice)} | Kembali: ${formatRupiah(order.change)} | Status: ${order.status}`
    );
  }
}

function updateOrder(): void {
  console.log('\n=== PERBARUI DATA PESANAN ===');
  const targetId = readRequiredText('Masukkan ID Pesanan yang akan diubah: ').toUpperCase();
  const order = orders.find((o) => o.id.toUpperCase() === targetId);

  if (!order) {
    console.log(`[ERROR] Pesanan dengan ID "${targetId}" tidak ditemukan.`);
    return;
  }

  console.log(`Data saat ini: ${order.customerName} - ${order.serviceType} (${order.weightKg} kg) - Status: ${order.status}`);
  const newWeight = readPositiveNumber('Masukkan Berat Cucian baru (kg): ');
  const { subtotal, discount, totalPrice } = calculateTotal(newWeight, order.pricePerKg, order.paymentFee);

  let newPayment = 0;
  do {
    newPayment = readPositiveNumber(`Total baru ${formatRupiah(totalPrice)}. Masukkan Uang Bayar baru: `);
    if (newPayment < totalPrice) {
      console.log(`[ERROR] Uang bayar kurang dari ${formatRupiah(totalPrice)}.`);
    }
  } while (newPayment < totalPrice);

  order.weightKg = newWeight;
  order.subtotal = subtotal;
  order.discount = discount;
  order.totalPrice = totalPrice;
  order.paymentAmount = newPayment;
  order.change = newPayment - totalPrice;

  console.log('Pilih Status Baru: 1. Menunggu | 2. Diproses | 3. Selesai');
  const statusChoice = readlineSync.question('Pilihan status (1-3): ').trim();
  if (statusChoice === '1') order.status = 'Menunggu';
  else if (statusChoice === '2') order.status = 'Diproses';
  else if (statusChoice === '3') order.status = 'Selesai';

  console.log(`[SUKSES] Data pesanan "${order.id}" berhasil diperbarui.`);
}

function deleteOrder(): void {
  console.log('\n=== HAPUS DATA PESANAN ===');
  const targetId = readRequiredText('Masukkan ID Pesanan yang akan dihapus: ').toUpperCase();
  const index = orders.findIndex((o) => o.id.toUpperCase() === targetId);

  if (index === -1) {
    console.log(`[ERROR] Pesanan dengan ID "${targetId}" tidak ditemukan.`);
    return;
  }

  const confirm = readlineSync
    .question(`Yakin ingin menghapus [${orders[index].id}] ${orders[index].customerName}? (Y/N): `)
    .trim()
    .toUpperCase();

  if (confirm === 'Y') {
    orders.splice(index, 1);
    console.log(`[SUKSES] Pesanan "${targetId}" berhasil dihapus.`);
  } else {
    console.log('Penghapusan dibatalkan.');
  }
}

function searchOrders(): void {
  console.log('\n=== CARI DATA PESANAN ===');
  const keyword = readRequiredText('Masukkan ID atau Nama Pelanggan: ').toLowerCase();

  const results = orders.filter(
    (o) =>
      o.id.toLowerCase().includes(keyword) ||
      o.customerName.toLowerCase().includes(keyword)
  );

  if (results.length === 0) {
    console.log(`Tidak ditemukan pesanan dengan kata kunci "${keyword}".`);
    return;
  }

  console.log(`Ditemukan ${results.length} pesanan:`);
  console.table(results);
}

function showSummary(): void {
  console.log('\n=== RINGKASAN & STATISTIK LAUNDRY ===');
  let totalRevenue = 0;
  let totalWeight = 0;

  for (let i = 0; i < orders.length; i++) {
    totalRevenue += orders[i].totalPrice;
    totalWeight += orders[i].weightKg;
  }

  console.log(`Total Transaksi : ${orders.length} pesanan`);
  console.log(`Total Berat     : ${totalWeight} kg`);
  console.log(`Total Pendapatan: ${formatRupiah(totalRevenue)}`);
}

// ==========================================
// 4. MAIN MENU LOOP (MATCHES FLOWCHART 2.1)
// ==========================================

function main(): void {
  let isRunning = true;

  while (isRunning) {
    console.log('\n=========================================');
    console.log('      APLIKASI LAUNDRY BILLING CLI       ');
    console.log('=========================================');
    console.log('1. Create    - Tambah Pesanan Laundry');
    console.log('2. Read      - Lihat Data Pesanan');
    console.log('3. Update    - Perbarui Data Pesanan');
    console.log('4. Delete    - Hapus Data Pesanan');
    console.log('5. Search    - Cari Data Pesanan');
    console.log('6. Ringkasan - Lihat Status & Statistik');
    console.log('0. Exit      - Keluar dari Aplikasi');
    console.log('=========================================');

    const choice = readlineSync.question('Pilih menu (0-6): ').trim();

    switch (choice) {
      case '1':
        createOrder();
        break;
      case '2':
        showOrders();
        break;
      case '3':
        updateOrder();
        break;
      case '4':
        deleteOrder();
        break;
      case '5':
        searchOrders();
        break;
      case '6':
        showSummary();
        break;
      case '0':
        console.log('Terima kasih telah menggunakan Aplikasi Laundry Billing CLI!');
        isRunning = false;
        break;
      default:
        console.log('[ERROR] Pilihan menu tidak valid. Silakan masukkan angka 0 sampai 6.');
        break;
    }
  }
}

main();
