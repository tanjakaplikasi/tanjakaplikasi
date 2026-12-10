/* DUNIA 3D — hewan low-poly (render dari model 3D) berjalan, bernapas, melompat. Dimuat setelah art.js. */
(function () {
  if (!window.PPArt) return;
  const TAU = Math.PI * 2, IMG = {};
  const load = n => IMG[n] || (IMG[n] = (() => { const i = new Image(); i.src = 'assets/img/d3/' + n + '.png'; return i; })());
  /* kunci: [berkas, tinggi di layar (satuan dunia), lompatan, miring] */
  const A = { rabbit: ['rabbit', 22, .2, .10], squirrel: ['squirrel', 25, .12, .08], hedgehog: ['hedhog', 20, .05, .06], fox: ['fox', 30, .06, .05],
    deer: ['deer_1', 48, .04, .03], boar: ['boar', 34, .04, .05], wolf: ['wolf', 40, .05, .04], bear: ['bear', 50, .03, .03] };
  function make(file, hh, hop, tilt, mode, extra) {
    return (f, n) => ({ finish() {
      const im = load(file), S = 2, h = Math.round(hh * S), w = Math.round(im.naturalWidth * h / im.naturalHeight) || h, pad = 8;
      const c = document.createElement('canvas'); c.width = w + pad * 2; c.height = h + pad * 2 + Math.round(h * .3);
      const g = c.getContext('2d'), ph = f / n * TAU, run = mode === 'run', idle = mode === 'idle';
      const up = idle ? 0 : Math.abs(Math.sin(ph)) * h * (hop + (run ? .06 : 0)), br = idle ? 1 + .03 * Math.sin(ph) : 1 + .035 * Math.sin(2 * ph);
      g.imageSmoothingQuality = 'high'; g.translate(c.width / 2, c.height - pad - 1); g.scale(-1, 1); g.rotate(idle ? 0 : Math.sin(ph) * tilt * (extra || 1)); g.scale(1, br);
      if (im.complete && im.naturalWidth) g.drawImage(im, -w / 2, -h - up, w, h);
      return { c, w: c.width, h: c.height, ax: c.width / 2, ay: c.height - pad };
    } });
  }
  Object.entries(A).forEach(([k, a]) => {
    PPArt.def(k, { s: .5, n: 8, mk: make(a[0], a[1], a[2], a[3], 'walk') });
    PPArt.def(k + '_idle', { s: .5, n: 8, mk: make(a[0], a[1], a[2], a[3], 'idle') });
  });
  PPArt.def('deer_run', { s: .5, n: 8, mk: make('deer_1', 48, .04, .03, 'run', 1.6) });
  Object.keys(A).forEach(k => PPArt.def(k === 'hedgehog' ? 'hedgehog' : k, PPArt.defs[k]));
  Object.values(A).forEach(a => load(a[0]));
  /* tekstur tanah dari tileset (rumput + pasir untuk jalan) */
  const tl = n => { const i = new Image(); i.src = 'assets/img/d3/' + n + '.png'; return i; };
  const T = window.PPTiles = { grass: [tl('t_grass_a'), tl('t_grass_b')], sand: null, ready: () => T.grass.every(i => i.complete && i.naturalWidth) && T.sandOk() };
  const sa = tl('t_sand_a'); T.sandOk = () => { if (!T.sand && sa.complete && sa.naturalWidth) { const c = document.createElement('canvas'); c.width = c.height = 64; c.getContext('2d').drawImage(sa, 0, 0, 64, 64); T.sand = c; } return !!T.sand; };
})();
