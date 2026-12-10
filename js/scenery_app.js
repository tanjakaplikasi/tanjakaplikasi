/* =========================================================
   LATAR BERANIMASI UNTUK LAYAR UTAMA APLIKASI (opsional)
   ---------------------------------------------------------
   Memasang latar pemandangan beranimasi (lihat scenery.js) di belakang layar-layar RINGAN
   seperti layar pembuka, menu, profil, nilai, toko, lencana, dan pengaturan.
   Layar game/kanvas tidak diberi latar ini agar permainan tetap lancar.

   - Tidak mengubah berkas CSS/JS lain: latar lama (#app / .sp-bg) hanya dibuat transparan
     selama latar baru aktif, lalu kembali seperti semula di layar lain.
   - Suasana mengikuti pilihan pengguna (tombol 🎨 di layar pilih karakter atau di bar atas),
     atau jam di perangkat bila belum memilih.
   - Animasi berhenti saat tab tidak terlihat (hemat baterai) dan mati bila pengguna memilih
     "kurangi gerakan" di perangkatnya.

   Matikan seluruhnya: tambahkan  <script>window.PP_SCENE_APP_OFF = true;</script>  sebelum berkas ini,
   atau hapus baris <script src="js/scenery_app.js"> di index.html.
   Ubah daftar layar: edit larik SCREENS di bawah.
   ========================================================= */
(function () {
  'use strict';
  if (window.PP_SCENE_APP_OFF || !window.PPScenery) return;
  const SCREENS = ['splash', 'profil', 'profil-guru', 'pengaturan', 'nilai', 'toko', 'lencana', 'games'];
  const D = document;

  const css = `
  #ppSceneApp{position:fixed;inset:0;z-index:0;display:none}
  body.pp-scene #ppSceneApp{display:block}
  body.pp-scene #game{z-index:1}
  body.pp-scene #app,body.pp-scene .sp-bg{background:transparent!important}
  #ppSceneApp.pp-paused *,#ppSceneApp.pp-paused *::before{animation-play-state:paused!important}
  .hud-btn#hudTheme{font-size:1.15rem;line-height:1;padding:0;display:inline-flex;align-items:center;justify-content:center}
  @media (max-width:420px){#hudTheme{display:none!important}}
  body[data-screen="menu"] #hudTheme{display:none!important}`;
  const st = D.createElement('style'); st.id = 'pp-scenery-app-css'; st.textContent = css; D.head.appendChild(st);

  let layer = null, scene = null;
  function ensure() {
    if (layer) return;
    const game = D.getElementById('game');
    layer = D.createElement('div'); layer.id = 'ppSceneApp'; layer.setAttribute('aria-hidden', 'true');
    D.body.insertBefore(layer, game || D.body.firstChild);
    scene = PPScenery.mount(layer, { theme: PPScenery.pref(), lite: true });
  }
  function sync() {
    const on = SCREENS.indexOf(D.body.dataset.screen) >= 0;
    if (on) { ensure(); scene.set(PPScenery.pref()); }
    D.body.classList.toggle('pp-scene', on);
  }

  /* tombol 🎨 di bar atas (bila bar atas ada dan cukup lebar) */
  function addThemeBtn() {
    const hud = D.getElementById('hud'); if (!hud || D.getElementById('hudTheme')) return;
    const b = D.createElement('button'); b.type = 'button'; b.id = 'hudTheme'; b.className = 'hud-btn nosfx';
    b.setAttribute('aria-label', 'Ganti suasana latar'); b.title = 'Ganti suasana latar'; b.textContent = '🎨';
    const exit = hud.querySelector('.hud-exit'); hud.insertBefore(b, exit || null);
    b.addEventListener('click', () => {
      const nm = PPScenery.cycle();
      if (scene) scene.set(nm);
      try { PP.ui.toast('Suasana: ' + PPScenery.label(nm)); } catch (e) { }
    });
  }

  function init() {
    new MutationObserver(sync).observe(D.body, { attributes: true, attributeFilter: ['data-screen'] });
    D.addEventListener('visibilitychange', () => { if (layer) layer.classList.toggle('pp-paused', D.hidden); });
    window.addEventListener('storage', e => { if (e.key === 'pp_theme' && scene) scene.set(PPScenery.pref()); });
    addThemeBtn(); sync();
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init); else init();
})();
