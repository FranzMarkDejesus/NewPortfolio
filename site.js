// Theme toggle (remembered)
(function () {
  var btn = document.getElementById("themeBtn");
  function apply(t) {
    document.documentElement.setAttribute("data-theme", t);
    if (btn) btn.textContent = t === "light" ? "☀️" : "🌙";
  }
  var saved = null;
  try { saved = localStorage.getItem("theme"); } catch (e) {}
  apply(saved || "dark");
  if (btn) btn.addEventListener("click", function () {
    var next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
    apply(next);
    try { localStorage.setItem("theme", next); } catch (e) {}
  });
})();

// Mobile menu
(function () {
  var menu = document.getElementById("menuBtn");
  var links = document.getElementById("navLinks");
  if (menu && links) menu.addEventListener("click", function () { links.classList.toggle("open"); });
})();

// Scroll reveal + animated skill bars
(function () {
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add("show");
      var fill = e.target.querySelector(".fill");
      if (fill) fill.style.width = fill.dataset.w + "%";
      io.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach(function (el, i) {
    el.style.transitionDelay = (i % 4) * 80 + "ms";
    io.observe(el);
  });
})();

// Lightbox for project screenshots
(function () {
  var imgs = document.querySelectorAll(".shots img");
  if (!imgs.length) return;
  var box = document.createElement("div");
  box.className = "lightbox";
  box.innerHTML = "<img alt=''>";
  document.body.appendChild(box);
  imgs.forEach(function (img) {
    img.addEventListener("click", function () {
      box.querySelector("img").src = img.src;
      box.querySelector("img").alt = img.alt;
      box.classList.add("open");
    });
  });
  box.addEventListener("click", function () { box.classList.remove("open"); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") box.classList.remove("open"); });
})();

/* =====================================================
   EXTRA EFFECTS
   ===================================================== */
var REDUCE = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var FINE = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

// Scroll progress bar, header shadow, back-to-top button
(function () {
  var bar = document.createElement("div");
  bar.className = "progress";
  document.body.appendChild(bar);
  var toTop = document.createElement("button");
  toTop.className = "to-top";
  toTop.setAttribute("aria-label", "Back to top");
  toTop.textContent = "↑";
  document.body.appendChild(toTop);
  toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  var header = document.querySelector("header");
  var ticking = false;
  function update() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var y = window.scrollY || h.scrollTop;
    bar.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";
    toTop.classList.toggle("show", y > 500);
    if (header) header.classList.toggle("scrolled", y > 10);
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
})();

// Cursor spotlight that follows the mouse smoothly
(function () {
  if (REDUCE || !FINE) return;
  var g = document.createElement("div");
  g.className = "cursor-glow";
  document.body.appendChild(g);
  var x = 0, y = 0, tx = 0, ty = 0, running = false;
  function loop() {
    x += (tx - x) * 0.12;
    y += (ty - y) * 0.12;
    g.style.transform = "translate(" + x + "px," + y + "px)";
    requestAnimationFrame(loop);
  }
  window.addEventListener("mousemove", function (e) {
    tx = e.clientX; ty = e.clientY;
    if (!running) { running = true; x = tx; y = ty; loop(); }
    g.classList.add("on");
  });
  document.addEventListener("mouseleave", function () { g.classList.remove("on"); });
})();

// 3D tilt on cards
(function () {
  if (REDUCE || !FINE) return;
  document.querySelectorAll(".tech, .testi, .cert, .post").forEach(function (el) {
    el.addEventListener("mousemove", function (e) {
      var r = el.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transition = "transform .1s ease-out, border-color .25s, box-shadow .25s";
      el.style.transitionDelay = "0ms";
      el.style.transform = "perspective(800px) rotateX(" + (-py * 8) + "deg) rotateY(" + (px * 8) + "deg) translateY(-5px)";
    });
    el.addEventListener("mouseleave", function () {
      el.style.transition = "";
      el.style.transform = "";
    });
  });
})();

// Magnetic buttons
(function () {
  if (REDUCE || !FINE) return;
  document.querySelectorAll(".btn").forEach(function (b) {
    b.addEventListener("mousemove", function (e) {
      var r = b.getBoundingClientRect();
      var dx = (e.clientX - (r.left + r.width / 2)) * 0.25;
      var dy = (e.clientY - (r.top + r.height / 2)) * 0.35;
      b.style.transform = "translate(" + dx + "px," + (dy - 3) + "px)";
    });
    b.addEventListener("mouseleave", function () { b.style.transform = ""; });
  });
})();

// Click ripple on buttons
document.addEventListener("click", function (e) {
  var b = e.target.closest && e.target.closest(".btn");
  if (!b || REDUCE) return;
  var r = b.getBoundingClientRect();
  var d = Math.max(r.width, r.height);
  var s = document.createElement("span");
  s.className = "ripple";
  s.style.width = s.style.height = d + "px";
  s.style.left = (e.clientX - r.left - d / 2) + "px";
  s.style.top = (e.clientY - r.top - d / 2) + "px";
  b.appendChild(s);
  setTimeout(function () { s.remove(); }, 650);
});

// Floating particle network in the background
(function () {
  if (REDUCE) return;
  var c = document.createElement("canvas");
  c.id = "bg-canvas";
  document.body.insertBefore(c, document.body.firstChild);
  var ctx = c.getContext("2d");
  var w = 0, h = 0, dpr = 1, pts = [], mouse = { x: -9999, y: -9999 }, raf = null;

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = c.width = Math.floor(innerWidth * dpr);
    h = c.height = Math.floor(innerHeight * dpr);
    c.style.width = innerWidth + "px";
    c.style.height = innerHeight + "px";
    var n = Math.round(Math.min(70, (innerWidth * innerHeight) / 22000));
    pts = [];
    for (var i = 0; i < n; i++) {
      pts.push({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35 * dpr, vy: (Math.random() - 0.5) * 0.35 * dpr,
        r: (Math.random() * 1.6 + 0.6) * dpr
      });
    }
  }

  function frame() {
    ctx.clearRect(0, 0, w, h);
    var link = 130 * dpr;
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(124,92,255,.55)";
      ctx.fill();
      for (var j = i + 1; j < pts.length; j++) {
        var q = pts[j], dx = p.x - q.x, dy = p.y - q.y, dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < link) {
          ctx.strokeStyle = "rgba(34,211,238," + (0.22 * (1 - dist / link)) + ")";
          ctx.lineWidth = dpr * 0.8;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
      var mx = p.x - mouse.x, my = p.y - mouse.y, md = Math.sqrt(mx * mx + my * my);
      if (md < link * 1.3) {
        ctx.strokeStyle = "rgba(124,92,255," + (0.35 * (1 - md / (link * 1.3))) + ")";
        ctx.lineWidth = dpr;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }
    raf = requestAnimationFrame(frame);
  }

  size();
  frame();
  var t;
  window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(size, 200); });
  window.addEventListener("mousemove", function (e) { mouse.x = e.clientX * dpr; mouse.y = e.clientY * dpr; });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { cancelAnimationFrame(raf); raf = null; }
    else if (!raf) frame();
  });
})();

// Smooth fade between pages
(function () {
  if (REDUCE) return;
  window.addEventListener("pageshow", function (e) {
    if (e.persisted) document.body.classList.remove("leaving");
  });
  document.querySelectorAll("a[href]").forEach(function (a) {
    var href = a.getAttribute("href");
    if (!href || href.charAt(0) === "#" || /^(https?:|mailto:|tel:)/.test(href) || a.target === "_blank" || a.hasAttribute("download")) return;
    a.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      document.body.classList.add("leaving");
      setTimeout(function () { window.location.href = href; }, 250);
    });
  });
})();
