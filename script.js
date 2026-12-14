// ===== Konfigurasi =====
const LS_KEY = "desa_api_url";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rp = n => "Rp " + Number(n || 0).toLocaleString("id-ID");
const apiUrl = () => (localStorage.getItem(LS_KEY) || window.API_DEFAULT || "").trim(); // URL tersimpan di browser, atau bawaan dari config.js (agar HP otomatis terhubung)

// Data contoh (dipakai bila URL API belum diisi)
const DEMO = {
  Berita: [{ Tanggal: "2026-11-20", Judul: "Musyawarah Desa Tahunan", Isi: "Warga diundang hadir di balai desa pukul 09.00.", Kategori: "Pengumuman" }],
  Transparansi: [
    { Tahun: 2026, Kategori: "Pendapatan", Uraian: "Dana Desa", Anggaran: 800000000, Realisasi: 600000000 },
    { Tahun: 2026, Kategori: "Belanja", Uraian: "Pembangunan jalan tani", Anggaran: 350000000, Realisasi: 210000000 }],
  Bumdes: [{ Nama: "Kopi Desa", Jenis: "Produk", Harga: 35000, Deskripsi: "Kopi lokal sangrai.", Kontak: "081200000000" }],
  Perangkat: [{ Nama: "Nama Kepala Desa", Jabatan: "Kepala Desa", Telepon: "-" }, { Nama: "Nama Sekretaris", Jabatan: "Sekretaris Desa", Telepon: "-" }]
};

// ===== API (Google Apps Script) =====
async function apiList(sheet) {
  if (!apiUrl()) return DEMO[sheet] || [];
  const r = await fetch(`${apiUrl()}?action=list&sheet=${sheet}`);
  const j = await r.json();
  if (!j.ok) throw new Error(j.error || "Gagal memuat data");
  return j.data;
}
async function apiSend(sheet, data) {
  if (!apiUrl()) return { ok: true, id: "DEMO-0000" };
  const r = await fetch(apiUrl(), { method: "POST", body: JSON.stringify({ sheet, data }) }); // text/plain: tanpa preflight CORS
  return r.json();
}
async function apiStatus(sheet, id) {
  if (!apiUrl()) return { ok: true, data: { ID: id, Status: "Mode contoh (API belum terhubung)" } };
  return (await fetch(`${apiUrl()}?action=status&sheet=${sheet}&id=${encodeURIComponent(id)}`)).json();
}

// ===== Slideshow foto hero =====
const SLIDE_DELAY = 5000; // jeda antar foto (ms)

function initHeroSlider() {
  const hero = $(".hero");
  const slides = $$(".hero-slide");
  const dotsBox = $(".hero-dots");
  if (!hero || slides.length < 2 || !dotsBox) return;

  let current = 0;
  let timer = null;

  // Titik indikator
  const dots = slides.map((_, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", "Foto " + (i + 1));
    dot.addEventListener("click", () => { show(i); start(); });
    dotsBox.appendChild(dot);
    return dot;
  });

  function show(index) {
    slides[current].classList.remove("active");
    dots[current].classList.remove("active");
    current = (index + slides.length) % slides.length;
    slides[current].classList.add("active");
    dots[current].classList.add("active");
  }

  function stop() { clearInterval(timer); timer = null; }
  function start() { stop(); timer = setInterval(() => show(current + 1), SLIDE_DELAY); }

  hero.addEventListener("mouseenter", stop);
  hero.addEventListener("mouseleave", start);
  // Hemat baterai: berhenti saat tab browser tidak dilihat
  document.addEventListener("visibilitychange", () => document.hidden ? stop() : start());

  show(0);
  start();
}

// ===== Navigasi =====
function route() {
  const id = (location.hash || "#beranda").slice(1);
  const page = id === "lapor" ? "lainnya" : id;
  const el = document.getElementById(page) || $("#beranda");
  $$(".page").forEach(p => p.classList.toggle("on", p === el));
  $$("#nav a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + el.id));
  if (id === "lapor") showTab("lapor");
  window.scrollTo(0, 0);
}
function showTab(t) {
  $$("#tabs button").forEach(b => b.classList.toggle("on", b.dataset.tab === t));
  $$(".tab").forEach(x => x.hidden = x.id !== "tab-" + t);
}
$("#tabs").addEventListener("click", e => e.target.dataset.tab && showTab(e.target.dataset.tab));
window.addEventListener("hashchange", route);

// ===== Render =====
const empty = "<p class='muted'>Belum ada data.</p>";
const newsHtml = d => `<article class="item"><small>${esc(d.Tanggal)} · ${esc(d.Kategori)}</small><h3>${esc(d.Judul)}</h3><p>${esc(d.Isi)}</p></article>`;

async function loadAll() {
  const safe = async (sheet, fn, box) => {
    try { $(box).innerHTML = fn(await apiList(sheet)); }
    catch (e) { $(box).innerHTML = `<p class="msg err">${esc(e.message)}</p>`; }
  };
  await Promise.all([
    safe("Berita", d => d.slice(0, 3).map(newsHtml).join("") || empty, "#homeNews"),
    safe("Berita", d => d.map(newsHtml).join("") || empty, "#listBerita"),
    safe("Bumdes", d => d.map(x => `<div class="item"><h3>${esc(x.Nama)}</h3><small>${esc(x.Jenis)} · ${rp(x.Harga)}</small><p>${esc(x.Deskripsi)}</p><p><small>Kontak: ${esc(x.Kontak)}</small></p></div>`).join("") || empty, "#listBumdes"),
    safe("Perangkat", d => d.map(x => `<div class="item"><h3>${esc(x.Nama)}</h3><small>${esc(x.Jabatan)}</small><p><small>${esc(x.Telepon)}</small></p></div>`).join("") || empty, "#listPerangkat"),
    safe("Transparansi", d => {
      const sum = k => d.reduce((a, x) => a + Number(x[k] || 0), 0);
      const ang = sum("Anggaran"), rea = sum("Realisasi");
      $("#ringkas").innerHTML = `<div class="stat"><b>${rp(ang)}</b>Total anggaran</div><div class="stat"><b>${rp(rea)}</b>Terealisasi</div><div class="stat"><b>${ang ? Math.round(rea / ang * 100) : 0}%</b>Serapan</div>`;
      return "<tr><th>Tahun</th><th>Kategori</th><th>Uraian</th><th>Anggaran</th><th>Realisasi</th></tr>" +
        d.map(x => `<tr><td>${esc(x.Tahun)}</td><td>${esc(x.Kategori)}</td><td>${esc(x.Uraian)}</td><td>${rp(x.Anggaran)}</td><td>${rp(x.Realisasi)}</td></tr>`).join("");
    }, "#tblTrans")
  ]);
}

// ===== Form =====
function setMsg(sel, text, ok) { const m = $(sel); m.textContent = text; m.className = "msg " + (ok ? "ok" : "err"); }
function bindForm(formSel, sheet, msgSel, label) {
  $(formSel).addEventListener("submit", async e => {
    e.preventDefault();
    const btn = e.submitter; btn.disabled = true; setMsg(msgSel, "Mengirim…", true);
    try {
      const res = await apiSend(sheet, Object.fromEntries(new FormData(e.target)));
      if (!res.ok) throw new Error(res.error || "Gagal mengirim");
      setMsg(msgSel, `${label} terkirim. Simpan kode ini: ${res.id}`, true);
      e.target.reset();
    } catch (err) { setMsg(msgSel, err.message + ". Periksa koneksi atau URL API.", false); }
    btn.disabled = false;
  });
}
bindForm("#formSurat", "Surat", "#msgSurat", "Pengajuan");
bindForm("#formLapor", "Laporan", "#msgLapor", "Laporan");

$("#btnCek").addEventListener("click", async () => {
  const id = $("#cekId").value.trim(); if (!id) return setMsg("#msgCek", "Isi kode pengajuan.", false);
  try {
    const sh = { SRT: "Surat", LPR: "Laporan", PSN: "Pesanan" }[id.slice(0, 3).toUpperCase()] || "Surat";
    const r = await apiStatus(sh, id);
    r.ok ? setMsg("#msgCek", `Status ${r.data.ID}: ${r.data.Status}`, true) : setMsg("#msgCek", "Kode tidak ditemukan.", false);
  } catch { setMsg("#msgCek", "Gagal terhubung ke server.", false); }
});

// ===== GPS =====
function getGps(onOk, msgSel) {
  if (!navigator.geolocation) return setMsg(msgSel, "Browser tidak mendukung GPS.", false);
  setMsg(msgSel, "Mencari lokasi…", true);
  navigator.geolocation.getCurrentPosition(p => onOk(p.coords.latitude.toFixed(6), p.coords.longitude.toFixed(6)),
    () => setMsg(msgSel, "Izin lokasi ditolak. Aktifkan GPS lalu coba lagi.", false), { enableHighAccuracy: true, timeout: 10000 });
}
$("#btnGps").addEventListener("click", () => getGps((la, lo) => {
  $("#map").src = `https://maps.google.com/maps?q=${la},${lo}&z=16&output=embed`;
  setMsg("#msgGps", `Lokasi Anda: ${la}, ${lo}`, true);
}, "#msgGps"));
$("#btnLokLapor").addEventListener("click", () => getGps((la, lo) => {
  $("#lokLapor").value = `${la}, ${lo}`; setMsg("#msgLapor", "Lokasi terisi.", true);
}, "#msgLapor"));

// ===== Pengaturan API =====
$("#apiUrl").value = localStorage.getItem(LS_KEY) || "";
$("#btnSaveApi").addEventListener("click", () => {
  localStorage.setItem(LS_KEY, $("#apiUrl").value.trim()); setMsg("#msgApi", "Tersimpan.", true); loadAll();
});
$("#btnTestApi").addEventListener("click", async () => {
  try {
    const u = $("#apiUrl").value.trim(); if (!u) throw new Error("Isi URL dulu");
    const j = await (await fetch(`${u}?action=setup`)).json();
    j.ok ? setMsg("#msgApi", "Terhubung. Sheet siap dipakai.", true) : setMsg("#msgApi", j.error, false);
  } catch (e) { setMsg("#msgApi", "Gagal terhubung: " + e.message, false); }
});

// ===== Bar layanan cepat di beranda =====
$("#btnQuick").addEventListener("click", () => {
  const v = $("#quick").value;
  if (v === "lapor") { location.hash = "#lapor"; return; }
  $("#formSurat [name=Jenis]").value = v; location.hash = "#surat";
});

// ===== Animasi UI =====
function initAnimations() {
  document.documentElement.classList.add("js");

  // Header: bayangan saat scroll
  const header = $(".top");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 10);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Angka statistik: hitung naik dari 0
  const counter = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    counter.unobserve(e.target);
    const to = Number(e.target.dataset.count) || 0;
    if (reduce) { e.target.textContent = to.toLocaleString("id-ID"); return; }
    const t0 = performance.now(), dur = 1500;
    const tick = now => {
      const p = Math.min((now - t0) / dur, 1);
      e.target.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))).toLocaleString("id-ID");
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }), { threshold: 0.6 });
  $$(".stats4 b[data-count]").forEach(b => counter.observe(b));

  if (reduce) return;

  // Elemen muncul bertahap saat di-scroll
  const targets = $$(".block-sec h2, .block-sec > p, .svc, .mission-img, .mission-text, .feat > div, .stats-band h2, .stats4 > div, .cta > div");
  targets.forEach(el => {
    el.classList.add("reveal");
    const kakak = [...el.parentElement.children].filter(x => x.classList.contains("reveal"));
    el.style.setProperty("--d", Math.min(kakak.indexOf(el), 5) * 0.08 + "s");
  });
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    io.unobserve(e.target);
  }), { threshold: 0.15 });
  targets.forEach(el => io.observe(el));
}
// ===== Pengaturan dari admin (logo & statistik) =====
async function applySettings() {
  try {
    const s = Object.fromEntries((await apiList("Pengaturan")).map(r => [r.Kunci, r.Nilai]));
    if (s.logo) $$(".logo").forEach(l => l.innerHTML = `<img src="${esc(s.logo)}" alt="Logo Desa Kolisia B">`);
    ["penduduk", "kk", "dusun", "bumdes"].forEach((k, i) => {
      const b = $$(".stats4 b")[i];
      if (b && s[k] !== undefined) { b.dataset.count = s[k]; b.textContent = s[k]; }
    });
  } catch { /* abaikan, pakai tampilan bawaan */ }
}
// ===== Jalankan =====
initHeroSlider();
route();
loadAll();