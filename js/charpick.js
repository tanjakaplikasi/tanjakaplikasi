/* =========================================================
   PILIHAN KARAKTER — gaya game (panel kertas, pratinjau besar, bar kayu di bawah)
   ---------------------------------------------------------
   Tidak mengubah app.js. Modul ini "membungkus" layar profil siswa dan profil guru:
   - Kotak daftar karakter lama disembunyikan (radio-nya tetap ada, jadi formulir dan
     penyimpanan data berjalan persis seperti sebelumnya).
   - Diganti kartu kecil "Karakter: <nama>" + tombol Pilih/Ganti Karakter.
   - Tombol itu membuka layar pilihan karakter penuh: panel kertas berisi karakter,
     karakter pilihan tampil besar di tengah (dengan nama di atasnya), bar kayu di bawah
     berisi "Kembali", petunjuk, dan "Selesai".
   Karakter diambil dari PP.AV / PP.AVORDER (siswa) dan PP.AV_GURU / PP.GURU_ORDER (guru),
   jadi karakter baru otomatis ikut tampil.
   ========================================================= */
(function () {
  'use strict';
  if (!window.PP || !PP.screens) return;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sfx = n => { try { window.PPAudio && PPAudio.sfx && PPAudio.sfx(n); } catch (e) { } };
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  const css = `
  .avs.cp-hide{position:absolute!important;width:1px!important;height:1px!important;margin:-1px!important;padding:0!important;border:0!important;overflow:hidden!important;clip:rect(0 0 0 0)!important;clip-path:inset(50%)!important}
  .cp-card{display:flex;align-items:center;gap:12px;margin:6px 0 12px;padding:10px 12px;border:3px solid transparent;border-radius:14px;
    background:linear-gradient(#fffaf0,#fff3dc) padding-box,linear-gradient(120deg,#ffd36e,#ff8fab,#8ec5ff,#b79bff) border-box;box-shadow:0 3px 0 rgba(120,70,40,.25)}
  .cp-card-pic{width:66px;height:66px;flex:none;border-radius:16px;background:radial-gradient(circle at 50% 35%,#f4fbff,#bfe3f5);border:3px solid #6a9db8;display:flex;align-items:center;justify-content:center;overflow:hidden;cursor:pointer}
  .cp-card-pic img{height:92%;width:auto;max-width:92%;object-fit:contain}
  .cp-q{font:900 1.7rem Nunito,system-ui,sans-serif;color:#6a9db8}
  .cp-card-txt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
  .cp-card-lbl{font-weight:800;font-size:.9rem;color:#5a4630}
  .cp-card-name{font-size:1.1rem;color:#3a2418}
  .cp-card-name.none{opacity:.55;font-weight:600}
  .cp-card .cp-open{flex:none;white-space:nowrap}

  .cp-ov{position:fixed;inset:0;z-index:70;display:flex;flex-direction:column;font-family:Nunito,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;animation:cpIn .22s ease-out}
  .cp-bg{position:absolute;inset:0}
  .cp-bg:not(.sc-root){background:url(assets/img/bg_village.svg) center bottom/cover no-repeat,#7ec8f0}
  .cp-top{position:relative;flex:none;display:flex;align-items:center;gap:10px;overflow:hidden;background:linear-gradient(90deg,var(--ac1,#b4605a),var(--ac2,#9c4a44));border-bottom:4px solid #ffd36e;
    box-shadow:0 4px 0 rgba(0,0,0,.2),0 10px 26px rgba(0,0,0,.2);transition:background .5s;
    padding:calc(8px + env(safe-area-inset-top)) calc(14px + env(safe-area-inset-right)) 8px calc(16px + env(safe-area-inset-left))}
  .cp-top::after{content:"";position:absolute;top:0;bottom:0;width:30%;left:-40%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.38),transparent);animation:cpShine 5s ease-in-out infinite}
  .cp-top h2{flex:1;margin:0;color:#fff;font:900 clamp(1.1rem,3.2vw,1.75rem)/1.2 Nunito,system-ui,sans-serif;text-shadow:0 2px 0 rgba(0,0,0,.35)}
  .cp-top h2::before,.cp-top h2::after{content:"✦";color:#ffe27a;margin:0 .45em;font-size:.8em;display:inline-block;animation:cpTw 2.4s ease-in-out infinite}
  .cp-top h2::after{animation-delay:1.2s}
  .cp-themebox{position:relative;z-index:1;display:flex;align-items:center;gap:8px;flex:none}
  .cp-theme-lbl{background:rgba(0,0,0,.4);color:#fff;font:800 .8rem Nunito,system-ui,sans-serif;padding:3px 10px;border-radius:999px;opacity:0;transition:opacity .25s}
  .cp-theme-lbl.on{opacity:1}
  .cp-theme{width:42px;height:42px;border-radius:50%;border:3px solid #fff;background:rgba(255,255,255,.25);font-size:1.25rem;line-height:1;cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.25)}
  .cp-theme:hover{background:rgba(255,255,255,.4)}.cp-theme:focus-visible{outline:4px solid #ffcf4a}

  .cp-stage{position:relative;flex:1;min-height:0;overflow:auto;display:grid;grid-template-columns:minmax(0,1fr) minmax(210px,32%) minmax(0,1fr);gap:14px;align-items:center;
    padding:14px calc(16px + env(safe-area-inset-right)) 14px calc(16px + env(safe-area-inset-left))}
  .cp-lists{display:contents}
  .cp-l{grid-column:1;grid-row:1}.cp-mid{grid-column:2;grid-row:1}.cp-r{grid-column:3;grid-row:1}
  .cp-col{display:flex;flex-direction:column;gap:16px;min-width:0}
  .cp-panel{position:relative;border:4px solid transparent;border-radius:16px;padding:10px 12px 14px;
    background:linear-gradient(#fffaf0,#fbf0d6) padding-box,linear-gradient(120deg,#ffd36e,#ff8fab,#8ec5ff,#b79bff,#ffd36e) border-box;background-size:auto,300% 100%;animation:cpBorder 9s linear infinite;
    box-shadow:0 5px 0 rgba(120,70,40,.32),0 10px 24px rgba(0,0,0,.16)}
  .cp-k{position:absolute;width:20px;height:20px;background:radial-gradient(circle,#fffbe0 20%,#ffc83d 70%);clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%);animation:cpTw 2.8s ease-in-out infinite}
  .cp-k.tl{left:-12px;top:-12px}.cp-k.tr{right:-12px;top:-12px;animation-delay:.7s}.cp-k.bl{left:-12px;bottom:-12px;animation-delay:1.4s}.cp-k.br{right:-12px;bottom:-12px;animation-delay:2.1s}
  .cp-pt{margin:0 0 10px;text-align:center;font:900 1.05rem Nunito,system-ui,sans-serif;color:#4a3826}
  .cp-tips{margin:0;text-align:center;color:#6b5740;font-weight:700;font-size:.88rem;line-height:1.35}
  .cp-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(82px,1fr));gap:12px 8px;justify-items:center}
  .cp-tile{position:relative;background:none;border:0;padding:2px;margin:0;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;font:inherit;-webkit-tap-highlight-color:transparent}
  .cp-tile::before{content:"";position:absolute;left:50%;top:-3px;width:80px;height:80px;margin-left:-40px;border-radius:25px;opacity:0;transition:opacity .15s;
    background:conic-gradient(#ffd36e,#ff8fab,#8ec5ff,#b79bff,#7be0a8,#ffd36e);filter:blur(.3px)}
  .cp-pic{position:relative;z-index:1;width:70px;height:70px;border-radius:18px;background:radial-gradient(circle at 50% 35%,#f4fbff,#bfe3f5);border:3px solid #6a9db8;display:flex;align-items:center;justify-content:center;overflow:hidden;box-shadow:0 3px 0 rgba(0,0,0,.2);transition:transform .12s ease}
  .cp-pic img{height:92%;width:auto;max-width:92%;object-fit:contain}
  .cp-nm{position:relative;z-index:1;font-size:.76rem;font-weight:800;color:#5a4630;text-align:center;line-height:1.1;max-width:86px}
  .cp-tile:hover .cp-pic{transform:translateY(-2px)}
  .cp-tile[aria-pressed=true]::before{opacity:1;animation:cpHue 4s linear infinite}
  .cp-tile[aria-pressed=true] .cp-pic{border-color:#fff;transform:scale(1.04);background:radial-gradient(circle at 50% 35%,#fffbe6,#ffe08a)}
  .cp-tile[aria-pressed=true]::after{content:'✓';position:absolute;z-index:2;top:-6px;right:0;width:22px;height:22px;border-radius:50%;background:#1c9a55;color:#fff;font:900 14px/18px Nunito,system-ui,sans-serif;text-align:center;border:2px solid #fff}
  .cp-tile:focus-visible .cp-pic{outline:4px solid #2f7fd1}

  .cp-mid{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:min(46vh,310px)}
  .cp-rays{position:absolute;left:50%;top:50%;width:min(135%,520px);aspect-ratio:1;transform:translate(-50%,-52%);border-radius:50%;pointer-events:none;
    background:repeating-conic-gradient(rgba(255,255,255,.34) 0 7deg,transparent 7deg 22deg);-webkit-mask:radial-gradient(circle,#000 8%,transparent 64%);mask:radial-gradient(circle,#000 8%,transparent 64%);animation:cpSpin 48s linear infinite}
  .cp-name{position:relative;z-index:1;color:#fff;font:900 1.08rem Nunito,system-ui,sans-serif;padding:5px 18px;border-radius:999px;border:3px solid #fff;text-shadow:0 2px 0 rgba(0,0,0,.3);
    background:linear-gradient(90deg,var(--ac1,#b4605a),var(--ac2,#9c4a44));box-shadow:0 4px 0 rgba(0,0,0,.22),0 0 18px rgba(255,255,255,.45);margin-bottom:10px;min-width:120px;text-align:center;transition:background .5s}
  .cp-hero{position:relative;z-index:1;height:min(40vh,270px);min-width:120px;display:flex;align-items:flex-end;justify-content:center;animation:cpBob 1.7s ease-in-out infinite}
  .cp-hero img{height:100%;width:auto;max-width:92%;object-fit:contain;filter:drop-shadow(0 4px 0 rgba(0,0,0,.2))}
  .cp-hero.pop{animation:cpPop .3s ease-out}
  .cp-hero .cp-q{font-size:5rem;align-self:center;color:rgba(255,255,255,.7);text-shadow:0 3px 0 rgba(0,0,0,.25)}
  .cp-pod{position:relative;z-index:0;width:min(62%,220px);height:26px;margin-top:-14px;border-radius:50%;
    background:radial-gradient(ellipse at 50% 35%,#fff 0,var(--ac1,#b4605a) 62%,var(--ac2,#9c4a44) 100%);box-shadow:0 7px 0 rgba(0,0,0,.2),0 0 32px 6px rgba(255,255,255,.5);transition:background .5s}
  .cp-conf{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:5}
  .cp-conf i{position:absolute;width:9px;height:14px;border-radius:2px;animation:cpConf .95s cubic-bezier(.2,.7,.3,1) forwards;will-change:transform,opacity}

  .cp-bar{position:relative;flex:none;display:flex;align-items:center;gap:12px;background:linear-gradient(#a8703a,#8b5a2b);border-top:5px solid #ffd36e;box-shadow:0 -4px 0 rgba(0,0,0,.2),0 -10px 24px rgba(0,0,0,.16);
    padding:10px calc(16px + env(safe-area-inset-right)) calc(10px + env(safe-area-inset-bottom)) calc(16px + env(safe-area-inset-left))}
  .cp-hint{flex:1;margin:0;color:#fff4e0;text-align:center;font-weight:700;text-shadow:0 1px 0 rgba(0,0,0,.45)}
  .cp-back{background:#fff;color:#5a4630;border:3px solid #d9c3a0;border-radius:10px;padding:8px 14px;font:900 .95rem Nunito,system-ui,sans-serif;cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.25)}
  .cp-done{background:linear-gradient(var(--ac1,#b4605a),var(--ac2,#9c4a44));color:#fff;border:3px solid #fff;border-radius:12px;padding:9px 22px;font:900 1.05rem Nunito,system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 0 rgba(0,0,0,.3);text-shadow:0 1px 0 rgba(0,0,0,.3);animation:cpPulse 1.6s ease-in-out infinite}
  .cp-done:disabled{filter:grayscale(.8);opacity:.6;cursor:not-allowed;animation:none}
  .cp-back:focus-visible,.cp-done:focus-visible{outline:4px solid #ffcf4a}
  body.cp-open #a11yRead,body.cp-open #a11yPad{visibility:hidden!important}

  @media (max-aspect-ratio:1/1){
    .cp-stage{display:flex;flex-direction:column;overflow:hidden;gap:0;padding:8px 0 0;align-items:stretch}
    .cp-mid{flex:none;min-height:0;grid-column:auto}.cp-hero{height:min(26vh,220px);flex:none}
    .cp-lists{display:flex;flex-direction:column;gap:16px;overflow:auto;flex:1;min-height:0;
      padding:14px calc(16px + env(safe-area-inset-right)) 14px calc(16px + env(safe-area-inset-left))}
    .cp-l,.cp-r{grid-column:auto}
  }
  @media (max-height:520px) and (min-aspect-ratio:1/1){
    .cp-hero{height:min(46vh,200px)}.cp-pic{width:58px;height:58px}.cp-tiles{grid-template-columns:repeat(auto-fill,minmax(70px,1fr))}
    .cp-tile::before{width:68px;height:68px;margin-left:-34px}
    .cp-top{padding-top:calc(5px + env(safe-area-inset-top));padding-bottom:5px}.cp-name{margin-bottom:6px}
  }
  @media (max-width:520px){.cp-hint{display:none}.cp-bar{justify-content:space-between}.cp-top h2::before,.cp-top h2::after{display:none}}
  @keyframes cpIn{from{opacity:0;transform:scale(1.02)}to{opacity:1;transform:none}}
  @keyframes cpBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
  @keyframes cpPop{0%{transform:scale(.88)}60%{transform:scale(1.06)}100%{transform:scale(1)}}
  @keyframes cpSpin{to{transform:translate(-50%,-52%) rotate(360deg)}}
  @keyframes cpHue{to{filter:hue-rotate(360deg)}}
  @keyframes cpBorder{to{background-position:0 0,300% 0}}
  @keyframes cpShine{0%,55%{left:-40%}100%{left:130%}}
  @keyframes cpTw{0%,100%{opacity:.45;transform:scale(.75)}50%{opacity:1;transform:scale(1.15)}}
  @keyframes cpPulse{0%,100%{box-shadow:0 4px 0 rgba(0,0,0,.3),0 0 0 0 rgba(255,255,255,.7)}50%{box-shadow:0 4px 0 rgba(0,0,0,.3),0 0 0 9px rgba(255,255,255,0)}}
  @keyframes cpConf{0%{transform:translate(0,0) rotate(0);opacity:1}100%{transform:translate(var(--dx),var(--dy)) rotate(var(--rt));opacity:0}}
  @media (prefers-reduced-motion:reduce){.cp-ov,.cp-hero,.cp-hero.pop,.cp-panel,.cp-k,.cp-top::after,.cp-top h2::before,.cp-top h2::after,.cp-rays,.cp-done,.cp-tile::before{animation:none!important}.cp-pic{transition:none}}`;
  const st = document.createElement('style'); st.id = 'pp-charpick-css'; st.textContent = css; document.head.appendChild(st);

  const table = kind => kind === 'guru' ? { order: PP.GURU_ORDER || [], map: PP.AV_GURU || {} } : { order: PP.AVORDER || [], map: PP.AV || {} };
  const groupOf = (kind, k, rec) => {
    if (kind === 'guru') return /^pak\b/i.test(rec.name) ? 'Bapak Guru' : 'Ibu Guru';
    return /^boy/.test(k) ? 'Putra' : /^girl/.test(k) ? 'Putri' : /^hijab/.test(k) ? 'Berhijab' : 'Karakter';
  };
  const img = (name, cls) => PP.img(name, cls);

  /* ---------------- layar pilihan penuh ---------------- */
  function openPicker(o) {
    if ($('#cpOv')) return;
    try { window.PPTutor && PPTutor.stop(); } catch (e) { }        // video tutor berhenti agar tidak menutupi
    const T = o.T, groups = [], idx = {};
    T.order.forEach(k => {
      const rec = T.map[k]; if (!rec) return;
      const g = groupOf(o.kind, k, rec);
      if (!(g in idx)) { idx[g] = groups.length; groups.push({ g, ks: [] }); }
      groups[idx[g]].ks.push(k);
    });
    let sel = o.current && T.map[o.current] ? o.current : '';
    const panel = gr => `<section class="cp-panel" aria-label="${esc(gr.g)}"><i class="cp-k tl"></i><i class="cp-k tr"></i><i class="cp-k bl"></i><i class="cp-k br"></i>
      <h3 class="cp-pt">${esc(gr.g)}</h3><div class="cp-tiles">${gr.ks.map(k => `<button type="button" class="cp-tile" data-k="${k}" aria-pressed="false">
        <span class="cp-pic">${img(T.map[k].idle)}</span><span class="cp-nm">${esc(T.map[k].name)}</span></button>`).join('')}</div></section>`;
    const tips = `<section class="cp-panel" aria-label="Petunjuk"><i class="cp-k tl"></i><i class="cp-k tr"></i><i class="cp-k bl"></i><i class="cp-k br"></i>
      <p class="cp-tips">Ketuk salah satu karakter, lalu tekan <b>Selesai</b>.</p></section>`;
    const left = [], right = [], half = Math.ceil(groups.length / 2);
    groups.forEach((gr, i) => (i < half ? left : right).push(panel(gr)));
    (left.length < right.length ? left : right).push(tips);

    const ov = document.createElement('div');
    ov.id = 'cpOv'; ov.className = 'cp-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Pilih karakter');
    ov.innerHTML = `<div class="cp-bg"></div>
      <header class="cp-top"><h2>${o.kind === 'guru' ? 'Pilih Karakter Guru' : 'Pilih Karakter Kamu'}</h2>
        <div class="cp-themebox"><span class="cp-theme-lbl" aria-live="polite"></span><button type="button" class="cp-theme" aria-label="Ganti suasana latar" title="Ganti suasana">🎨</button></div></header>
      <div class="cp-stage">
        <div class="cp-mid"><div class="cp-rays"></div><div class="cp-name"></div><div class="cp-hero"></div><div class="cp-pod"></div></div>
        <div class="cp-lists"><div class="cp-col cp-l">${left.join('')}</div><div class="cp-col cp-r">${right.join('')}</div></div>
      </div>
      <footer class="cp-bar"><button type="button" class="cp-back">◀ Kembali</button><p class="cp-hint">Kamu bisa mengubah karakter nanti.</p><button type="button" class="cp-done">Selesai ➜</button></footer>`;
    document.body.appendChild(ov);
    document.body.classList.add('cp-open');
    let scene = null;
    const applyTheme = t => { const nm = scene ? scene.set(t) : PPScenery.resolve(t); ov.setAttribute('data-pp-theme', nm); return nm; };
    if (window.PPScenery) { try { scene = PPScenery.mount($('.cp-bg', ov), {}); } catch (e) { scene = null; } }
    if (window.PPScenery) applyTheme(PPScenery.pref());
    const burst = (n, pt) => {
      if (reduce) return;
      const box = document.createElement('div'); box.className = 'cp-conf'; ov.appendChild(box);
      const r = $('.cp-hero', ov).getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * (pt || .45), C = ['#ffd36e', '#ff8fab', '#8ec5ff', '#b79bff', '#7be0a8', '#ffffff', '#ff9a4a'];
      for (let i = 0; i < n; i++) {
        const e = document.createElement('i'), a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 170;
        e.style.cssText = `left:${cx}px;top:${cy}px;background:${C[i % C.length]};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d - 40}px;--rt:${(Math.random() * 720 - 360) | 0}deg;animation-delay:${(Math.random() * .08).toFixed(2)}s`;
        box.appendChild(e);
      }
      setTimeout(() => box.remove(), 1200);
    };
    const locked = ['game', 'modal'].map(id => document.getElementById(id)).filter(Boolean);
    locked.forEach(el => { try { el.inert = true; } catch (e) { } });

    const nameEl = $('.cp-name', ov), hero = $('.cp-hero', ov), done = $('.cp-done', ov);
    let frames = [], fi = 0, timer = 0;
    function paint(pop) {
      const rec = sel ? T.map[sel] : null;
      $$('.cp-tile', ov).forEach(b => b.setAttribute('aria-pressed', b.dataset.k === sel ? 'true' : 'false'));
      nameEl.textContent = rec ? rec.name : 'Pilih karakter';
      done.disabled = !rec;
      clearInterval(timer);
      if (rec) {
        frames = (rec.walk && rec.walk.length > 1 ? rec.walk : [rec.idle]).map(n => PP.imgSrc(n)); fi = 0;
        hero.innerHTML = `<img class="px" src="${PP.imgSrc(rec.idle)}" alt="${esc(rec.name)}" draggable="false">`;
        if (frames.length > 1 && !reduce) timer = setInterval(() => { fi = (fi + 1) % frames.length; const im = $('img', hero); if (im) im.src = frames[fi]; }, 420);
        if (pop && !reduce) { hero.classList.remove('pop'); void hero.offsetWidth; hero.classList.add('pop'); }
      } else hero.innerHTML = '<span class="cp-q" aria-hidden="true">?</span>';
    }
    paint(false);

    function close(restoreFocus) {
      clearInterval(timer); document.removeEventListener('keydown', onKey, true);
      ov.remove(); document.body.classList.remove('cp-open');
      locked.forEach(el => { try { el.inert = false; } catch (e) { } });
      if (restoreFocus && o.opener) { try { o.opener.focus({ preventScroll: true }); } catch (e) { } }
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); return; }
      if (e.key !== 'Tab') return;
      const f = $$('button:not(:disabled)', ov); if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (!ov.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    }
    document.addEventListener('keydown', onKey, true);
    let closing = false, lblT = 0;
    ov.addEventListener('click', e => {
      if (closing) return;
      const th = e.target.closest('.cp-theme');
      if (th && window.PPScenery) {
        const nm = applyTheme(PPScenery.cycle()), lb = $('.cp-theme-lbl', ov);
        lb.textContent = 'Suasana: ' + PPScenery.label(nm); lb.classList.add('on'); clearTimeout(lblT); lblT = setTimeout(() => lb.classList.remove('on'), 1600);
        sfx('tick'); return;
      }
      const t = e.target.closest('.cp-tile');
      if (t) { sel = t.dataset.k; sfx('tick'); paint(true); burst(14, .4); return; }
      if (e.target.closest('.cp-back')) { sfx('tick'); close(true); return; }
      if (e.target.closest('.cp-done') && sel) {
        sfx('tick'); const k = sel; closing = true; burst(46, .45);
        setTimeout(() => { close(true); o.onDone(k); }, reduce ? 0 : 450);
      }
    });
    const first = $(`.cp-tile[data-k="${sel}"]`, ov) || $('.cp-tile', ov);
    try { first && first.focus({ preventScroll: true }); } catch (e) { }
  }

  /* ---------------- kartu "Karakter: nama" + tombol (dipakai formulir profil dan persiapan Jelajah) ---------------- */
  function mountCard(host, o) {
    const T = table(o.kind);
    host.classList.add('cp-card');
    host.innerHTML = `<div class="cp-card-pic" role="presentation"></div>
      <div class="cp-card-txt"><span class="cp-card-lbl">${o.label || 'Pilih karakter'}</span><b class="cp-card-name"></b></div>
      <button type="button" class="btn cp-open"></button>`;
    const pic = $('.cp-card-pic', host), nm = $('.cp-card-name', host), btn = $('.cp-open', host);
    const paint = () => {
      const k = o.get(), rec = T.map[k];
      pic.innerHTML = rec ? img(rec.idle) : '<span class="cp-q">?</span>';
      nm.textContent = rec ? rec.name : 'Belum dipilih'; nm.classList.toggle('none', !rec);
      btn.textContent = rec ? 'Ganti Karakter' : 'Pilih Karakter';
    };
    const open = () => openPicker({ T, kind: o.kind, current: o.get(), opener: btn, onDone(k) { o.set(k); paint(); } });
    btn.addEventListener('click', open); pic.addEventListener('click', open);
    paint();
    return { repaint: paint };
  }

  /* ---------------- formulir profil: ganti kotak karakter lama dengan kartu ---------------- */
  function enhance(root, kind) {
    const fs = $('fieldset.avs', root);
    if (!fs || fs.dataset.cp) return;
    const radios = $$('input[type=radio]', fs); if (!radios.length) return;
    fs.dataset.cp = '1';
    const legend = $('legend', fs), card = document.createElement('div');
    fs.parentNode.insertBefore(card, fs);
    fs.classList.add('cp-hide'); fs.setAttribute('aria-hidden', 'true'); radios.forEach(r => r.tabIndex = -1);
    const api = mountCard(card, {
      kind, label: legend ? legend.innerHTML : 'Pilih karakter',
      get: () => { const r = radios.find(x => x.checked); return r ? r.value : ''; },
      set: k => { const r = radios.find(x => x.value === k); if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); } }
    });
    radios.forEach(r => r.addEventListener('change', api.repaint));
  }

  /* dipakai layar lain (mis. persiapan Jelajah): PPCharPick.mount(elemen, { kind:'siswa'|'guru', value, onChange(k) }) */
  window.PPCharPick = {
    mount(el, o) {
      let v = o.value || '';
      const api = mountCard(el, { kind: o.kind, label: o.label || 'Karakter kamu', get: () => v, set: k => { v = k; if (o.onChange) o.onChange(k); } });
      return { get: () => v, set(k) { v = k; api.repaint(); } };
    }
  };

  function wrap(name, kind) {
    const f = PP.screens[name];
    if (typeof f !== 'function' || f.__cp) return;
    const w = function () {
      const r = f.apply(this, arguments);
      if (r && typeof r === 'object') {
        const m = r.mount;
        r.mount = function (root) {
          const out = m ? m.apply(this, arguments) : undefined;
          try { enhance(root || document, kind); } catch (e) { try { console.warn('charpick:', e); } catch (x) { } }
          return out;
        };
      }
      return r;
    };
    w.__cp = true; PP.screens[name] = w;
  }
  wrap('profil', 'siswa');
  wrap('profil-guru', 'guru');
})();
