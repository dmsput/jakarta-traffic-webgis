/* Latar skyline kota malam: gedung berlapis (parallax), Monas, bulan, bintang, dan lalu lintas di jalan. */
(function () {
  var cv = document.getElementById("skyline");
  if (!cv) return;
  var ctx = cv.getContext("2d");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W, H, dpr, ROAD = 46, layers, stars, twinks, cars, mx = 0, tx = 0, monas;

  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeLayer(rand, o) {
    var c = document.createElement("canvas");
    c.width = Math.ceil((W + 120) * dpr); c.height = Math.ceil(H * dpr);
    var g = c.getContext("2d"); g.scale(dpr, dpr);
    var base = H - ROAD, wins = [], x = -60;
    while (x < W + 60) {
      var w = o.minW + rand() * (o.maxW - o.minW);
      var h = o.minH + rand() * (o.maxH - o.minH);
      g.fillStyle = o.fill; g.fillRect(x + 60, base - h, w, h);
      if (rand() < 0.35) { g.fillRect(x + 60 + w / 2 - 1, base - h - 14 - rand() * 18, 2, 18); }      // antena
      for (var wy = base - h + 8; wy < base - 8; wy += 9) {
        for (var wx = x + 60 + 5; wx < x + 60 + w - 6; wx += 7) {
          if (rand() < o.wa) {
            g.globalAlpha = 0.35 + rand() * 0.65; g.fillStyle = o.win; g.fillRect(wx, wy, 3, 4);
            if (rand() < 0.04) wins.push([wx, wy]);
          }
        }
      }
      g.globalAlpha = 1; x += w + o.gap + rand() * 6;
    }
    return { c: c, par: o.par, wins: wins, color: o.win };
  }

  function build() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    var r = cv.getBoundingClientRect(); W = r.width; H = r.height;
    cv.width = Math.ceil(W * dpr); cv.height = Math.ceil(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var rand = rng(11);
    layers = [
      makeLayer(rand, { minH: 50, maxH: 130, minW: 26, maxW: 58, fill: "#121a47", win: "#6f82c9", wa: 0.22, par: 6, gap: 2 }),
      makeLayer(rand, { minH: 80, maxH: 220, minW: 34, maxW: 80, fill: "#0b1233", win: "#ffd98a", wa: 0.42, par: 14, gap: 3 }),
      makeLayer(rand, { minH: 60, maxH: 160, minW: 40, maxW: 100, fill: "#060a20", win: "#ffe7b0", wa: 0.5, par: 26, gap: 6 })
    ];
    stars = []; for (var i = 0; i < 90; i++) stars.push([rand() * W, rand() * (H * 0.55), 0.4 + rand() * 1.1, rand() * 6.28]);
    twinks = [];
    layers.forEach(function (L, li) { L.wins.forEach(function (w) { twinks.push({ L: li, x: w[0], y: w[1], p: rand() * 6.28, s: 0.6 + rand() * 1.6 }); }); });
    cars = []; for (var k = 0; k < 16; k++) cars.push({ lane: k % 2, x: rand() * (W + 200), v: 40 + rand() * 90, len: 24 + rand() * 40 });
    monas = { x: W * 0.7 };
  }

  function drawMonas(par) {
    var x = monas.x + mx * par, base = H - ROAD, g = ctx;
    g.fillStyle = "#070c27";
    g.fillRect(x - 26, base - 10, 52, 10); g.fillRect(x - 18, base - 20, 36, 10);
    g.beginPath(); g.moveTo(x - 4, base - 20); g.lineTo(x + 4, base - 20); g.lineTo(x + 1.5, base - 150); g.lineTo(x - 1.5, base - 150); g.closePath(); g.fill();
    g.fillRect(x - 9, base - 100, 18, 3);
    g.beginPath(); g.moveTo(x - 7, base - 150); g.lineTo(x + 7, base - 150); g.lineTo(x + 4, base - 142); g.lineTo(x - 4, base - 142); g.closePath(); g.fill();
    return { x: x, y: base - 156 };
  }

  var t0 = performance.now();
  function frame(now) {
    var t = (now - t0) / 1000;
    mx += (tx - mx) * 0.05;
    var sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#050816"); sky.addColorStop(0.55, "#141c55"); sky.addColorStop(0.9, "#3b2a78"); sky.addColorStop(1, "#6a3a86");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

    stars.forEach(function (s) { ctx.globalAlpha = 0.25 + 0.75 * Math.abs(Math.sin(t * 0.8 + s[3])); ctx.fillStyle = "#cfe0ff"; ctx.fillRect(s[0], s[1], s[2], s[2]); });
    ctx.globalAlpha = 1;

    var mxp = W * 0.84, myp = H * 0.2, mg = ctx.createRadialGradient(mxp, myp, 4, mxp, myp, 90);
    mg.addColorStop(0, "rgba(255,244,214,.55)"); mg.addColorStop(1, "rgba(255,244,214,0)");
    ctx.fillStyle = mg; ctx.fillRect(mxp - 90, myp - 90, 180, 180);
    ctx.fillStyle = "#fff6dc"; ctx.beginPath(); ctx.arc(mxp, myp, 15, 0, 6.28); ctx.fill();

    layers.forEach(function (L, i) {
      ctx.drawImage(L.c, -60 + mx * L.par, 0, W + 120, H);
      if (i === 1) {
        var f = drawMonas(L.par);
        var fg = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, 26 + Math.sin(t * 5) * 3);
        fg.addColorStop(0, "rgba(255,210,90,.95)"); fg.addColorStop(1, "rgba(255,160,40,0)");
        ctx.fillStyle = fg; ctx.fillRect(f.x - 30, f.y - 30, 60, 60);
      }
    });

    ctx.globalCompositeOperation = "lighter";
    twinks.forEach(function (w) {
      var L = layers[w.L], a = Math.max(0, Math.sin(t * w.s + w.p));
      ctx.globalAlpha = a * 0.9; ctx.fillStyle = L.color;
      ctx.fillRect(-60 + mx * L.par + w.x, w.y, 3, 4);
    });
    ctx.globalAlpha = 1;

    var ry = H - ROAD;
    ctx.globalCompositeOperation = "source-over";
    var rg = ctx.createLinearGradient(0, ry, 0, H); rg.addColorStop(0, "#0a0f2b"); rg.addColorStop(1, "#04060f");
    ctx.fillStyle = rg; ctx.fillRect(0, ry, W, ROAD);
    ctx.fillStyle = "rgba(255,255,255,.35)";
    for (var dx = -((t * 30) % 40); dx < W; dx += 40) ctx.fillRect(dx, ry + ROAD / 2 - 1, 20, 2);

    ctx.globalCompositeOperation = "lighter";
    cars.forEach(function (c) {
      var dir = c.lane ? -1 : 1, y = ry + (c.lane ? 30 : 10);
      c.x += dir * c.v * (reduce ? 0 : 1 / 60);
      if (dir > 0 && c.x > W + c.len) c.x = -c.len; if (dir < 0 && c.x < -c.len) c.x = W + c.len;
      var gr = ctx.createLinearGradient(c.x, 0, c.x - dir * c.len, 0);
      var col = dir > 0 ? "255,236,170" : "255,70,90";
      gr.addColorStop(0, "rgba(" + col + ",.95)"); gr.addColorStop(1, "rgba(" + col + ",0)");
      ctx.fillStyle = gr; ctx.fillRect(Math.min(c.x, c.x - dir * c.len), y, c.len, 3);
    });
    ctx.globalCompositeOperation = "source-over";
    if (!reduce) requestAnimationFrame(frame);
  }

  window.addEventListener("pointermove", function (e) { tx = e.clientX / window.innerWidth - 0.5; }, { passive: true });
  var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { build(); if (reduce) frame(performance.now()); }, 150); });
  build();
  if (reduce) frame(performance.now()); else requestAnimationFrame(frame);
})();
