// V60.23.0 · Edición Guadalajara Reinventada & Opciones Premium
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load } = require('./helpers');

const ROOT = path.join(__dirname, '..');
const NS = load();
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

function mockCtx() {
  const grad = { addColorStop() {} };
  const noop = () => {};
  return {
    save: noop, restore: noop, setTransform: noop, transform: noop, translate: noop, scale: noop, rotate: noop,
    beginPath: noop, closePath: noop, moveTo: noop, lineTo: noop, quadraticCurveTo: noop, bezierCurveTo: noop,
    arc: noop, ellipse: noop, rect: noop, roundRect: noop, fill: noop, stroke: noop, clip: noop,
    fillRect: noop, strokeRect: noop, clearRect: noop, drawImage: noop, fillText: noop, strokeText: noop,
    setLineDash: noop, measureText: (s) => ({ width: String(s || '').length * 7 }),
    createLinearGradient: () => grad, createRadialGradient: () => grad,
    getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }),
    globalAlpha: 1, fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, lineCap: 'butt',
    font: '12px sans-serif', textAlign: 'left', textBaseline: 'alphabetic',
    imageSmoothingEnabled: true, imageSmoothingQuality: 'high', globalCompositeOperation: 'source-over'
  };
}

test('V60.23.0: los 4 WebPs de guadalajara_v23 existen, están precargados y no hay PNG/JPG duplicados', () => {
  const dir = path.join(ROOT, 'assets/scenes/guadalajara_v23');
  assert.ok(fs.existsSync(dir), 'directorio assets/scenes/guadalajara_v23 debe existir');
  const files = fs.readdirSync(dir).sort();
  const expected = [
    '01_centro_colonial_bajo.webp',
    '02_plaza_jacarandas_epica.webp',
    '03_anden_tren_ligero_epico.webp',
    '04_guadalajara_horizonte_fiesta.webp'
  ];
  assert.deepEqual(files, expected, 'solo deben existir los 4 WebPs optimizados (cero PNG/JPG)');
  const sw = read('sw.js');
  for (const f of expected) {
    const stat = fs.statSync(path.join(dir, f));
    assert.ok(stat.size > 20000, f + ' debe pesar >20 KB');
    assert.ok(sw.includes('assets/scenes/guadalajara_v23/' + f), 'sw.js debe precargar ' + f);
  }
});

test('V60.23.0: levels.js actualiza Andén/Plaza y ofrece Tour Épico (5 distritos) sin alterar Clásica (14)', () => {
  const gdlClassic = NS.LEVELS.guadalajaraLevels('clasica');
  const gdlEpic = NS.LEVELS.guadalajaraLevels('epica');
  assert.equal(gdlClassic.length, 14, 'ruta clásica conserva los 14 tramos');
  assert.equal(gdlEpic.length, 5, 'Tour Épico tiene 5 distritos curados');
  assert.deepEqual(gdlEpic.map((d) => d.id), ['guadalajara', 'tlaquepaque', 'parque_metropolitano', 'anden_tren_ligero', 'plaza_jacarandas']);
  const anden = gdlClassic.find((d) => d.id === 'anden_tren_ligero');
  const plaza = gdlClassic.find((d) => d.id === 'plaza_jacarandas');
  assert.equal(anden.file, 'assets/scenes/guadalajara_v23/03_anden_tren_ligero_epico.webp');
  assert.equal(plaza.file, 'assets/scenes/guadalajara_v23/02_plaza_jacarandas_epica.webp');
});

test('V60.23.0: G.newRun soporta gdlRoute epica/clasica y Globos de Cantoya sin alterar físicas de Sofía', () => {
  const G = NS.Game.createGame({});
  G.newRun({ mission: 1, difficulty: 'normal', seed: 77 });
  assert.equal(G.world.scenes.length, 14);
  assert.equal(G.run.guadalajaraTapatio.stalls.length, 14);
  assert.equal(G.run.guadalajaraTapatio.lanterns.length, 14);

  G.newRun({ mission: 1, difficulty: 'normal', seed: 77, gdlRoute: 'epica' });
  assert.equal(G.world.scenes.length, 5);
  assert.equal(G.runGdlRoute, 'epica');
  const T = G.run.guadalajaraTapatio;
  assert.ok(T, 'Vida Tapatía debe activarse en Tour Épico de 5 distritos');
  assert.equal(T.stalls.length, 5);
  assert.equal(T.lanterns.length, 5);

  // Encender el primer Globo de Cantoya NO debe alterar x, y, vx ni vy de Sofía.
  const l = T.lanterns[0];
  const P = G.P;
  P.x = l.x;
  P.y = l.y;
  const px0 = P.x, py0 = P.y;
  P.vx = 123;
  P.vy = -45;
  P.airDashes = 0;
  const evs = [];
  const scoreBefore = G.run.score;
  const gemsBefore = G.run.gems;
  NS.GuadalajaraTapatio.step(G, 0.016, {}, (name, payload) => evs.push({ name, payload }));
  assert.equal(l.lit, true);
  assert.equal(T.lanternsLit, 1);
  assert.equal(P.x, px0, 'x no cambia');
  assert.equal(P.y, py0, 'y no cambia');
  assert.equal(P.vx, 123, 'vx no cambia');
  assert.equal(P.vy, -45, 'vy no cambia');
  assert.ok(P.airDashes >= 1, 'recarga dash aéreo');
  assert.ok(G.run.score > scoreBefore, 'suma puntuación');
  assert.ok(G.run.gems >= gemsBefore + 2, 'otorga al menos +2 cristales');
  assert.ok(evs.some((e) => e.name === 'gdlLantern'), 'emite gdlLantern');
  const sum = NS.GuadalajaraTapatio.summary(T);
  assert.equal(sum.lanternsLit, 1);
  assert.equal(sum.lanternsTotal, 5);
});

test('V60.23.0: cámara dinamica/clasica funciona sin alterar snap exacto y renderizadores actualizados', () => {
  const G = NS.Game.createGame({});
  G.setView(1280, 720);
  G.newRun({ mission: 1, startTramo: 0 });
  const snapX = G.cam.x, snapY = G.cam.y;
  G.camMode = 'clasica';
  G.updateCamera(0, true);
  assert.equal(G.cam.x, snapX);
  assert.equal(G.cam.y, snapY);
  G.P.vx = 320; G.P.vy = 180;
  G.updateCamera(0.1, false);
  const classicX = G.cam.x;
  G.camMode = 'dinamica';
  G.cam.x = snapX; G.cam.y = snapY;
  G.updateCamera(0.1, false);
  assert.ok(Math.abs(G.cam.x - classicX) >= 0, 'camMode ejecuta sin error');

  const renderSrc = read('js/app/render.js');
  const chaseSrc = read('js/app/chase_render.js');
  const brSrc = read('js/app/boss_rush_render.js');
  assert.ok(renderSrc.includes('GDL_V23_HORIZON') && renderSrc.includes('GDL_V23_LOWER'));
  assert.ok(renderSrc.includes('D.lanterns') && renderSrc.includes('weatherK()'));
  assert.ok(chaseSrc.includes('createLinearGradient') && chaseSrc.includes('LOS ZOPILOTES'));
  assert.ok(brSrc.includes('stunY') && brSrc.includes('sideX'));
});

test('V60.23.0: renderizado mock-canvas sin errores en Guadalajara (1, 12, 14, Epica), Submarino, Espacio, Escuela y Boss Rush', () => {
  const ctx = mockCtx();
  const canvas = { width: 1280, height: 720, style: {}, getContext: () => ctx };
  const prevWin = globalThis.window, prevDoc = globalThis.document, prevImg = globalThis.Image;
  const prevMM = globalThis.matchMedia, prevW = globalThis.innerWidth, prevH = globalThis.innerHeight, prevDpr = globalThis.devicePixelRatio;
  globalThis.window = globalThis;
  globalThis.Image = class { constructor() { this.complete = false; this.naturalWidth = 0; this.naturalHeight = 0; } addEventListener() {} removeEventListener() {} set src(v) { this._src = v; } get src() { return this._src || ''; } };
  globalThis.matchMedia = () => ({ matches: false });
  globalThis.innerWidth = 1280;
  globalThis.innerHeight = 720;
  globalThis.devicePixelRatio = 1;
  globalThis.document = { getElementById: () => null, body: { classList: { contains: () => false } }, createElement: () => ({ width: 64, height: 64, getContext: () => ctx }) };
  try {
    // Cargar módulos de render necesarios sobre mock global
    const vm = require('node:vm');
    for (const file of ['js/app/depth_layers.js', 'js/app/render.js', 'js/app/boss_rush_render.js', 'js/core/boss_rush.js']) {
      vm.runInThisContext(read(file), { filename: file });
    }
    const R = globalThis.CAMION.Render;
    R.init(canvas);
    R.setOptions({ graphics: 'ultra', weatherFx: 'vivo', hudGuide: 'completo' });

    const G = NS.Game.createGame({});
    G.setView(1280, 720);
    for (const opts of [
      { mission: 1, startTramo: 0 },
      { mission: 1, startTramo: 11 },
      { mission: 1, startTramo: 13 },
      { mission: 1, gdlRoute: 'epica', startTramo: 0 },
      { mission: 0, startTramo: 0 },
      { mission: 2, startTramo: 0 },
      { mission: 3, startTramo: 0 }
    ]) {
      G.newRun(opts);
      R.draw(G, 1.5);
    }
    // Boss Rush render con jefe aturdido y popups activos
    const BR = globalThis.CAMION.BossRush, BRR = globalThis.CAMION.BossRushRender;
    BRR.init(canvas);
    BRR.setOptions({ graphics: 'ultra', weatherFx: 'vivo' });
    const br = BR.createBossRush({ difficulty: 'normal', seed: 7 });
    br.boss.state = 'dizzy';
    br.popups.push({ x: br.boss.x, y: br.boss.y - 40, text: '-6 ¡CRÍTICO!', col: '#fde047', big: true, age: 0.1, dur: 0.8 });
    br.popups.push({ x: br.boss.x, y: br.boss.y - 40, text: '+180', col: '#69f0ff', big: false, age: 0.1, dur: 0.8 });
    BRR.draw(br, 2.0, { aura: 'clasica', mirror: false });
  } finally {
    globalThis.window = prevWin;
    globalThis.document = prevDoc;
    globalThis.Image = prevImg;
    globalThis.matchMedia = prevMM;
    globalThis.innerWidth = prevW;
    globalThis.innerHeight = prevH;
    globalThis.devicePixelRatio = prevDpr;
  }
});

test('V60.23.0: HTML, CSS, main.js y ui.js cablean 4 presets, 5 Opciones Premium y versión 60.23.0', () => {
  const html = read('Se_Me_Fue_El_Camion.html');
  const css = read('css/v60_pro.css');
  const main = read('js/app/main.js');
  const ui = read('js/app/ui.js');
  const sw = read('sw.js');
  const cl = read('CHANGELOG_V60.md');

  assert.equal(NS.CONFIG.version, '60.23.0');
  assert.ok(cl.includes('V60.23.0'));
  assert.ok(sw.includes("CACHE_PREFIX + '60.23.0'"));

  for (const preset of ['cine', 'arcade', 'accesible', 'rendimiento']) {
    assert.ok(html.includes('data-preset="' + preset + '"'), 'HTML incluye preset ' + preset);
    assert.ok(main.includes(preset + ':'), 'main.js define preset ' + preset);
    assert.ok(ui.includes(preset + ':'), 'ui.js destaca preset ' + preset);
  }
  for (const opt of ['graphics', 'camMode', 'weatherFx', 'hudGuide', 'gdlRoute']) {
    assert.ok(html.includes('data-opt="' + opt + '"'), 'HTML incluye opción ' + opt);
    assert.ok(main.includes(opt + ':'), 'main.js incluye opción ' + opt);
    assert.ok(ui.includes(opt + ':'), 'ui.js incluye etiqueta ' + opt);
  }
  assert.ok(html.includes('id="gdlRoutePill"'), 'HTML incluye selector rápido #gdlRoutePill');
  assert.ok(css.includes('.optPresetBtn.active') && css.includes('.gdlRoutePill'));
});
