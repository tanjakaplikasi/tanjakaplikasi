/* =========================================================
   LATAR PEMANDANGAN BERANIMASI — Petualangan Pythagoras
   ---------------------------------------------------------
   Dipakai oleh layar loading dan layar pilihan karakter supaya tampilannya tidak monoton.
   Ada 5 suasana, semuanya bergambar (SVG/CSS, tanpa file gambar tambahan):
     pagi    langit jingga-merah muda, matahari terbit, burung terbang
     siang   langit biru cerah, matahari tinggi, pelangi tipis, awan bergerak
     sore    langit ungu-jingga, matahari besar di ufuk, kunang-kunang pertama
     malam   langit biru tua, bulan, bintang berkedip, kunang-kunang
     pelangi langit permen warna-warni, pelangi besar, banyak kilau
   Isi tiap suasana: langit, matahari/bulan, awan melayang, tiga lapis bukit, bunga bergoyang,
   simbol matematika (π √ ∑ △) yang melayang pelan, dan kilau bintang.
   Suasana "otomatis" mengikuti jam di perangkat. Pilihan pengguna tersimpan di localStorage 'pp_theme'.

   API:
     PPScenery.mount(elemen, { theme })  -> { set(tema), destroy() }   (theme: 'auto' atau nama suasana)
     PPScenery.pref()                    -> pilihan tersimpan ('auto' | nama)
     PPScenery.resolve(pref)             -> nama suasana sebenarnya
     PPScenery.cycle()                   -> pindah ke suasana berikutnya, disimpan, dan dikembalikan namanya
     PPScenery.label(nama)               -> teks tampilan (mis. "Sore")
   Semua animasi mati bila pengguna memilih "kurangi gerakan" di perangkatnya.
   ========================================================= */
(function () {
  'use strict';
  const NAMES = ['pagi', 'siang', 'sore', 'malam', 'pelangi'];
  const LABEL = { auto: 'Otomatis', pagi: 'Pagi', siang: 'Siang', sore: 'Sore', malam: 'Malam', pelangi: 'Pelangi' };
  const KEY = 'pp_theme';
  const pref = () => { try { const v = localStorage.getItem(KEY); return v && (v === 'auto' || NAMES.indexOf(v) >= 0) ? v : 'auto'; } catch (e) { return 'auto'; } };
  const savePref = v => { try { localStorage.setItem(KEY, v); } catch (e) { } };
  const resolve = p => {
    if (p && p !== 'auto' && NAMES.indexOf(p) >= 0) return p;
    const d = new Date(), h = d.getHours() + d.getMinutes() / 60;
    return h >= 5 && h < 9 ? 'pagi' : h >= 9 && h < 15.5 ? 'siang' : h >= 15.5 && h < 18.5 ? 'sore' : 'malam';
  };

  /* ---------- CSS ---------- */
  const css = `
  /* warna per suasana — dipakai juga oleh bingkai/banner di layar lain lewat atribut data-pp-theme */
  [data-pp-theme=pagi]   {--s1:#8ec5ff;--s2:#ffb3c7;--s3:#ffd9a0;--h1:#cfe3b4;--h2:#8fd19a;--h3:#52b36f;--cloud:#fff1f5;--ac1:#ff8a5c;--ac2:#e8556f;--glow:#ffb36b;--fl:#ff7aa2}
  [data-pp-theme=siang]  {--s1:#2d9cff;--s2:#7cc8ff;--s3:#d8f3ff;--h1:#b4e58c;--h2:#6cc25e;--h3:#3fa44a;--cloud:#ffffff;--ac1:#ff6b81;--ac2:#d93c63;--glow:#ffe36a;--fl:#ffd54a}
  [data-pp-theme=sore]   {--s1:#4b3a9b;--s2:#ff6f91;--s3:#ffb35a;--h1:#c77dba;--h2:#9a63ad;--h3:#5f428f;--cloud:#ffc08f;--ac1:#9b6bff;--ac2:#5a3bc4;--glow:#ff9a4a;--fl:#ffd0a0}
  [data-pp-theme=malam]  {--s1:#070f33;--s2:#1d2a6b;--s3:#5a3f9b;--h1:#3a4f92;--h2:#27397a;--h3:#1a2655;--cloud:rgba(160,170,235,.28);--ac1:#4f64f0;--ac2:#2a32a8;--glow:#fff1b8;--fl:#9fb4ff}
  [data-pp-theme=pelangi]{--s1:#69d2ff;--s2:#b69cff;--s3:#ffb8e1;--h1:#a6f5cf;--h2:#55dba7;--h3:#2fb98a;--cloud:#ffffff;--ac1:#ff5fa2;--ac2:#a35bff;--glow:#fff08a;--fl:#ff9ad5}

  .sc-root{position:absolute;inset:0;overflow:hidden;pointer-events:none;background:linear-gradient(180deg,var(--s1) 0%,var(--s2) 55%,var(--s3) 100%);transition:background .6s}
  .sc-root *{pointer-events:none;box-sizing:border-box}
  .sc-root>div,.sc-root>svg{position:absolute}

  /* matahari & bulan */
  .sc-sun{width:min(26vmin,190px);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 40% 38%,#fffbe0,var(--glow) 60%,#ff9a3c);box-shadow:0 0 60px 24px rgba(255,220,120,.55),0 0 160px 60px rgba(255,200,100,.28);right:12%;top:9%}
  @supports (color:color-mix(in srgb,red,blue)){.sc-sun{box-shadow:0 0 60px 24px color-mix(in srgb,var(--glow) 55%,transparent),0 0 160px 60px color-mix(in srgb,var(--glow) 30%,transparent)}}
  .sc-sun::before{content:"";position:absolute;inset:-70%;border-radius:50%;background:repeating-conic-gradient(rgba(255,255,255,.38) 0 5deg,transparent 5deg 18deg);-webkit-mask:radial-gradient(circle,#000 22%,transparent 62%);mask:radial-gradient(circle,#000 22%,transparent 62%);animation:scSpin 70s linear infinite}
  [data-pp-theme=pagi] .sc-sun{right:auto;left:14%;top:auto;bottom:26%;width:min(30vmin,220px)}
  [data-pp-theme=sore] .sc-sun{right:auto;left:50%;margin-left:-14vmin;top:auto;bottom:25%;width:min(34vmin,250px);background:radial-gradient(circle at 40% 38%,#fff3c4,#ff9a4a 62%,#ff5a5f)}
  [data-pp-theme=malam] .sc-sun{display:none}
  .sc-moon{display:none;width:min(20vmin,140px);aspect-ratio:1;border-radius:50%;right:14%;top:10%;background:radial-gradient(circle at 36% 34%,#fffdf0,#f6eec8 70%,#e5dba9);box-shadow:0 0 50px 16px rgba(255,246,200,.4),0 0 140px 50px rgba(255,246,200,.18)}
  .sc-moon::after{content:"";position:absolute;left:24%;top:30%;width:18%;aspect-ratio:1;border-radius:50%;background:rgba(190,180,130,.35);box-shadow:30px 22px 0 -2px rgba(190,180,130,.3),-4px 34px 0 -4px rgba(190,180,130,.25)}
  [data-pp-theme=malam] .sc-moon{display:block}

  /* pelangi */
  .sc-rainbow{left:50%;bottom:20%;width:min(150vw,1500px);aspect-ratio:2/1;margin-left:calc(min(150vw,1500px) / -2);border-radius:50% 50% 0 0/100% 100% 0 0;opacity:0;
    background:radial-gradient(circle at 50% 100%,transparent 55%,#ff5f6d 55% 59%,#ffb347 59% 63%,#ffe66d 63% 67%,#6fdc8c 67% 71%,#5ab8ff 71% 75%,#9a7bff 75% 79%,transparent 79%)}
  [data-pp-theme=siang] .sc-rainbow{opacity:.38}
  [data-pp-theme=pelangi] .sc-rainbow{opacity:.78;animation:scGlow 6s ease-in-out infinite}

  /* bintang */
  .sc-stars{inset:0 0 40% 0;opacity:0;transition:opacity .6s}
  .sc-stars i{position:absolute;width:3px;height:3px;border-radius:50%;background:#fff;box-shadow:0 0 6px 2px rgba(255,255,255,.7);animation:scTwinkle 3s ease-in-out infinite}
  [data-pp-theme=malam] .sc-stars{opacity:1}

  /* awan */
  .sc-cloud{color:var(--cloud);opacity:.92;animation:scDrift linear infinite;will-change:transform;left:-30vw}
  .sc-cloud svg{display:block;width:100%;height:auto;filter:drop-shadow(0 6px 0 rgba(0,0,0,.05))}

  /* burung */
  .sc-bird{width:26px;color:#3a3a5c;opacity:0;animation:scFly linear infinite}
  .sc-bird svg{display:block;width:100%;animation:scFlap .5s ease-in-out infinite;transform-origin:50% 70%}
  [data-pp-theme=pagi] .sc-bird,[data-pp-theme=siang] .sc-bird{opacity:.75}
  [data-pp-theme=pelangi] .sc-bird{color:#7b4bd8;opacity:.8}

  /* simbol matematika melayang */
  .sc-sym{font:900 clamp(1.6rem,5vmin,3.2rem) Nunito,system-ui,sans-serif;opacity:0;animation:scRise linear infinite;text-shadow:0 0 14px currentColor;will-change:transform,opacity}

  /* kilau 4 sudut */
  .sc-spark{width:14px;height:14px;background:#fff;clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%);animation:scTwinkle 2.6s ease-in-out infinite;filter:drop-shadow(0 0 4px #fff)}

  /* bukit */
  .sc-hills{left:0;right:0;bottom:0;height:46%;width:100%}
  .sc-hills path:nth-child(1){fill:var(--h1)}.sc-hills path:nth-child(2){fill:var(--h2)}.sc-hills path:nth-child(3){fill:var(--h3)}

  /* bunga */
  .sc-flower{bottom:0;transform-origin:50% 100%;animation:scSway 4s ease-in-out infinite}
  .sc-flower svg{display:block;width:100%;height:auto}

  /* kunang-kunang */
  .sc-fly{width:7px;height:7px;border-radius:50%;background:#ffef8a;box-shadow:0 0 10px 4px rgba(255,239,138,.8);opacity:0;animation:scFirefly ease-in-out infinite}
  [data-pp-theme=sore] .sc-fly,[data-pp-theme=malam] .sc-fly,[data-pp-theme=pelangi] .sc-fly{opacity:.0}

  @keyframes scSpin{to{transform:rotate(360deg)}}
  @keyframes scDrift{from{transform:translateX(0)}to{transform:translateX(160vw)}}
  @keyframes scFly{0%{transform:translate(-8vw,0);opacity:0}8%{opacity:.8}92%{opacity:.8}100%{transform:translate(110vw,-6vh);opacity:0}}
  @keyframes scFlap{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.45)}}
  @keyframes scRise{0%{transform:translateY(10vh) rotate(-12deg);opacity:0}15%{opacity:.5}80%{opacity:.4}100%{transform:translateY(-62vh) rotate(14deg);opacity:0}}
  @keyframes scTwinkle{0%,100%{opacity:.25;transform:scale(.7)}50%{opacity:1;transform:scale(1.15)}}
  @keyframes scSway{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}
  @keyframes scGlow{0%,100%{filter:saturate(1) brightness(1)}50%{filter:saturate(1.35) brightness(1.1)}}
  @keyframes scFirefly{0%{transform:translate(0,0);opacity:0}20%{opacity:.95}50%{transform:translate(22px,-26px);opacity:.3}80%{opacity:.95}100%{transform:translate(-12px,-50px);opacity:0}}
  [data-pp-theme=sore] .sc-fly,[data-pp-theme=malam] .sc-fly{animation-name:scFirefly}
  @media (prefers-reduced-motion:reduce){.sc-root *,.sc-root *::before{animation:none!important}.sc-sym{opacity:.3}.sc-fly{opacity:.8}.sc-stars i{opacity:.8}}`;
  let cssDone = false;
  function injectCss() {
    if (cssDone) return; cssDone = true;
    const st = document.createElement('style'); st.id = 'pp-scenery-css'; st.textContent = css; document.head.appendChild(st);
  }

  /* ---------- isi pemandangan ---------- */
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const CLOUD = '<svg viewBox="0 0 200 80" aria-hidden="true"><g fill="currentColor"><ellipse cx="58" cy="52" rx="44" ry="25"/><ellipse cx="104" cy="38" rx="48" ry="32"/><ellipse cx="148" cy="53" rx="40" ry="24"/><rect x="58" y="50" width="92" height="27" rx="13"/></g></svg>';
  const BIRD = '<svg viewBox="0 0 30 12" aria-hidden="true"><path d="M1 9 Q8 -3 15 8 Q22 -3 29 9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
  const PETAL = ['#ff7aa2', '#ffd54a', '#ffffff', '#ff9ad5', '#9fd0ff', '#ffb04a'];
  const flower = () => {
    const c = pick(PETAL);
    return `<svg viewBox="0 0 24 40" aria-hidden="true"><rect x="11" y="16" width="2.4" height="24" rx="1.2" fill="#2f8f4a"/><path d="M12 30 Q5 28 4 22 Q10 22 12 30Z" fill="#3fae5e"/>
      <g fill="${c}"><circle cx="12" cy="6" r="4.2"/><circle cx="18" cy="11" r="4.2"/><circle cx="6" cy="11" r="4.2"/><circle cx="15" cy="17" r="4.2"/><circle cx="9" cy="17" r="4.2"/></g><circle cx="12" cy="12" r="3.4" fill="#ffcf3a"/></svg>`;
  };
  const SYM = ['π', '√', '∑', '△', '²', '≈', '∠', '½', '×', '+', 'c²', 'a²'];
  const SYMC = ['#ffffff', '#ffe27a', '#ffb3d9', '#a9e4ff', '#c9b6ff', '#b9f5c5'];

  function build(root, lite) {
    const n = lite ? 0.55 : 1;
    let h = '';
    h += '<div class="sc-rainbow"></div><div class="sc-sun"></div><div class="sc-moon"></div>';
    h += '<div class="sc-stars">' + Array.from({ length: Math.round(46 * n) }, () => `<i style="left:${rnd(1, 99).toFixed(1)}%;top:${rnd(2, 95).toFixed(1)}%;animation-delay:${rnd(0, 3).toFixed(2)}s;animation-duration:${rnd(2, 4.5).toFixed(2)}s;transform:scale(${rnd(.6, 1.3).toFixed(2)})"></i>`).join('') + '</div>';
    h += Array.from({ length: Math.round(5 * n) + 1 }, (_, i) => `<div class="sc-cloud" style="top:${rnd(4, 40).toFixed(1)}%;width:${rnd(110, 240).toFixed(0)}px;animation-duration:${rnd(70, 140).toFixed(0)}s;animation-delay:-${rnd(0, 120).toFixed(0)}s;opacity:${rnd(.55, .95).toFixed(2)}">${CLOUD}</div>`).join('');
    h += Array.from({ length: lite ? 1 : 3 }, () => `<div class="sc-bird" style="top:${rnd(8, 34).toFixed(1)}%;animation-duration:${rnd(16, 28).toFixed(0)}s;animation-delay:-${rnd(0, 20).toFixed(0)}s">${BIRD}</div>`).join('');
    h += Array.from({ length: Math.round(12 * n) }, () => `<div class="sc-sym" style="left:${rnd(2, 96).toFixed(1)}%;bottom:${rnd(8, 36).toFixed(0)}%;color:${pick(SYMC)};animation-duration:${rnd(14, 26).toFixed(0)}s;animation-delay:-${rnd(0, 26).toFixed(0)}s">${pick(SYM)}</div>`).join('');
    h += Array.from({ length: Math.round(14 * n) }, () => `<div class="sc-spark" style="left:${rnd(2, 97).toFixed(1)}%;top:${rnd(4, 70).toFixed(1)}%;animation-delay:${rnd(0, 3).toFixed(2)}s;animation-duration:${rnd(2, 4).toFixed(2)}s;transform:scale(${rnd(.5, 1.2).toFixed(2)})"></div>`).join('');
    h += '<svg class="sc-hills" viewBox="0 0 1440 320" preserveAspectRatio="none" aria-hidden="true">'
      + '<path d="M0 170 C200 80 380 110 560 160 S960 225 1180 130 S1380 100 1440 130 L1440 320 L0 320Z"/>'
      + '<path d="M0 232 C180 170 360 212 560 244 S980 284 1200 214 S1390 188 1440 204 L1440 320 L0 320Z"/>'
      + '<path d="M0 278 C240 246 440 288 700 288 S1100 256 1440 282 L1440 320 L0 320Z"/></svg>';
    h += Array.from({ length: Math.round(20 * n) }, () => `<div class="sc-flower" style="left:${rnd(0, 98).toFixed(1)}%;width:${rnd(12, 26).toFixed(0)}px;bottom:${rnd(-1, 9).toFixed(1)}%;animation-delay:-${rnd(0, 4).toFixed(2)}s;animation-duration:${rnd(3, 5.5).toFixed(2)}s">${flower()}</div>`).join('');
    h += Array.from({ length: Math.round(16 * n) }, () => `<div class="sc-fly" style="left:${rnd(3, 96).toFixed(1)}%;bottom:${rnd(10, 40).toFixed(0)}%;animation-duration:${rnd(5, 10).toFixed(1)}s;animation-delay:-${rnd(0, 9).toFixed(1)}s"></div>`).join('');
    root.innerHTML = h;
  }

  function mount(el, o) {
    injectCss();
    o = o || {};
    const lite = !!o.lite || (navigator.hardwareConcurrency || 4) <= 2 || (navigator.deviceMemory || 4) <= 2 || Math.min(innerWidth, innerHeight) < 420;
    el.classList.add('sc-root');
    build(el, lite);
    const set = t => { const name = resolve(t); el.setAttribute('data-pp-theme', name); return name; };
    set(o.theme || pref());
    return { set, destroy() { el.innerHTML = ''; el.classList.remove('sc-root'); el.removeAttribute('data-pp-theme'); } };
  }

  window.PPScenery = {
    names: NAMES, label: n => LABEL[n] || n, pref, resolve, injectCss, mount,
    cycle() { const cur = resolve(pref()); const nx = NAMES[(NAMES.indexOf(cur) + 1) % NAMES.length]; savePref(nx); return nx; }
  };
})();
