/* =========================================================
   OBJEK 3D AR — dibuka dari kamera Scan QR (tombol 📷).
   Kode QR berisi teks  PPAR:<id>  (contoh PPAR:segitiga). Saat kamera Scan QR membaca kode itu,
   objek 3D (berkas .glb di assets/ar/) muncul DI ATAS gambar kamera. Cara yang sama untuk HP dan laptop:
   - Satu jari / mouse: putar objek.  Cubit / roda mouse: besar-kecil.  Dua jari / klik kanan: geser.
   - Tombol "AR di HP" (hanya muncul di HP yang mendukung) memasang objek di lantai/meja lewat ARCore / Quick Look.
   Pustaka tampilan: <model-viewer> (Google). Dicari dulu di lib/model-viewer.min.js (bila Anda menaruh salinannya
   di situ, jalan tanpa internet), lalu CDN.
   Tautan langsung juga bisa:  index.html?ar=segitiga
   ========================================================= */
(function () {
  'use strict';
  var OBJ = [
    { id: 'segitiga', t: 'Segitiga Siku-siku AR', d: 'Segitiga siku-siku dengan tiga persegi di sisinya.' },
    { id: 'segitiga-polos', t: 'Segitiga Siku-siku Polos', d: 'Segitiga siku-siku tanpa keterangan.' },
    { id: 'rumus-pythagoras', t: 'Rumus Pythagoras', d: 'Rumus Pythagoras dalam bentuk 3D.' },
    { id: 'bendera-seimbang', t: 'Bendera Seimbang', d: 'Objek bendera pada tiang yang seimbang.' },
    { id: 'tiang-seimbang', t: 'Tiang Seimbang', d: 'Objek tiang yang seimbang.' }
  ];
  var BY = {}; OBJ.forEach(function (o) { BY[o.id] = o; });
  var VER = '3.5.0';
  var LIBS = [
    'lib/model-viewer.min.js',
    'https://ajax.googleapis.com/ajax/libs/model-viewer/' + VER + '/model-viewer.min.js',
    'https://cdn.jsdelivr.net/npm/@google/model-viewer@' + VER + '/dist/model-viewer.min.js'
  ];
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); };
  var url = function (id) { return new URL('assets/ar/' + id + '.glb', document.baseURI).href; };

  /* teks QR -> id objek ('' bila bukan kode AR). Terima PPAR:id, atau tautan yang memuat ?ar=id */
  function parse(text) {
    var t = String(text == null ? '' : text).trim(), m = /^PPAR:([a-z0-9-]{1,40})$/i.exec(t), id = '';
    if (m) id = m[1].toLowerCase();
    else { try { var u = new URL(t); id = String(u.searchParams.get('ar') || '').toLowerCase(); } catch (e) { } }
    return BY[id] ? id : '';
  }

  var libP = null;
  function loadScript(src) {
    return new Promise(function (ok, no) {
      var s = document.createElement('script'); s.type = 'module'; s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s);
    });
  }
  function loadLib() {
    if (window.customElements && customElements.get('model-viewer')) return Promise.resolve();
    if (libP) return libP;
    libP = (async function () {
      for (var i = 0; i < LIBS.length; i++) {
        try {
          await loadScript(LIBS[i]);
          await Promise.race([customElements.whenDefined('model-viewer'), new Promise(function (_, no) { setTimeout(no, 9000); })]);
          return;
        } catch (e) { }
      }
      libP = null; throw new Error('lib');
    })();
    return libP;
  }

  /* Decoder meshopt: 4 dari 5 model memakainya. Alamat bawaan model-viewer (versi "terbaru") bisa gagal,
     jadi dicoba beberapa alamat bersandar versi tetap; yang pertama bisa dijangkau dipakai. */
  var MESH = [
    'lib/meshopt_decoder.js',
    'https://cdn.jsdelivr.net/npm/meshoptimizer@0.20.0/meshopt_decoder.js',
    'https://unpkg.com/meshoptimizer@0.20.0/meshopt_decoder.js',
    'https://cdn.jsdelivr.net/npm/meshoptimizer@0.18.1/meshopt_decoder.js',
    'https://unpkg.com/meshoptimizer@0.18.1/meshopt_decoder.js'
  ];
  var meshP = null;
  function pickMesh() {
    if (meshP) return meshP;
    meshP = (async function () {
      for (var i = 0; i < MESH.length; i++) {
        try {
          var u = new URL(MESH[i], document.baseURI).href, ctl = new AbortController(), tm = setTimeout(function () { ctl.abort(); }, 8000);
          var r = await fetch(u, { signal: ctl.signal }); clearTimeout(tm);
          if (!r.ok) continue;
          var t = await r.text(); if (t.indexOf('MeshoptDecoder') < 0) continue;
          var MV = customElements.get('model-viewer'); if (MV) MV.meshoptDecoderLocation = u;
          return u;
        } catch (e) { }
      }
      meshP = null; return '';
    })();
    return meshP;
  }

  var css = document.createElement('style');
  css.textContent =
    '.ar-layer{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;background:linear-gradient(180deg,rgba(0,0,0,.28),rgba(0,0,0,0) 22%,rgba(0,0,0,0) 70%,rgba(0,0,0,.4))}' +
    '.ar-layer model-viewer{position:absolute;inset:0;width:100%;height:100%;--poster-color:transparent;background:transparent;outline:none}' +
    '.ar-head{position:relative;z-index:2;padding:10px 14px;pointer-events:none;color:#fff;text-shadow:0 2px 6px #000}' +
    '.ar-head b{display:block;font-size:1.25rem}.ar-head span{font-size:.95rem;opacity:.95}' +
    '.ar-bar{position:absolute;left:0;right:0;bottom:0;z-index:2;display:flex;flex-wrap:wrap;gap:10px;justify-content:center;padding:12px 14px}' +
    '.ar-hint{position:absolute;left:12px;right:12px;bottom:76px;z-index:2;text-align:center;pointer-events:none;color:#fff;font-weight:700;text-shadow:0 2px 6px #000;font-size:.95rem}' +
    '.ar-load{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:3;min-width:200px;padding:14px 18px;border-radius:16px;background:rgba(0,0,0,.72);color:#fff;font-weight:700;text-align:center;line-height:1.4}' +
    '.ar-load.err{background:rgba(160,30,30,.92)}' +
    '.ar-bar .scan-btn{min-height:46px}';
  document.head.appendChild(css);

  var cur = null; /* { layer, stage, frame } */

  function hide() {
    if (!cur) return;
    try { cur.layer.remove(); } catch (e) { }
    if (cur.frame) cur.frame.style.display = '';
    if (cur.msg) cur.msg.style.display = '';
    cur = null;
  }

  /* stage = elemen .scan-stage (berisi <video> kamera). o.onAgain = dipanggil saat tombol "Scan lagi". */
  function show(id, o) {
    o = o || {};
    var ob = BY[id], stage = o.stage || document.body;
    if (!ob) return false;
    hide();
    var frame = stage.querySelector('#scFrame'); if (frame) frame.style.display = 'none';
    var msg = stage.querySelector('#scMsg'); if (msg) msg.style.display = 'none';
    var layer = document.createElement('div'); layer.className = 'ar-layer';
    layer.innerHTML =
      '<div class="ar-head"><b>' + esc(ob.t) + '</b><span>' + esc(ob.d) + '</span></div>' +
      '<div class="ar-load" role="status" aria-live="polite">Memuat objek 3D…</div>' +
      '<div class="ar-hint">Geser untuk memutar · cubit untuk memperbesar</div>' +
      '<div class="ar-bar"><button type="button" class="scan-btn" data-ar="again">🔁 Scan lagi</button>' +
      '<button type="button" class="scan-btn" data-ar="reset">⟲ Atur ulang</button>' +
      '<button type="button" class="scan-btn" data-ar="spin">⏸ Putar otomatis</button>' +
      '<button type="button" class="scan-btn" data-ar="ar" hidden>📱 AR di HP</button></div>';
    stage.appendChild(layer);
    cur = { layer: layer, stage: stage, frame: frame, msg: msg };
    var load = layer.querySelector('.ar-load'), hint = layer.querySelector('.ar-hint'), mv = null;
    var fail = function (m) { load.className = 'ar-load err'; load.textContent = m; };

    loadLib().then(function () { return pickMesh(); }).then(function () {
      if (!cur || cur.layer !== layer) return;
      mv = document.createElement('model-viewer');
      mv.setAttribute('src', url(id));
      mv.setAttribute('alt', ob.t + ' (objek 3D)');
      mv.setAttribute('camera-controls', '');
      mv.setAttribute('auto-rotate', '');
      mv.setAttribute('auto-rotate-delay', '1500');
      mv.setAttribute('rotation-per-second', '25deg');
      mv.setAttribute('touch-action', 'none');
      mv.setAttribute('shadow-intensity', '1');
      mv.setAttribute('shadow-softness', '1');
      mv.setAttribute('environment-image', 'neutral');
      mv.setAttribute('exposure', '1.1');
      mv.setAttribute('interaction-prompt', 'none');
      mv.setAttribute('loading', 'eager');
      mv.setAttribute('ar', '');
      mv.setAttribute('ar-modes', 'webxr scene-viewer quick-look');
      mv.setAttribute('ar-scale', 'auto');
      mv.setAttribute('ar-placement', 'floor');
      mv.setAttribute('camera-orbit', '30deg 75deg auto');
      mv.setAttribute('min-camera-orbit', 'auto auto auto');
      layer.insertBefore(mv, layer.firstChild);
      mv.addEventListener('progress', function (e) {
        var p = e.detail && e.detail.totalProgress; if (p != null && p < 1) load.textContent = 'Memuat objek 3D… ' + Math.round(p * 100) + '%';
      });
      mv.addEventListener('load', function () {
        load.style.display = 'none';
        var b = layer.querySelector('[data-ar="ar"]'); if (b && mv.canActivateAR) b.hidden = false;
        setTimeout(function () { if (hint) hint.style.display = 'none'; }, 6000);
      });
      mv.addEventListener('error', function (e) {
        var d = e && e.detail, m = d && (d.sourceError && d.sourceError.message || d.type) || '';
        fail('Objek 3D gagal dimuat. Tekan Scan lagi.' + (m ? ' (' + String(m).slice(0, 90) + ')' : ''));
      });
      mv.addEventListener('ar-status', function (e) { if (e.detail && e.detail.status === 'failed') fail('AR di HP gagal. Pakai tampilan 3D ini saja.'); });
    }).catch(function () {
      fail('Pustaka 3D belum bisa dimuat. Hubungkan ke internet, lalu tekan Scan lagi.');
    });

    layer.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ar]'); if (!b) return;
      var a = b.dataset.ar;
      if (a === 'again') { hide(); if (o.onAgain) o.onAgain(); return; }
      if (!mv) return;
      if (a === 'reset') { mv.cameraOrbit = '30deg 75deg auto'; mv.fieldOfView = 'auto'; try { mv.jumpCameraToGoal(); } catch (x) { } }
      if (a === 'spin') { var on = mv.hasAttribute('auto-rotate'); if (on) mv.removeAttribute('auto-rotate'); else mv.setAttribute('auto-rotate', ''); b.textContent = on ? '▶ Putar otomatis' : '⏸ Putar otomatis'; }
      if (a === 'ar') { try { mv.activateAR(); } catch (x) { fail('AR di HP tidak didukung perangkat ini.'); } }
    });
    return true;
  }

  window.PPAR = { list: OBJ, parse: parse, show: show, hide: hide, src: url, qrText: function (id) { return 'PPAR:' + id; } };

  /* tautan langsung ?ar=id -> buka pemindai dengan objek itu di atas kamera */
  function deep() {
    var id = ''; try { id = parse(new URLSearchParams(location.search).get('ar') ? 'PPAR:' + new URLSearchParams(location.search).get('ar') : ''); } catch (e) { }
    if (!id) return;
    var n = 0, t = setInterval(function () {
      if (window.PPScan && PPScan.openAR) { clearInterval(t); PPScan.openAR(id); }
      else if (++n > 40) clearInterval(t);
    }, 250);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', deep); else deep();
})();
