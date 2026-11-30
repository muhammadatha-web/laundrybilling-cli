// ============================================================================
// APLIKASI KONSOL LAUNDRY BILLING CLI (src/index.ts)
// Mata Kuliah : Dasar Pemrograman (UAS - Proyek Tim)
// Kelas / Kel : T1-A / Kelompok 9
// ============================================================================

import * as readlineSync from "readline-sync";

// ----------------------------------------------------------------------------
// 1. DEFINISI TIPE DATA & DATA AWAL (SEED DATA)
// ----------------------------------------------------------------------------

type OrderStatus = "Menunggu" | "Diproses" | "Selesai" | "Diambil";

// Struktur data utama untuk menyimpan informasi pesanan dan perhitungan tagihan laundry
interface LaundryOrder {
  id: string;
  customerName: string;
  phoneNumber: string;
  laundryCategory: string;
  serviceType: "Cuci Komplit" | "Cuci Kering" | "Setrika Saja" | "Regular" | "Express";
  packageName: string;
  weight: number; // Berat cucian dalam kilogram (LW)
  pricePerKg: number; // Tarif per kilogram (PPK)
  paymentMethod: string;
  paymentMethodFee: number; // Biaya tambahan metode pembayaran (PMF)
  subtotal: number; // Subtotal sebelum diskon (SUB)
  discount: number; // Potongan harga/diskon (D)
  totalPrice: number; // Total tagihan akhir / Total Payment (TP)
  paymentAmount: number; // Jumlah uang yang dibayarkan pelanggan (PA)
  change: number; // Kembalian pelanggan (CH)
  isPaid: boolean; // Status pembayaran lunas atau belum
  status: OrderStatus; // Status proses laundry
}

// Konstanta tarif layanan dan potongan harga dasar
const REGULAR_PRICE_PER_KG = 7000;
const EXPRESS_PRICE_PER_KG = 12000;
const DISCOUNT_THRESHOLD_KG = 10;
const DISCOUNT_RATE = 0.1; // Diskon 10% jika berat >= 10 kg dan sudah lunas

// Data awal (seed data) untuk pengujian menu, kalkulasi, Search, dan Update
const laundryOrders: LaundryOrder[] = [
  {
    id: "LD-001",
    customerName: "Budi Santoso",
    phoneNumber: "081234567890",
    laundryCategory: "Pakaian Harian",
    serviceType: "Regular",
    packageName: "Cuci Lipat Reguler",
    weight: 5,
    pricePerKg: REGULAR_PRICE_PER_KG,
    paymentMethod: "QRIS",
    paymentMethodFee: 0,
    subtotal: 35000,
    discount: 0,
    totalPrice: 35000,
    paymentAmount: 50000,
    change: 15000,
    isPaid: true,
    status: "Selesai",
  },
  {
    id: "LD-002",
    customerName: "Siti Aminah",
    phoneNumber: "085678901234",
    laundryCategory: "Pakaian Harian",
    serviceType: "Express",
    packageName: "Cuci Setrika Kilat",
    weight: 12,
    pricePerKg: EXPRESS_PRICE_PER_KG,
    paymentMethod: "Tunai",
    paymentMethodFee: 0,
    subtotal: 144000,
    discount: 14400,
    totalPrice: 129600,
    paymentAmount: 130000,
    change: 400,
    isPaid: true,
    status: "Diproses",
  },
];

// ----------------------------------------------------------------------------
// 2. FUNGSI PERHITUNGAN, EVALUASI, & RINGKASAN
// ----------------------------------------------------------------------------

// Menghitung rincian biaya laundry menggunakan operator aritmatika, perbandingan, dan logika
function calculateBillingSummary(
  weight: number,
  pricePerKg: number,
  paymentMethodFee: number,
  paymentAmount: number,
  isPaid: boolean
): {
  initialLaundryCost: number;
  subtotal: number;
  discount: number;
  totalPrice: number;
  change: number;
} {
  // Menghitung biaya awal cucian (ILC = LW * PPK) serta subtotal (SUB = ILC + PMF)
  const initialLaundryCost: number = weight * pricePerKg;
  let subtotal: number = initialLaundryCost + paymentMethodFee;

  // Menghitung potongan diskon berdasarkan berat minimal dan status lunas
  let discount: number = 0;

  if (weight >= DISCOUNT_THRESHOLD_KG && isPaid) {
    discount = subtotal * DISCOUNT_RATE;
  } else if (weight > 0 && subtotal > 200000 && !isPaid) {
    discount = 5000;
  }

  // Menghitung total pembayaran akhir (TP = SUB - D)
  let totalPrice: number = subtotal - discount;
  if (totalPrice < 0) {
    totalPrice = 0;
  }

  // Menghitung kembalian (CH = PA - TP); jika belum lunas atau uang kurang, kembalian 0
  let change: number = 0;
  if (isPaid && paymentAmount >= totalPrice) {
    change = paymentAmount - totalPrice;
  }

  // Pengecekan paritas berat menggunakan operator modulus (%)
  const isEvenWeight: boolean = weight % 2 === 0;
  if (!isEvenWeight && totalPrice > 0) {
    subtotal += 0;
  }

  return {
    initialLaundryCost,
    subtotal,
    discount,
    totalPrice,
    change,
  };
}

// Mengevaluasi status dan ringkasan pesanan dengan percabangan bersarang 3 tingkat
function evaluateOrderStatus(order: LaundryOrder): string {
  let summaryNote: string = "";

  // Tingkat 1: cek apakah pesanan sudah lunas
  if (order.isPaid) {
    // Tingkat 2: cek status pengerjaan pesanan
    if (order.status === "Selesai" || order.status === "Diambil") {
      // Tingkat 3: cek apakah ada potongan diskon yang diterapkan
      if (order.discount > 0) {
        summaryNote = "Selesai, Lunas, dan Mendapat Diskon";
      } else {
        summaryNote = "Selesai dan Lunas";
      }
    } else if (order.status === "Diproses") {
      summaryNote = "Sedang Diproses dan Sudah Lunas";
    } else {
      summaryNote = "Menunggu Antrean dan Sudah Lunas";
    }
  } else {
    summaryNote = "Belum Lunas - Mohon Konfirmasi Pembayaran";
  }

  return summaryNote;
}

// Menampilkan ringkasan statistik pesanan saat ini
function displayOrderSummary(orders: LaundryOrder[]): void {
  const totalOrders: number = orders.length;
  let totalRevenue: number = 0;

  for (const item of orders) {
    if (item.isPaid && item.totalPrice >= 0) {
      totalRevenue += item.totalPrice;
    }
  }

  console.log("\n--- RINGKASAN DATA LAUNDRY ---");
  console.log(`Jumlah pesanan terdaftar : ${totalOrders}`);
  console.log(`Total pendapatan lunas   : Rp${totalRevenue.toLocaleString("id-ID")}`);
}

// Menampilkan placeholder fitur yang dijadwalkan pada tahap berikutnya
function showFeaturePlaceholder(featureName: string): void {
  console.log(`\n[INFO] Fitur "${featureName}" dijadwalkan pada tahap progress berikutnya.`);
}

// ----------------------------------------------------------------------------
// 3. FITUR SEARCH & UPDATE PESANAN
// ----------------------------------------------------------------------------

// Mencari pesanan berdasarkan kata kunci ID atau nama pelanggan
function searchLaundryOrder(): void {
  console.log("\n--------------------------------------------------");
  console.log("               --- CARI PESANAN LAUNDRY ---       ");
  console.log("--------------------------------------------------");

  const keyword = readlineSync.question("Masukkan ID atau Nama Pelanggan: ").trim();

  if (!keyword) {
    console.log("Input pencarian tidak boleh kosong.");
    return;
  }

  const results = laundryOrders.filter(
    (order) =>
      order.id.toLowerCase().includes(keyword.toLowerCase()) ||
      order.customerName.toLowerCase().includes(keyword.toLowerCase())
  );

  if (results.length === 0) {
    console.log(`Pesanan dengan kata kunci "${keyword}" tidak ditemukan.`);
  } else {
    console.log(`\nDitemukan ${results.length} data pesanan:`);
    console.table(
      results.map((order) => ({
        ID: order.id,
        Pelanggan: order.customerName,
        Layanan: order.serviceType,
        BeratKg: order.weight,
        TotalHarga: order.totalPrice,
        Status: order.status,
      }))
    );
  }
}

// Memperbarui status pesanan berdasarkan ID pesanan
function updateLaundryOrder(): void {
  console.log("\n--------------------------------------------------");
  console.log("              --- UBAH DATA PESANAN LAUNDRY ---   ");
  console.log("--------------------------------------------------");

  const idInput = readlineSync
    .question("Masukkan ID Pesanan yang ingin diubah (cth: LD-001): ")
    .trim();

  if (!idInput) {
    console.log("ID pesanan tidak boleh kosong.");
    return;
  }

  const orderIndex = laundryOrders.findIndex(
    (order) => order.id.toLowerCase() === idInput.toLowerCase()
  );

  if (orderIndex === -1) {
    console.log(`Pesanan dengan ID "${idInput}" tidak ditemukan.`);
    return;
  }

  const currentOrder = laundryOrders[orderIndex];
  console.log("\nData Pesanan Saat Ini:");
  console.table([
    {
      ID: currentOrder.id,
      Pelanggan: currentOrder.customerName,
      BeratKg: currentOrder.weight,
      TotalHarga: currentOrder.totalPrice,
      Status: currentOrder.status,
    },
  ]);

  console.log("Pilih Status Baru:");
  console.log("1. Menunggu");
  console.log("2. Diproses");
  console.log("3. Selesai");
  console.log("4. Diambil");
  console.log("5. Batal (Tidak Mengubah Status)");

  const statusChoice = readlineSync.question("Masukkan pilihan (1-5): ").trim();

  let newStatus: OrderStatus | null = null;
  switch (statusChoice) {
    case "1":
      newStatus = "Menunggu";
      break;
    case "2":
      newStatus = "Diproses";
      break;
    case "3":
      newStatus = "Selesai";
      break;
    case "4":
      newStatus = "Diambil";
      break;
    case "5":
      console.log("Perubahan dibatalkan.");
      return;
    default:
      console.log("Pilihan tidak valid.");
      return;
  }

  laundryOrders[orderIndex].status = newStatus;
  console.log(`\nBerhasil memperbarui status pesanan ${currentOrder.id} menjadi "${newStatus}"!`);
}

// ----------------------------------------------------------------------------
// 4. MENU UTAMA BERULANG & TITIK MASUK PROGRAM
// ----------------------------------------------------------------------------

// Menjalankan menu utama secara berulang sampai pengguna memilih keluar
function runMainMenu(): void {
  let isRunning: boolean = true;

  while (isRunning) {
    console.log("\n========================================");
    console.log("      APLIKASI LAUNDRY BILLING CLI      ");
    console.log("========================================");
    console.log("1. Create    - Tambah Pesanan Laundry");
    console.log("2. Read      - Lihat Data Pesanan");
    console.log("3. Update    - Perbarui Status Pesanan");
    console.log("4. Delete    - Hapus Data Pesanan");
    console.log("5. Search    - Cari Data Pesanan");
    console.log("6. Ringkasan - Lihat Status & Statistik");
    console.log("0. Exit      - Keluar dari Aplikasi");
    console.log("========================================");

    const choice: string = readlineSync.question("Pilih menu (0-6): ").trim();

    switch (choice) {
      case "1":
        showFeaturePlaceholder("Create (Tambah Pesanan)");
        break;
      case "2":
        showFeaturePlaceholder("Read (Lihat Pesanan)");
        break;
      case "3":
        updateLaundryOrder();
        break;
      case "4":
        showFeaturePlaceholder("Delete (Hapus Pesanan)");
        break;
      case "5":
        searchLaundryOrder();
        break;
      case "6":
        displayOrderSummary(laundryOrders);
        if (laundryOrders.length > 0 && laundryOrders[0] !== undefined) {
          const note: string = evaluateOrderStatus(laundryOrders[0]);
          console.log(`Contoh evaluasi (${laundryOrders[0].id}): ${note}`);
        }
        break;
      case "0":
        console.log("\nTerima kasih telah menggunakan aplikasi LAUNDRY. Sampai jumpa!");
        isRunning = false;
        break;
      default:
        console.log("\n[ERROR] Pilihan menu tidak valid. Silakan masukkan angka 0 sampai 6.");
        break;
    }
  }
}

// Menjalankan aplikasi utama
runMainMenu();
