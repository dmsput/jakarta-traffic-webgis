/* Dashboard WebGIS: peta Leaflet + daftar kamera + mode simulasi (opsional, berlabel jelas). */
(function () {
  var COLORS = { lengang: "#34e5c0", lancar: "#ffc857", padat: "#ff4d6d", belum: "#8fb4ff" };
  var LABEL = { lengang: "Lengang", lancar: "Lancar", padat: "Padat", belum: "Belum dinilai" };
  var ACC = { landmark: "±300 m (landmark)", kelurahan: "±2 km (kelurahan)", koridor: "±3 km (koridor)", ruas: "±1 km (di jalan tol, KM diperkirakan)",
    segmen: "±2 km (antara dua simpang susun, dihitung dari KM)", "segmen-tengah": "±2 km (antara dua simpang susun)", jalan: "±2 km (menurut nama jalan)" };
  var SEED_IDX = { lengang: 18, lancar: 50, padat: 82, belum: 50 };

  var st = window.STATIONS.map(function (s) { return Object.assign({}, s, { base: s.status, idx: SEED_IDX[s.status], hist: [], cnt: null }); });
  var sim = false, filter = "all", query = "", timer = null, markers = {};

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function statusOf(i) { return i < 35 ? "lengang" : i < 65 ? "lancar" : "padat"; }
  function resText(r) { return r ? r[0] + "×" + r[1] : "resolusi tidak terbaca"; }

  /* ---------- KPI ---------- */
  function kpis() {
    document.getElementById("kTested").textContent = st.length;
    document.getElementById("kPadat").textContent = st.filter(function (s) { return s.status === "padat"; }).length;
    // teks pendamping dihitung dari data, bukan ditulis mati
    var withRes = st.filter(function (s) { return s.resolution; });
    var maxH = Math.max.apply(null, withRes.map(function (s) { return s.resolution[1]; }));
    document.getElementById("kRes").textContent = maxH + "p";
    var corridors = {}; st.forEach(function (s) { corridors[s.corridor] = 1; });
    var observed = st.filter(function (s) { return s.base !== "belum"; }).length;
    document.getElementById("kTestedSub").textContent = Object.keys(corridors).length + " ruas/sumber · " + st.filter(function (s) { return s.coord; }).length + " berpenanda";
    document.getElementById("kPadatSub").textContent = "dari " + observed + " kamera yang sempat dinilai";
    var low = withRes.reduce(function (a, s) { return s.resolution[1] < a.resolution[1] ? s : a; });
    document.getElementById("kResSub").textContent = "terendah: " + resText(low.resolution) + " · " + (st.length - withRes.length) + " belum terbaca";
  }

  /* ---------- PETA ---------- */
  var map = L.map("map", { zoomControl: true, attributionControl: true });
  // Ubin standar OSM (tanpa kunci API); tampilan gelap dibuat lewat filter CSS pada .leaflet-tile-pane.
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19
  }).addTo(map);

  function icon(s) {
    return L.divIcon({ className: "", iconSize: [22, 22], iconAnchor: [11, 11],
      html: '<div class="mk" style="--c:' + COLORS[s.status] + '"><b></b><i></i></div>' });
  }
  function popup(s) {
    var h = '<div class="pop" style="--c:' + COLORS[s.status] + '"><h3>' + esc(s.name) + "</h3>" +
      '<div class="k">' + esc(s.corridor) + "</div>" +
      '<div style="margin:8px 0"><span class="pill">' + LABEL[s.status] + "</span>" + (sim ? ' <span class="simtag">simulasi</span>' : "") + "</div>";
    if (!sim && s.stream) {
      h += '<div class="cam" data-id="' + esc(s.id) + '"><video muted playsinline autoplay disablePictureInPicture ' +
        'controlslist="nodownload noplaybackrate" aria-label="Siaran langsung ' + esc(s.name) + '"></video>' +
        '<div class="cam-msg" role="status">Menghubungkan ke kamera…</div><span class="cam-live">LIVE</span></div>' +
        '<div class="k" style="font-size:11px;margin:4px 0 8px">Disiarkan langsung dari server operator; tidak direkam di situs ini.</div>';
    }
    if (!sim && !s.stream) h += '<div class="k" style="margin:4px 0 8px">Kamera ini tidak punya siaran live yang bisa diputar di sini (hanya pengamatan manual).</div>';
    if (sim && s.cnt) {
      h += '<div><span class="k">Indeks kepadatan:</span> ' + Math.round(s.idx) + "/100</div>" +
        '<div><span class="k">Kendaraan/menit:</span> ' + s.cnt.total + " (mobil " + s.cnt.car + ", truk " + s.cnt.truck + ", bus " + s.cnt.bus + ")</div>";
    } else {
      h += "<div>" + esc(s.note) + "</div>";
    }
    h += '<div class="k" style="margin-top:6px">Resolusi ' + resText(s.resolution) + "<br>" + (sim ? "Angka kepadatan: SIMULASI acak" : (s.observedAt ? "Diamati " + esc(s.observedAt) : "Belum ada penilaian manual")) + "<br>Posisi: " + (s.accuracy ? ACC[s.accuracy] : "belum dipetakan") + "</div>" +
      (s.sourceUrl ? '<a class="live" href="' + esc(s.sourceUrl) + '" target="_blank" rel="noopener noreferrer">Lihat live di ' + esc(s.src || "Bina Marga") + ' ↗</a>' +
        '<div class="k" style="font-size:11px;margin-top:4px">Halaman resmi sumber; pilih kamera yang sama di sana.</div>' : "") + "</div>";
    return h;
  }

  var bounds = [];
  st.forEach(function (s) {
    if (!s.coord) return;
    var m = L.marker(s.coord, { icon: icon(s), title: s.name, keyboard: true }).addTo(map).bindPopup(function () { return popup(s); }, { minWidth: 288, maxWidth: 320, maxHeight: 400, autoPanPadding: [24, 24] });
    markers[s.id] = m; bounds.push(s.coord);
  });
  map.fitBounds(bounds, { padding: [48, 48], maxZoom: 12 });
  // penanda berdenyut hanya saat peta cukup dekat (ratusan animasi sekaligus memberatkan)
  function farClass() { map.getContainer().classList.toggle("far", map.getZoom() < 12); }
  map.on("zoomend", farClass); farClass();

  /* ---------- PEMUTAR LIVE (hanya saat popup terbuka; satu stream pada satu waktu) ---------- */
  var cam = { hls: null, el: null, timer: null };
  function stopCam() {
    clearTimeout(cam.timer);
    if (cam.hls) { cam.hls.destroy(); cam.hls = null; }
    if (cam.el) { cam.el.pause(); cam.el.removeAttribute("src"); cam.el.load(); cam.el = null; }
  }
  function startCam(root) {
    var box = root && root.querySelector(".cam"); if (!box) return;
    var s = st.filter(function (x) { return x.id === box.dataset.id; })[0]; if (!s || !s.stream) return;
    var v = box.querySelector("video"), msg = box.querySelector(".cam-msg");
    stopCam(); cam.el = v;
    function fail(text) { msg.textContent = text; box.classList.add("err"); stopCam(); }
    v.addEventListener("playing", function () { box.classList.add("ok"); clearTimeout(cam.timer); }, { once: true });
    cam.timer = setTimeout(function () { if (!box.classList.contains("ok")) fail("Kamera tidak merespons. Coba lagi nanti."); }, 25000);
    if (window.Hls && window.Hls.isSupported()) {
      var h = new window.Hls({ maxBufferLength: 8, capLevelToPlayerSize: true, lowLatencyMode: false });
      cam.hls = h; h.loadSource(s.stream); h.attachMedia(v);
      /* beberapa server menyalakan stream setelah diminta: playlist kosong ~10 dtk pertama, jadi manifes diulang sebelum dianggap gagal */
      var tries = 0;
      h.on(window.Hls.Events.ERROR, function (_e, d) {
        if (!d.fatal) return;
        if (tries < 4 && /manifest|levelEmpty/i.test(d.details || "")) {
          tries++; setTimeout(function () { if (cam.hls === h) h.loadSource(s.stream); }, 4000);
        } else fail("Stream tidak dapat dimuat (kamera mungkin offline).");
      });
    } else if (v.canPlayType("application/vnd.apple.mpegurl")) {
      v.src = s.stream; v.addEventListener("error", function () { fail("Stream tidak dapat dimuat (kamera mungkin offline)."); }, { once: true });
    } else { fail("Browser ini tidak mendukung pemutar HLS."); return; }
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  }
  map.on("popupopen", function (e) { startCam(e.popup.getElement()); });
  map.on("popupclose", stopCam);
  /* kamera tanpa posisi: diputar di dialog */
  var dlg = document.getElementById("camDlg");
  function openDialog(s) {
    map.closePopup();
    document.getElementById("camDlgBody").innerHTML = popup(s);
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    startCam(dlg);
  }
  dlg.addEventListener("close", stopCam);
  document.getElementById("camDlgX").addEventListener("click", function () { dlg.close ? dlg.close() : dlg.removeAttribute("open"); stopCam(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) { dlg.close(); } });
  document.addEventListener("visibilitychange", function () {
    if (!cam.el) return;
    if (document.hidden) { cam.el.pause(); if (cam.hls) cam.hls.stopLoad(); }
    else { if (cam.hls) cam.hls.startLoad(); var p = cam.el.play(); if (p && p.catch) p.catch(function () {}); }
  });

  /* ---------- DAFTAR ---------- */
  function spark(s) {
    var n = s.hist.length; if (n < 2) return "";
    var pts = s.hist.map(function (v, i) { return (i / (n - 1) * 100).toFixed(1) + "," + (24 - v / 100 * 22).toFixed(1); }).join(" ");
    return '<svg class="spark" viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden="true"><polyline points="' + pts +
      '" fill="none" stroke="' + COLORS[s.status] + '" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>';
  }
  function renderList() {
    var box = document.getElementById("list"); box.textContent = "";
    var q = query.trim().toLowerCase();
    st.filter(function (s) {
      var okF = filter === "all" || (filter === "nopos" ? !s.coord : s.status === filter);
      return okF && (!q || (s.name + " " + s.corridor).toLowerCase().indexOf(q) !== -1);
    }).forEach(function (s) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "station"; b.style.setProperty("--c", COLORS[s.status]);
      b.innerHTML = '<div class="row"><span class="nm">' + esc(s.name) + '</span><span class="st">' + LABEL[s.status] + "</span></div>" +
        '<div class="meta">' + esc(s.corridor) + " · " + resText(s.resolution) +
        (s.coord ? "" : '<span class="tag">belum dipetakan</span>') + ' <span class="simtag">· simulasi</span></div>' + (sim ? spark(s) : "");
      b.addEventListener("click", function () {
        var m = markers[s.id]; if (!m) { openDialog(s); return; }
        if (map.getZoom() === 14 && map.getCenter().distanceTo(L.latLng(s.coord)) < 5) { m.openPopup(); return; }
        map.once("moveend", function () { m.openPopup(); });
        map.flyTo(s.coord, 14, { duration: 0.9 });
        document.getElementById("map").scrollIntoView({ block: "nearest", behavior: "smooth" });
      });
      box.appendChild(b);
    });
  }
  function renderChips() {
    var box = document.getElementById("chips");
    [["all", "Semua"], ["padat", "Padat"], ["lancar", "Lancar"], ["lengang", "Lengang"], ["belum", "Belum dinilai"], ["nopos", "Tanpa penanda"]].forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "chip"; b.textContent = c[1]; b.setAttribute("aria-pressed", String(c[0] === filter)); b.dataset.f = c[0];
      b.addEventListener("click", function () {
        filter = c[0]; box.querySelectorAll(".chip").forEach(function (x) { x.setAttribute("aria-pressed", String(x.dataset.f === filter)); });
        renderList();
      });
      box.appendChild(b);
    });
  }
  function refreshMarkers() { st.forEach(function (s) { if (markers[s.id]) { markers[s.id].setIcon(icon(s)); if (markers[s.id].isPopupOpen()) markers[s.id].getPopup().update(); } }); }

  /* ---------- SIMULASI (data acak, bukan data nyata) ---------- */
  function tick() {
    st.forEach(function (s) {
      s.idx = Math.max(4, Math.min(98, s.idx + (Math.random() - 0.5) * 26 + (SEED_IDX[s.base] - s.idx) * 0.05));
      s.hist.push(s.idx); if (s.hist.length > 30) s.hist.shift();
      s.status = statusOf(s.idx);
      var total = Math.round(s.idx * 0.9 + Math.random() * 8), truck = Math.round(total * (0.18 + Math.random() * 0.18)), bus = Math.round(total * 0.06);
      s.cnt = { total: total, truck: truck, bus: bus, car: Math.max(0, total - truck - bus) };
    });
    renderList(); refreshMarkers(); kpis();
  }
  document.getElementById("simToggle").addEventListener("change", function (e) {
    map.closePopup(); sim = e.target.checked; document.body.classList.toggle("sim", sim);
    if (sim) { tick(); timer = setInterval(tick, 2000); }
    else { clearInterval(timer); st.forEach(function (s) { s.status = s.base; s.idx = SEED_IDX[s.base]; s.hist = []; s.cnt = null; }); renderList(); refreshMarkers(); }
    kpis();
  });
  document.getElementById("q").addEventListener("input", function (e) { query = e.target.value; renderList(); });
  kpis(); renderChips(); renderList();
})();
