// Detroit Doo Disposal site: mobile menu, sticky bar, quote starter and the page tests.
(function () {
  "use strict";
  var MEASURE = false;
  var doc = document;
  function q(s, r) { return (r || doc).querySelector(s); }
  function qa(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }

  // Menu
  var btn = q(".menu-btn"), nav = doc.getElementById("main-nav");
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) { nav.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); btn.focus(); }
    });
  }

  // Tests: control unless measurement is on, or a look-up arm is asked for in the address
  var ARMS = { exp_hero: ["control", "variant_b", "variant_c"], exp_quote: ["control", "variant_b"], exp_plan: ["control", "variant_b"] };
  var KEY = "ddd_exp", DAY90 = 7776000;
  var bot = !!navigator.webdriver || /bot|crawl|spider|slurp|preview|lighthouse/i.test(navigator.userAgent || "");
  function param(name) {
    var m = new RegExp("[?&]" + name + "=([^&#]*)").exec(location.search);
    try { return m ? decodeURIComponent(m[1]) : null; } catch (e) { return null; }
  }
  function present(exp) { return !!q('[data-exp="' + exp + '"]'); }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function readCookie() {
    var m = /(?:^|;\s*)ddd_exp=([^;]*)/.exec(doc.cookie);
    try { return m ? JSON.parse(decodeURIComponent(m[1])) : null; } catch (e) { return null; }
  }
  function readStore() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function write(a) {
    var v = JSON.stringify(a);
    doc.cookie = KEY + "=" + encodeURIComponent(v) + "; Path=/; Max-Age=" + DAY90 + "; SameSite=Lax" + (location.protocol === "https:" ? "; Secure" : "");
    try { localStorage.setItem(KEY, v); } catch (e) {}
  }
  function assignment() {
    var c = readCookie(), s = readStore(), a = c || s;
    if (a && a.v === 1) { if (!c || !s || JSON.stringify(c) !== JSON.stringify(s)) write(a); return a; }
    a = { v: 1, home_slot: pick(["exp_hero", "exp_plan"]), exp_hero: pick(ARMS.exp_hero), exp_quote: pick(ARMS.exp_quote),
      exp_plan: pick(ARMS.exp_plan), ts: new Date().toISOString().slice(0, 10) };
    write(a);
    return a;
  }
  var looked = {}, lookup = false;
  Object.keys(ARMS).forEach(function (x) {
    var v = param(x);
    if (v && ARMS[x].indexOf(v) > 0 && present(x)) { looked[x] = v; lookup = true; }
  });
  var live = MEASURE && typeof window.gtag === "function" && !bot && !lookup;
  var asg = live ? assignment() : null;
  var owner = null;
  if (asg) {
    if (present("exp_hero")) owner = present(asg.home_slot) ? asg.home_slot : "exp_hero";
    else if (present("exp_plan")) owner = "exp_plan";
    else if (present("exp_quote")) owner = "exp_quote";
  }
  var view = {};
  if (lookup) view = looked; else if (owner) view[owner] = asg[owner];

  function track(name, p) {
    if (!live || typeof window.gtag !== "function") return;
    p = p || {};
    if (owner) { p.experiment = owner; p.variant = asg[owner]; }
    window.gtag("event", name, p);
    if (name === "experiment_impression") {
      try { var seen = JSON.parse(localStorage.getItem("ddd_seen") || "{}"); seen[owner] = asg[owner]; localStorage.setItem("ddd_seen", JSON.stringify(seen)); } catch (e) {}
    }
  }

  function fromTemplate(exp, arm) {
    var t = q('template[data-exp="' + exp + '"][data-variant="' + arm + '"]');
    return t ? doc.importNode(t.content, true) : null;
  }
  if (view.exp_hero) {
    var hero = q('[data-exp="exp_hero"][data-variant="control"]'), frag = fromTemplate("exp_hero", view.exp_hero);
    if (hero && frag) {
      var get = function (k) { var n = frag.querySelector('[data-k="' + k + '"]'); return n ? n.textContent : ""; };
      var h1 = q("h1", hero), lead = q(".lead", hero), cta = q(".btn-primary", hero);
      if (h1) h1.textContent = get("h1");
      if (lead) lead.textContent = get("lead");
      if (cta) cta.textContent = get("cta");
      hero.setAttribute("data-variant", view.exp_hero);
    }
  }
  if (view.exp_plan) {
    var tpl = q('template[data-exp="exp_plan"][data-variant="' + view.exp_plan + '"]'), ctl = q('[data-exp="exp_plan"][data-variant="control"]');
    if (tpl && ctl) { tpl.parentNode.insertBefore(doc.importNode(tpl.content, true), tpl); ctl.hidden = true; }
  }
  var starter = null;
  if (view.exp_quote) {
    var st = q('template[data-exp="exp_quote"][data-variant="' + view.exp_quote + '"]');
    if (st) { st.parentNode.insertBefore(doc.importNode(st.content, true), st); starter = q(".quote-starter"); }
  }
  if (owner) track("experiment_impression", {});

  // Quote starter
  var FREQ = { twice_a_week: "Twice a week", weekly: "Weekly", every_other_week: "Every other week", monthly: "Monthly", one_time: "One time", not_sure: "Not sure" };
  var FIT = { twice_a_week: "Busy yards and multi-dog homes.", weekly: "Most dogs, most yards.", every_other_week: "One dog, or a yard that doesn't get much traffic.", monthly: "For yards that stay pretty tidy." };
  var NEXT = { monthly: "every_other_week", every_other_week: "weekly", weekly: "twice_a_week" };
  function setFreq(v) {
    var sel = starter && q('[name="frequency"]', starter);
    if (!sel) return false;
    sel.value = v;
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }
  if (starter) {
    var frame = starter.parentNode.querySelector("iframe"), base = frame ? frame.getAttribute("src") : "";
    var extra = {}, sum = q(".qs-summary", starter), list = q("ul", sum);
    var field = function (n) { return q('[name="' + n + '"]', starter); };
    // Write only what changed: Safari drops a click whose button text or layout is rewritten between press and release
    var show = function (sel, on) { var n = q(sel, starter); if (n && n.hidden !== !on) n.hidden = !on; };
    var setText = function (n, t) { if (n && n.textContent !== t) n.textContent = t; };
    var setOff = function (n, off) { if (n && n.disabled !== off) n.disabled = off; };
    var shown = null;
    // A new ZIP gets a fresh copy of the form frame. Re-pointing the old one added a history entry (Back took two presses),
    // and raced a lazy load still in flight (the form came up without the ZIP). A new frame adds no entry and stays lazy.
    var last = base;
    var setZip = function (force) {
      var z = field("zip"); if (!frame || !z) return;
      var v = z.value.replace(/\D/g, "");
      var want = /^\d{5}$/.test(v) ? base + "&zip=" + v : base;
      if (want === last && !force) return;
      last = want;
      var n = frame.cloneNode(false); n.setAttribute("src", want);
      frame.parentNode.replaceChild(n, frame); frame = n;
    };
    var render = function () {
      var rows = [], text = function (n, label) { var f = field(n); if (f && f.value.trim()) rows.push([label, f.value.trim()]); };
      if (starter.getAttribute("data-kind") === "property") {
        text("ptype", "Property"); text("areas", "Areas"); text("size", "Size");
        var pf = field("frequency"); if (pf && pf.value) rows.push(["How often", pf.options[pf.selectedIndex].text]);
        text("zip", "ZIP");
        var si = field("sites"); if (si && si.value) rows.push(["More than one site", si.value === "yes" ? "Yes" : "No"]);
        text("second", "Other sites");
      } else {
        text("dogs", "Dogs");
        var f = field("frequency"); if (f && f.value) rows.push(["How often", FREQ[f.value]]);
        if (extra.reset) rows.push(["Also", extra.reset]);
        text("yard", "Yard"); text("zip", "ZIP"); text("second", "Second property");
      }
      var key = JSON.stringify(rows);
      if (key === shown) return;
      shown = key;
      list.innerHTML = "";
      rows.forEach(function (r) { var li = doc.createElement("li"), b = doc.createElement("strong"); b.textContent = r[0] + ": "; li.appendChild(b); li.appendChild(doc.createTextNode(r[1])); list.appendChild(li); });
      sum.hidden = rows.length === 0;
    };
    var update = function () {
      var f = field("frequency"), v = f ? f.value : "", recurring = /^(twice_a_week|weekly|every_other_week|monthly)$/.test(v);
      var dogs = field("dogs");
      show('[data-upsell="up_dogs"]', dogs && parseInt(dogs.value, 10) > 1);
      if (starter.getAttribute("data-kind") !== "property") {
        var nx = NEXT[v];
        show('[data-upsell="up_freq"]', !!nx);
        if (nx) setText(q("[data-up-next]", starter), FREQ[nx] + ": " + FIT[nx]);
        var resetOn = v === "one_time" || (recurring && starter.getAttribute("data-reset") === "recurring");
        show('[data-upsell="up_reset"]', resetOn);
        var rb = q('[data-up-btn="up_reset"]', starter);
        setText(rb, v === "one_time" ? "Add a schedule after the cleanup" : "Start with a one-time cleanup");
        var mode = v === "one_time" ? "once" : "recurring";
        if (!resetOn || extra.resetMode !== mode) { extra.reset = ""; extra.resetMode = ""; }
        setOff(rb, !!extra.reset);
        var z = field("zip"), sb = q('[data-up-btn="up_second"]', starter);
        show('[data-upsell="up_second"]', !!(z && /^\d{5}$/.test(z.value.replace(/\D/g, ""))) && !(sb && sb.disabled));
      } else {
        var si = field("sites"); show('[data-step="second"]', si && si.value === "yes");
      }
      render();
    };
    starter.addEventListener("input", update);
    starter.addEventListener("change", function (e) { if (e.target.name === "zip") setZip(); update(); });
    starter.addEventListener("click", function (e) {
      var b = e.target.closest("[data-up-btn]"); if (!b) return;
      var id = b.getAttribute("data-up-btn"), f = field("frequency");
      if (id === "up_freq" && f && NEXT[f.value]) { setFreq(NEXT[f.value]); f.focus(); }
      if (id === "up_reset") { var once = f && f.value === "one_time"; extra.reset = once ? "A regular schedule after the cleanup" : "A one-time cleanup first"; extra.resetMode = once ? "once" : "recurring"; b.disabled = true; render(); }
      if (id === "up_second") { show('[data-step="second"]', true); show('[data-upsell="up_second"]', false); b.disabled = true; var s2 = field("second"); if (s2) s2.focus(); }
    });
    var started = false;
    var first = field("dogs") || field("ptype");
    if (first) first.addEventListener("focus", function () { if (!started) { started = true; track("quote_start", {}); } });
    qa("input, select", starter).forEach(function (el) {
      el.addEventListener(el.tagName === "SELECT" ? "change" : "blur", function () { if (el.value && el.value.trim()) track("quote_step", { step: el.name }); });
    });
    q(".qs-go", starter).addEventListener("click", function () {
      setZip();
      var card = starter.parentNode.querySelector(".form-card");
      if (card) { card.scrollIntoView({ behavior: "smooth", block: "start" }); if (frame) frame.focus({ preventScroll: true }); }
    });
    var pre = starter.getAttribute("data-preset");
    if (pre) setFreq(pre); else update();
    // Coming back (Back button, restored fields): bring the summary, cards and the form's ZIP in line with what the fields hold
    window.addEventListener("pageshow", function (e) {
      var nav = performance.getEntriesByType ? performance.getEntriesByType("navigation")[0] : null;
      if (!e.persisted && !(nav && nav.type !== "navigate")) return;
      setTimeout(function () { setZip(!e.persisted); update(); }, 0); // a cached page kept its form, so leave it
    });
  }

  // Text consent: the yes or no and when it was given go to the quote form, which keeps them with the request.
  // Texting is off; nothing here sends a text, and none of this is tracked.
  qa(".form-card").forEach(function (c) {
    var box = q('input[name="sms_consent"]', c); if (!box) return;
    var at = null, label = q(".sms-consent span", c).cloneNode(true);
    qa("a", label).forEach(function (a) { a.remove(); }); // the wording only, not the Privacy and Terms links
    var text = label.textContent.replace(/\s+/g, " ").replace(/[\s\u00b7]+$/, "").trim();
    var send = function () {
      var f = q("iframe", c); if (!f || !f.contentWindow) return;
      try { if (f.contentWindow.location.href === "about:blank") return; } catch (e) {} // not loaded yet; its load event sends
      var origin; try { origin = new URL(f.src).origin; } catch (e) { return; }
      f.contentWindow.postMessage({ type: "houndstack:sms-consent", consent: box.checked, at: at, text: text, page: location.href.split("#")[0] }, origin);
    };
    box.addEventListener("change", function () { at = new Date().toISOString(); send(); });
    c.addEventListener("load", function (e) { if (e.target.tagName === "IFRAME") send(); }, true);
    window.addEventListener("pageshow", function (e) { if (e.persisted) send(); });
    send(); // an eager form can finish loading before this script runs
  });

  // The form says how tall it is (the payment step adds about 1000px, the done page is short); its frame follows.
  // Only a message from that frame's own window and origin counts. The CSS heights stay as the first guess.
  window.addEventListener("message", function (e) {
    var d = e.data; if (!d || d.type !== "houndstack:embed-height") return;
    qa(".form-card iframe").forEach(function (f) {
      if (f.contentWindow !== e.source) return;
      try { if (new URL(f.src).origin !== e.origin) return; } catch (x) { return; }
      var h = Math.ceil(+d.height); if (!(h >= 300 && h <= 12000)) return;
      var was = f.getBoundingClientRect().height;
      f.style.height = h + "px";
      if (h < was - 400 && f.getBoundingClientRect().top < 0) f.closest(".form-card").scrollIntoView({ block: "start" }); // a short done page: show it, not the footer
    });
  });

  // Plan cards and table rows set the starter's schedule, or go to the form
  doc.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-freq]");
    if (!t || e.target.closest(".quote-starter") || e.target.closest("a")) return;
    var v = t.getAttribute("data-freq");
    if (setFreq(v)) { var sel = q('[name="frequency"]', starter); starter.scrollIntoView({ behavior: "smooth", block: "start" }); sel.focus({ preventScroll: true }); }
    else { var form = doc.getElementById("form"); if (form) form.scrollIntoView({ behavior: "smooth", block: "start" }); }
  });

  // Sticky bar: quote mode waits until the first screen is scrolled by; both modes step aside for the form and the footer
  var bar = q(".action-bar");
  if (bar) {
    var mode = bar.getAttribute("data-mode"), on = {};
    var watch = qa(".quote-starter, .form-card, footer.site");
    var heroSec = mode === "quote" ? q("main > section, main > div") : null;
    if (heroSec) watch.push(heroSec);
    var apply = function () {
      var hide = Object.keys(on).some(function (k) { return on[k]; });
      bar.classList.toggle("is-hidden", hide);
      if (hide) bar.setAttribute("aria-hidden", "true"); else bar.removeAttribute("aria-hidden");
    };
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { on[watch.indexOf(e.target)] = e.isIntersecting; });
        apply();
      });
      watch.forEach(function (n) { io.observe(n); });
    } else {
      bar.classList.remove("is-hidden");
    }
  }

  // Events (dormant while measurement is off)
  if (live) {
    var where = function (a) {
      if (a.closest(".action-bar")) return "sticky";
      if (a.closest("header.site")) return "nav";
      if (a.closest("footer.site")) return "footer";
      if (a.closest(".hero-text, .page-hero")) return "hero";
      return "inline";
    };
    doc.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a, button.qs-go");
      if (!a) return;
      var href = a.getAttribute("href") || "";
      if (/^tel:/.test(href)) track("call_click", { location: where(a) });
      else if (a.classList.contains("btn-primary") || /contact|#form/.test(href)) track("cta_click", { location: where(a), label: a.textContent.trim() });
    });
    // On the card, not the frame: the quote starter swaps in a new frame when the ZIP changes
    qa(".form-card").forEach(function (c) {
      var fired = false, once = function () { if (!fired) { fired = true; track("form_start", {}); } };
      c.addEventListener("focusin", function (e) { if (e.target.tagName === "IFRAME") once(); });
      c.addEventListener("mouseover", function (e) { if (e.target.tagName === "IFRAME") window.addEventListener("blur", once, { once: true }); });
    });
    if (/\/thank-you(\.html)?$/.test(location.pathname) && /\/contact(\.html)?(\?|#|$)/.test(doc.referrer) && doc.referrer.indexOf(location.origin) === 0) {
      var seen = {};
      try { seen = JSON.parse(localStorage.getItem("ddd_seen") || "{}"); } catch (e) {}
      Object.keys(seen).forEach(function (x) { if (typeof window.gtag === "function") window.gtag("event", "form_submit", { experiment: x, variant: asg[x] }); });
    }
  }
})();
