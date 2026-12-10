/* DUEL SIHIR — lawan hewan liar. Pilih sihir → jawab soal Pythagoras (15 detik): benar = serangan kena, salah/waktu habis = gagal. */
(function () {
  const ENEMY = { rabbit: ['Kelinci', 60, 'rabbit'], squirrel: ['Tupai', 70, 'squirrel'], hedgehog: ['Landak', 70, 'hedhog'], fox: ['Rubah', 90, 'fox'], deer: ['Rusa', 100, 'deer_1'], boar: ['Babi Hutan', 120, 'boar'], wolf: ['Serigala', 130, 'wolf'], bear: ['Beruang', 160, 'bear'] };
  const SPELL = [{ ic: '🔥', n: 'Api', lv: 1, d: 20 }, { ic: '❄️', n: 'Es', lv: 2, d: 28 }, { ic: '⚡', n: 'Petir', lv: 3, d: 38 }];
  const TR = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 12, 15], [6, 8, 10], [12, 16, 20], [9, 40, 41]];
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  function opts(ans) { const s = new Set([ans]); while (s.size < 4) { const v = ans + rnd([-3, -2, -1, 1, 2, 3, 5, -5]); if (v > 0) s.add(v); } return [...s].sort(() => Math.random() - .5); }
  function soal(lv) {
    const [a, b, c] = rnd(TR), sw = Math.random() < .5 ? [a, b] : [b, a];
    if (lv === 1) return { t: `Segitiga siku-siku punya sisi siku ${sw[0]} dan ${sw[1]}. Berapa sisi miringnya?`, ans: c, o: opts(c) };
    if (lv === 2) return Math.random() < .5 ? { t: `Sisi miring ${c} dan satu sisi siku ${sw[0]}. Berapa sisi siku yang lain?`, ans: sw[1], o: opts(sw[1]) }
      : { t: `Pada segitiga siku-siku, a = ${a} dan b = ${b}. Berapa nilai a² + b²?`, ans: a * a + b * b, o: opts(a * a + b * b) };
    const w = rnd([[`Tangga ${c} m bersandar di dinding. Kaki tangga ${a} m dari dinding. Berapa tinggi dinding yang dicapai?`, b], [`Layar berukuran ${a} × ${b}. Berapa panjang diagonalnya?`, c], [`Tiang setinggi ${b} m diikat kawat ke tanah sejauh ${a} m dari kakinya. Berapa panjang kawat?`, c]]);
    return { t: w[0], ans: w[1], o: opts(w[1]) };
  }
  const css = document.createElement('style');
  css.textContent = `#duel{position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;font-family:Nunito,sans-serif;color:#fff;background:#7fd6ff;overflow:hidden}
  #duel .ar{flex:1;position:relative;min-height:0;background:linear-gradient(#35b4ff,#9fe3ff 52%,#d8f6ff 62%)}
  #duel .sun{position:absolute;right:9%;top:7%;width:15vmin;height:15vmin;border-radius:50%;background:radial-gradient(#fff6b0,#ffd23f 60%,#ffd23f00 72%);animation:dPulse 4s ease-in-out infinite}
  #duel .cl{position:absolute;height:5vmin;width:18vmin;background:#fff;border-radius:5vmin;box-shadow:5vmin -2vmin 0 -1vmin #fff,-4vmin 1vmin 0 -1.5vmin #fff;opacity:.9;animation:dCloud 40s linear infinite}
  #duel .hl{position:absolute;left:-10%;right:-10%;bottom:34%;height:22%;background:radial-gradient(ellipse at 30% 100%,#5cc24a 60%,#0000 61%),radial-gradient(ellipse at 75% 100%,#3fae45 62%,#0000 63%)}
  #duel .gr{position:absolute;left:0;right:0;bottom:0;height:38%;background:linear-gradient(#0000 0,#0000 100%),url(assets/img/d3/t_grass_a.png) 0 0/90px;box-shadow:inset 0 14px 18px -8px #1d7a2a99}
  #duel .dc{position:absolute;bottom:30%;height:11vmin}#duel .u{position:absolute;bottom:14%;text-align:center}
  #duel .me:before{content:'';position:absolute;left:50%;bottom:-2%;width:130%;height:14%;transform:translateX(-50%);background:radial-gradient(#0006,#0000 70%)}
  #duel .u img{position:relative;display:block;margin:0 auto;height:min(30vh,210px);animation:dBob 1.6s ease-in-out infinite}#duel .me img{image-rendering:pixelated;height:min(27vh,190px)}
  #duel .me{left:9%}#duel .en{right:9%}#duel .hp{width:120px;height:13px;background:#0007;border:2px solid #fff;border-radius:8px;margin:0 auto 3px;overflow:hidden}#duel .hp i{display:block;height:100%;background:linear-gradient(#8bff8b,#27b34a);transition:width .4s}
  #duel .nm{font-weight:900;font-size:.85rem;text-shadow:0 2px 0 #000a}#duel .fx{position:absolute;font-size:3rem;transition:all .5s ease-in;pointer-events:none;z-index:5}
  #duel .hit{animation:dHit .35s}@keyframes dHit{30%{transform:translateX(-12px);filter:brightness(2.2)}60%{transform:translateX(9px)}}@keyframes dBob{50%{transform:translateY(-6px)}}@keyframes dPulse{50%{transform:scale(1.08)}}@keyframes dCloud{from{transform:translateX(-30vw)}to{transform:translateX(130vw)}}
  #duel .dock{background:#1b1238;border-top:4px solid #ffd23f;padding:6px 8px calc(8px + env(safe-area-inset-bottom));min-height:112px}
  #duel .msg{text-align:center;font-weight:800;min-height:1.5em;margin-bottom:5px;font-size:.95rem}
  #duel .row{display:flex;gap:7px;justify-content:center;flex-wrap:wrap}
  #duel button{font:inherit;font-weight:900;color:#fff;background:#3a7bd5;border:3px solid #fff;border-radius:12px;padding:7px 10px;min-width:70px}
  #duel .qt{max-width:640px;margin:0 auto 5px;text-align:center;font-weight:700;font-size:.95rem}#duel .tm{height:8px;max-width:640px;margin:0 auto 6px;background:#fff3;border-radius:6px;overflow:hidden}
  #duel .tm i{display:block;height:100%;width:100%;background:#ffd23f;transform-origin:left;animation:dTm 15s linear forwards}@keyframes dTm{to{transform:scaleX(0);background:#ff5a4d}}
  #duel .op button{background:#fff;color:#222;border-color:#ffd23f;min-width:80px;font-size:1.05rem}#duel .op{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;max-width:640px;margin:0 auto}`;
  document.head.appendChild(css);

  window.PPDuel = { ENEMY, start(o) {
    const E = ENEMY[o.kind]; if (!E || document.getElementById('duel')) return;
    const me = PP.me(); let hp = 100, eh = E[1], busy = true, tm = 0;
    const el = document.createElement('div'); el.id = 'duel'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Duel sihir');
    el.innerHTML = `<div class="ar"><i class="sun"></i><i class="cl" style="top:12%;animation-delay:-8s"></i><i class="cl" style="top:24%;animation-delay:-26s;transform:scale(.7)"></i><i class="hl"></i><div class="gr"></div>
      <img class="dc" style="left:3%" src="assets/img/d3/bush_1.png" alt=""><img class="dc" style="right:2%;height:8vmin" src="assets/img/d3/flower_1.png" alt=""><img class="dc" style="left:42%;bottom:24%;height:6vmin" src="assets/img/d3/flower_3.png" alt="">
      <div class="u me"><div class="nm">${PP.nm()}</div><div class="hp"><i id="dh1"></i></div><img src="assets/img/${me.idle}.png" alt=""></div>
      <div class="u en"><div class="nm">${E[0]}</div><div class="hp"><i id="dh2"></i></div><img src="assets/img/d3/hi/${E[2]}.png" alt="${E[0]}"></div></div>
      <div class="dock"><div class="msg" id="dm"></div><div id="dp"></div></div>`;
    document.body.appendChild(el);
    const $ = s => el.querySelector(s), M = t => { $('#dm').textContent = t; };
    const bars = () => { $('#dh1').style.width = Math.max(0, hp) + '%'; $('#dh2').style.width = Math.max(0, eh / E[1] * 100) + '%'; };
    const shake = s => { const n = $(s); n.classList.remove('hit'); void n.offsetWidth; n.classList.add('hit'); };
    const end = win => { $('#dp').innerHTML = ''; setTimeout(() => { clearTimeout(tm); el.remove(); o.done && o.done(win); }, 1500); };
    const friendly = !!o.peaceful;
    function menu() {
      if (friendly) { $('#dp').innerHTML = ''; return tanya({ ic: '🌿', n: 'Soal', lv: 2, d: 0 }); }
      busy = false; bars(); M('Pilih sihir, lalu jawab soalnya dalam 15 detik!');
      $('#dp').innerHTML = '<div class="row">' + SPELL.map((s, i) => `<button data-s="${i}">${s.ic} ${s.n}<br><small>${'★'.repeat(s.lv)} · ${s.d} dmg</small></button>`).join('') + '<button data-x="1" style="background:#a33">Kabur</button></div>';
    }
    function enemyTurn() {
      setTimeout(() => { const d = 8 + Math.floor(Math.random() * 7); hp -= d; M(E[0] + ' menyerang! −' + d + ' nyawamu'); shake('.me'); bars();
        if (hp <= 0) { M('Kamu kalah… belajar lagi, lalu coba lagi!'); return end(false); } setTimeout(menu, 1000); }, 700);
    }
    function result(ok, s) {
      clearTimeout(tm); $('#dp').innerHTML = '';
      if (friendly) { M(ok ? 'Benar! ' + E[0] + ' jadi temanmu 🌿 +' + (o.reward || 5) + ' koin' : 'Belum tepat. Coba lagi nanti ya.'); return end(ok); }
      if (!ok) { M('Jawaban salah — sihir gagal! 💨'); return setTimeout(enemyTurn, 1000); }
      const fx = document.createElement('div'); fx.className = 'fx'; fx.textContent = s.ic; fx.style.cssText = 'left:22%;top:45%'; $('.ar').appendChild(fx);
      requestAnimationFrame(() => requestAnimationFrame(() => { fx.style.left = '68%'; fx.style.transform = 'scale(1.6) rotate(360deg)'; }));
      M('Benar! ' + s.n + ' meluncur!');
      setTimeout(() => { fx.remove(); eh -= s.d; shake('.en'); bars(); M(s.n + ' mengenai ' + E[0] + '! −' + s.d);
        if (eh <= 0) { M('Kamu menang! +' + (o.reward || 10) + ' koin 🎉'); return end(true); } setTimeout(enemyTurn, 900); }, 560);
    }
    function tanya(s) {
      busy = true; const q = soal(s.lv); if (window.__PPTEST) window.__PPTEST.ans = q.ans;
      $('#dp').innerHTML = `<div class="qt">${q.t}</div><div class="tm"><i></i></div><div class="op">${q.o.map(v => `<button data-a="${v}">${v}</button>`).join('')}</div>`;
      M(s.ic + ' ' + s.n + ': jawab dengan benar agar mengenai!');
      tm = setTimeout(() => { if (busy === true) { busy = 'x'; M('Waktu habis!'); result(false, s); } }, 15000);
      $('#dp').onclick = e => { const b = e.target.closest('[data-a]'); if (!b || busy !== true) return; busy = 'x'; $('#dp').onclick = null; result(+b.dataset.a === q.ans, s); };
    }
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || busy) return;
      if (b.dataset.s != null) tanya(SPELL[b.dataset.s]); else if (b.dataset.x) { clearTimeout(tm); el.remove(); o.done && o.done(null); } });
    if (friendly) el.querySelectorAll('.hp').forEach(h => h.style.display = 'none');
    M(friendly ? E[0] + ' ini jinak. Jawab soal untuk berteman!' : 'Seekor ' + E[0] + ' liar menyerang!'); bars(); setTimeout(menu, 1100);
  } };
})();
