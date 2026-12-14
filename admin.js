const LS_KEY = "desa_api_url";
const SHEETS = ["Surat", "Laporan", "Pesanan", "Berita", "Video", "Wisata", "Bumdes", "Perangkat", "Testimoni", "Statistik", "Transparansi", "Pengaturan"];
const PRINTABLE = ["Surat", "Laporan", "Pesanan"]; // bisa dicetak (kop logo desa + QR code)
const STATUS = ["Baru", "Diproses", "Selesai", "Ditolak"];
const STATUS_BY = { Testimoni: ["Menunggu", "Tampil", "Sembunyi"], Pesanan: ["Baru", "Diproses", "Dikirim", "Selesai", "Dibatalkan"] };
const META = {
  Surat: ["✉️", "Pengajuan surat dari warga. Ubah kolom Status untuk memperbarui progresnya."],
  Laporan: ["📣", "Laporan dan keluhan warga beserta tindak lanjutnya."],
  Berita: ["📰", "Berita dan pengumuman (boleh disertai gambar) yang tampil di beranda."],
  Video: ["🎬", "Tempel link YouTube untuk menayangkan video terbaru desa."],
  Wisata: ["🏞️", "Daftar tempat wisata. Foto: tulis img/nama.jpg atau link gambar."],
  Testimoni: ["💬", "Ubah Status menjadi Tampil agar testimoni muncul di website."],
  Transparansi: ["📊", "Anggaran dan realisasi dana desa."],
  Bumdes: ["🛒", "Produk BUMDes beserta foto, harga, dan nomor WhatsApp penjual."],
  Perangkat: ["👥", "Kepala desa & perangkat: foto, jabatan, biodata, dan kontak. Tampil di beranda dan bagan desa."],
  Pesanan: ["🧾", "Pesanan produk BUMDes dari pembeli. Ubah Status untuk memperbarui progresnya."],
  Statistik: ["📈", "Data diagram di beranda. Pakai Grafik yang sama untuk menambah titik data ke satu diagram."],
  Pengaturan: ["⚙️", "Logo, angka statistik, nomor WhatsApp desa, serta visi, misi, sejarah, dan bagan desa."]
};
const PH = { Foto: "img/foto.jpg atau link gambar", Link: "https://www.youtube.com/watch?v=…", Tanggal: "2026-12-01", Rating: "1–5", Harga: "35000", Tahun: "2026" };

// Judul kolom cadangan (sama dengan Code.gs) agar formulir tidak pernah memakai kolom sheet lain
const COLS = {
  Surat: ["ID", "Waktu", "Nama", "NIK", "Jenis", "Keperluan", "Telepon", "Status"],
  Laporan: ["ID", "Waktu", "Nama", "Kategori", "Isi", "Lokasi", "Status"],
  Berita: ["Tanggal", "Judul", "Isi", "Kategori", "Foto"],
  Transparansi: ["Tahun", "Kategori", "Uraian", "Anggaran", "Realisasi"],
  Bumdes: ["Nama", "Jenis", "Harga", "Deskripsi", "Kontak", "Foto"],
  Pesanan: ["ID", "Waktu", "Produk", "Jumlah", "Nama", "Telepon", "Alamat", "Catatan", "Total", "Status"],
  Perangkat: ["Nama", "Jabatan", "Telepon", "Email", "Foto", "Biodata"],
  Statistik: ["Grafik", "Jenis", "Label", "Nilai"],
  Video: ["Judul", "Link", "Tanggal"],
  Wisata: ["Nama", "Deskripsi", "Lokasi", "Foto", "Tiket"],
  Testimoni: ["Nama", "Asal", "Rating", "Isi", "Status"],
  Pengaturan: ["Kunci", "Nilai"]
};
const yr = new Date().getFullYear();
const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
// Kolom yang berupa PILIHAN (supaya tidak salah ketik)
const OPT = {
  Berita: { Kategori: ["Pengumuman", "Kegiatan Desa", "Pembangunan", "Kesehatan", "Pendidikan", "Ekonomi", "Sosial Budaya", "Lainnya"] },
  Laporan: { Kategori: ["Infrastruktur", "Keamanan", "Kesehatan", "Lingkungan", "Lainnya"] },
  Surat: { Jenis: ["Surat Keterangan Domisili", "Surat Keterangan Usaha", "Surat Keterangan Tidak Mampu", "Surat Pengantar"] },
  Bumdes: { Jenis: ["Produk", "Jasa", "Wisata"] },
  Transparansi: { Kategori: ["Pendapatan", "Belanja", "Pembiayaan"], Tahun: [yr + 1, yr, yr - 1, yr - 2, yr - 3].map(String) },
  Testimoni: { Asal: ["Warga Kolisia B", "Pengunjung", "Wisatawan"], Rating: ["5", "4", "3", "2", "1"] },
  Perangkat: { Jabatan: ["Kepala Desa", "Sekretaris Desa", "Kepala Urusan Keuangan", "Kepala Urusan Perencanaan", "Kepala Urusan Umum & Tata Usaha", "Kepala Seksi Pemerintahan", "Kepala Seksi Kesejahteraan", "Kepala Seksi Pelayanan", "Kepala Dusun", "Ketua BPD", "Ketua PKK", "Lainnya"] },
  Statistik: { Jenis: ["Batang", "Garis", "Donat"] },
  Pengaturan: { Kunci: ["logo", "penduduk", "kk", "dusun", "bumdes", "wa", "visi", "misi", "sejarah", "bagan"] }
};
// Isian otomatis untuk data baru
const DEF = {
  Berita: { Tanggal: today, Kategori: "Pengumuman" },
  Video: { Tanggal: today },
  Wisata: { Lokasi: "Desa Kolisia B, Kec. Magepanda", Tiket: "Gratis" },
  Testimoni: { Status: "Tampil" },
  Transparansi: { Tahun: String(yr) }
};
// Kolom yang punya tombol unggah dari galeri
const UP = { Wisata: { Foto: "image" }, Video: { Link: "video" }, Pengaturan: { Nilai: "image" }, Berita: { Foto: "image" }, Bumdes: { Foto: "image" }, Perangkat: { Foto: "image" } };
const HINT = {
  Link: "Tempel link YouTube, atau unggah video dari galeri (maks. 20 MB).",
  Foto: "Unggah foto dari galeri, atau tulis path/link gambar.",
  "Pengaturan.Nilai": "logo & bagan: unggah gambar. visi/misi/sejarah: tulis teks (misi: satu poin per baris). wa: nomor WhatsApp desa. lainnya: angka.",
  "Pengaturan.Kunci": "logo, bagan = gambar · visi, misi, sejarah = teks profil desa · wa = nomor WhatsApp desa · penduduk, kk, dusun, bumdes = angka beranda.",
  "Statistik.Grafik": "Judul diagram. Tulis judul yang sama untuk menambah titik data. Beri (%) di judul untuk skala 0–100.",
  "Statistik.Jenis": "Batang = diagram batang · Garis = diagram arus/tren · Donat = diagram lingkaran.",
  "Statistik.Nilai": "Angka saja, tanpa titik/koma/satuan.",
  "Bumdes.Kontak": "Nomor WhatsApp penjual (08xx…). Pembeli diarahkan ke nomor ini setelah memesan.",
  "Bumdes.Foto": "Foto produk — unggah dari galeri.",
  "Berita.Foto": "Gambar berita/pengumuman (opsional) — unggah dari galeri.",
  "Perangkat.Foto": "Pas foto (rasio bebas) — unggah dari galeri.",
  "Perangkat.Telepon": "Nomor HP/WhatsApp (08xx…), ditampilkan sebagai tombol Telepon & WhatsApp.",
  Tanggal: "Terisi otomatis dengan tanggal hari ini."
};

// ===== Tambahan: Dokumentasi, data surat domisili, pengarsipan =====
SHEETS.splice(5, 0, "Dokumentasi");
META.Dokumentasi = ["📷", "Foto kegiatan/perlombaan dari warga. Ubah Status menjadi Tampil agar muncul di website."];
COLS.Surat = ["ID", "Waktu", "Nama", "NIK", "Jenis", "Keperluan", "Telepon", "Status", "Umur", "Pekerjaan", "Status Perkawinan", "Agama", "Arsip"];
COLS.Laporan = [...COLS.Laporan, "Arsip"]; COLS.Pesanan = [...COLS.Pesanan, "Arsip"];
COLS.Dokumentasi = ["Waktu", "Nama", "Judul", "Kategori", "Tanggal", "Keterangan", "Foto", "Status"];
Object.assign(OPT.Surat, { Agama: ["Islam", "Kristen Protestan", "Katolik", "Hindu", "Buddha", "Konghucu", "Lainnya"], "Status Perkawinan": ["Belum Kawin", "Kawin", "Cerai Hidup", "Cerai Mati"], Arsip: ["Tidak", "Ya"] });
OPT.Laporan.Arsip = ["Tidak", "Ya"]; OPT.Pesanan = { Arsip: ["Tidak", "Ya"] };
OPT.Dokumentasi = { Kategori: ["Kegiatan Desa", "Perlombaan", "Gotong Royong", "Budaya & Adat", "Lainnya"] };
OPT.Statistik.Jenis = ["Batang", "Kolom", "Garis", "Area", "Kombinasi", "Donat"];
HINT["Statistik.Jenis"] = "Batang = batang mendatar · Kolom = batang tegak · Garis/Area = tren · Kombinasi = kolom + garis · Donat = lingkaran.";
STATUS_BY.Dokumentasi = ["Menunggu", "Tampil", "Sembunyi"];
UP.Dokumentasi = { Foto: "image" }; DEF.Dokumentasi = { Tanggal: today, Status: "Tampil" };
const ARS = ["Surat", "Laporan", "Pesanan"];
const isArc = r => String(r.Arsip || "") === "Ya";
const inView = r => { if (!ARS.includes(sheet)) return true; const v = $("#admView").value; return v === "semua" || (v === "arsip") === isArc(r); };

const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// Atribut [hidden] saja bisa dikalahkan CSS, jadi style.display ikut diatur.
const vis = (el, on) => { el.hidden = !on; el.style.display = on ? "" : "none"; };
const say = (sel, t, ok) => { const m = $(sel); m.textContent = t; m.className = "msg " + (ok ? "ok" : "err"); };
let tt; function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => el.classList.remove("show"), 2200); }

let token = sessionStorage.getItem("adm_token") || "";
let sheet = SHEETS[0], head = [], headSheet = "", rows = [], editRow = 0, busyUp = 0;

// ===== Panggilan ke Apps Script =====
async function call(body) {
  const url = (localStorage.getItem(LS_KEY) || window.API_DEFAULT || "").trim();
  if (!url) throw new Error("URL Web App belum diisi");
  let j;
  try {
    const r = await fetch(url, { method: "POST", body: JSON.stringify({ ...body, token }) });
    j = await r.json();
  } catch {
    throw new Error("Tidak bisa terhubung ke server. Pastikan URL berakhiran /exec dan deployment diatur Who has access: Anyone");
  }
  if (j.auth === false) logout(true);
  if (!j.ok) throw new Error(j.error || "Gagal");
  return j;
}

// ===== Login / logout =====
function show() {
  const on = !!token;
  vis($("#login"), !on); vis($("#panel"), on); vis($("#btnOut"), on);
  document.body.classList.toggle("in-panel", on);
  if (on) { tabs(); load(); }
}
function logout(expired) {
  token = ""; sessionStorage.removeItem("adm_token"); show();
  if (expired) say("#msgIn", "Sesi habis, silakan login lagi.", false);
}
$("#apiUrl").value = localStorage.getItem(LS_KEY) || window.API_DEFAULT || "";
$("#apiBox").open = !$("#apiUrl").value;
$("#pwEye").onclick = () => {
  const p = $("#pass"), s = p.type === "password";
  p.type = s ? "text" : "password"; $("#pwEye").textContent = s ? "🙈" : "👁";
};
$("#btnIn").onclick = async () => {
  const url = $("#apiUrl").value.trim(), btn = $("#btnIn");
  if (!/^https:\/\/script\.google\.com\/.+\/exec$/.test(url)) { $("#apiBox").open = true; return say("#msgIn", "URL Web App harus berawalan https://script.google.com/ dan berakhiran /exec", false); }
  if (!$("#pass").value) return say("#msgIn", "Isi password dulu.", false);
  localStorage.setItem(LS_KEY, url);
  btn.disabled = true; say("#msgIn", "Memeriksa…", true);
  try {
    const j = await call({ action: "admin_login", password: $("#pass").value });
    if (!j.token) throw new Error("Backend belum diperbarui");
    token = j.token; sessionStorage.setItem("adm_token", token);
    $("#pass").value = ""; say("#msgIn", "", true); show();
  } catch (e) {
    const known = /Password salah|ADMIN_PASS|Tidak bisa terhubung/.test(e.message);
    say("#msgIn", e.message + (known ? "" : ". Pastikan Code.gs terbaru sudah di-deploy sebagai New version."), false);
  }
  btn.disabled = false;
};
// Enter = Masuk. addEventListener (bukan onkeydown yang mengembalikan false, karena itu membatalkan semua ketikan).
$("#pass").addEventListener("keydown", e => { if (e.key === "Enter") $("#btnIn").click(); });
$("#btnOut").onclick = () => logout();

// ===== Menu samping & tabel =====
function tabs() {
  $("#admTabs").innerHTML = SHEETS.map(s =>
    `<button data-s="${s}" class="${s === sheet ? "on" : ""}"><span class="ic">${META[s][0]}</span>${s}${s === sheet && rows.length ? `<em class="badge">${rows.length}</em>` : ""}</button>`).join("");
  vis($("#admView"), ARS.includes(sheet)); $("#admTitle").textContent = sheet; $("#admDesc").textContent = META[sheet][1];
}
$("#admTabs").onclick = e => {
  const b = e.target.closest("button[data-s]"); if (!b) return;
  sheet = b.dataset.s; rows = []; head = []; headSheet = ""; $("#admSearch").value = ""; $("#admView").value = "aktif"; tabs(); load();
};
$("#admSearch").addEventListener("input", () => draw());
$("#admView").addEventListener("change", () => draw());

async function load() {
  $("#admTbl").innerHTML = `<tbody><tr><td><div class="empty"><b>⏳</b>Memuat data…</div></td></tr></tbody>`;
  try {
    const j = await call({ action: "admin_list", sheet });
    head = j.head; headSheet = sheet; rows = j.data; tabs(); draw(); say("#msgAdm", "", true);
  } catch (e) { $("#admTbl").innerHTML = ""; say("#msgAdm", e.message, false); }
}

function cell(h, v) {
  if (h === "Status" && v) return `<span class="pill p-${esc(String(v).toLowerCase().replace(/[^a-z]/g, ""))}">${esc(v)}</span>`;
  if (h === "Foto" && v) return `<img class="thumb" loading="lazy" src="${esc(v)}" alt="">`;
  return esc(v);
}
function draw() {
  const q = $("#admSearch").value.trim().toLowerCase();
  const list = rows.map((r, i) => ({ r, i })).filter(({ r }) => inView(r) && (!q || head.some(h => String(r[h]).toLowerCase().includes(q))));
  $("#admTbl").innerHTML =
    `<thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join("")}<th>Aksi</th></tr></thead><tbody>` +
    (list.map(({ r, i }, n) => `<tr style="--i:${Math.min(n, 14)}">` +
      head.map(h => `<td title="${esc(r[h])}">${cell(h, r[h])}</td>`).join("") +
      `<td class="act">${PRINTABLE.includes(sheet) && r.Status !== "Ditolak" && r.Status !== "Dibatalkan" ? `<button class="ibtn" data-p="${i}" title="Cetak" aria-label="Cetak">🖨</button> ` : ""}${ARS.includes(sheet) ? `<button class="ibtn" data-a="${i}" title="${isArc(r) ? "Pulihkan dari arsip" : "Arsipkan"}" aria-label="Arsip">${isArc(r) ? "📂" : "📦"}</button> ` : ""}<button class="ibtn" data-e="${i}" title="Ubah" aria-label="Ubah">✎</button> <button class="ibtn del" data-d="${i}" title="Hapus" aria-label="Hapus">🗑</button></td></tr>`).join("")
      || `<tr><td colspan="${head.length + 1}"><div class="empty"><b>${META[sheet][0]}</b>${q ? "Tidak ada data yang cocok." : "Belum ada data. Klik “+ Tambah data” untuk memulai."}</div></td></tr>`) +
    "</tbody>";
}
$("#admTbl").onclick = async e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.p !== undefined) return cetakDokumen(sheet, rows[b.dataset.p]);
  if (b.dataset.a !== undefined) {
    const r = rows[b.dataset.a];
    try { await call({ action: "admin_save", sheet, row: r._row, data: { Arsip: isArc(r) ? "Tidak" : "Ya" } }); toast(isArc(r) ? "Dipulihkan dari arsip" : "Diarsipkan 📦"); load(); }
    catch (err) { say("#msgAdm", err.message, false); }
    return;
  }
  if (b.dataset.e !== undefined) return edit(rows[b.dataset.e]);
  if (b.dataset.d !== undefined && confirm("Hapus data ini?")) {
    try { await call({ action: "admin_delete", sheet, row: rows[b.dataset.d]._row }); toast("Data dihapus"); load(); }
    catch (err) { say("#msgAdm", err.message, false); }
  }
};
$("#btnAdd").onclick = () => edit(null);

// ===== Form tambah / ubah =====
function edit(r) {
  editRow = r ? r._row : 0;
  const cols = headSheet === sheet && head.length ? head : COLS[sheet]; // tidak pernah memakai kolom milik sheet lain
  $("#dlgTitle").textContent = (r ? "Ubah " : "Tambah ") + sheet;
  $("#dlgFields").innerHTML = cols.map(h => {
    const ht = HINT[sheet + "." + h] || HINT[h], n = esc(h), ph = esc(PH[h] || ""), hint = ht ? `<small class="hint">${esc(ht)}</small>` : "";
    let v = r ? r[h] : (DEF[sheet] || {})[h];
    if (typeof v === "function") v = v();
    v = String(v ?? "");
    const opts = h === "Status" ? (STATUS_BY[sheet] || STATUS) : (OPT[sheet] || {})[h];
    if (opts) {
      const o = [...new Set([...opts, v].filter(Boolean).map(String))];
      return `<label>${n}${hint}<select name="${n}">${o.map(x => `<option${x === v ? " selected" : ""}>${esc(x)}</option>`).join("")}</select></label>`;
    }
    if (/^(Isi|Deskripsi|Keperluan|Biodata|Alamat|Catatan)$/.test(h)) return `<label class="wide">${n}<textarea name="${n}" rows="4" placeholder="${ph}">${esc(v)}</textarea></label>`;
    const up = (UP[sheet] || {})[h];
    if (up) return `<label class="wide">${n}${hint}<span class="upl">${sheet === "Pengaturan" ? `<textarea name="${n}" rows="4" placeholder="${ph}">${esc(v)}</textarea>` : `<input name="${n}" value="${esc(v)}" placeholder="${ph}">`}<button type="button" class="btn ghost sm" data-up="${up}" data-for="${n}">${up === "video" ? "🎬 Unggah video" : "📷 Unggah foto"}</button></span><span class="upst" data-st="${n}"></span><span class="upprev" data-pv="${n}"></span></label>`;
    const date = h === "Tanggal" && (!v || /^\d{4}-\d{2}-\d{2}$/.test(v));
    const ro = r && /^(ID|Waktu|Timestamp)$/i.test(h) ? " readonly" : "";
    const wide = /^(Judul|Link|Foto|Uraian)$/.test(h) ? ' class="wide"' : "";
    return `<label${wide}>${n}${hint}<input${date ? ' type="date"' : ""} name="${n}" value="${esc(v)}" placeholder="${ph}"${ro}></label>`;
  }).join("");
  if (r) Object.entries(UP[sheet] || {}).forEach(([h, k]) => preview(h, r[h], k));
  $("#dlg").showModal();
}
$("#dlgForm").onsubmit = async e => {
  e.preventDefault();
  if (busyUp) return toast("Tunggu unggahan selesai dulu");
  try {
    await call({ action: "admin_save", sheet, row: editRow, data: Object.fromEntries(new FormData(e.target)) });
    $("#dlg").close(); toast("Tersimpan ✓"); load();
  } catch (err) { say("#msgAdm", err.message, false); $("#dlg").close(); }
};
$("#dlgCancel").onclick = () => $("#dlg").close();
$("#dlgX").onclick = () => $("#dlg").close();
$("#dlg").addEventListener("click", e => { if (e.target === $("#dlg")) $("#dlg").close(); }); // klik latar = tutup

// ===== Unggah foto / video dari galeri (hanya admin: wajib token login) =====
function preview(name, url, kind) {
  const box = document.querySelector(`[data-pv="${name}"]`); if (!box) return;
  if (!/^(https?:\/\/|img\/)/.test(url || "")) { box.innerHTML = ""; return; }
  box.innerHTML = kind === "video" ? `<span class="pill p-selesai">🎬 Video siap</span>` : `<img class="thumb big" src="${esc(url)}" alt="Pratinjau">`;
}
function compress(file, max) {
  return new Promise((ok, bad) => {
    const img = new Image(), u = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
      c.toBlob(b => b ? ok(b) : bad(new Error("Gagal memproses foto")), file.type === "image/png" ? "image/png" : "image/jpeg", .85); // PNG tetap PNG (logo transparan)
    };
    img.onerror = () => { URL.revokeObjectURL(u); bad(new Error("Format foto tidak didukung. Gunakan JPG, PNG, atau WebP.")); };
    img.src = u;
  });
}
const b64 = blob => new Promise((ok, bad) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1]); r.onerror = () => bad(new Error("Gagal membaca file")); r.readAsDataURL(blob); });

let upBtn = null;
$("#dlgFields").addEventListener("click", e => {
  const b = e.target.closest("button[data-up]"); if (!b) return;
  upBtn = b; const f = $("#fileIn"); f.value = ""; f.accept = b.dataset.up === "video" ? "video/*" : "image/*"; f.click();
});
$("#fileIn").addEventListener("change", async () => {
  const file = $("#fileIn").files[0], btn = upBtn; if (!file || !btn) return;
  const kind = btn.dataset.up, name = btn.dataset.for;
  const st = document.querySelector(`[data-st="${name}"]`), input = document.querySelector(`#dlgFields [name="${name}"]`);
  busyUp++; btn.disabled = true; st.textContent = "Menyiapkan file…";
  try {
    let blob = file, mime = file.type;
    if (kind === "image") {
      if (!/^image\//.test(mime)) throw new Error("Pilih file gambar (JPG, PNG, atau WebP)");
      const kunci = (document.querySelector('#dlgFields [name="Kunci"]') || {}).value; blob = await compress(file, sheet === "Pengaturan" ? (kunci === "logo" ? 512 : 1600) : sheet === "Perangkat" ? 800 : 1600); mime = blob.type;
    } else {
      if (!/^video\//.test(mime)) throw new Error("Pilih file video (MP4, WebM, atau MOV)");
      if (file.size > 20 * 1024 * 1024) throw new Error("Video maksimal 20 MB. Untuk video lebih besar, unggah ke YouTube lalu tempel linknya");
    }
    st.textContent = "Mengunggah… jangan tutup jendela ini";
    const j = await call({ action: "admin_upload", name: file.name, mime, data: await b64(blob) });
    input.value = j.url; preview(name, j.url, kind); st.textContent = "✓ Berhasil diunggah";
  } catch (err) { st.textContent = "⚠ " + err.message; }
  busyUp--; btn.disabled = false;
});

// ===== Efek visual =====
// Foto latar berganti-ganti
(function () {
  const s = [...document.querySelectorAll(".bg-slide")]; let i = 0;
  if (s.length < 2) return;
  setInterval(() => { if (document.hidden) return; s[i].classList.remove("active"); i = (i + 1) % s.length; s[i].classList.add("active"); }, 6500);
})();

// Lampu sorot emas mengikuti kursor
(function () {
  let raf = 0;
  addEventListener("pointermove", e => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0; const st = document.documentElement.style;
      st.setProperty("--mx", e.clientX + "px"); st.setProperty("--my", e.clientY + "px");
    });
  });
})();

// Debu emas melayang naik, menghindari kursor
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c = $("#dust"), ctx = c.getContext("2d");
  let w, h, ps = [], mx = -999, my = -999;
  function size() {
    const d = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight; c.width = w * d; c.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    ps = Array.from({ length: Math.round(Math.min(90, w / 16)) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 2 + .5, v: Math.random() * .35 + .1, a: Math.random() * 6.28, s: Math.random() * .02 + .005 }));
  }
  size(); addEventListener("resize", size);
  addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; });
  (function frame() {
    ctx.clearRect(0, 0, w, h);
    for (const p of ps) {
      p.y -= p.v; p.a += p.s; p.x += Math.sin(p.a) * .3;
      const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy);
      if (d > 0 && d < 120) { p.x += dx / d * 1.5; p.y += dy / d * 1.5; }
      if (p.y < -5) { p.y = h + 5; p.x = Math.random() * w; }
      const al = .25 + .45 * Math.abs(Math.sin(p.a));
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
      g.addColorStop(0, `rgba(232,200,110,${al})`); g.addColorStop(1, "rgba(232,200,110,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, 6.283); ctx.fill();
    }
    requestAnimationFrame(frame);
  })();
})();

show();