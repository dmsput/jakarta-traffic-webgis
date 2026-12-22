/* Dashboard WebGIS: peta Leaflet + daftar kamera + mode simulasi (opsional, berlabel jelas). */
(function () {
  var COLORS = { lengang: "#34e5c0", lancar: "#ffc857", padat: "#ff4d6d" };
  var LABEL = { lengang: "Lengang", lancar: "Lancar", padat: "Padat" };
  var ACC = { landmark: "±300 m (landmark)", kelurahan: "±2 km (kelurahan)", koridor: "±3 km (koridor)" };
  var SEED_IDX = { lengang: 18, lancar: 50, padat: 82 };

  var st = window.STATIONS.map(function (s) { return Object.assign({}, s, { base: s.status, idx: SEED_IDX[s.status], hist: [], cnt: null }); });
  var sim = false, filter = "all", timer = null, markers = {};

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function statusOf(i) { return i < 35 ? "lengang" : i < 65 ? "lancar" : "padat"; }
  function resText(r) { return r[0] + "×" + r[1]; }

  /* ---------- KPI ---------- */
  function kpis() {
    document.getElementById("kTested").textContent = st.length;
    document.getElementById("kPadat").textContent = st.filter(function (s) { return s.status === "padat"; }).length;
    var maxH = Math.max.apply(null, st.map(function (s) { return s.resolution[1]; }));
    document.getElementById("kRes").textContent = maxH + "p";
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
    if (sim && s.cnt) {
      h += '<div><span class="k">Indeks kepadatan:</span> ' + Math.round(s.idx) + "/100</div>" +
        '<div><span class="k">Kendaraan/menit:</span> ' + s.cnt.total + " (mobil " + s.cnt.car + ", truk " + s.cnt.truck + ", bus " + s.cnt.bus + ")</div>";
    } else {
      h += "<div>" + esc(s.note) + "</div>";
    }
    h += '<div class="k" style="margin-top:6px">Resolusi ' + resText(s.resolution) + "<br>" + (sim ? "Angka kepadatan: SIMULASI acak" : "Diamati " + esc(s.observedAt)) + "<br>Posisi: " + (s.accuracy ? ACC[s.accuracy] : "belum dipetakan") + "</div></div>";
    return h;
  }

  var bounds = [];
  st.forEach(function (s) {
    if (!s.coord) return;
    var m = L.marker(s.coord, { icon: icon(s), title: s.name, keyboard: true }).addTo(map).bindPopup(function () { return popup(s); });
    markers[s.id] = m; bounds.push(s.coord);
  });
  map.fitBounds(bounds, { padding: [48, 48], maxZoom: 12 });

  /* ---------- DAFTAR ---------- */
  function spark(s) {
    var n = s.hist.length; if (n < 2) return "";
    var pts = s.hist.map(function (v, i) { return (i / (n - 1) * 100).toFixed(1) + "," + (24 - v / 100 * 22).toFixed(1); }).join(" ");
    return '<svg class="spark" viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden="true"><polyline points="' + pts +
      '" fill="none" stroke="' + COLORS[s.status] + '" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>';
  }
  function renderList() {
    var box = document.getElementById("list"); box.textContent = "";
    st.filter(function (s) { return filter === "all" || s.status === filter; }).forEach(function (s) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "station"; b.style.setProperty("--c", COLORS[s.status]);
      b.innerHTML = '<div class="row"><span class="nm">' + esc(s.name) + '</span><span class="st">' + LABEL[s.status] + "</span></div>" +
        '<div class="meta">' + esc(s.corridor) + " · " + resText(s.resolution) +
        (s.coord ? "" : '<span class="tag">belum dipetakan</span>') + ' <span class="simtag">· simulasi</span></div>' + (sim ? spark(s) : "");
      b.addEventListener("click", function () {
        var m = markers[s.id]; if (!m) return;
        map.flyTo(s.coord, 14, { duration: 0.9 }); m.openPopup();
        document.getElementById("map").scrollIntoView({ block: "nearest", behavior: "smooth" });
      });
      box.appendChild(b);
    });
  }
  function renderChips() {
    var box = document.getElementById("chips");
    [["all", "Semua"], ["padat", "Padat"], ["lancar", "Lancar"], ["lengang", "Lengang"]].forEach(function (c) {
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
    sim = e.target.checked; document.body.classList.toggle("sim", sim);
    if (sim) { tick(); timer = setInterval(tick, 2000); }
    else { clearInterval(timer); st.forEach(function (s) { s.status = s.base; s.idx = SEED_IDX[s.base]; s.hist = []; s.cnt = null; }); renderList(); refreshMarkers(); }
    kpis();
  });
  kpis(); renderChips(); renderList();
})();
