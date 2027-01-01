// V60.7.0 · Integración y pulido de Barranca Verde, Tren del Metro L3 y Pista de Cross.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load } = require('./helpers');

const NS = load();
require('../js/core/toxifamilia_style.js');
require('../js/app/depth_layers.js');
require('../js/app/render.js');
const ROOT = path.resolve(__dirname, '..');

function fakeCtx() {
  const ops = [], texts = [];
  const target = {};
  const ctx = new Proxy(target, {
    get(t, k) {
      if (k in t) return t[k];
      if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => ({ addColorStop() {} });
      if (k === 'getTransform') return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
      if (k === 'measureText') return () => ({ width: 24 });
      return (...args) => { ops.push(k); if (k === 'fillText') texts.push(String(args[0])); };
    },
    set(t, k, v) { t[k] = v; return true; }
  });
  return { ctx, ops, texts };
}

test('Barranca Verde tiene perfil de estilo propio y capas de profundidad de cañón (bruma y hojas, no pétalos)', () => {
  const prof = NS.TOXI_STYLE.forScene('barranca_verde');
  assert.equal(prof.tag, 'CAÑÓN DE LA BARRANCA');
  assert.notEqual(prof.tag, 'RUTA ALTERADA');

  const G = {
    tramo: 0, room: null,
    view: { w: 840, h: 470, zoom: 1.5 },
    cam: { x: -420, y: 200 },
    world: { t: 2, bounds: { x1: -900, x2: 900, y1: -240, y2: 5000 }, waters: [],
      scenes: [{ id: 'barranca_verde', bg: 'barranca', theme: 'guadalajara', startY: 0, drawH: 3000, endY: 3000 }] }
  };
  const V = { x1: -460, x2: 460, y1: 140, y2: 730 };
  const back = fakeCtx(), front = fakeCtx();
  NS.DepthLayers.draw(back.ctx, G, V, 3.5, 'back', { q: 1 });
  NS.DepthLayers.draw(front.ctx, G, V, 3.5, 'front', { q: 1 });
  assert.ok(back.ops.includes('stroke'), 'dibuja pájaros del cañón en el fondo');
  assert.ok(NS.DepthLayers._sprites.has('leaf:hoja') || NS.DepthLayers._sprites.has('leaf:seca') || front.ops.includes('clip'), 'prepara hojas del cañón en primer plano');

  // Metro subterráneo no dibuja pájaros en el fondo.
  const Gm = Object.assign({}, G, { world: Object.assign({}, G.world, { scenes: [{ id: 'metro', bg: 'metro', theme: 'guadalajara', startY: 0, drawH: 3000, endY: 3000 }] }) });
  const mBack = fakeCtx();
  NS.DepthLayers.draw(mBack.ctx, Gm, V, 3.5, 'back', { q: 1 });
  assert.ok(!mBack.ops.includes('stroke'), 'en el túnel del Metro no vuelan pájaros');
});

test('Tren del Metro L3 dibuja semáforos, faros de aviso, vagón articulado L3 e iluminación en noche', () => {
  const renderSrc = fs.readFileSync(path.join(ROOT, 'js/app/render.js'), 'utf8');
  assert.match(renderSrc, /TREN L3 · /);
  assert.match(renderSrc, /Túnel del Metro: los refugios verdes, los avisos y los faros del tren L3/);
  assert.match(renderSrc, /Semáforos ferroviarios/);

  // Ejecuta Render.draw sobre el nivel Metro con un tren en aviso y el otro pasando (sin errores).
  const METRO = NS.LEVELS.LEVEL_SEQUENCE.find((l) => l.id === 'metro');
  const G = NS.Game.createGame({ assist: { contracts: true } });
  const gdlIndex = NS.LEVELS.MISSIONS.findIndex((m) => m.id === 'guadalajara');
  const metroStop = NS.LEVELS.MISSIONS[gdlIndex].levels.findIndex((l) => l.id === 'metro');
  assert.ok(METRO && metroStop >= 0);
  G.setView(1280, 720);
  G.newRun({ mission: gdlIndex, startTramo: metroStop, difficulty: 'normal', practice: true });
  const trains = G.world.hazards.filter((h) => h.type === 'metroTrain');
  assert.equal(trains.length, 2);
  trains[0].state = 'warning'; trains[0].t = trains[0].warningSeconds - 0.6;
  trains[1].state = 'passing'; trains[1].x = (trains[1].x1 + trains[1].x2) / 2;
  G.P.y = trains[0].y; G.cam.y = trains[0].y - 220;

  const { ctx, texts } = fakeCtx();
  const prevMM = global.matchMedia, prevW = global.innerWidth, prevH = global.innerHeight, prevDpr = global.devicePixelRatio, prevImg = global.Image, prevDoc = global.document;
  global.matchMedia = () => ({ matches: false });
  global.innerWidth = 1280; global.innerHeight = 720; global.devicePixelRatio = 1;
  global.Image = function () { this.complete = false; this.naturalWidth = 0; this.addEventListener = () => {}; };
  global.document = { createElement: () => ({ width: 256, height: 256, getContext: () => fakeCtx().ctx }) };
  try {
    NS.Render.init({ width: 1280, height: 720, style: {}, getContext: () => ctx });
    NS.Render.draw(G, 1.5);
  } finally {
    if (prevMM === undefined) delete global.matchMedia; else global.matchMedia = prevMM;
    if (prevW === undefined) delete global.innerWidth; else global.innerWidth = prevW;
    if (prevH === undefined) delete global.innerHeight; else global.innerHeight = prevH;
    if (prevDpr === undefined) delete global.devicePixelRatio; else global.devicePixelRatio = prevDpr;
    if (prevImg === undefined) delete global.Image; else global.Image = prevImg;
    if (prevDoc === undefined) delete global.document; else global.document = prevDoc;
  }
  assert.ok(texts.some((t) => t.includes('REFUGIO')), 'dibuja el letrero REFUGIO');
  assert.ok(texts.some((t) => t.includes('TREN L3')), 'dibuja la alerta del tren L3');
});

test('UI integra la tarjeta de Pista de Cross, pausa y resultados junto con las referencias de V60.7.0', () => {
  const html = fs.readFileSync(path.join(ROOT, 'Se_Me_Fue_El_Camion.html'), 'utf8');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const main = fs.readFileSync(path.join(ROOT, 'js/app/main.js'), 'utf8');
  const renderSrc = fs.readFileSync(path.join(ROOT, 'js/app/render.js'), 'utf8');
  const mxRenderSrc = fs.readFileSync(path.join(ROOT, 'js/app/motocross_render.js'), 'utf8');
  assert.ok(html.includes('js/core/motocross.js?v=60.22.0'));
  assert.ok(html.includes('js/app/motocross_render.js?v=60.22.0'));
  assert.ok(sw.includes('"js/core/motocross.js?v=60.22.0"'));
  assert.ok(sw.includes('"js/app/motocross_render.js?v=60.22.0"'));
  assert.match(main, /if \(mission === 'motocross'\) \{ startCross/);
  assert.match(main, /captureCross\(cross\)/);
  assert.match(main, /applyCross\(cross/);
  assert.match(renderSrc, /c\._noMirror = sc\.bg === 'metro'/);
  assert.match(renderSrc, /!im\._noMirror && j % 2 === 1/);
  assert.match(mxRenderSrc, /ctx\.scale\(-1, 1\)/);

  // entryArt precarga el WebP de la parada, la textura de plataforma y las poses clave de Sofía.
  const gdlIndex = NS.LEVELS.MISSIONS.findIndex((m) => m.id === 'guadalajara');
  const barrancaStop = NS.LEVELS.MISSIONS[gdlIndex].levels.findIndex((l) => l.id === 'barranca_verde');
  const G = NS.Game.createGame({ difficulty: 'normal' });
  G.newRun({ mission: gdlIndex, startTramo: barrancaStop, difficulty: 'normal', practice: true });
  const art = NS.Render.entryArt(G);
  assert.ok(art.includes('assets/scenes/generated/barranca_verde.webp'));
  assert.ok(art.includes('assets/platforms/stone_moss.png'));
  assert.ok(art.includes('assets/player/sofia/idle_01.png'));
  assert.ok(art.includes('assets/player/sofia/air_01.png'));
  assert.ok(art.includes('assets/player/sofia/land_01.png'));
});

