/**
 * BACKEND WEBSITE DESA KOLISIA B (Google Apps Script + Google Sheets)
 * Tempel menggantikan seluruh isi Code.gs lama > Simpan > jalankan "setupDatabase" (izinkan akses Drive) >
 * Deploy > Manage deployments > Edit > Version: New version > Deploy.
 * Password admin: Project Settings > Script Properties > ADMIN_PASS.
 * Pastikan deployment: Execute as = Me, Who has access = Anyone (agar HP & semua pengunjung bisa membuka).
 */
const SHEET_ID = "";            // kosongkan jika script dibuat dari dalam Google Sheets
const TZ = "Asia/Makassar";
const FOLDER = "Website Desa Kolisia B - Upload";

const SCHEMA = {
  Surat:        ["ID", "Waktu", "Nama", "NIK", "Jenis", "Keperluan", "Telepon", "Status", "Umur", "Pekerjaan", "Status Perkawinan", "Agama", "Arsip"],
  Laporan:      ["ID", "Waktu", "Nama", "Kategori", "Isi", "Lokasi", "Status", "Arsip"],
  Pesanan:      ["ID", "Waktu", "Produk", "Jumlah", "Nama", "Telepon", "Alamat", "Catatan", "Total", "Status", "Arsip"],
  Berita:       ["Tanggal", "Judul", "Isi", "Kategori", "Foto"],
  Video:        ["Judul", "Link", "Tanggal"],
  Dokumentasi:  ["Waktu", "Nama", "Judul", "Kategori", "Tanggal", "Keterangan", "Foto", "Status"],
  Wisata:       ["Nama", "Deskripsi", "Lokasi", "Foto", "Tiket"],
  Bumdes:       ["Nama", "Jenis", "Harga", "Deskripsi", "Kontak", "Foto"],
  Perangkat:    ["Nama", "Jabatan", "Telepon", "Email", "Foto", "Biodata"],
  Testimoni:    ["Nama", "Asal", "Rating", "Isi", "Status"],
  Statistik:    ["Grafik", "Jenis", "Label", "Nilai"],
  Transparansi: ["Tahun", "Kategori", "Uraian", "Anggaran", "Realisasi"],
  Pengaturan:   ["Kunci", "Nilai"]
};
const SHOWN_ONLY = ["Testimoni", "Dokumentasi"];                       // publik hanya melihat Status = Tampil
const PUBLIC_READ = ["Berita", "Video", "Wisata", "Bumdes", "Perangkat", "Statistik", "Transparansi", "Pengaturan", ...SHOWN_ONLY];
const PUBLIC_WRITE = { Surat: "SRT", Laporan: "LPR", Pesanan: "PSN", Testimoni: "", Dokumentasi: "" };
const TEXT_COLS = ["NIK", "Telepon", "Kontak"];

// ---------- utilitas ----------
const ss_ = () => SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
const out_ = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
function sheet_(name) {
  const ss = ss_(); let s = ss.getSheetByName(name);
  if (!s) { s = ss.insertSheet(name); s.appendRow(SCHEMA[name]); s.setFrozenRows(1); s.getRange(1, 1, 1, SCHEMA[name].length).setFontWeight("bold").setBackground("#2a7a3b").setFontColor("#fff"); }
  // migrasi otomatis: kolom baru ditambahkan di kanan tanpa menyentuh data lama
  const have = s.getRange(1, 1, 1, Math.max(1, s.getLastColumn())).getValues()[0].map(String);
  SCHEMA[name].filter(c => !have.includes(c)).forEach(c => { s.getRange(1, s.getLastColumn() + 1).setValue(c).setFontWeight("bold"); });
  return s;
}
function head_(s) { return s.getRange(1, 1, 1, s.getLastColumn()).getValues()[0].map(String); }
function rows_(name, full) {
  const s = sheet_(name), v = s.getDataRange().getValues(), h = v.shift().map(String);
  return v.map((r, i) => { const o = { _row: i + 2 }; h.forEach((k, j) => o[k] = r[j] instanceof Date ? Utilities.formatDate(r[j], TZ, full ? "yyyy-MM-dd HH:mm:ss" : "yyyy-MM-dd") : r[j]); return o; })
    .filter(o => h.some(k => o[k] !== ""));
}
function clean_(v) { v = String(v == null ? "" : v).trim().slice(0, 2000); return /^[=+\-@]/.test(v) ? " " + v : v; } // cegah injeksi rumus
function newId_(p) { return p + "-" + Utilities.formatDate(new Date(), TZ, "yyMMdd") + "-" + Math.floor(1000 + Math.random() * 9000); }

function setupDatabase() {
  Object.keys(SCHEMA).forEach(n => { const s = sheet_(n); head_(s).forEach((c, i) => { if (TEXT_COLS.includes(c)) s.getRange(2, i + 1, s.getMaxRows() - 1, 1).setNumberFormat("@"); }); });
  folder_(); return "Database siap";
}
function onOpen() { try { SpreadsheetApp.getUi().createMenu("Desa Kolisia B").addItem("Siapkan database", "setupDatabase").addToUi(); } catch (e) {} }

// ---------- unggah file ke Google Drive ----------
function folder_() { const it = DriveApp.getFoldersByName(FOLDER); return it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER); }
function save_(name, mime, b64) {
  const f = folder_().createFile(Utilities.newBlob(Utilities.base64Decode(b64), mime, Date.now() + "_" + String(name).replace(/[^\w.\-]/g, "_")));
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); return f.getId();
}

// ---------- GET (publik) ----------
function doGet(e) {
  const p = (e && e.parameter) || {};
  try {
    // Dibuka tanpa parameter (mis. dites di browser / HP): tampilkan tanda server aktif, bukan error
    if (!p.action || p.action === "ping") return out_({ ok: true, pesan: "Server Website Desa Kolisia B aktif", waktu: Utilities.formatDate(new Date(), TZ, "yyyy-MM-dd HH:mm:ss") });
    if (p.action === "setup") { setupDatabase(); return out_({ ok: true }); }
    if (p.action === "list" && PUBLIC_READ.includes(p.sheet)) {
      let d = rows_(p.sheet); if (SHOWN_ONLY.includes(p.sheet)) d = d.filter(x => x.Status === "Tampil");
      d.forEach(x => delete x._row); return out_({ ok: true, data: d });
    }
    if (p.action === "status" && ["Surat", "Laporan", "Pesanan"].includes(p.sheet)) {
      const kode = String(p.id || "").trim().toUpperCase();
      const r = rows_(p.sheet).find(x => String(x.ID).trim().toUpperCase() === kode);
      return out_({ ok: !!r, data: r ? { ID: r.ID, Status: r.Status } : null }); // hanya kode & status
    }
    return out_({ ok: false, error: "Aksi tidak dikenal" });
  } catch (err) { return out_({ ok: false, error: String(err) }); }
}

// ---------- POST ----------
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const b = JSON.parse(e.postData.contents), cache = CacheService.getScriptCache();

    if (b.action === "admin_login") {
      const pass = PropertiesService.getScriptProperties().getProperty("ADMIN_PASS");
      if (!pass) return out_({ ok: false, error: "ADMIN_PASS belum diisi di Script Properties" });
      if (String(b.password) !== pass) return out_({ ok: false, error: "Password salah" });
      const t = Utilities.getUuid(); cache.put("t_" + t, "1", 21600); return out_({ ok: true, token: t });
    }
    // warga mengunggah foto dokumentasi (hanya gambar, kecil)
    if (b.action === "upload_foto") {
      if (!/^image\/(jpeg|png|webp)$/.test(b.mime || "") || String(b.data || "").length > 3500000) return out_({ ok: false, error: "Foto harus JPG/PNG/WebP dan maksimal ±2 MB" });
      return out_({ ok: true, url: "https://drive.google.com/thumbnail?id=" + save_(b.name, b.mime, b.data) + "&sz=w1600" });
    }
    if (String(b.action || "").indexOf("admin_") === 0) {
      if (!b.token || !cache.get("t_" + b.token)) return out_({ ok: false, auth: false, error: "Sesi habis" });
      if (b.action === "admin_upload") {
        const id = save_(b.name, b.mime, b.data);
        return out_({ ok: true, url: /^video\//.test(b.mime) ? "https://drive.google.com/file/d/" + id + "/view" : "https://drive.google.com/thumbnail?id=" + id + "&sz=w1600" });
      }
      if (!SCHEMA[b.sheet]) return out_({ ok: false, error: "Sheet tidak dikenal" });
      const s = sheet_(b.sheet), h = head_(s);
      if (b.action === "admin_list") return out_({ ok: true, head: h, data: rows_(b.sheet, true) });
      if (b.action === "admin_delete") { s.deleteRow(+b.row); return out_({ ok: true }); }
      if (b.action === "admin_save") {
        const d = b.data || {}, row = +b.row || 0;
        if (!row) {
          const v = h.map(k => d[k] !== undefined && d[k] !== "" ? clean_(d[k]) : "");
          const pre = PUBLIC_WRITE[b.sheet]; if (pre && h.includes("ID") && !v[h.indexOf("ID")]) v[h.indexOf("ID")] = newId_(pre);
          if (h.includes("Waktu") && !v[h.indexOf("Waktu")]) v[h.indexOf("Waktu")] = new Date();
          s.appendRow(v);
        } else {
          h.forEach((k, j) => { if (d[k] !== undefined && k !== "ID" && k !== "Waktu") s.getRange(row, j + 1).setValue(clean_(d[k])); }); // hanya kolom yang dikirim
        }
        return out_({ ok: true });
      }
      return out_({ ok: false, error: "Aksi admin tidak dikenal" });
    }

    // kiriman warga (publik)
    const pre = PUBLIC_WRITE[b.sheet]; if (pre === undefined) return out_({ ok: false, error: "Sheet tidak diizinkan" });
    const d = b.data || {};
    const need = { Surat: ["Nama", "NIK", "Jenis", "Keperluan", "Telepon"], Laporan: ["Nama", "Isi"], Pesanan: ["Produk", "Nama", "Telepon", "Alamat"], Testimoni: ["Nama", "Isi"], Dokumentasi: ["Nama", "Judul", "Foto"] }[b.sheet];
    for (const k of need) if (!clean_(d[k])) return out_({ ok: false, error: "Kolom " + k + " wajib diisi" });
    if (b.sheet === "Surat" && !/^\d{16}$/.test(clean_(d.NIK))) return out_({ ok: false, error: "NIK harus 16 digit" });
    if (b.sheet === "Surat" && /domisili/i.test(d.Jenis) && !(+d.Umur > 0 && clean_(d.Pekerjaan))) return out_({ ok: false, error: "Umur dan pekerjaan wajib diisi untuk surat domisili" });
    if (b.sheet === "Dokumentasi" && !/^https:\/\/drive\.google\.com\/thumbnail\?id=[\w-]+/.test(d.Foto)) return out_({ ok: false, error: "Foto tidak valid" });
    const s = sheet_(b.sheet), h = head_(s), rec = {};
    h.forEach(k => rec[k] = clean_(d[k]));
    const id = pre ? newId_(pre) : ""; if (pre) rec.ID = id;
    rec.Waktu = new Date(); rec.Status = pre ? "Baru" : "Menunggu"; if (h.includes("Arsip")) rec.Arsip = "Tidak";
    s.appendRow(h.map(k => rec[k] === undefined ? "" : rec[k]));
    return out_({ ok: true, id: id });
  } catch (err) { return out_({ ok: false, error: String(err) }); }
  finally { try { lock.releaseLock(); } catch (x) {} }
}
