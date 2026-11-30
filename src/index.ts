// ============================================================================
// APLIKASI KONSOL LAUNDRY BILLING CLI
// Fitur: Create & Delete Order (Naila)
// Kelompok 9 / T1-A - Dasar Pemrograman
// ============================================================================

declare const require: (moduleName: string) => {
  createInterface(options: { input: unknown; output: unknown }): {
    question(query: string, callback: (answer: string) => void): void;
    close(): void;
  };
};
declare const process: { stdin: unknown; stdout: unknown };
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

// Data awal sementara untuk pengujian Create & Delete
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

const SERVICE_PRICES: Record<LaundryOrder['serviceType'], number> = {
  'Cuci Komplit': 7000,
  'Cuci Kering': 6000,
  'Setrika Saja': 5000,
};

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function askQuestion(query: string): Promise<string> {
  return new Promise((resolve) => rl.question(query, resolve));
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

// ============================================================================
// FITUR CREATE (Tambah Pesanan - Fitur Naila)
// ============================================================================
export async function createLaundryOrder(): Promise<void> {
  console.log('\n--------------------------------------------------');
  console.log('         --- TAMBAH PESANAN LAUNDRY ---           ');
  console.log('--------------------------------------------------');

  const customerName = (await askQuestion('Masukkan Nama Pelanggan: ')).trim();
  if (!customerName) {
    console.log('⚠️ Nama pelanggan tidak boleh kosong.');
    return;
  }

  console.log('\nPilih Jenis Layanan:');
  console.log('1. Cuci Komplit (Rp 7.000/kg)');
  console.log('2. Cuci Kering   (Rp 6.000/kg)');
  console.log('3. Setrika Saja  (Rp 5.000/kg)');

  const serviceChoice = (await askQuestion('Masukkan pilihan layanan (1-3): ')).trim();
  let serviceType: LaundryOrder['serviceType'] | null = null;

  switch (serviceChoice) {
    case '1':
      serviceType = 'Cuci Komplit';
      break;
    case '2':
      serviceType = 'Cuci Kering';
      break;
    case '3':
      serviceType = 'Setrika Saja';
      break;
    default:
      console.log('⚠️ Pilihan layanan tidak valid.');
      return;
  }

  const weightRaw = (await askQuestion('Masukkan Berat Cucian (kg): ')).trim().replace(',', '.');
  const weightKg = Number(weightRaw);

  if (!Number.isFinite(weightKg) || weightKg <= 0) {
    console.log('⚠️ Berat cucian harus berupa angka lebih dari 0.');
    return;
  }

  const pricePerKg = SERVICE_PRICES[serviceType];
  const totalPrice = weightKg * pricePerKg;
  const newOrder: LaundryOrder = {
    id: generateOrderId(),
    customerName,
    serviceType,
    weightKg,
    pricePerKg,
    totalPrice,
    status: 'Menunggu',
  };

  laundryOrders.push(newOrder);

  console.log(`\n✅ Pesanan baru berhasil ditambahkan dengan ID "${newOrder.id}"!`);
  console.table([newOrder]);
}

// ============================================================================
// FITUR DELETE (Hapus Pesanan - Fitur Naila)
// ============================================================================
export async function deleteLaundryOrder(): Promise<void> {
  console.log('\n--------------------------------------------------');
  console.log('         --- HAPUS PESANAN LAUNDRY ---            ');
  console.log('--------------------------------------------------');

  if (laundryOrders.length === 0) {
    console.log('ℹ️ Belum ada pesanan untuk dihapus.');
    return;
  }

  const idInput = (await askQuestion('Masukkan ID Pesanan yang ingin dihapus (cth: ORD-001): ')).trim();
  const orderIndex = laundryOrders.findIndex(
    (order) => order.id.toLowerCase() === idInput.toLowerCase()
  );

  if (orderIndex === -1) {
    console.log(`❌ Pesanan dengan ID "${idInput}" tidak ditemukan.`);
    return;
  }

  const targetOrder = laundryOrders[orderIndex];
  console.log('\nPesanan yang akan dihapus:');
  console.table([targetOrder]);

  const confirm = (await askQuestion('Yakin ingin menghapus pesanan ini? (y/n): '))
    .trim()
    .toLowerCase();

  if (confirm !== 'y' && confirm !== 'ya') {
    console.log('ℹ️ Penghapusan pesanan dibatalkan.');
    return;
  }

  laundryOrders.splice(orderIndex, 1);
  console.log(`\n🗑️ Pesanan ${targetOrder.id} milik "${targetOrder.customerName}" berhasil dihapus.`);
}

// ============================================================================
// MENU UJI (CREATE & DELETE)
// ============================================================================
async function mainMenu() {
  let isRunning = true;

  while (isRunning) {
    console.log('\n==================================================');
    console.log('   LAUNDRY BILLING CLI - CREATE & DELETE (NAILA)    ');
    console.log('==================================================');
    console.log('1. [Create] Tambah Pesanan');
    console.log('2. [Read]   Lihat Semua Pesanan');
    console.log('3. [Delete] Hapus Pesanan');
    console.log('4. Keluar');
    console.log('==================================================');

    const choice = (await askQuestion('Pilih menu (1-4): ')).trim();

    switch (choice) {
      case '1':
        await createLaundryOrder();
        break;
      case '2':
        console.log('\n--- DAFTAR SEMUA PESANAN ---');
        console.table(laundryOrders);
        break;
      case '3':
        await deleteLaundryOrder();
        break;
      case '4':
        console.log('\nSelesai menguji fitur Create & Delete.');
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
