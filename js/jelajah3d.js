/* JELAJAH 3D — penyambung. Tidak mengubah explore.js / explore_life.js.
   Isi: hewan 3D (kejar & duel), jarak antar hewan, tanah dari tileset, pohon & dekorasi bergoyang, tombol ✨.
   Pasang SETELAH explore_life.js (taruh di paling bawah daftar <script>). Butuh dunia3d.js dan duel.js. */
(function () {
  'use strict';
  if (!window.PP || !PP.Life) { console.warn('jelajah3d: PP.Life belum ada — letakkan script ini di bawah explore_life.js'); return; }
  const SPN = { monyet: { k: 'squirrel', sp: 28, stride: 20, sh: 8, nm: 'Tupai' }, singa: { k: 'wolf', sp: 22, stride: 30, sh: 14, nm: 'Serigala' }, harimau: { k: 'fox', sp: 26, stride: 24, sh: 11, nm: 'Rubah' },
    kijang: { k: 'deer', sp: 28, stride: 36, sh: 15, nm: 'Rusa' }, gajah: { k: 'bear', sp: 16, stride: 34, sh: 18, nm: 'Beruang' }, kelinci: { k: 'rabbit', sp: 34, stride: 14, sh: 8, nm: 'Kelinci' },
    landak: { k: 'hedgehog', sp: 12, stride: 12, sh: 7, nm: 'Landak' }, babi: { k: 'boar', sp: 20, stride: 26, sh: 13, nm: 'Babi Hutan' } };
  const KM = { kelinci: 'rabbit', monyet: 'squirrel', landak: 'hedgehog', harimau: 'fox', kijang: 'deer', babi: 'boar', singa: 'wolf', gajah: 'bear' };
  const BUAS = { singa: 1, gajah: 1, babi: 1 };                         // serigala, beruang, babi hutan mengejar
  const EXTRA = { grass: { landak: 2, monyet: 2 }, forest: { babi: 2, landak: 2, harimau: 1 } };
  const GAP = 260, AGGRO = 150, CONTACT = 38;                            // jarak antar hewan, jarak mulai mengejar, jarak kontak
  const live = D => D && (D.kind === 'grass' || D.kind === 'forest');
  const rnd = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const S = () => window.PPStore;

  /* ---------- duel / soal ---------- */
  function fight(a, peaceful) {
    if (!window.PPDuel || !KM[a.kind] || document.getElementById('duel')) return;
    PPDuel.start({ kind: KM[a.kind], peaceful, reward: peaceful ? 5 : 10, done: w => {
      const ex = S().data.explore, r = peaceful ? 5 : 10;
      if (w) { ex.coins += r; S().save(); const c = document.getElementById('xCoin'); if (c) c.textContent = ex.coins; }
      a.cool = Date.now() + (w ? 90000 : 20000);
      if (a.chasing) { a.chasing = 0; a.sp = a.sp0; }
      if (w || w === null) { a.mode = 'flee'; a.tx = a.hx; a.ty = a.hy; } } });
  }

  /* ---------- hewan ---------- */
  function addExtra(o) {
    const D = o.D, spots = D.animalSpots, W = D.W || 1500, H = D.H || 1100, r = rnd(991 + (o.wi || 0) * 17), ex = EXTRA[D.kind] || {};
    spots._x3 = 1;
    Object.entries(ex).forEach(([kind, n]) => { for (let c = 0, t = 0; c < n && t < 500; t++) {
      const x = 100 + r() * (W - 200), y = 160 + r() * (H - 280);
      if (o.solidHit(x, y) || o.solidHit(x + 20, y) || o.solidHit(x - 20, y) || o.solidHit(x, y + 16)) continue;
      if (Math.hypot(x - D.spawn[0], y - D.spawn[1]) < 220 || D.portals.some(p => Math.hypot(x - p.x, y - p.y) < 160) || D.npcs.some(n => Math.hypot(x - n[2], y - n[3]) < 110) || spots.some(s => Math.hypot(s[1] - x, s[2] - y) < GAP)) continue;
      spots.push([kind, x, y, 80]); c++; } });
  }
  function spread(life, o) {
    const D = o.D, W = D.W || 1500, H = D.H || 1100, r = rnd(4321 + (o.wi || 0)), A = life.animals;
    A.forEach((a, i) => {
      if (A.slice(0, i).every(b => Math.hypot(b.x - a.x, b.y - a.y) >= GAP)) return;
      for (let t = 0; t < 80; t++) {
        const x = 100 + r() * (W - 200), y = 160 + r() * (H - 280);
        if (o.solidHit(x, y) || o.solidHit(x + 20, y) || o.solidHit(x - 20, y) || Math.hypot(x - D.spawn[0], y - D.spawn[1]) < 220 || D.portals.some(p => Math.hypot(x - p.x, y - p.y) < 160) || A.slice(0, i).some(b => Math.hypot(b.x - x, b.y - y) < GAP)) continue;
        a.x = a.hx = x; a.y = a.hy = y; break;
      }
    });
  }
  function hostile(life, o, dt) {
    if (!dt || document.getElementById('duel')) return;
    const P = o.P, now = Date.now();
    for (const a of life.animals) {
      if (!BUAS[a.kind]) continue;
      const dp = Math.hypot(P.x - a.x, P.y - a.y);
      if (a.cool > now) { if (a.chasing) { a.chasing = 0; a.sp = a.sp0; } continue; }
      a.near = dp < 85 ? (a.near || 0) + dt : 0;
      if (dp < CONTACT || a.near > 1.2) { a.cool = now + 9e8; a.mode = 'idle'; a.wait = 2; fight(a, false); continue; }
      if (dp < AGGRO) { a.mode = 'walk'; a.tx = P.x; a.ty = P.y; if (!a.chasing) { a.chasing = 1; a.sp0 = a.sp; a.sp = Object.assign({}, a.sp, { sp: a.sp.sp * 1.8 }); } }
      else if (a.chasing) { a.chasing = 0; a.sp = a.sp0; a.mode = 'idle'; a.wait = 1; }
    }
  }
  function setup(life, o) {
    life.animals.forEach(a => { if (SPN[a.kind]) a.sp = SPN[a.kind]; });
    spread(life, o);
    const ou = life.update; life.update = function (dt) { hostile(life, o, dt); return ou.call(this, dt); };
  }

  /* ---------- tanah dari tileset (rumput + jalan pasir), diganti per piksel pada kanvas tanah ---------- */
  const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
  function retile(world, D, tries) {
    const T = window.PPTiles, cv = world.ground; if (!cv || cv._t3) return;
    if (!T || !T.ready()) { if ((tries || 0) < 40) setTimeout(() => retile(world, D, (tries || 0) + 1), 300); return; }
    cv._t3 = 1;
    const g = cv.getContext('2d'), W = cv.width, H = cv.height, B = 160, tex = document.createElement('canvas'); tex.width = W; tex.height = B;
    const tg = tex.getContext('2d'), sandImg = new Image(); sandImg.src = 'assets/img/d3/t_sand_a.png';
    const cols = [hex(D.base), hex(D.alt)], out = [138, 95, 51], inn = [217, 176, 112], rim = [155, 191, 59], near = (r, g2, b, c, th) => Math.abs(r - c[0]) + Math.abs(g2 - c[1]) + Math.abs(b - c[2]) < th;
    const rr = rnd(77), TS = 128, tiles = []; for (let y = 0; y < H + B; y += TS) { const row = []; for (let x = 0; x < W; x += TS) row.push(rr() < 0.5 ? 0 : 1); tiles.push(row); }
    for (let y0 = 0; y0 < H; y0 += B) {
      const hh = Math.min(B, H - y0), id = g.getImageData(0, y0, W, hh), d = id.data;
      tg.clearRect(0, 0, W, B);
      for (let ty = Math.floor(y0 / TS) * TS; ty < y0 + hh; ty += TS) for (let x = 0; x < W; x += TS) tg.drawImage(T.grass[tiles[ty / TS][x / TS]], x, ty - y0, TS + 1, TS + 1);
      const gd = tg.getImageData(0, 0, W, hh).data, sd = T.sand && T.sand.getContext('2d').getImageData(0, 0, 64, 64).data;
      for (let i = 0, p = 0; i < d.length; i += 4, p++) {
        const r = d[i], g2 = d[i + 1], b = d[i + 2];
        if (near(r, g2, b, cols[0], 36) || near(r, g2, b, cols[1], 36)) { d[i] = gd[i]; d[i + 1] = gd[i + 1]; d[i + 2] = gd[i + 2]; }
        else if (near(r, g2, b, inn, 30) && sd) { const x = ((p % W) >> 1) & 63, y = (((y0 * W + p) / W | 0) >> 1) & 63, k = (y * 64 + x) * 4; d[i] = sd[k]; d[i + 1] = sd[k + 1]; d[i + 2] = sd[k + 2]; }
        else if (near(r, g2, b, out, 30)) { d[i] = rim[0]; d[i + 1] = rim[1]; d[i + 2] = rim[2]; }
      }
      g.putImageData(id, 0, y0);
    }
  }

  /* ---------- pohon & dekorasi bergoyang (lewat pembungkus drawImage pada kanvas dunia) ---------- */
  const IMG = {}, get = n => IMG[n] || (IMG[n] = Object.assign(new Image(), { src: 'assets/img/d3/' + n + '.png' }));
  const NAME = /assets\/img\/(.+?)\.png/, TREE = /^(new\/(tree_a|tree_b|tree_pink|tree_orange|tree_m|pine|bush_b)|nusa_(pohon|palem|palem_buah|bambu))$/;
  const SUB = { 'new/well': 'well', 'new/lamp': 'lamp_1', 'new/bush_b': 'bush_1' };
  const VAR = [['flower_1', 24, 1], ['flower_1', 24, 1], ['flower_3', 22, 1], ['mashroom_1', 18, 1], ['stone_2', 24, 0], ['bush_3', 36, .6], ['haystack_01', 34, 0], ['bench', 40, 0]];
  ['flower_1', 'flower_3', 'mashroom_1', 'stone_2', 'bush_1', 'bush_3', 'haystack_01', 'bench', 'well', 'lamp_1'].forEach(get);
  const ok = i => i && i.complete && i.naturalWidth;
  function sway(c, od, im, x, y, w, h, k, canopy) {
    const t = performance.now() / 1000, iw = im.naturalWidth, ih = im.naturalHeight;
    if (!k) return od.call(c, im, x, y, w, h);
    if (canopy) {
      const cut = 0.6; od.call(c, im, 0, ih * cut - 1, iw, ih * (1 - cut) + 1, x, y + h * cut - 1, w, h * (1 - cut) + 1);      // batang diam
      c.save(); c.translate(x + w / 2, y + h * cut);
      c.transform(1, 0, (Math.sin(t * 1.4 + x * 0.01) * 0.07 + Math.sin(t * 3.3 + y * 0.05) * 0.03) * k, 1, 0, 0);
      c.scale(1 + 0.014 * Math.sin(t * 4.2 + x * 0.03), 1 + 0.01 * Math.sin(t * 3.7 + y * 0.02));
      od.call(c, im, 0, 0, iw, ih * cut, -w / 2, -h * cut, w, h * cut); c.restore();                                              // daun bergoyang
    } else { c.save(); c.translate(x + w / 2, y + h); c.transform(1, 0, Math.sin(t * 1.8 + x * 0.05) * 0.07 * k, 1, 0, 0); od.call(c, im, -w / 2, -h, w, h); c.restore(); }
  }
  function drawHook(c, od, img, x, y, w, h) {
    const m = NAME.exec(img.src); if (!m) return od.call(c, img, x, y, w, h);
    const n = m[1];
    if (n === 'new/flowers') {
      const v = VAR[Math.abs(Math.floor(x * 7 + y * 13)) % VAR.length], s = get(v[0]); if (!ok(s)) return od.call(c, img, x, y, w, h);
      const nh = v[1] * s.naturalHeight / s.naturalWidth; return sway(c, od, s, x + w / 2 - v[1] / 2, y + h - nh, v[1], nh, v[2]);
    }
    let im = img; const sb = SUB[n] && get(SUB[n]);
    if (sb && ok(sb)) { const nh = w * sb.naturalHeight / sb.naturalWidth; im = sb; y = y + h - nh; h = nh; }
    if (TREE.test(n)) return sway(c, od, im, x, y, w, h, n === 'new/bush_b' ? 0.6 : 1, true);
    return od.call(c, im, x, y, w, h);
  }
  const gc = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type) {
    const c = gc.apply(this, arguments);
    if (type === '2d' && c && this.id === 'xc' && !c._j3) {
      c._j3 = 1; const od = c.drawImage;
      c.drawImage = function (img, x, y, w, h) { if (arguments.length === 5 && img && img.src) return drawHook(this, od, img, x, y, w, h); return od.apply(this, arguments); };
    }
    return c;
  };

  /* ---------- pasang ke PP.Life.create ---------- */
  const oc = PP.Life.create;
  PP.Life.create = function (o) {
    const D = o && o.D;
    if (live(D) && D.animalSpots && !D.animalSpots._x3 && o.solidHit) addExtra(o);
    const life = oc.apply(this, arguments);
    if (live(D) && life && life.animals && life.update) { setup(life, o); if (o.world) retile(o.world, D); }
    return life;
  };

  /* ---------- tombol ✨ (soal untuk hewan jinak / lawan hewan) ---------- */
  setInterval(() => {
    const act = document.getElementById('xAct'); if (!act) return;
    let b = document.getElementById('xDuel');
    if (!b) {
      act.insertAdjacentHTML('afterend', '<button class="x-b nosfx" id="xDuel" aria-label="Hewan: soal atau lawan dengan sihir" style="position:absolute;right:calc(120px + env(safe-area-inset-right,0px));bottom:calc(30px + env(safe-area-inset-bottom,0px));width:64px;height:64px;font-size:1.7rem">✨</button>');
      b = document.getElementById('xDuel');
      b.onclick = () => {
        const dbg = PP._xdbg, L = dbg && dbg.life && dbg.life.animals, P = dbg && dbg.P;
        if (!L || !L.length) { PP.ui.toast('Tidak ada hewan di dunia ini'); return; }
        let best = null, bd = 130; for (const a of L) { const d = Math.hypot(a.x - P.x, a.y - P.y); if (d < bd && KM[a.kind] && !(a.cool > Date.now())) { bd = d; best = a; } }
        if (!best) { PP.ui.toast('Dekati hewan dulu (kurang dari 130)'); return; }
        fight(best, !BUAS[best.kind]);
      };
    }
    const dbg = PP._xdbg; b.style.display = dbg && dbg.life && dbg.life.animals && dbg.life.animals.length ? '' : 'none';
  }, 600);
})();
