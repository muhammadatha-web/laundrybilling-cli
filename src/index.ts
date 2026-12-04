
import * as readlineSync from "readline-sync";

// STRUKTUR DATA
interface LaundryOrder {
  id: string;
  customerName: string;
  serviceType: string;
  weightKg: number;
  pricePerKg: number;
  paymentMethod: PaymentMethod;
  paymentFee: number;
  subtotal: number;
  discount: number;
  totalPrice: number;
  status: string;
  paymentMethod?: string;
  paymentMethodFee?: number;
  subtotal?: number;
  discount?: number;
  paymentAmount?: number;
  change?: number;
  isPaid?: boolean;
}

// TARIF LAYANAN
const COMPLIT_PRICE = 7000;
const DRY_PRICE = 6000;
const IRON_PRICE = 5000;

// DATA AWAL PESANAN
const laundryOrders: LaundryOrder[] = [
  {
    id: "ORD-001",
    customerName: "Budi Santoso",
    serviceType: "Cuci Komplit",
    weightKg: 5,
    pricePerKg: COMPLIT_PRICE,
    totalPrice: 35000,
    status: "Menunggu",
  },
  {
    id: "ORD-002",
    customerName: "Siti Aminah",
    serviceType: "Cuci Kering",
    weightKg: 4,
    pricePerKg: DRY_PRICE,
    totalPrice: 24000,
    status: "Menunggu",
  },
];

let nextOrderNumber = 3;

// VALIDASI INPUT
function promptNonEmptyText(label: string): string {
  let value: string;

  do {
    value = readlineSync.question(label).trim();

    if (value === "") {
      console.log("[ERROR] Input tidak boleh kosong.");
    }
  } while (value === "");

  return value;
}

function promptPositiveNumber(label: string): number {
  let value = 0;
  let valid = false;

  while (!valid) {
    const input = readlineSync.question(label).trim();
    value = Number(input);

    if (input !== "" && Number.isFinite(value) && value > 0) {
      valid = true;
    } else {
      console.log("[ERROR] Masukkan angka yang valid dan lebih dari 0.");
    }
  }

  return value;
}

// CREATE
function createOrder(): void {
  console.log("\n--- TAMBAH PESANAN LAUNDRY ---");

  const customerName = promptNonEmptyText("Masukkan Nama Pelanggan: ");

  console.log("\nPilih Jenis Layanan:");
  console.log("1. Cuci Komplit (Rp 7.000/kg)");
  console.log("2. Cuci Kering  (Rp 6.000/kg)");
  console.log("3. Setrika Saja (Rp 5.000/kg)");

  let serviceChoice: string;

  do {
    serviceChoice = readlineSync.question("Masukkan pilihan layanan (1-3): ");

    if (!["1", "2", "3"].includes(serviceChoice)) {
      console.log("[ERROR] Pilihan layanan tidak valid.");
    }
  } while (!["1", "2", "3"].includes(serviceChoice));

  let serviceType: string;
  let pricePerKg: number;

  switch (serviceChoice) {
    case "1":
      serviceType = "Cuci Komplit";
      pricePerKg = COMPLIT_PRICE;
      break;
    case "2":
      serviceType = "Cuci Kering";
      pricePerKg = DRY_PRICE;
      break;
    case "3":
      serviceType = "Setrika Saja";
      pricePerKg = IRON_PRICE;
      break;
    default:
      console.log("[ERROR] Pilihan layanan tidak valid.");
      return;
  }

  const weightKg = promptPositiveNumber("Masukkan Berat Cucian (kg): ");
  const subtotal = weightKg * pricePerKg;

  let discount = 0;

  if (weightKg >= 10) {
    discount = subtotal;
    discount *= 0.1;
  }

  console.log("\nPilih Metode Pembayaran:");
  console.log("1. Cash     (Biaya Admin Rp0)");
  console.log("2. QRIS     (Biaya Admin Rp1.000)");
  console.log("3. Transfer (Biaya Admin Rp1.000)");

  let paymentChoice: string;

  do {
    paymentChoice = readlineSync.question(
      "Masukkan pilihan pembayaran (1-3): "
    );

    if (!["1", "2", "3"].includes(paymentChoice)) {
      console.log("[ERROR] Pilihan pembayaran tidak valid.");
    }
  } while (!["1", "2", "3"].includes(paymentChoice));

  let paymentMethod: string;
  let paymentMethodFee: number;

  switch (paymentChoice) {
    case "1":
      paymentMethod = "Cash";
      paymentMethodFee = 0;
      break;
    case "2":
      paymentMethod = "QRIS";
      paymentMethodFee = 1000;
      break;
    case "3":
      paymentMethod = "Transfer";
      paymentMethodFee = 1000;
      break;
    default:
      console.log("[ERROR] Metode pembayaran tidak valid.");
      return;
  }

  let totalPrice = subtotal;
  totalPrice -= discount;
  totalPrice += paymentMethodFee;

  console.log("\n--- Rincian Tagihan ---");
  console.log(`Subtotal       : Rp${subtotal.toLocaleString("id-ID")}`);
  console.log(`Diskon (10%)   : Rp${discount.toLocaleString("id-ID")}`);
  console.log(`Biaya Admin    : Rp${paymentMethodFee.toLocaleString("id-ID")}`);
  console.log(`Total Bayar    : Rp${totalPrice.toLocaleString("id-ID")}`);

  const paymentAmount = promptPositiveNumber(
    "Masukkan Jumlah Uang Bayar (Rp): "
  );

  const isPaid = paymentAmount >= totalPrice;

  // NESTED IF TIGA TINGKAT
  let paymentStatus = "Belum Lunas";

  if (paymentAmount >= totalPrice) {
    if (totalPrice > 0) {
      if (["Cash", "QRIS", "Transfer"].includes(paymentMethod)) {
        paymentStatus = "Lunas";
      }
    }
  }

  const change = isPaid ? paymentAmount - totalPrice : 0;
  const id = `ORD-${String(nextOrderNumber).padStart(3, "0")}`;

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
    status: "Menunggu",
    paymentMethod,
    paymentMethodFee,
    subtotal,
    discount,
    paymentAmount,
    change,
    isPaid,
  };

  laundryOrders.push(newOrder);
  nextOrderNumber++;

  console.log(`\nPesanan berhasil ditambahkan dengan ID "${id}"!`);
  console.log(`Metode Pembayaran : ${paymentMethod}`);
  console.log(`Status Pembayaran : ${paymentStatus}`);

  if (isPaid) {
    console.log(`Kembalian         : Rp${change.toLocaleString("id-ID")}`);
  } else {
    console.log(
      `Kekurangan Bayar  : Rp${(totalPrice - paymentAmount).toLocaleString("id-ID")}`
    );
  }

  console.table([newOrder]);
}

// READ
function readOrders(): void {
  console.log("\n--- DATA SEMUA PESANAN LAUNDRY ---");

  if (laundryOrders.length === 0) {
    console.log("Belum ada data pesanan.");
    return;
  }

  console.table(laundryOrders);
}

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

  console.log("\nData pesanan ditemukan:");
  console.table([order]);

  const newName = readlineSync.question(
    "Masukkan Nama Baru (Enter jika tidak diubah): "
  ).trim();

  if (newName !== "") {
    order.customerName = newName;
  }

  console.log("\nPilih Status Laundry:");
  console.log("1. Menunggu");
  console.log("2. Diproses");
  console.log("3. Selesai");

  const statusChoice = readlineSync.question("Pilih status (1-3): ");

  switch (statusChoice) {
    case "1":
      order.status = "Menunggu";
      break;
    case "2":
      order.status = "Diproses";
      break;
    case "3":
      order.status = "Selesai";
      break;
    default:
      console.log("[INFO] Status tidak diubah.");
  }

  console.log("\nPesanan berhasil diperbarui!");
  console.table([order]);
}

// DELETE DENGAN KONFIRMASI
function deleteOrder(): void {
  console.log("\n--- DELETE PESANAN LAUNDRY ---");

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

  console.log("\nPesanan yang akan dihapus:");
  console.table([order]);

  const confirmation = readlineSync
    .question("Apakah Anda yakin ingin menghapus pesanan ini? (Y/N): ")
    .trim()
    .toUpperCase();

  if (confirmation === "Y") {
    laundryOrders.splice(index, 1);
    console.log(`Pesanan dengan ID "${id}" berhasil dihapus!`);
  } else if (confirmation === "N") {
    console.log("Penghapusan pesanan dibatalkan.");
  } else {
    console.log("[ERROR] Input tidak valid. Pesanan tidak dihapus.");
  }
}

// SEARCH
function searchOrders(): void {
  console.log("\n--- SEARCH PESANAN LAUNDRY ---");

  const keyword = promptNonEmptyText(
    "Masukkan ID atau Nama Pelanggan: "
  ).toLowerCase();

  const foundOrder = laundryOrders.find(
    (order) =>
      order.id.toLowerCase() === keyword ||
      order.customerName.toLowerCase().includes(keyword)
  );

  if (foundOrder === undefined) {
    console.log("[ERROR] Pesanan tidak ditemukan.");
    return;
  }

  console.log("\nPesanan ditemukan!");
  console.table([foundOrder]);
}

// RINGKASAN
function displayOrderSummary(): void {
  console.log("\n--- RINGKASAN DATA LAUNDRY ---");

  const completedOrders = laundryOrders.filter(
    (order) => order.status === "Selesai"
  );

  const waitingOrders = laundryOrders.filter(
    (order) => order.status === "Menunggu"
  );

  const totalOrders = laundryOrders.length;
  let totalRevenue = 0;

  // FOR LOOP
  for (let i = 0; i < laundryOrders.length; i++) {
    const order = laundryOrders[i];

    if (order !== undefined) {
      totalRevenue += order.totalPrice;
    }
  }

  // FOR...OF LOOP
  let paidOrders = 0;

  for (const order of laundryOrders) {
    if (order.isPaid === true) {
      paidOrders++;
    }
  }

  // OPERATOR PEMBAGIAN DAN MODULUS
  let averageRevenue = totalRevenue;

  if (totalOrders > 0) {
    averageRevenue /= totalOrders;
  }

  const orderCountRemainder = totalOrders % 2;

  console.log(`Jumlah pesanan terdaftar : ${totalOrders}`);
  console.log(`Pesanan menunggu         : ${waitingOrders.length}`);
  console.log(`Pesanan selesai          : ${completedOrders.length}`);
  console.log(`Pesanan sudah dibayar    : ${paidOrders}`);
  console.log(
    `Total pendapatan         : Rp${totalRevenue.toLocaleString("id-ID")}`
  );
  console.log(
    `Rata-rata pendapatan     : Rp${averageRevenue.toLocaleString("id-ID")}`
  );
  console.log(`Sisa pembagian jumlah pesanan dengan 2: ${orderCountRemainder}`);
}

// MAIN MENU
function runMainMenu(): void {
  let isRunning = true;

  while (isRunning) {
    console.log("\n========================================");
    console.log("      APLIKASI LAUNDRY BILLING CLI      ");
    console.log("========================================");
    console.log("1. Create    - Tambah Pesanan Laundry");
    console.log("2. Read      - Lihat Data Pesanan");
    console.log("3. Update    - Perbarui Data Pesanan");
    console.log("4. Delete    - Hapus Data Pesanan");
    console.log("5. Search    - Cari Data Pesanan");
    console.log("6. Ringkasan - Lihat Status & Statistik");
    console.log("0. Exit      - Keluar dari Aplikasi");
    console.log("========================================");

    const choice = readlineSync.question("Pilih menu (0-6): ").trim();

    switch (choice) {
      case "1":
        createOrder();
        break;
      case "2":
        readOrders();
        break;
      case "3":
        updateOrder();
        break;
      case "4":
        deleteOrder();
        break;
      case "5":
        searchOrders();
        break;
      case "6":
        displayOrderSummary();
        break;
      case "0":
        console.log(
          "\nTerima kasih telah menggunakan aplikasi LAUNDRY. Sampai jumpa!"
        );
        isRunning = false;
        break;
      default:
        console.log(
          "\n[ERROR] Pilihan menu tidak valid. Silakan masukkan angka 0 sampai 6."
        );
        break;
    }
  }
}

runMainMenu();