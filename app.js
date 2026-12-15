/* ==========================================================================
   PROJECT UAS PEMROGRAMAN WEB 1 - ABSEN 21
   Tema: Inventory Management & Sales | Studi Kasus: Toko Perlengkapan Olahraga
   Nama Toko: Serang Sport Station
   ========================================================================== */

const STORAGE_KEY_PRODUK = "sss_produk_olahraga_v1";
const STORAGE_KEY_TRANSAKSI = "sss_transaksi_olahraga_v1";

// 1. OBJECT: Data awal produk & transaksi dalam bentuk array of objects
const DATA_PRODUK_AWAL = [
  { id: "P01", kode: "SPT-001", nama: "Sepatu Lari Ortuseight Hyperblast", kategori: "Sepatu Olahraga", harga: 480000, stok: 12 },
  { id: "P02", kode: "RKT-002", nama: "Raket Badminton Yonex Astrox 99", kategori: "Raket & Badminton", harga: 650000, stok: 4 },
  { id: "P03", kode: "BOL-003", nama: "Bola Futsal Specs Illuzion II", kategori: "Bola & Tim", harga: 230000, stok: 8 },
  { id: "P04", kode: "JRS-004", nama: "Jersey Set Futsal Dry-Fit Pro", kategori: "Jersey & Pakaian", harga: 145000, stok: 15 },
  { id: "P05", kode: "FIT-005", nama: "Matras Yoga Anti-Slip 8mm", kategori: "Aksesoris Fitness", harga: 175000, stok: 3 }
];

const DATA_TRANSAKSI_AWAL = [
  {
    invoice: "INV-20261125-001",
    tanggal: "25/11/2026 14:20",
    pembeli: "Rizky Pratama",
    metode: "QRIS",
    items: [
      { kode: "SPT-001", nama: "Sepatu Lari Ortuseight Hyperblast", harga: 480000, qty: 1, subtotal: 480000 },
      { kode: "FIT-005", nama: "Matras Yoga Anti-Slip 8mm", harga: 175000, qty: 1, subtotal: 175000 }
    ],
    total: 655000,
    bayar: 655000,
    kembalian: 0
  }
];

let keranjangBelanja = [];

/* -------------------- 2. FUNCTION HELPER & LOCALSTORAGE -------------------- */
function formatRupiah(angka) {
  const nilaiAman = Number.isFinite(Number(angka)) ? Number(angka) : 0;
  return "Rp " + nilaiAman.toLocaleString("id-ID");
}

function getNilaiFilterProduk() {
  const keyword = ($("#searchProduk").val() || "").toString().toLowerCase().trim();
  const kategori = ($("#filterKategoriProduk").val() || "").toString();
  return { keyword, kategori };
}

function getProdukList() {
  try {
    const data = localStorage.getItem(STORAGE_KEY_PRODUK);
    if (!data) {
      localStorage.setItem(STORAGE_KEY_PRODUK, JSON.stringify(DATA_PRODUK_AWAL));
      return [...DATA_PRODUK_AWAL];
    }
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed : [...DATA_PRODUK_AWAL];
  } catch (err) {
    console.error("Gagal membaca produk dari LocalStorage:", err);
    return [...DATA_PRODUK_AWAL];
  }
}

function saveProdukList(list) {
  localStorage.setItem(STORAGE_KEY_PRODUK, JSON.stringify(list));
}

function getTransaksiList() {
  try {
    const data = localStorage.getItem(STORAGE_KEY_TRANSAKSI);
    if (!data) {
      localStorage.setItem(STORAGE_KEY_TRANSAKSI, JSON.stringify(DATA_TRANSAKSI_AWAL));
      return [...DATA_TRANSAKSI_AWAL];
    }
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed : [...DATA_TRANSAKSI_AWAL];
  } catch (err) {
    console.error("Gagal membaca transaksi dari LocalStorage:", err);
    return [...DATA_TRANSAKSI_AWAL];
  }
}

function saveTransaksiList(list) {
  localStorage.setItem(STORAGE_KEY_TRANSAKSI, JSON.stringify(list));
}

/* -------------------- 3. HALAMAN DASHBOARD & LAPORAN -------------------- */
function initDashboardPage() {
  renderStatistikDashboard();
  renderLaporanPenjualan();

  const btnReset = document.getElementById("btnResetDemo");
  if (btnReset) {
    btnReset.addEventListener("click", function () {
      const yakin = confirm("Kembalikan data produk dan transaksi ke data awal demo?");
      if (yakin) {
        localStorage.setItem(STORAGE_KEY_PRODUK, JSON.stringify(DATA_PRODUK_AWAL));
        localStorage.setItem(STORAGE_KEY_TRANSAKSI, JSON.stringify(DATA_TRANSAKSI_AWAL));
        renderStatistikDashboard();
        renderLaporanPenjualan();
      }
    });
  }

  // jQuery: Pencarian dan filter riwayat transaksi secara real-time
  $("#searchLaporan, #filterMetode").on("keyup change", function () {
    const keyword = ($("#searchLaporan").val() || "").toString().toLowerCase().trim();
    const metode = ($("#filterMetode").val() || "").toString();
    renderLaporanPenjualan(keyword, metode);
  });
}

function renderStatistikDashboard() {
  const produkList = getProdukList();
  const transaksiList = getTransaksiList();

  let totalStok = 0;
  let stokMenipisList = [];

  // LOOPING & SELECTION: Menghitung total stok dan menyaring barang dengan stok < 5
  produkList.forEach(function (item) {
    const stokAngka = Number(item.stok) || 0;
    totalStok += stokAngka;
    if (stokAngka < 5) {
      stokMenipisList.push(item);
    }
  });

  let totalPendapatan = 0;
  transaksiList.forEach(function (trx) {
    totalPendapatan += Number(trx.total) || 0;
  });

  // DOM MANIPULATION: Memperbarui teks ringkasan pada halaman
  document.getElementById("statTotalProduk").textContent = produkList.length + " Item";
  document.getElementById("statTotalStok").textContent = totalStok + " Unit";
  document.getElementById("statStokMenipis").textContent = stokMenipisList.length + " Produk";
  document.getElementById("statTotalPendapatan").textContent = formatRupiah(totalPendapatan);
  document.getElementById("statJumlahTransaksi").textContent = "Dari " + transaksiList.length + " transaksi tercatat";

  const lowStockContainer = document.getElementById("lowStockContainer");
  lowStockContainer.innerHTML = "";

  if (stokMenipisList.length === 0) {
    lowStockContainer.innerHTML = '<span class="badge-ok">Semua stok perlengkapan olahraga dalam kondisi aman (&ge; 5 unit).</span>';
  } else {
    stokMenipisList.forEach(function (p) {
      const span = document.createElement("span");
      span.className = "badge-warning";
      span.textContent = `${p.nama} (${p.kode}) — Sisa ${p.stok} unit`;
      lowStockContainer.appendChild(span);
    });
  }
}

function renderLaporanPenjualan(keyword = "", metodeFilter = "") {
  const transaksiList = getTransaksiList();
  const tbody = document.getElementById("tabelLaporanBody");
  tbody.innerHTML = "";

  const hasilFilter = transaksiList.filter(function (trx) {
    const cocokKeyword =
      trx.invoice.toLowerCase().includes(keyword) ||
      trx.pembeli.toLowerCase().includes(keyword);
    const cocokMetode = metodeFilter === "" || trx.metode === metodeFilter;
    return cocokKeyword && cocokMetode;
  });

  if (hasilFilter.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">Tidak ada data transaksi yang sesuai.</td></tr>';
    return;
  }

  hasilFilter.forEach(function (trx) {
    const ringkasanBarang = trx.items.map((i) => `${i.nama} (x${i.qty})`).join(", ");
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${trx.invoice}</strong></td>
      <td>${trx.tanggal}</td>
      <td>${trx.pembeli}</td>
      <td>${ringkasanBarang}</td>
      <td>${trx.metode}</td>
      <td><strong>${formatRupiah(trx.total)}</strong></td>
    `;
    tbody.appendChild(tr);
  });
}

/* -------------------- 4. HALAMAN PRODUK & STOK -------------------- */
function initProdukPage() {
  renderTabelProduk();

  const formProduk = document.getElementById("formProduk");
  if (formProduk) {
    formProduk.addEventListener("submit", function (e) {
      e.preventDefault();
      tambahProdukBaru();
    });
  }

  // jQuery: Filter kategori dan pencarian produk real-time
  $("#searchProduk, #filterKategoriProduk").on("keyup change", function () {
    const { keyword, kategori } = getNilaiFilterProduk();
    renderTabelProduk(keyword, kategori);
  });
}

function validasiFormProduk(kode, nama, kategori, harga, stok) {
  let valid = true;

  $(".error-msg").text("");
  $("input, select").removeClass("input-error");

  const produkList = getProdukList();
  const kodeSudahAda = produkList.some((p) => p.kode.toLowerCase() === kode.toLowerCase());

  if (kode.length < 3) {
    $("#errKode").text("Kode SKU wajib diisi minimal 3 karakter.");
    $("#kodeProduk").addClass("input-error");
    valid = false;
  } else if (kodeSudahAda) {
    $("#errKode").text("Kode SKU sudah digunakan produk lain.");
    $("#kodeProduk").addClass("input-error");
    valid = false;
  }

  if (nama.length < 3) {
    $("#errNama").text("Nama perlengkapan wajib diisi minimal 3 karakter.");
    $("#namaProduk").addClass("input-error");
    valid = false;
  }

  if (kategori === "") {
    $("#errKategori").text("Silakan pilih kategori perlengkapan.");
    $("#kategoriProduk").addClass("input-error");
    valid = false;
  }

  if (!Number.isFinite(harga) || harga < 1000) {
    $("#errHarga").text("Harga minimal Rp 1.000.");
    $("#hargaProduk").addClass("input-error");
    valid = false;
  }

  if (!Number.isFinite(stok) || stok < 0) {
    $("#errStok").text("Stok awal tidak boleh kurang dari 0.");
    $("#stokProduk").addClass("input-error");
    valid = false;
  }

  return valid;
}

function tambahProdukBaru() {
  const kode = document.getElementById("kodeProduk").value.trim().toUpperCase();
  const nama = document.getElementById("namaProduk").value.trim();
  const kategori = document.getElementById("kategoriProduk").value;
  const harga = parseInt(document.getElementById("hargaProduk").value, 10);
  const stok = parseInt(document.getElementById("stokProduk").value, 10);

  if (!validasiFormProduk(kode, nama, kategori, harga, stok)) {
    return;
  }

  const produkList = getProdukList();
  const produkBaru = {
    id: "P" + Date.now(),
    kode: kode,
    nama: nama,
    kategori: kategori,
    harga: harga,
    stok: stok
  };

  produkList.unshift(produkBaru);
  saveProdukList(produkList);

  document.getElementById("formProduk").reset();
  const { keyword, kategori: katFilter } = getNilaiFilterProduk();
  renderTabelProduk(keyword, katFilter);
  alert("Produk perlengkapan olahraga berhasil ditambahkan!");
}

function renderTabelProduk(keyword = "", kategoriFilter = "") {
  const produkList = getProdukList();
  const tbody = document.getElementById("tabelProdukBody");
  tbody.innerHTML = "";

  const filtered = produkList.filter(function (p) {
    const cocokKata = p.nama.toLowerCase().includes(keyword) || p.kode.toLowerCase().includes(keyword);
    const cocokKat = kategoriFilter === "" || p.kategori === kategoriFilter;
    return cocokKata && cocokKat;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">Produk tidak ditemukan.</td></tr>';
    return;
  }

  filtered.forEach(function (p) {
    let badgeClass = "stok-aman";
    if (p.stok === 0) {
      badgeClass = "stok-habis";
    } else if (p.stok < 5) {
      badgeClass = "stok-tipis";
    }

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${p.kode}</strong></td>
      <td>${p.nama}</td>
      <td>${p.kategori}</td>
      <td>${formatRupiah(p.harga)}</td>
      <td><span class="stok-pill ${badgeClass}">${p.stok} unit</span></td>
      <td>
        <div class="aksi-group">
          <button type="button" class="btn btn-outline btn-sm" onclick="ubahStok('${p.id}', 1)" title="Tambah 1 Stok">+1</button>
          <button type="button" class="btn btn-outline btn-sm" onclick="ubahStok('${p.id}', -1)" title="Kurangi 1 Stok">-1</button>
          <button type="button" class="btn btn-danger btn-sm" onclick="hapusProduk('${p.id}')">Hapus</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function ubahStok(idProduk, delta) {
  const produkList = getProdukList();
  const index = produkList.findIndex((p) => p.id === idProduk);
  if (index !== -1) {
    const stokBaru = produkList[index].stok + delta;
    if (stokBaru < 0) {
      alert("Stok tidak boleh kurang dari 0!");
      return;
    }
    produkList[index].stok = stokBaru;
    saveProdukList(produkList);
    const { keyword, kategori } = getNilaiFilterProduk();
    renderTabelProduk(keyword, kategori);
  }
}

function hapusProduk(idProduk) {
  if (!confirm("Yakin ingin menghapus produk ini dari katalog?")) return;
  const produkList = getProdukList().filter((p) => p.id !== idProduk);
  saveProdukList(produkList);
  const { keyword, kategori } = getNilaiFilterProduk();
  renderTabelProduk(keyword, kategori);
}

/* -------------------- 5. HALAMAN TRANSAKSI KASIR -------------------- */
function initTransaksiPage() {
  muatDropdownProduk();
  renderKeranjang();

  const selectProduk = document.getElementById("pilihProduk");
  if (selectProduk) {
    selectProduk.addEventListener("change", updatePreviewProduk);
  }

  const formTambah = document.getElementById("formTambahKeranjang");
  if (formTambah) {
    formTambah.addEventListener("submit", function (e) {
      e.preventDefault();
      tambahKeKeranjang();
    });
  }

  const btnKosongkan = document.getElementById("btnKosongkanKeranjang");
  if (btnKosongkan) {
    btnKosongkan.addEventListener("click", function () {
      keranjangBelanja = [];
      renderKeranjang();
    });
  }

  const inputBayar = document.getElementById("uangBayar");
  if (inputBayar) {
    inputBayar.addEventListener("input", hitungKembalian);
  }

  const formCheckout = document.getElementById("formCheckout");
  if (formCheckout) {
    formCheckout.addEventListener("submit", function (e) {
      e.preventDefault();
      prosesCheckout();
    });
  }

  // jQuery: Menutup modal struk dengan animasi fadeOut
  $("#btnTutupStruk").on("click", function () {
    $("#modalStruk").fadeOut(200);
  });
}

function muatDropdownProduk() {
  const produkList = getProdukList();
  const select = document.getElementById("pilihProduk");
  select.innerHTML = '<option value="">-- Pilih Produk --</option>';

  produkList.forEach(function (p) {
    const opt = document.createElement("option");
    opt.value = p.id;
    opt.textContent = `${p.kode} - ${p.nama} (Stok: ${p.stok})`;
    if (p.stok <= 0) {
      opt.disabled = true;
      opt.textContent += " [HABIS]";
    }
    select.appendChild(opt);
  });
}

function updatePreviewProduk() {
  const id = document.getElementById("pilihProduk").value;
  const previewBox = document.getElementById("previewProdukBox");

  if (!id) {
    previewBox.innerHTML = "<p>Silakan pilih produk untuk melihat harga dan sisa stok.</p>";
    return;
  }

  const produk = getProdukList().find((p) => p.id === id);
  if (produk) {
    previewBox.innerHTML = `
      <strong>${produk.nama}</strong> (${produk.kategori})<br>
      Harga Satuan: <strong>${formatRupiah(produk.harga)}</strong> | Sisa Stok: <strong>${produk.stok} unit</strong>
    `;
  }
}

function tambahKeKeranjang() {
  $("#errPilihProduk, #errJumlahBeli").text("");

  const idProduk = document.getElementById("pilihProduk").value;
  const qty = parseInt(document.getElementById("jumlahBeli").value, 10);

  if (!idProduk) {
    $("#errPilihProduk").text("Pilih produk olahraga terlebih dahulu.");
    return;
  }

  const produk = getProdukList().find((p) => p.id === idProduk);
  if (!produk) return;

  if (!Number.isFinite(qty) || qty < 1) {
    $("#errJumlahBeli").text("Jumlah beli minimal 1 unit.");
    return;
  }

  const itemDiKeranjang = keranjangBelanja.find((item) => item.id === idProduk);
  const totalQtyAkanDibeli = (itemDiKeranjang ? itemDiKeranjang.qty : 0) + qty;

  if (totalQtyAkanDibeli > produk.stok) {
    $("#errJumlahBeli").text(`Stok tidak mencukupi! Maksimal tersedia ${produk.stok} unit.`);
    return;
  }

  if (itemDiKeranjang) {
    itemDiKeranjang.qty += qty;
    itemDiKeranjang.subtotal = itemDiKeranjang.qty * itemDiKeranjang.harga;
  } else {
    keranjangBelanja.push({
      id: produk.id,
      kode: produk.kode,
      nama: produk.nama,
      harga: produk.harga,
      qty: qty,
      subtotal: produk.harga * qty
    });
  }

  document.getElementById("jumlahBeli").value = 1;
  renderKeranjang();
}

function renderKeranjang() {
  const tbody = document.getElementById("tabelKeranjangBody");
  tbody.innerHTML = "";

  if (keranjangBelanja.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Keranjang masih kosong.</td></tr>';
    document.getElementById("grandTotalText").textContent = "Rp 0";
    hitungKembalian();
    return;
  }

  let total = 0;
  keranjangBelanja.forEach(function (item, index) {
    total += item.subtotal;
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${item.nama}</td>
      <td>${formatRupiah(item.harga)}</td>
      <td>${item.qty}</td>
      <td><strong>${formatRupiah(item.subtotal)}</strong></td>
      <td><button type="button" class="btn btn-danger btn-sm" onclick="hapusItemKeranjang(${index})">X</button></td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById("grandTotalText").textContent = formatRupiah(total);
  hitungKembalian();
}

function hapusItemKeranjang(index) {
  keranjangBelanja.splice(index, 1);
  renderKeranjang();
}

function hitungTotalKeranjang() {
  return keranjangBelanja.reduce((acc, item) => acc + item.subtotal, 0);
}

function hitungKembalian() {
  const total = hitungTotalKeranjang();
  const bayar = parseInt(document.getElementById("uangBayar").value, 10);
  const elKembalian = document.getElementById("kembalianText");

  if (!Number.isFinite(bayar) || bayar === 0) {
    elKembalian.textContent = "Rp 0";
    elKembalian.style.color = "var(--success)";
    return;
  }

  if (bayar < 0) {
    elKembalian.textContent = "Nominal tidak valid";
    elKembalian.style.color = "var(--danger)";
    return;
  }

  const selisih = bayar - total;
  if (selisih < 0) {
    elKembalian.textContent = "Kurang " + formatRupiah(Math.abs(selisih));
    elKembalian.style.color = "var(--danger)";
  } else {
    elKembalian.textContent = formatRupiah(selisih);
    elKembalian.style.color = "var(--success)";
  }
}

function prosesCheckout() {
  $("#errNamaPembeli, #errUangBayar").text("");

  if (keranjangBelanja.length === 0) {
    alert("Keranjang belanja masih kosong! Tambahkan produk terlebih dahulu.");
    return;
  }

  const namaPembeli = document.getElementById("namaPembeli").value.trim();
  const metodeBayar = document.getElementById("metodeBayar").value;
  const uangBayar = parseInt(document.getElementById("uangBayar").value, 10);
  const totalBelanja = hitungTotalKeranjang();

  let valid = true;
  if (namaPembeli.length < 2) {
    $("#errNamaPembeli").text("Nama pelanggan wajib diisi minimal 2 karakter.");
    valid = false;
  }

  if (!Number.isFinite(uangBayar) || uangBayar < totalBelanja) {
    $("#errUangBayar").text("Nominal bayar harus diisi dan tidak boleh kurang dari total belanja.");
    valid = false;
  }

  if (!valid) return;

  // Potong stok produk di LocalStorage sesuai jumlah yang dibeli
  const produkList = getProdukList();
  keranjangBelanja.forEach(function (itemBeli) {
    const idx = produkList.findIndex((p) => p.id === itemBeli.id);
    if (idx !== -1) {
      produkList[idx].stok = Math.max(0, Number(produkList[idx].stok) - itemBeli.qty);
    }
  });
  saveProdukList(produkList);

  // Simpan transaksi baru ke LocalStorage
  const now = new Date();
  const tanggalStr = now.toLocaleDateString("id-ID") + " " + now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  const invoiceNo =
    "INV-" +
    now.getFullYear() +
    String(now.getMonth() + 1).padStart(2, "0") +
    String(now.getDate()).padStart(2, "0") +
    "-" +
    Math.floor(100 + Math.random() * 900);
  const kembalian = uangBayar - totalBelanja;

  const transaksiBaru = {
    invoice: invoiceNo,
    tanggal: tanggalStr,
    pembeli: namaPembeli,
    metode: metodeBayar,
    items: [...keranjangBelanja],
    total: totalBelanja,
    bayar: uangBayar,
    kembalian: kembalian
  };

  const transaksiList = getTransaksiList();
  transaksiList.unshift(transaksiBaru);
  saveTransaksiList(transaksiList);

  // Tampilkan modal struk menggunakan jQuery
  const daftarItemHtml = transaksiBaru.items
    .map((i) => `<li>${i.nama} (${i.qty}x) — ${formatRupiah(i.subtotal)}</li>`)
    .join("");

  $("#isiStruk").html(`
    <div class="struk-detail">
      <p><strong>No. Invoice:</strong> ${transaksiBaru.invoice}</p>
      <p><strong>Tanggal:</strong> ${transaksiBaru.tanggal}</p>
      <p><strong>Pembeli:</strong> ${transaksiBaru.pembeli} (${transaksiBaru.metode})</p>
      <hr style="margin: 0.5rem 0; border: 0; border-top: 1px solid #cbd5e1;">
      <ul style="padding-left: 1.2rem; margin-bottom: 0.5rem;">${daftarItemHtml}</ul>
      <p><strong>Total:</strong> ${formatRupiah(transaksiBaru.total)}</p>
      <p><strong>Bayar:</strong> ${formatRupiah(transaksiBaru.bayar)}</p>
      <p><strong>Kembalian:</strong> ${formatRupiah(transaksiBaru.kembalian)}</p>
    </div>
  `);
  $("#modalStruk").css("display", "flex").hide().fadeIn(200);

  keranjangBelanja = [];
  document.getElementById("formCheckout").reset();
  renderKeranjang();
  muatDropdownProduk();
  updatePreviewProduk();
}

/* -------------------- 6. INISIALISASI HALAMAN -------------------- */
document.addEventListener("DOMContentLoaded", function () {
  const currentPage = document.body.getAttribute("data-page");

  if (currentPage === "dashboard") {
    initDashboardPage();
  } else if (currentPage === "produk") {
    initProdukPage();
  } else if (currentPage === "transaksi") {
    initTransaksiPage();
  }
});