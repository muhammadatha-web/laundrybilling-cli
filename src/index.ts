// ============================================================================
// APLIKASI KONSOL LAUNDRY BILLING CLI
// Fitur: Update & Search Order
// Dikerjakan oleh: Nazmi Nabila Hermawan
// Mata Kuliah: Dasar Pemrograman (UAS - Proyek Tim Kelompok 9 / T1-A)
// ============================================================================

declare const process: {
  stdin: unknown;
  stdout: unknown;
};

declare const require: (moduleName: string) => {
  createInterface(options: { input: unknown; output: unknown }): {
    question(query: string, callback: (answer: string) => void): void;
    close(): void;
  };
};

const readline = require('readline');

// 1. STRUKTUR DATA (INTERFACE)
export interface LaundryOrder {
  id: string;
  customerName: string;
  serviceType: 'Cuci Komplit' | 'Cuci Kering' | 'Setrika Saja';
  weightKg: number;
  pricePerKg: number;
  totalPrice: number;
  status: 'Menunggu' | 'Diproses' | 'Selesai' | 'Diambil';
}

// Data awal (Mock Data) untuk keperluan pengujian fitur Search & Update
export const laundryOrders: LaundryOrder[] = [
  {
    id: 'ORD-001',
    customerName: 'Atha',
    serviceType: 'Cuci Komplit',
    weightKg: 3,
    pricePerKg: 7000,
    totalPrice: 21000,
    status: 'Diproses',
  },
  {
    id: 'ORD-002',
    customerName: 'Naila',
    serviceType: 'Setrika Saja',
    weightKg: 2,
    pricePerKg: 5000,
    totalPrice: 10000,
    status: 'Menunggu',
  },
];

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function askQuestion(query: string): Promise<string> {
  return new Promise((resolve) => rl.question(query, resolve));
}

// ============================================================================
// FITUR SEARCH (Pencarian Pesanan)
// ============================================================================
export async function searchLaundryOrder(): Promise<void> {
  console.log('\n--------------------------------------------------');
  console.log('         --- CARI PESANAN LAUNDRY ---             ');
  console.log('--------------------------------------------------');

  const keyword = (await askQuestion('Masukkan ID atau Nama Pelanggan: ')).trim();

  if (!keyword) {
    console.log('⚠️ Input pencarian tidak boleh kosong.');
    return;
  }

  const results = laundryOrders.filter(
    (order) =>
      order.id.toLowerCase().includes(keyword.toLowerCase()) ||
      order.customerName.toLowerCase().includes(keyword.toLowerCase())
  );

  if (results.length === 0) {
    console.log(`❌ Pesanan dengan kata kunci "${keyword}" tidak ditemukan.`);
  } else {
    console.log(`\n✅ Ditemukan ${results.length} data pesanan:`);
    console.table(results);
  }
}

// ============================================================================
// FITUR UPDATE (Pembaruan Status / Detail Pesanan)
// ============================================================================
export async function updateLaundryOrder(): Promise<void> {
  console.log('\n--------------------------------------------------');
  console.log('        --- UBAH DATA PESANAN LAUNDRY ---         ');
  console.log('--------------------------------------------------');

  const idInput = (await askQuestion('Masukkan ID Pesanan yang ingin diubah (cth: ORD-001): ')).trim();

  const orderIndex = laundryOrders.findIndex(
    (order) => order.id.toLowerCase() === idInput.toLowerCase()
  );

  if (orderIndex === -1) {
    console.log(`❌ Pesanan dengan ID "${idInput}" tidak ditemukan.`);
    return;
  }

  const currentOrder = laundryOrders[orderIndex];
  console.log('\nData Pesanan Saat Ini:');
  console.table([currentOrder]);

  console.log('Pilih Status Baru:');
  console.log('1. Menunggu');
  console.log('2. Diproses');
  console.log('3. Selesai');
  console.log('4. Diambil');
  console.log('5. Batal (Tidak Mengubah Status)');

  const statusChoice = (await askQuestion('Masukkan pilihan (1-5): ')).trim();

  let newStatus: LaundryOrder['status'] | null = null;
  switch (statusChoice) {
    case '1':
      newStatus = 'Menunggu';
      break;
    case '2':
      newStatus = 'Diproses';
      break;
    case '3':
      newStatus = 'Selesai';
      break;
    case '4':
      newStatus = 'Diambil';
      break;
    case '5':
      console.log('ℹ️ Perubahan dibatalkan.');
      return;
    default:
      console.log('⚠️ Pilihan tidak valid.');
      return;
  }

  laundryOrders[orderIndex].status = newStatus;
  console.log(`\n🎉 Berhasil memperbarui status pesanan ${currentOrder.id} menjadi "${newStatus}"!`);
}

// ============================================================================
// MENU UTAMA (MAIN MENU)
// ============================================================================
async function mainMenu() {
  let isRunning = true;

  while (isRunning) {
    console.log('\n==================================================');
    console.log('       LAUNDRY BILLING CLI - KELOMPOK 9           ');
    console.log('==================================================');
    console.log('1. [Create] Tambah Pesanan (Fitur Naila)');
    console.log('2. [Read]   Lihat Semua Pesanan (Fitur Atha)');
    console.log('3. [Update] Ubah Status Pesanan (Fitur Nazmi)');
    console.log('4. [Search] Cari Pesanan (Fitur Nazmi)');
    console.log('5. Keluar');
    console.log('==================================================');

    const choice = (await askQuestion('Pilih menu (1-5): ')).trim();

    switch (choice) {
      case '1':
        console.log('\nℹ️ Fitur Tambah Pesanan siap diintegrasikan dengan bagian Naila.');
        break;
      case '2':
        console.log('\n--- DAFTAR SEMUA PESANAN ---');
        console.table(laundryOrders);
        break;
      case '3':
        await updateLaundryOrder();
        break;
      case '4':
        await searchLaundryOrder();
        break;
      case '5':
        console.log('\nTerima kasih telah menggunakan aplikasi Laundry Billing CLI!');
        isRunning = false;
        rl.close();
        break;
      default:
        console.log('⚠️ Pilihan menu tidak valid. Silakan coba lagi.');
        break;
    }
  }
}

mainMenu();
