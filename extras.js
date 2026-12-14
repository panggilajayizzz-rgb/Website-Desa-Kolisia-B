/* extras.js — muat SETELAH script.js. Memakai $, $$, esc, apiList, apiSend, setMsg, DEMO, empty dari script.js */

// ===== Data contoh (dipakai bila URL API belum diisi) =====
Object.assign(DEMO, {
  Testimoni: [
    { Nama: "Maria Goreti", Asal: "Warga Kolisia B", Rating: 5, Isi: "Mengurus surat sekarang cepat, tidak perlu antre di kantor desa lagi.", Status: "Tampil" },
    { Nama: "Andreas", Asal: "Pengunjung", Rating: 5, Isi: "Pemandangannya indah dan warganya sangat ramah.", Status: "Tampil" }
  ],
  Wisata: [{ Nama: "Contoh Tempat Wisata", Deskripsi: "Deskripsi singkat tempat wisata.", Lokasi: "Desa Kolisia B", Foto: "img/hero.jpg", Tiket: "Gratis" }],
  Video: []
});

// ===== Render =====
const stars = n => "★".repeat(Math.max(0, Math.min(5, +n || 5))) + "☆".repeat(5 - Math.max(0, Math.min(5, +n || 5)));
const testiHtml = x => `<article class="item testi"><div class="who"><span class="av">${esc((x.Nama || "?")[0].toUpperCase())}</span><div><b>${esc(x.Nama)}</b><small>${esc(x.Asal)}</small></div></div><div class="stars" aria-label="Penilaian ${esc(x.Rating)} dari 5">${stars(x.Rating)}</div><p>“${esc(x.Isi)}”</p></article>`;
const wisataHtml = x => `<article class="item wis"><div class="wis-img"><img loading="lazy" src="${esc(x.Foto || "img/hero.jpg")}" alt="${esc(x.Nama)}"></div><div class="wis-body"><h3>${esc(x.Nama)}</h3><small>📍 ${esc(x.Lokasi)} · 🎫 ${esc(x.Tiket || "-")}</small><p>${esc(x.Deskripsi)}</p><a class="btn ghost sm" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((x.Nama || "") + " " + (x.Lokasi || ""))}">Lihat di peta</a></div></article>`;

const ytId = u => (String(u).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || [])[1];
const driveId = u => (String(u).match(/drive\.google\.com\/file\/d\/([\w-]+)/) || [])[1];
// Mendukung link YouTube dan video yang diunggah admin ke Google Drive
function mediaOf(x) {
  const y = ytId(x.Link), d = driveId(x.Link);
  if (y) return { t: x.Judul, thumb: `https://i.ytimg.com/vi/${y}/hqdefault.jpg`, embed: `https://www.youtube.com/embed/${y}?autoplay=1&rel=0&playsinline=1`, url: `https://www.youtube.com/watch?v=${y}` };
  if (d) return { t: x.Judul, thumb: `https://drive.google.com/thumbnail?id=${d}&sz=w800`, embed: `https://drive.google.com/file/d/${d}/preview`, url: `https://drive.google.com/file/d/${d}/view` };
  return null;
}
function renderVideo(d) {
  const box = $("#videoBox");
  const v = d.map(mediaOf).filter(Boolean).reverse(); // terbaru di depan
  if (!v.length) { box.innerHTML = "<p class='muted center'>Belum ada video.</p>"; return; }
  box.innerHTML = `<div class="vid-main" id="vidMain"></div><h3 id="vidTitle"></h3><a class="vid-open" id="vidOpen" target="_blank" rel="noopener">Buka di tab baru ↗</a><div class="vid-thumbs" id="vidThumbs">${
    v.map((x, i) => `<button type="button" data-i="${i}" aria-label="${esc(x.t)}"><img loading="lazy" src="${esc(x.thumb)}" alt=""></button>`).join("")}</div>`;
  const select = i => {
    $("#vidMain").innerHTML = `<button class="vid-play" type="button" data-play="${i}" aria-label="Putar video"><img src="${esc(v[i].thumb)}" alt=""><span>▶</span></button>`;
    $("#vidTitle").textContent = v[i].t; $("#vidOpen").href = v[i].url;
    $$("#vidThumbs button").forEach((b, j) => b.classList.toggle("on", j === i));
  };
  box.onclick = e => {
    const t = e.target.closest("button"); if (!t) return;
    if (t.dataset.i !== undefined) select(+t.dataset.i);
    if (t.dataset.play !== undefined) {
      const m = v[+t.dataset.play];
      // YouTube menolak (Error 153) bila halaman dibuka langsung dari file:// tanpa server
      if (location.protocol === "file:" && /youtube/.test(m.embed)) { $("#vidMain").innerHTML = `<div class="vid-err"><p>Video belum bisa diputar di sini karena website dibuka langsung dari file. Jalankan lewat Live Server (VS Code) atau hosting di GitHub/Vercel, maka video langsung terputar di halaman ini.</p><a class="btn" target="_blank" rel="noopener" href="${esc(m.url)}">Tonton di YouTube</a></div>`; return; } $("#vidMain").innerHTML = `<iframe referrerpolicy="strict-origin-when-cross-origin" src="${esc(m.embed)}" title="${esc(m.t)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`; }
  };
  select(0);
}

async function loadExtra() {
  const none = "<p class='muted center'>Data belum tersedia.</p>";
  const safe = async (sheet, fn, boxes) => {
    try { fn(await apiList(sheet)); } catch { boxes.forEach(b => $(b).innerHTML = none); }
  };
  await Promise.all([
    typeof applySettings === "function" ? applySettings() : null,
    safe("Testimoni", d => {
      const t = d.filter(x => String(x.Status || "Tampil") === "Tampil").slice(-6).reverse();
      $("#listTesti").innerHTML = t.map(testiHtml).join("") || empty;
    }, ["#listTesti"]),
    safe("Wisata", d => {
      $("#listWisata").innerHTML = d.map(wisataHtml).join("") || empty;
      $("#homeWisata").innerHTML = d.slice(0, 3).map(wisataHtml).join("") || empty;
    }, ["#listWisata", "#homeWisata"]),
    safe("Video", renderVideo, ["#videoBox"])
  ]);
}
// muat ulang juga saat URL API disimpan
const _loadAll = loadAll;
loadAll = async function () { await Promise.all([_loadAll(), loadExtra()]); };

// ===== Kirim testimoni (tampil setelah disetujui admin) =====
$("#formTesti").addEventListener("submit", async e => {
  e.preventDefault();
  const btn = e.submitter; btn.disabled = true; setMsg("#msgTesti", "Mengirim…", true);
  try {
    const res = await apiSend("Testimoni", { ...Object.fromEntries(new FormData(e.target)), Status: "Menunggu" });
    if (!res.ok) throw new Error(res.error || "Gagal mengirim");
    setMsg("#msgTesti", "Terima kasih! Testimoni Anda akan tampil setelah disetujui admin.", true);
    e.target.reset();
  } catch (err) { setMsg("#msgTesti", err.message, false); }
  btn.disabled = false;
});

// ===== Partikel (jaringan titik yang menghindari kursor) =====
function particles(host, { count = 55, color = "255,255,255", dist = 120 } = {}) {
  if (!host || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c = document.createElement("canvas"); c.className = "pcanvas"; host.appendChild(c);
  const ctx = c.getContext("2d");
  let w = 0, h = 0, pts = [], mx = -999, my = -999, run = false, raf = 0;

  function size() {
    const r = host.getBoundingClientRect(); if (!r.width) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = r.width; h = r.height; c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(count * Math.min(1, w / 1100));
    pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .4, vy: (Math.random() - .5) * .4, r: Math.random() * 1.6 + .8 }));
  }
  function frame() {
    ctx.clearRect(0, 0, w, h);
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy);
      if (d > 0 && d < 110) { p.x += dx / d * 1.4; p.y += dy / d * 1.4; } // menjauh dari kursor
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fillStyle = `rgba(${color},.7)`; ctx.fill();
    }
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < dist) { ctx.strokeStyle = `rgba(${color},${.25 * (1 - d / dist)})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
    }
    raf = requestAnimationFrame(frame);
  }
  host.addEventListener("mousemove", e => { const r = host.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  host.addEventListener("mouseleave", () => { mx = my = -999; });
  addEventListener("resize", size);
  // hanya berjalan saat terlihat (hemat baterai)
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !run) { run = true; size(); frame(); }
    else if (!e.isIntersecting) { run = false; cancelAnimationFrame(raf); }
  }).observe(host);
}

// ===== Efek kursor: titik + cincin mengikuti, membesar di atas tombol/tautan, percikan saat klik =====
function cursorFx() {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const dot = document.createElement("div"), ring = document.createElement("div");
  dot.className = "cur-dot"; ring.className = "cur-ring"; document.body.append(dot, ring);
  let x = 0, y = 0, rx = 0, ry = 0;
  addEventListener("mousemove", e => {
    x = e.clientX; y = e.clientY; dot.style.transform = `translate(${x}px,${y}px)`;
    dot.style.opacity = ring.style.opacity = 1;
  });
  document.addEventListener("mouseleave", () => { dot.style.opacity = ring.style.opacity = 0; });
  (function loop() { rx += (x - rx) * .15; ry += (y - ry) * .15; ring.style.transform = `translate(${rx}px,${ry}px)`; requestAnimationFrame(loop); })();
  document.addEventListener("mouseover", e => ring.classList.toggle("big", !!e.target.closest("a,button,select,summary,.svc")));
  addEventListener("mousedown", () => ring.classList.add("press"));
  addEventListener("mouseup", () => ring.classList.remove("press"));
  addEventListener("click", e => {
    for (let i = 0; i < 8; i++) {
      const s = document.createElement("span"), a = i / 8 * 6.283;
      s.className = "spark"; s.style.left = e.clientX + "px"; s.style.top = e.clientY + "px";
      s.style.setProperty("--dx", Math.cos(a) * 34 + "px"); s.style.setProperty("--dy", Math.sin(a) * 34 + "px");
      document.body.appendChild(s); setTimeout(() => s.remove(), 600);
    }
  });
}

// ===== Jalankan =====
loadExtra();
particles($(".hero"), { count: 60, color: "255,255,255" });
particles($(".stats-band"), { count: 35, color: "111,212,138", dist: 110 });
cursorFx();
if (typeof initAnimations === "function") initAnimations(); // animasi scroll & angka (tidak perlu dipanggil lagi di script.js)