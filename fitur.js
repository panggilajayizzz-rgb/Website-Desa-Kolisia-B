/* fitur.js — muat SETELAH extras.js. Memakai $, $$, esc, rp, apiList, apiSend, setMsg, DEMO, empty dari script.js */

let CFG = {}, PRODUK = [], APARAT = [], ORDER = null;
const wa = n => { const d = String(n || "").replace(/\D/g, ""); return d.startsWith("0") ? "62" + d.slice(1) : d; };
const isImg = u => /^(https?:\/\/|img\/)/.test(u || "");
const num = v => Number(v || 0).toLocaleString("id-ID");
const ava = x => isImg(x.Foto) ? `<img loading="lazy" src="${esc(x.Foto)}" alt="${esc(x.Nama)}">` : `<span>${esc(((x.Nama || "?").trim()[0] || "?").toUpperCase())}</span>`;
const hasTel = x => x.Telepon && String(x.Telepon).trim() !== "-" && wa(x.Telepon);

// Data contoh (dipakai bila URL API belum diisi)
Object.assign(DEMO, {
  Statistik: [
    { Grafik: "Progres Pembangunan (%)", Jenis: "Batang", Label: "Jalan tani", Nilai: 75 },
    { Grafik: "Progres Pembangunan (%)", Jenis: "Batang", Label: "Air bersih", Nilai: 60 },
    { Grafik: "Jumlah Penduduk per Tahun", Jenis: "Kombinasi", Label: "2023", Nilai: 1100 },
    { Grafik: "Jumlah Penduduk per Tahun", Jenis: "Kombinasi", Label: "2024", Nilai: 1170 },
    { Grafik: "Jumlah Penduduk per Tahun", Jenis: "Kombinasi", Label: "2025", Nilai: 1210 },
    { Grafik: "Jumlah Penduduk per Tahun", Jenis: "Kombinasi", Label: "2026", Nilai: 1250 },
    { Grafik: "Progres Pembangunan (%)", Jenis: "Batang", Label: "Balai desa", Nilai: 90 },
    { Grafik: "Penduduk per Dusun", Jenis: "Donat", Label: "Dusun A", Nilai: 320 },
    { Grafik: "Penduduk per Dusun", Jenis: "Donat", Label: "Dusun B", Nilai: 410 },
    { Grafik: "Penduduk per Dusun", Jenis: "Donat", Label: "Dusun C", Nilai: 280 },
    { Grafik: "Realisasi Anggaran per Triwulan (juta Rp)", Jenis: "Garis", Label: "TW1", Nilai: 120 },
    { Grafik: "Realisasi Anggaran per Triwulan (juta Rp)", Jenis: "Garis", Label: "TW2", Nilai: 210 },
    { Grafik: "Realisasi Anggaran per Triwulan (juta Rp)", Jenis: "Garis", Label: "TW3", Nilai: 340 },
    { Grafik: "Realisasi Anggaran per Triwulan (juta Rp)", Jenis: "Garis", Label: "TW4", Nilai: 410 }
  ]
});

// ===================== Notifikasi sukses ala toko online =====================
function confetti(host) {
  const col = ["#2a7a3b", "#d4af37", "#2b6cb0", "#c53030", "#805ad5", "#6fd48a"];
  for (let i = 0; i < 46; i++) {
    const s = document.createElement("i"), a = Math.random() * 6.283, d = 90 + Math.random() * 170;
    s.className = "cf"; s.style.background = col[i % col.length];
    s.style.setProperty("--dx", Math.cos(a) * d + "px"); s.style.setProperty("--dy", Math.sin(a) * d - 60 + "px");
    s.style.setProperty("--r", Math.random() * 720 - 360 + "deg"); s.style.animationDelay = Math.random() * .15 + "s";
    host.appendChild(s); setTimeout(() => s.remove(), 1600);
  }
}
function successPop({ title, sub, code, action }) {
  const o = document.createElement("div"); o.className = "sp-overlay";
  o.innerHTML = `<div class="sp-card" role="dialog" aria-modal="true"><svg class="sp-check" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l8 8 14-16"/></svg><h3>${esc(title)}</h3><p>${esc(sub || "")}</p>${
    code ? `<div class="sp-code">Kode: <b>${esc(code)}</b> <button type="button" data-copy="${esc(code)}">Salin</button></div>` : ""}${
    action ? `<a class="btn block" target="_blank" rel="noopener" href="${esc(action.href)}">${esc(action.label)}</a>` : ""}<button type="button" class="btn ghost block" data-x>Tutup</button></div>`;
  document.body.appendChild(o); confetti(o.firstChild);
  o.addEventListener("click", e => {
    const c = e.target.closest("[data-copy]");
    if (c) { navigator.clipboard && navigator.clipboard.writeText(c.dataset.copy); c.textContent = "Tersalin ✓"; return; }
    if (e.target === o || e.target.closest("[data-x]")) o.remove();
  });
}
// Munculkan animasi saat pesan "terkirim" dari formulir surat / laporan / testimoni
[["#msgSurat", /terkirim\. Simpan kode ini:\s*(\S+)/, "Pengajuan surat berhasil dikirim!", "Petugas desa akan memproses surat Anda. Simpan kode untuk mengecek status."],
 ["#msgLapor", /terkirim\. Simpan kode ini:\s*(\S+)/, "Laporan berhasil dikirim!", "Terima kasih. Petugas desa akan menindaklanjuti laporan Anda."],
 ["#msgTesti", /disetujui admin/, "Testimoni terkirim!", "Terima kasih atas ulasan Anda. Testimoni tampil setelah disetujui admin."]
].forEach(([sel, re, t, s]) => {
  const el = $(sel); if (!el) return;
  new MutationObserver(() => { const m = el.textContent.match(re); if (m) successPop({ title: t, sub: s, code: m[1] }); }).observe(el, { childList: true, characterData: true, subtree: true });
});

// ===================== Berita dengan gambar =====================
const newsCard = d => `<article class="item news">${isImg(d.Foto) ? `<div class="news-img"><img loading="lazy" src="${esc(d.Foto)}" alt=""></div>` : ""}<div class="news-body"><small><span class="pill-k">${esc(d.Kategori)}</span> ${esc(d.Tanggal)}</small><h3>${esc(d.Judul)}</h3><p>${esc(d.Isi)}</p></div></article>`;

// ===================== BUMDes: produk, foto, pesan =====================
const prodCard = (x, i) => {
  const n = wa(x.Kontak || CFG.wa);
  return `<article class="item prod"><div class="prod-img">${isImg(x.Foto) ? `<img loading="lazy" src="${esc(x.Foto)}" alt="${esc(x.Nama)}">` : "<span>🛒</span>"}<em>${esc(x.Jenis)}</em></div><div class="prod-body"><h3>${esc(x.Nama)}</h3><b class="price">${rp(x.Harga)}</b><p>${esc(x.Deskripsi)}</p><div class="prod-act"><button class="btn" data-buy="${i}" type="button">🛍️ Pesan</button>${
    n ? `<a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/${n}?text=${encodeURIComponent("Halo, saya tertarik dengan produk " + x.Nama)}">💬 Tanya</a>` : ""}</div></div></article>`;
};
const updTotal = () => { $("#ordTotal").textContent = rp((+ORDER.Harga || 0) * (+$("#ordQty").value || 1)); };
function openOrder(i) {
  ORDER = PRODUK[i]; if (!ORDER) return;
  $("#ordProd").innerHTML = `<div class="ord-img">${isImg(ORDER.Foto) ? `<img src="${esc(ORDER.Foto)}" alt="">` : "🛒"}</div><div><b>${esc(ORDER.Nama)}</b><br><span class="price">${rp(ORDER.Harga)}</span></div>`;
  $("#ordQty").value = 1; updTotal(); $("#msgOrder").textContent = ""; $("#orderDlg").showModal();
}
$("#bumdesGrid").addEventListener("click", e => { const b = e.target.closest("[data-buy]"); if (b) openOrder(+b.dataset.buy); });
$("#orderDlg").addEventListener("click", e => {
  const q = e.target.closest("[data-q]");
  if (q) { const el = $("#ordQty"); el.value = Math.min(99, Math.max(1, (+el.value || 1) + (+q.dataset.q))); updTotal(); }
});
$("#ordQty").addEventListener("input", updTotal);
$("#orderForm").addEventListener("submit", async e => {
  e.preventDefault();
  const btn = e.submitter, f = Object.fromEntries(new FormData(e.target)), p = ORDER, q = Math.max(1, +f.Jumlah || 1), total = (+p.Harga || 0) * q;
  btn.disabled = true; setMsg("#msgOrder", "Mengirim pesanan…", true);
  try {
    const res = await apiSend("Pesanan", { ...f, Produk: p.Nama, Total: String(total) });
    if (!res.ok) throw new Error(res.error || "Gagal mengirim pesanan");
    $("#orderDlg").close(); e.target.reset();
    const n = wa(p.Kontak || CFG.wa);
    const teks = `Halo, saya ${f.Nama} ingin memesan:\n• ${p.Nama} x${q}\nTotal: ${rp(total)}\nKode pesanan: ${res.id}\nAlamat: ${f.Alamat}`;
    successPop({ title: "Pesanan berhasil dikirim!", sub: "Pesanan Anda sudah tercatat di database desa. Lanjutkan ke WhatsApp penjual untuk konfirmasi.", code: res.id,
      action: n ? { label: "💬 Lanjut ke WhatsApp penjual", href: `https://wa.me/${n}?text=${encodeURIComponent(teks)}` } : null });
  } catch (err) { setMsg("#msgOrder", err.message, false); }
  btn.disabled = false;
});

// ===================== Aparatur desa =====================
const rank = j => /^kepala desa$/i.test(j) ? 0 : /sekretaris/i.test(j) ? 1 : /urusan|kaur|seksi|kasi/i.test(j) ? 2 : /dusun/i.test(j) ? 3 : 4;
const aparatCard = (x, i) => `<article class="item aparat" data-ap="${i}" tabindex="0"><div class="ap-photo">${ava(x)}</div><div class="ap-body"><b>${esc(x.Nama)}</b><small>${esc(x.Jabatan)}</small>${x.Biodata ? `<p>${esc(x.Biodata)}</p>` : ""}<div class="ap-act">${
  hasTel(x) ? `<a class="btn ghost sm" href="tel:${esc(x.Telepon)}">📞 Telepon</a><a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/${wa(x.Telepon)}">💬 WhatsApp</a>` : ""}</div></div></article>`;
function openInfo(i) {
  const x = APARAT[i]; if (!x) return;
  $("#infoBody").innerHTML = `<div class="info-top"><div class="ap-photo lg">${ava(x)}</div><div><h3>${esc(x.Nama)}</h3><small>${esc(x.Jabatan)}</small></div></div>${
    x.Biodata ? `<p class="bio">${esc(x.Biodata).replace(/\n/g, "<br>")}</p>` : ""}<ul class="kontak">${
    hasTel(x) ? `<li>📞 <a href="tel:${esc(x.Telepon)}">${esc(x.Telepon)}</a></li>` : ""}${x.Email ? `<li>✉️ <a href="mailto:${esc(x.Email)}">${esc(x.Email)}</a></li>` : ""}</ul>${
    hasTel(x) ? `<a class="btn block" target="_blank" rel="noopener" href="https://wa.me/${wa(x.Telepon)}">💬 Hubungi via WhatsApp</a>` : ""}`;
  $("#infoDlg").showModal();
}
$("#homePerangkat").addEventListener("click", e => { if (e.target.closest("a")) return; const c = e.target.closest("[data-ap]"); if (c) openInfo(+c.dataset.ap); });
$("#homePerangkat").addEventListener("keydown", e => { if (e.key === "Enter") { const c = e.target.closest("[data-ap]"); if (c) openInfo(+c.dataset.ap); } });

// Tutup dialog: tombol ✕ dan klik di latar
document.addEventListener("click", e => {
  const c = e.target.closest("dialog [data-close]"); if (c) c.closest("dialog").close();
  else if (e.target.tagName === "DIALOG") e.target.close();
});

// ===================== Profil desa & bagan =====================
const orgNode = x => `<div class="org-node"><div class="ap-photo sm">${ava(x)}</div><b>${esc(x.Nama)}</b><small>${esc(x.Jabatan)}</small></div>`;
function orgChart(list) {
  const rows = [[], [], [], [], []], lbl = ["Kepala Desa", "Sekretariat", "Perangkat Desa", "Kepala Dusun", "Lembaga Desa"];
  list.forEach(x => rows[rank(x.Jabatan || "")].push(x));
  return rows.map((r, i) => r.length ? `<div class="org-row"><small class="org-l">${lbl[i]}</small><div class="org-cards">${r.map(orgNode).join("")}</div></div>` : "").join("");
}
function renderProfil() {
  $("#visiTxt").textContent = CFG.visi || "Visi desa belum diisi oleh admin.";
  const misi = String(CFG.misi || "").split(/\n+/).map(s => s.replace(/^\s*(\d+[.)]|[-•*])\s*/, "").trim()).filter(Boolean);
  $("#misiList").innerHTML = misi.length ? misi.map(m => `<li>${esc(m)}</li>`).join("") : "<li class='muted'>Misi desa belum diisi oleh admin.</li>";
  const sj = String(CFG.sejarah || "").split(/\n+/).filter(s => s.trim());
  $("#sejarahTxt").innerHTML = sj.length ? sj.map(p => `<p>${esc(p)}</p>`).join("") : "<p class='muted'>Sejarah desa belum diisi oleh admin.</p>";
  $("#baganBox").innerHTML = isImg(CFG.bagan) ? `<img class="bagan-img" src="${esc(CFG.bagan)}" alt="Bagan struktur pemerintahan desa">`
    : (APARAT.length ? orgChart(APARAT) : "<p class='muted center'>Bagan desa belum tersedia.</p>");
}

// ===================== Statistik & diagram =====================
const barChart = c => { const mx = /%/.test(c.t) ? 100 : Math.max(...c.p.map(x => x.v), 1);
  return c.p.map(x => `<div class="hb"><span>${esc(x.l)}</span><div class="trk"><i style="--w:${Math.min(100, x.v / mx * 100).toFixed(1)}%"></i></div><b>${num(x.v)}</b></div>`).join(""); };
const progChart = c => c.p.map(x => { const pct = Math.min(100, Math.round(x.v / x.a * 100));
  return `<div class="hb"><span>${esc(x.l)}</span><div class="trk"><i style="--w:${pct}%"></i></div><b>${pct}%</b><small class="hb-s">${rp(x.v)} dari ${rp(x.a)}</small></div>`; }).join("");
function lineChart(c, uid) {
  const W = 560, H = 210, P = 34, n = c.p.length, mx = Math.max(...c.p.map(x => x.v), 1);
  const X = i => P + (n > 1 ? i * (W - 2 * P) / (n - 1) : (W - 2 * P) / 2), Y = v => H - P - v / mx * (H - 2 * P);
  const pts = c.p.map((x, i) => [X(i), Y(x.v)]), path = pts.map((q, i) => (i ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1)).join(" ");
  const area = path + ` L${pts[n - 1][0].toFixed(1)} ${H - P} L${pts[0][0].toFixed(1)} ${H - P} Z`;
  return `<svg viewBox="0 0 ${W} ${H}" class="lc" role="img" aria-label="${esc(c.t)}"><defs><linearGradient id="lg${uid}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".4"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>${
    [0, .5, 1].map(f => `<line x1="${P}" x2="${W - P}" y1="${Y(mx * f).toFixed(1)}" y2="${Y(mx * f).toFixed(1)}" class="gl"/><text x="${P - 6}" y="${(Y(mx * f) + 4).toFixed(1)}" class="lb" text-anchor="end">${num(Math.round(mx * f))}</text>`).join("")}<path d="${area}" fill="url(#lg${uid})" class="ar"/><path d="${path}" class="ln" pathLength="1"/>${
    pts.map((q, i) => `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="4.5" class="dt"><title>${esc(c.p[i].l)}: ${num(c.p[i].v)}</title></circle><text x="${q[0].toFixed(1)}" y="${H - 10}" class="lb" text-anchor="middle">${esc(c.p[i].l)}</text>`).join("")}</svg>`;
}
function donutChart(c) {
  const tot = c.p.reduce((a, x) => a + x.v, 0) || 1, R = 54, C = 2 * Math.PI * R, col = ["#2a7a3b", "#d69e2e", "#2b6cb0", "#c53030", "#805ad5", "#2f855a", "#dd6b20", "#319795"];
  let off = 0;
  const seg = c.p.map((x, i) => { const len = x.v / tot * C, s = `<circle r="${R}" cx="70" cy="70" fill="none" stroke="${col[i % 8]}" stroke-width="20" stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" class="seg" style="--i:${i}"/>`; off += len; return s; }).join("");
  return `<div class="dn"><svg viewBox="0 0 140 140" role="img" aria-label="${esc(c.t)}"><g transform="rotate(-90 70 70)">${seg}</g><text x="70" y="68" text-anchor="middle" class="dn-n">${num(tot)}</text><text x="70" y="85" text-anchor="middle" class="dn-l">total</text></svg><ul>${
    c.p.map((x, i) => `<li><i style="background:${col[i % 8]}"></i>${esc(x.l)} <b>${num(x.v)}</b> <small>(${Math.round(x.v / tot * 100)}%)</small></li>`).join("")}</ul></div>`;
}
function columnChart(c, uid, combo) {
  const W = 560, H = 220, P = 34, n = c.p.length, mx = Math.max(...c.p.map(x => x.v), 1), col = ["#2a7a3b", "#d69e2e", "#2b6cb0", "#c53030", "#805ad5", "#2f855a", "#dd6b20", "#319795"];
  const st = (W - 2 * P) / n, bw = Math.min(46, st * .6), X = i => P + st * i + st / 2, Y = v => H - P - v / mx * (H - 2 * P - 14);
  const bars = c.p.map((x, i) => `<rect class="bar" style="--i:${i}" x="${(X(i) - bw / 2).toFixed(1)}" y="${Y(x.v).toFixed(1)}" width="${bw.toFixed(1)}" height="${(H - P - Y(x.v)).toFixed(1)}" rx="4" fill="${combo ? "#2a7a3b" : col[i % 8]}"><title>${esc(x.l)}: ${num(x.v)}</title></rect><text x="${X(i).toFixed(1)}" y="${(Y(x.v) - 5).toFixed(1)}" class="vl" text-anchor="middle">${num(x.v)}</text><text x="${X(i).toFixed(1)}" y="${H - 12}" class="lb" text-anchor="middle">${esc(x.l)}</text>`).join("");
  const line = combo ? `<polyline class="ln2" points="${c.p.map((x, i) => X(i).toFixed(1) + "," + Y(x.v).toFixed(1)).join(" ")}"/>` + c.p.map((x, i) => `<circle cx="${X(i).toFixed(1)}" cy="${Y(x.v).toFixed(1)}" r="4" fill="#d69e2e"/>`).join("") : "";
  return `<svg viewBox="0 0 ${W} ${H}" class="cc" role="img" aria-label="${esc(c.t)}"><line x1="${P}" x2="${W - P}" y1="${H - P}" y2="${H - P}" class="gl"/>${bars}${line}</svg>`;
}
// Ringkasan analisis otomatis di bawah tiap diagram
function analisis(c) {
  const p = c.p; if (!p.length) return "";
  if (c.k === "prog") {
    const a = p.reduce((s, x) => s + x.a, 0), v = p.reduce((s, x) => s + x.v, 0), lo = [...p].sort((x, y) => x.v / x.a - y.v / y.a)[0];
    return `<p class="ana"><b>Analisis:</b> serapan keseluruhan ${a ? Math.round(v / a * 100) : 0}% (${rp(v)} dari ${rp(a)}). Serapan terendah: ${esc(lo.l)}.</p>`;
  }
  const t = p.reduce((s, x) => s + x.v, 0), hi = p.reduce((m, x) => x.v > m.v ? x : m), lo = p.reduce((m, x) => x.v < m.v ? x : m);
  let s = c.k === "Donat" ? `${esc(hi.l)} terbesar (${Math.round(hi.v / (t || 1) * 100)}% dari total ${num(t)}), ${esc(lo.l)} terkecil`
    : `tertinggi ${esc(hi.l)} (${num(hi.v)}), terendah ${esc(lo.l)} (${num(lo.v)}), rata-rata ${num(Math.round(t / p.length))}`;
  if (c.k !== "Donat" && c.k !== "Batang" && p.length > 1 && p[0].v > 0) { const d = (p[p.length - 1].v - p[0].v) / p[0].v * 100; s += `. Dari ${esc(p[0].l)} ke ${esc(p[p.length - 1].l)}: ${d >= 0 ? "naik" : "turun"} ${Math.abs(Math.round(d))}%`; }
  return `<p class="ana"><b>Analisis:</b> ${s}.</p>`;
}
function groupCharts(d) {
  const m = new Map();
  d.forEach(x => {
    if (!x.Grafik) return;
    if (!m.has(x.Grafik)) { const k = String(x.Jenis || "").toLowerCase(); m.set(x.Grafik, { t: String(x.Grafik), k: /kombinasi|combo/.test(k) ? "Kombinasi" : /kolom|column/.test(k) ? "Kolom" : /area/.test(k) ? "Area" : /garis|line|arus/.test(k) ? "Garis" : /donat|pie|lingkaran/.test(k) ? "Donat" : "Batang", p: [] }); }
    m.get(x.Grafik).p.push({ l: String(x.Label), v: Number(x.Nilai) || 0 });
  });
  return [...m.values()];
}
function renderStats(stat, trans) {
  const charts = [], tr = (trans || []).filter(x => +x.Anggaran > 0);
  if (tr.length) charts.push({ t: "Serapan anggaran desa", k: "prog", p: tr.map(x => ({ l: x.Uraian, a: +x.Anggaran, v: +x.Realisasi || 0 })) });
  groupCharts(stat || []).forEach(c => charts.push(c));
  const fn = { prog: progChart, Batang: barChart, Garis: lineChart, Area: lineChart, Kolom: columnChart, Kombinasi: (c, i) => columnChart(c, i, 1), Donat: donutChart }, box = $("#statsBox");
  box.innerHTML = charts.length ? charts.map((c, i) => `<div class="card chart"><h3>${esc(c.t)}</h3>${fn[c.k](c, i)}${analisis(c)}</div>`).join("") : "<p class='muted center'>Data statistik belum tersedia.</p>";
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .25 });
  $$(".chart", box).forEach(c => io.observe(c));
}

// ===================== Muat semua data =====================
async function loadFitur() {
  const none = "<p class='muted center'>Data belum tersedia.</p>";
  const get = async s => { try { return await apiList(s); } catch { return null; } };
  const [berita, bumdes, aparat, stat, trans, set] = await Promise.all(["Berita", "Bumdes", "Perangkat", "Statistik", "Transparansi", "Pengaturan"].map(get));
  CFG = Object.fromEntries((set || []).map(r => [r.Kunci, r.Nilai]));
  $("#newsGrid").innerHTML = berita ? berita.slice(0, 3).map(newsCard).join("") || empty : none;
  $("#newsList").innerHTML = berita ? berita.map(newsCard).join("") || empty : none;
  PRODUK = bumdes || [];
  $("#bumdesGrid").innerHTML = bumdes ? PRODUK.map(prodCard).join("") || empty : none;
  APARAT = (aparat || []).map((x, i) => ({ x, i })).sort((a, b) => rank(a.x.Jabatan || "") - rank(b.x.Jabatan || "") || a.i - b.i).map(o => o.x);
  $("#homePerangkat").innerHTML = aparat ? APARAT.map(aparatCard).join("") || empty : none;
  renderStats(stat, trans); renderProfil();
}
const _loadAll2 = loadAll;
loadAll = async function () { await Promise.all([_loadAll2(), loadFitur()]); };

// ===================== Menu HP (hamburger) =====================
const menuBtn = $("#menuBtn");
const closeMenu = () => { document.body.classList.remove("menu-open"); menuBtn.textContent = "☰"; menuBtn.setAttribute("aria-expanded", "false"); };
menuBtn.addEventListener("click", () => {
  const o = document.body.classList.toggle("menu-open");
  menuBtn.textContent = o ? "✕" : "☰"; menuBtn.setAttribute("aria-expanded", String(o));
});
$("#nav").addEventListener("click", e => { if (e.target.closest("a")) closeMenu(); });
addEventListener("hashchange", closeMenu);

// ===================== Buka status dari QR code surat (#cek-KODE) =====================
function cekDariQR() {
  const m = location.hash.match(/^#cek-(.+)$/); if (!m) return;
  location.hash = "#surat"; $("#cekId").value = decodeURIComponent(m[1]);
  setTimeout(() => $("#btnCek").click(), 400);
}
cekDariQR();
loadFitur();