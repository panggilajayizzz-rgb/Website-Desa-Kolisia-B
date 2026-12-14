/* cetak.js — cetak Surat / Laporan / Pesanan: kop resmi + logo Desa Kolisia B, tanggal dibuat, dan QR code.
   Memakai esc() dari admin.js dan qrcode() dari qrcode.js (dimuat sebelum admin.js). */

function cetakDokumen(sheet, r) {
  const base = new URL("./", location.href).href, logo = base + "img/logo-kolisia.png";
  const id = r.ID || "", cek = base + "index.html#cek-" + encodeURIComponent(id);
  const fmt = w => { const d = new Date(String(w || "").replace(" ", "T")); return isNaN(d) ? esc(w || "-") : d.toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short" }); };
  const tglCetak = new Date().toLocaleDateString("id-ID", { dateStyle: "long" });

  // QR code (SVG buatan sendiri dari matriks modul)
  let qr = "";
  try {
    const q = qrcode(0, "M"); q.addData(cek); q.make();
    const n = q.getModuleCount(); let p = "";
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) p += `M${x} ${y}h1v1h-1z`;
    qr = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${p}" fill="#000"/></svg>`;
  } catch (e) { qr = ""; }

  const rows = a => `<table class="t">${a.filter(x => x[1] !== undefined && x[1] !== "").map(x => `<tr><th>${x[0]}</th><td>${x[1]}</td></tr>`).join("")}</table>`;
  const nl = v => esc(v || "").replace(/\n/g, "<br>");
  let judul = "", isi = "";

  if (sheet === "Surat") {
    judul = esc(String(r.Jenis || "SURAT KETERANGAN").toUpperCase());
    isi = `<p>Yang bertanda tangan di bawah ini, Kepala Desa Kolisia B, Kecamatan Magepanda, Kabupaten Sikka, menerangkan bahwa:</p>${
      rows([["Nama", esc(r.Nama)], ["NIK", esc(r.NIK)], ["Nomor HP", esc(r.Telepon)], ["Umur", r.Umur ? esc(r.Umur) + " tahun" : ""], ["Pekerjaan", esc(r.Pekerjaan)], ["Status perkawinan", esc(r["Status Perkawinan"])], ["Agama", esc(r.Agama)], ["Tanggal pengajuan", fmt(r.Waktu)]])}
      <p>Orang tersebut benar warga Desa Kolisia B dan mengajukan surat ini untuk keperluan: <b>${nl(r.Keperluan)}</b>.</p>
      <p>Demikian surat ini dibuat dengan sebenarnya agar dapat dipergunakan sebagaimana mestinya.</p>`;
  } else if (sheet === "Laporan") {
    judul = "LAPORAN WARGA";
    isi = rows([["Nomor laporan", esc(id)], ["Tanggal laporan dibuat", fmt(r.Waktu)], ["Nama pelapor", esc(r.Nama)], ["Kategori", esc(r.Kategori)], ["Lokasi kejadian", esc(r.Lokasi)], ["Status", esc(r.Status)]])
      + `<p class="lbl">Isi laporan</p><div class="box">${nl(r.Isi)}</div>`;
  } else {
    judul = "BUKTI PESANAN BUMDES";
    isi = rows([["Nomor pesanan", esc(id)], ["Tanggal pesanan", fmt(r.Waktu)], ["Produk", esc(r.Produk)], ["Jumlah", esc(r.Jumlah)], ["Total", r.Total ? "Rp " + Number(r.Total).toLocaleString("id-ID") : ""],
      ["Nama pembeli", esc(r.Nama)], ["Telepon", esc(r.Telepon)], ["Alamat", nl(r.Alamat)], ["Catatan", nl(r.Catatan)], ["Status", esc(r.Status)]]);
  }

  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><title>${judul} ${esc(id)}</title><style>
    @page{size:A4;margin:16mm 18mm}
    *{box-sizing:border-box}body{font:12.5pt/1.55 "Times New Roman",Georgia,serif;color:#000;margin:0}
    .kop{display:flex;align-items:center;gap:16px;border-bottom:4px double #000;padding-bottom:10px;margin-bottom:14px}
    .kop img{width:84px;height:84px;object-fit:contain}.kop div{flex:1;text-align:center;line-height:1.25}
    .kop b{display:block}.kop .a{font-size:12pt}.kop .b{font-size:17pt;letter-spacing:.04em}.kop small{font-size:10pt}
    h1{font-size:14pt;text-align:center;text-decoration:underline;margin:10px 0 2px}.no{text-align:center;margin:0 0 14px;font-size:11.5pt}
    .t{border-collapse:collapse;width:100%;margin:8px 0 12px}.t th,.t td{border:1px solid #444;padding:5px 9px;text-align:left;vertical-align:top}.t th{width:34%;background:#f1f1f1;font-weight:600}
    .lbl{margin:10px 0 4px;font-weight:700}.box{border:1px solid #444;padding:9px 11px;min-height:70px}
    p{margin:8px 0;text-align:justify}
    .ft{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;margin-top:26px;page-break-inside:avoid}
    .qr{width:128px;text-align:center;font-size:8.5pt}.qr svg{width:116px;height:116px;display:block;margin:0 auto 3px}
    .ttd{text-align:center;min-width:230px}.ttd .sp{height:74px}.meta{font-size:9.5pt;color:#333;border-top:1px solid #999;margin-top:18px;padding-top:6px}
  </style></head><body>
    <div class="kop"><img src="${logo}" alt="Logo Desa Kolisia B"><div><b class="a">PEMERINTAH KABUPATEN SIKKA</b><b class="a">KECAMATAN MAGEPANDA</b><b class="b">DESA KOLISIA B</b><small>Kec. Magepanda, Kab. Sikka, Flores, Nusa Tenggara Timur</small></div></div>
    <h1>${judul}</h1><p class="no">Nomor: ${esc(id)}</p>
    ${isi}
    <div class="ft">
      <div class="qr">${qr}${qr ? "Pindai untuk memeriksa status<br>dan keaslian dokumen" : ""}</div>
      <div class="ttd">Kolisia B, ${tglCetak}<br>Kepala Desa Kolisia B<div class="sp"></div><b>(.................................)</b></div>
    </div>
    <div class="meta">Dokumen dibuat: ${fmt(r.Waktu)} · Dicetak: ${tglCetak} · Kode: ${esc(id)}</div>
      </body></html>`;

  // Cetak lewat iframe tersembunyi: tidak membuka tab baru, sehingga halaman admin tidak macet.
  const old = document.getElementById("cetakFrame"); if (old) old.remove();
  const fr = document.createElement("iframe");
  fr.id = "cetakFrame"; fr.setAttribute("aria-hidden", "true"); fr.tabIndex = -1;
  fr.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0;pointer-events:none";
  fr.onload = () => {
    const w = fr.contentWindow; w.onafterprint = () => setTimeout(() => fr.remove(), 500);
    setTimeout(() => { try { w.focus(); w.print(); } catch (e) { alert("Gagal membuka dialog cetak."); } }, 300);
  };
  fr.srcdoc = html; document.body.appendChild(fr);
}