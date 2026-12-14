/* Tema terang/gelap. Dipasang di <head> supaya tidak berkedip saat halaman dibuka. */
(function () {
  var K = "desa_theme", d = document.documentElement;
  function saved() { try { return localStorage.getItem(K); } catch (e) { return null; } }
  function apply(t) {
    d.dataset.theme = t;
    var b = document.getElementById("themeBtn");
    if (b) { b.textContent = t === "dark" ? "☀️" : "🌙"; b.setAttribute("aria-label", t === "dark" ? "Ganti ke mode terang" : "Ganti ke mode gelap"); }
  }
  apply(saved() || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  document.addEventListener("DOMContentLoaded", function () {
    var b = document.getElementById("themeBtn");
    if (!b) return;
    apply(d.dataset.theme);
    b.addEventListener("click", function () {
      var t = d.dataset.theme === "dark" ? "light" : "dark";
      try { localStorage.setItem(K, t); } catch (e) { }
      apply(t);
    });
  });
})();