// Detroit Doo Disposal preview: mobile menu, and the sticky quote bar steps aside while a quote form is on screen.
(function () {
  var btn = document.querySelector(".menu-btn"), nav = document.getElementById("main-nav");
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) { nav.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); btn.focus(); }
    });
  }
  var bar = document.querySelector(".action-bar:not(.call-only)"), forms = document.querySelectorAll(".form-card");
  if (!bar || !forms.length || !("IntersectionObserver" in window)) return;
  var showing = new Set();
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) showing.add(e.target); else showing.delete(e.target); });
    bar.classList.toggle("is-hidden", showing.size > 0);
  });
  forms.forEach(function (f) { io.observe(f); });
})();
