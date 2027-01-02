// V60.22.0 · Edición Épica — Reconstrucción integral de Huentitán, Metro L3, Aula Secreta,
// cámaras interiores ilustradas y Pista de Cross con 3 panoramas, aros de fuego y cajas acrobáticas.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { load } = require('./helpers');

const ROOT = path.resolve(__dirname, '..');
const NS = load();
require(path.join(ROOT, 'js/core/toxifamilia_style.js'));
require(path.join(ROOT, 'js/app/render.js'));
require(path.join(ROOT, 'js/app/motocross_render.js'));

function makeCanvasCtx() {
  let depth = 0, minDepth = 0;
  const ops = [], texts = [], imgs = [];
  const target = {};
  const ctx = new Proxy(target, {
    get(t, k) {
      if (k in t) return t[k];
      if (k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern') return () => ({ addColorStop() {} });
      if (k === 'measureText') return (s) => ({ width: String(s).length * 7 });
      if (k === 'getTransform') return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
      if (k === 'save') return () => { depth++; };
      if (k === 'restore') return () => { depth--; minDepth = Math.min(minDepth, depth); };
      if (k === 'fillText' || k === 'strokeText') return (s) => { texts.push(String(s)); ops.push(k); };
      if (k === 'drawImage') return (im) => { if (im && im.src) imgs.push(im.src); ops.push(k); };
      return () => { ops.push(k); };
    },
    set(t, k, v) { t[k] = v; return true; }
  });
  return { ctx, ops, texts, imgs, depth: () => depth, minDepth: () => minDepth };
}

test('V60.22.0: Huentitán (3 etapas) y Metro L3 (3 etapas) tienen arte propio, refugios válidos, foeSkins, finales y TOXI_STYLE', () => {
  const SP = NS.LEVELS.SPECIAL_MISSIONS;
  assert.equal(SP.huentitan.levels.length, 3);
  assert.equal(SP.metro_l3.levels.length, 3);

  const expectedFiles = [
    ...SP.huentitan.levels.map((l) => l.file),
    ...SP.metro_l3.levels.map((l) => l.file)
  ];
  for (const f of expectedFiles) {
    assert.ok(fs.existsSync(path.join(ROOT, f)), 'existe fondo: ' + f);
  }
  assert.equal(new Set(expectedFiles).size, 6, 'las 6 etapas usan 6 fondos distintos');

  for (const id of [...SP.huentitan.levels, ...SP.metro_l3.levels].map((l) => l.id)) {
    const prof = NS.TOXI_STYLE.forScene(id);
    assert.notEqual(prof.tag, 'RUTA ALTERADA', id + ' tiene perfil TOXI_STYLE propio');
  }

  for (const diff of ['facil', 'normal', 'dificil']) {
    const GH = NS.Game.createGame({});
    GH.newRun({ mission: 'huentitan', difficulty: diff, seed: 303 });
    assert.equal(GH.world.huentitanFinale, true);
    assert.equal(GH.world.scenes.length, 3);
    assert.ok(GH.world.signs.every((s) => typeof s.text === 'string' && s.text.length > 0), 'todos los letreros de Huentitán tienen texto');
    assert.ok(GH.world.signs.some((s) => s.text && s.text.includes('TELEFÉRICO') && s.busStop === false));
    assert.equal(NS.Progress.length('huentitan'), 3);

    // Verifica foeSkins aplicados en Puente de Arcediano (pirana_furiosa / murcielago_alienigena).
    assert.ok(GH.world.foes.some((f) => f.scene === 1 && f.skin === 'murcielago_alienigena'), 'murciélago alienígena en Huentitán 2');

    // Cascada recarga dash aéreo y suma racha sin alterar velocidad.
    const hmB = GH.run.huentitanMetro, wf = hmB.barranca.waterfalls.find((w) => w.scene === 0);
    assert.ok(wf);
    GH.tramo = 0; GH.P.x = wf.x; GH.P.y = wf.y - 20; GH.P.vx = 123; GH.P.vy = 45; GH.P.airDash = false;
    NS.HuentitanMetro.step(hmB, GH, 0.016, {}, { emit() {}, message() {}, burst() {} });
    assert.equal(GH.P.airDash, true, 'cascada recarga airDash');
    assert.equal(GH.P.vx, 123, 'cascada no altera vx');
    assert.equal(GH.P.vy, 45, 'cascada no altera vy');
    assert.equal(hmB.barranca.waterfallsCrossed, 1);

    const GM = NS.Game.createGame({});
    GM.newRun({ mission: 'metro_l3', difficulty: diff, seed: 303 });
    assert.equal(GM.world.metroFinale, true);
    assert.equal(GM.world.scenes.length, 3);
    assert.ok(GM.world.signs.every((s) => typeof s.text === 'string' && s.text.length > 0), 'todos los letreros de Metro L3 tienen texto');
    assert.ok(GM.world.signs.some((s) => s.text && s.text.includes('TREN EXPRÉS') && s.busStop === false));
    assert.equal(NS.Progress.length('metro_l3'), 3);

    for (const sc of GM.world.scenes) {
      const trains = GM.world.hazards.filter((h) => h.type === 'metroTrain' && h.scene === sc.index);
      assert.equal(trains.length, 2, sc.id + ' tiene 2 cruces de tren');
      for (const r of GM.world.platforms.filter((p) => p.trainShelter && p.scene === sc.index)) {
        const src = sc.surfaces.filter((p) => !p.trainShelter && p.region === 'main')
          .find((p) => Math.abs(p.y - r.y) <= 120 * sc.scale && Math.min(p.x2, r.x2) - Math.max(p.x1, r.x1) >= 60 * sc.scale);
        assert.ok(src, sc.id + ' refugio válido en ' + diff);
      }
    }
    assert.ok(GM.world.foes.some((f) => f.skin === 'robot_centinela' && f.isBoss), 'jefe robot_centinela en Metro L3');

    // Arco de energía L3 recarga dash aéreo sin forzar velocidad.
    const hmM = GM.run.huentitanMetro, arc = hmM.metro.arches.find((a) => a.scene === 0);
    assert.ok(arc);
    GM.tramo = 0; GM.P.x = arc.x; GM.P.y = arc.y - 20; GM.P.vx = 211; GM.P.vy = -33; GM.P.airDash = false;
    NS.HuentitanMetro.step(hmM, GM, 0.016, {}, { emit() {}, message() {}, burst() {} });
    assert.equal(GM.P.airDash, true, 'arco L3 recarga airDash');
    assert.equal(GM.P.vx, 211, 'arco L3 no altera vx');
    assert.equal(GM.P.vy, -33, 'arco L3 no altera vy');
    assert.equal(hmM.metro.archesPassed, 1);
  }
});

test('V60.22.0: aula_escolar remasterizada tiene 11 repisas escalables con física real, 22 gemas, corazón y maestro 7 HP sin Z.boss', () => {
  const Z = NS.LEVELS.SECRET_ROOMS.aula_escolar;
  assert.equal(Z.scale, 0.78);
  assert.equal(Z.ledges.length, 11);
  assert.equal(Z.gems.length, 22);
  assert.deepEqual(Z.heart, [88, 352]);
  assert.equal(Z.boss, undefined, 'no define Z.boss (preserva SECRET_BOSSES)');
  assert.deepEqual(NS.Progress.SECRET_BOSSES, ['pulpo_abismo', 'marciano']);

  const G = NS.Game.createGame({});
  G.newRun({ mission: 0, difficulty: 'normal', seed: 11 });
  const W = G.world, rm = W.rooms.find((r) => r.secret === 'aula_escolar');
  assert.ok(rm);
  const maestro = W.foes.find((f) => f.region === rm.id && f.kind === 'maestro');
  assert.ok(maestro, 'maestro aparece en aula_escolar');
  assert.equal(maestro.hp, 7, 'maestro de 7 HP');
  assert.equal(maestro.isBoss, false, 'maestro no es jefe secreto global');

  // Altura máxima real con Physics.stepPlayer.
  const plats = W.platforms.filter((p) => p.region === rm.id);
  const floor = plats.find((p) => Math.abs(p.y - rm.y2) < 1);
  const P = NS.Physics.createPlayer(rm.x1 + 200, floor.y);
  P.y = floor.y; P.ground = floor; P.region = rm.id;
  let minY = P.y;
  for (let i = 0; i < 60; i++) {
    NS.Physics.stepPlayer(P, W, { jumpPressed: i === 0, jumpHeld: i < 40, right: false, left: false, downHeld: false, downPressed: false, dashPressed: false }, 1 / 60, []);
    if (P.y < minY) minY = P.y;
  }
  const maxJ = floor.y - minY;
  const reach = new Set([floor]), q = [floor];
  while (q.length) {
    const a = q.shift();
    for (const b of plats) {
      if (reach.has(b)) continue;
      const dy = a.y - b.y;
      const gapX = Math.max(0, Math.max(a.x1, b.x1) - Math.min(a.x2, b.x2));
      if (dy <= maxJ - 4 && gapX <= 125) { reach.add(b); q.push(b); }
    }
  }
  assert.equal(reach.size, plats.length, 'las 11 repisas de aula_escolar son escalables');
});

test('V60.22.0: renderizado de cámaras interiores ilustradas, finales Teleférico / Expreso L3 y aula_escolar sin errores', () => {
  const prevMM = global.matchMedia, prevW = global.innerWidth, prevH = global.innerHeight, prevDpr = global.devicePixelRatio, prevImg = global.Image, prevDoc = global.document;
  global.matchMedia = () => ({ matches: false });
  global.innerWidth = 1280; global.innerHeight = 720; global.devicePixelRatio = 1;
  global.Image = function () { this.complete = true; this.naturalWidth = 800; this.naturalHeight = 600; this.addEventListener = () => {}; };
  global.document = { createElement: () => ({ width: 256, height: 256, getContext: () => makeCanvasCtx().ctx }) };
  try {
    const f = makeCanvasCtx();
    NS.Render.init({ width: 1280, height: 720, style: {}, getContext: () => f.ctx });

    // Final Huentitán (Teleférico)
    const GH = NS.Game.createGame({});
    GH.setView(1280, 720); GH.newRun({ mission: 'huentitan', difficulty: 'normal', seed: 101 });
    GH.P.x = GH.world.bus.doorX1 - 40; GH.P.y = GH.world.bounds.streetY; GH.P.ground = GH.world.street; GH.tramo = 2; GH.updateCamera(0, true);
    f.texts.length = 0; NS.Render.draw(GH, 2.0);
    assert.ok(f.texts.some((t) => t.includes('TELEFÉRICO')), 'dibuja final del Teleférico');
    assert.equal(f.depth(), 0); assert.ok(f.minDepth() >= 0);

    // Final Metro L3 (Tren Expreso L3) + Cuarto de Control L3
    const GM = NS.Game.createGame({});
    GM.setView(1280, 720); GM.newRun({ mission: 'metro_l3', difficulty: 'normal', seed: 101 });
    GM.P.x = GM.world.bus.doorX1 - 40; GM.P.y = GM.world.bounds.streetY; GM.P.ground = GM.world.street; GM.tramo = 2; GM.updateCamera(0, true);
    f.texts.length = 0; NS.Render.draw(GM, 2.0);
    assert.ok(f.texts.some((t) => t.includes('EXPRESO L3')), 'dibuja final del Tren Expreso L3');
    const rmMetro = GM.world.rooms.find((r) => !r.secret);
    GM.room = rmMetro; GM.region = rmMetro.id; GM.P.x = rmMetro.x1 + 200; GM.P.y = rmMetro.y2 - 20; GM.updateCamera(0, true);
    f.texts.length = 0; NS.Render.draw(GM, 2.0);
    assert.ok(f.texts.some((t) => t.includes('CONTROL TÉCNICO')), 'dibuja cuarto de Control Técnico L3');

    // Cámaras interiores ilustradas: Guadalajara, Submarino, Espacio, Barranca y aula_escolar
    const checks = [
      [1, 'room_boveda_tapatia.webp'],
      [2, 'canal_inundado_redisenio.webp'],
      [3, 'room_boveda_lunar.webp'],
      ['huentitan', 'gruta_cascada.webp']
    ];
    for (const [mission, expectedAsset] of checks) {
      const G = NS.Game.createGame({});
      G.setView(1280, 720); G.newRun({ mission, difficulty: 'normal', seed: 7 });
      const rm = G.world.rooms.find((r) => !r.secret);
      assert.ok(rm, 'room existe en ' + mission);
      G.room = rm; G.region = rm.id; G.P.x = rm.x1 + 200; G.P.y = rm.y2 - 20; G.updateCamera(0, true);
      f.imgs.length = 0; NS.Render.draw(G, 1.5);
      assert.ok(f.imgs.some((s) => s.includes(expectedAsset)), mission + ' renderiza ' + expectedAsset);
    }

    // Aula escolar secreta
    const GS = NS.Game.createGame({});
    GS.setView(1280, 720); GS.newRun({ mission: 0, difficulty: 'normal', seed: 7 });
    const aula = GS.world.rooms.find((r) => r.secret === 'aula_escolar');
    GS.room = aula; GS.region = aula.id; GS.P.x = aula.entry.to.x; GS.P.y = aula.entry.to.y; GS.updateCamera(0, true);
    f.ops.length = 0; NS.Render.draw(GS, 1.5);
    assert.equal(f.depth(), 0); assert.ok(f.minDepth() >= 0);
  } finally {
    if (prevMM === undefined) delete global.matchMedia; else global.matchMedia = prevMM;
    if (prevW === undefined) delete global.innerWidth; else global.innerWidth = prevW;
    if (prevH === undefined) delete global.innerHeight; else global.innerHeight = prevH;
    if (prevDpr === undefined) delete global.devicePixelRatio; else global.devicePixelRatio = prevDpr;
    if (prevImg === undefined) delete global.Image; else global.Image = prevImg;
    if (prevDoc === undefined) delete global.document; else global.document = prevDoc;
  }
});

test('V60.22.0: Pista de Cross tiene 3 panoramas únicos, aros de fuego, cajas destruibles sin frenar y render limpio', () => {
  const urls = NS.MotocrossRender.urls();
  for (const bg of ['assets/motocross/pista_cross.webp', 'assets/motocross/pista_canon_roca.webp', 'assets/motocross/pista_volcan_nocturno.webp']) {
    assert.ok(urls.includes(bg), 'MotocrossRender precarga ' + bg);
    assert.ok(fs.existsSync(path.join(ROOT, bg)), 'archivo existe: ' + bg);
  }
  const f = makeCanvasCtx();
  const prevDpr = global.devicePixelRatio, prevImg = global.Image;
  global.devicePixelRatio = 1;
  global.Image = function () { this.complete = true; this.naturalWidth = 1344; this.naturalHeight = 756; this.addEventListener = () => {}; };
  try {
    NS.MotocrossRender.init({ width: 1280, height: 720, getContext: () => f.ctx });
    for (let t = 0; t < 3; t++) {
      const mx = NS.Motocross.createMotocross({ difficulty: 'normal' });
      mx.newRun({ track: t });
      assert.ok(mx.track.hoops.length >= 3, 'track ' + t + ' tiene aros de fuego');
      assert.ok(mx.track.crates.length >= 3, 'track ' + t + ' tiene cajas acrobáticas');
      // Prueba recompensa de aro de fuego.
      const hp = mx.track.hoops[0];
      mx.P.grounded = false; mx.P.x = hp.x; mx.P.y = hp.y - 25; mx.P.vx = 420; mx.P.vy = 0; mx.P.nitro = 20; mx.P.boostT = 0;
      const scBefore = mx.stats.score;
      mx.step(1 / 60, { gasHeld: true });
      assert.equal(hp.passed, true);
      assert.ok(mx.P.nitro >= 45 && mx.P.boostT >= 0.6);
      assert.ok(mx.stats.score >= scBefore + 350);
      // Prueba caja acrobática (no tumba ni frena).
      const cr = mx.track.crates[0];
      mx.P.x = cr.x; mx.P.y = cr.y; mx.P.vx = 400; mx.P.grounded = true;
      const gemsBefore = mx.stats.gems;
      mx.step(1 / 60, { gasHeld: true });
      assert.equal(cr.smashed, true);
      assert.equal(mx.P.crashT, 0);
      assert.ok(mx.P.vx >= 400, 'caja no frena la moto');
      assert.ok(mx.stats.gems >= gemsBefore + 2);
      // Render smoke test.
      f.imgs.length = 0;
      mx.P.lastLand = 'perfect'; mx.P.lastLandT = 0.9;
      NS.MotocrossRender.draw(mx, 2.0, { aura: 'arcoiris' });
      assert.ok(f.imgs.some((s) => s.includes(mx.track.backdrop)), 'renderiza panorama único de track ' + t);
    }
  } finally {
    if (prevDpr === undefined) delete global.devicePixelRatio; else global.devicePixelRatio = prevDpr;
    if (prevImg === undefined) delete global.Image; else global.Image = prevImg;
  }
});

test('V60.22.0: versión 60.22.0, sw.js PRECACHE completo (8 nuevos WebPs + 3 underwater/v59) y sin PNGs duplicados', () => {
  assert.equal(NS.CONFIG.version, '60.23.0');
  assert.equal(NS.CONFIG.build, 'v60-23-0-guadalajara-reinventada');
  const html = fs.readFileSync(path.join(ROOT, 'Se_Me_Fue_El_Camion.html'), 'utf8');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const cl = fs.readFileSync(path.join(ROOT, 'CHANGELOG_V60.md'), 'utf8');
  assert.ok(html.includes('EDICIÓN ÉPICA · SOFÍA, LUNA Y MORITA'));
  assert.match(sw, /CACHE_PREFIX \+ '60\.23\.0'/);
  assert.ok(cl.includes('V60.22.0'));

  const ctx = { self: { registration: { scope: 'http://localhost/' }, addEventListener() {} }, caches: {}, URL, Set };
  vm.runInNewContext(sw + '\n;globalThis.__PRE = PRECACHE;', ctx);
  const pre = new Set(ctx.__PRE);
  const newWebps = [
    'assets/scenes/huentitan/02_puente_arcediano_rapidos.webp',
    'assets/scenes/huentitan/03_cascadas_termales_templo.webp',
    'assets/scenes/metro/01_viaducto_elevado_l3.webp',
    'assets/scenes/metro/03_gran_terminal_catedral_l3.webp',
    'assets/scenes/rooms/room_boveda_tapatia.webp',
    'assets/scenes/rooms/room_boveda_lunar.webp',
    'assets/motocross/pista_canon_roca.webp',
    'assets/motocross/pista_volcan_nocturno.webp'
  ];
  for (const w of newWebps) {
    assert.ok(fs.existsSync(path.join(ROOT, w)), 'existe ' + w);
    assert.ok(pre.has(w), 'PRECACHE incluye ' + w);
    assert.ok(!fs.existsSync(path.join(ROOT, w.replace(/\.webp$/, '.png'))), 'sin PNG duplicado para ' + w);
  }
  for (const u of ['assets/scenes/underwater/v59/canal_inundado_redisenio.webp', 'assets/scenes/underwater/v59/bosque_algas.webp', 'assets/scenes/underwater/v59/fosa_azul.webp']) {
    assert.ok(pre.has(u), 'PRECACHE incluye ' + u);
  }
});
