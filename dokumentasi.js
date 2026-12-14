/* dokumentasi.js — muat SETELAH fitur.js. Surat domisili (data tambahan) + Dokumentasi desa (unggah warga, disetujui admin). */

// ===== Surat Domisili: umur, pekerjaan, status perkawinan, agama =====
const domSync = () => {
  const on = /domisili/i.test($("#formSurat [name=Jenis]").value), f = $("#domFields");
  f.hidden = !on; f.disabled = !on; // yang disembunyikan tidak ikut terkirim / tidak wajib
};
$("#formSurat [name=Jenis]").addEventListener("change", domSync);
addEventListener("hashchange", domSync); domSync();

// ===== Dokumentasi desa =====
let DOK = [];
const dokCard = (x, i) => `<figure class="item dok" data-dk="${i}" tabindex="0"><img loading="lazy" src="${esc(x.Foto)}" alt="${esc(x.Judul)}"><figcaption><small><span class="pill-k">${esc(x.Kategori)}</span> ${esc(x.Tanggal)}</small><b>${esc(x.Judul)}</b><small>Oleh ${esc(x.Nama || "warga")}</small></figcaption></figure>`;
async function loadDok() {
  let d = [];
  try { d = (await apiList("Dokumentasi")).filter(x => isImg(x.Foto) && String(x.Status || "Tampil") === "Tampil").reverse(); } catch { }
  DOK = d;
  $("#listDok").innerHTML = d.map(dokCard).join("") || empty;
  $("#homeDok").innerHTML = d.slice(0, 6).map(dokCard).join("") || empty;
}
document.body.insertAdjacentHTML("beforeend", `<dialog id="dokDlg" class="pdlg"><div class="pd-head"><h3 id="dokT"></h3><button type="button" class="x" data-close aria-label="Tutup">✕</button></div><div class="dok-big" id="dokBody"></div></dialog>`);
const openDok = i => {
  const x = DOK[i]; if (!x) return;
  $("#dokT").textContent = x.Judul;
  $("#dokBody").innerHTML = `<img src="${esc(x.Foto)}" alt="${esc(x.Judul)}"><p><small><span class="pill-k">${esc(x.Kategori)}</span> ${esc(x.Tanggal)} · Oleh ${esc(x.Nama || "warga")}</small></p>${x.Keterangan ? `<p>${esc(x.Keterangan)}</p>` : ""}`;
  $("#dokDlg").showModal();
};
["#listDok", "#homeDok"].forEach(s => {
  $(s).addEventListener("click", e => { const c = e.target.closest("[data-dk]"); if (c) openDok(+c.dataset.dk); });
  $(s).addEventListener("keydown", e => { if (e.key === "Enter") { const c = e.target.closest("[data-dk]"); if (c) openDok(+c.dataset.dk); } });
});

// Kecilkan foto di browser sebelum diunggah (hemat kuota, maks. 1280 px)
const kecilkan = (file, max = 1280) => new Promise((ok, bad) => {
  const img = new Image(), u = URL.createObjectURL(file);
  img.onload = () => {
    const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas");
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
    c.toBlob(b => b ? ok(b) : bad(new Error("Gagal memproses foto")), "image/jpeg", .8);
  };
  img.onerror = () => { URL.revokeObjectURL(u); bad(new Error("Format foto tidak didukung. Gunakan JPG, PNG, atau WebP.")); };
  img.src = u;
});
const toB64 = blob => new Promise((ok, bad) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1]); r.onerror = () => bad(new Error("Gagal membaca file")); r.readAsDataURL(blob); });

const tgl = new Date(); $("#dokTgl").value = tgl.getFullYear() + "-" + String(tgl.getMonth() + 1).padStart(2, "0") + "-" + String(tgl.getDate()).padStart(2, "0");
$("#formDok").addEventListener("submit", async e => {
  e.preventDefault();
  const btn = e.submitter, file = $("#dokFile").files[0]; btn.disabled = true;
  try {
    if (!file || !/^image\//.test(file.type)) throw new Error("Pilih file foto (JPG, PNG, atau WebP).");
    setMsg("#msgDok", "Menyiapkan & mengunggah foto…", true);
    let url = "img/contoh.jpg"; // mode contoh (API belum terhubung)
    if (apiUrl()) {
      const blob = await kecilkan(file);
      const r = await (await fetch(apiUrl(), { method: "POST", body: JSON.stringify({ action: "upload_foto", name: file.name, mime: "image/jpeg", data: await toB64(blob) }) })).json();
      if (!r.ok) throw new Error(r.error || "Gagal mengunggah foto");
      url = r.url;
    }
    const f = Object.fromEntries(new FormData(e.target)); delete f.undefined;
    const res = await apiSend("Dokumentasi", { ...f, Foto: url });
    if (!res.ok) throw new Error(res.error || "Gagal mengirim");
    e.target.reset(); setMsg("#msgDok", "", true);
    successPop({ title: "Foto terkirim!", sub: "Terima kasih. Foto Anda akan tampil di website setelah disetujui admin." });
  } catch (err) { setMsg("#msgDok", err.message, false); }
  btn.disabled = false;
});

// muat ulang bila URL API disimpan
const _loadAll3 = loadAll;
loadAll = async function () { await Promise.all([_loadAll3(), loadDok()]); };
loadDok();