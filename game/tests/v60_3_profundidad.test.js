// V60.3.0 · Capas de profundidad (js/app/depth_layers.js) y película de corrido.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load } = require('./helpers');

const NS = load();
require('../js/app/depth_layers.js');
const DL = NS.DepthLayers;
const ROOT = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

/** Contexto 2D de mentira: registra llamadas y lo que se asigna (alpha, composición, guiones). */
function fakeCtx() {
  const log = [], sets = [];
  let depth = 0, minDepth = 0;
  const target = {};
  const ctx = new Proxy(target, {
    get(t, k) {
      if (k in t) return t[k];
      if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => ({ addColorStop() {} });
      return (...a) => {
        log.push(k);
        if (k === 'save') depth++;
        if (k === 'restore') { depth--; minDepth = Math.min(minDepth, depth); }
      };
    },
    set(t, k, v) { t[k] = v; sets.push([k, v]); return true; }
  });
  return { ctx, log, sets, depth: () => depth, minDepth: () => minDepth };
}
function fakeGame(theme, o = {}) {
  const view = { w: 840, h: 470, zoom: 1.5 };
  return {
    tramo: 0, room: o.room || null, view, cam: { x: o.camX || -420, y: o.camY != null ? o.camY : 0 },
    world: { t: 0, bounds: { x1: -900, x2: 900, y1: -240, y2: 7000 }, waters: o.waters || [],
      scenes: [{ theme, startY: 0, drawH: 5000, endY: 5000 }] }
  };
}
const viewOf = (G) => ({ x1: G.cam.x - 40, x2: G.cam.x + G.view.w + 40, y1: G.cam.y - 60, y2: G.cam.y + G.view.h + 60 });
function run(theme, stage, o) {
  const G = fakeGame(theme, o), f = fakeCtx();
  DL.draw(f.ctx, G, viewOf(G), o && o.T != null ? o.T : 3.7, stage, { q: 1 });
  return f;
}

test('profundidad: azar fijo por celda y primer plano apagado en el centro de la pantalla', () => {
  for (let i = -50; i < 50; i++) {
    const h = DL.hash(i, i * 3, 7);
    assert.ok(h >= 0 && h < 1);
    assert.equal(h, DL.hash(i, i * 3, 7));
  }
  assert.notEqual(DL.hash(1, 2, 3), DL.hash(2, 1, 3));
  const G = fakeGame('espacial');
  const cx = G.cam.x + G.view.w / 2, cy = G.cam.y + G.view.h / 2;
  assert.equal(DL.edgeAlpha(G, cx, cy), 0, 'en el centro (donde juega Sofía) el primer plano no se ve');
  assert.equal(DL.edgeAlpha(G, G.cam.x, G.cam.y), 1, 'en la esquina se ve completo');
});

test('profundidad: cada mundo dibuja sus capas y deja el contexto como estaba', () => {
  const sea = [{ x1: -900, x2: 900, y: 1989, y2: 6833, sea: true }];
  for (const [theme, o] of [['espacial', { camY: 0 }], ['espacial', { camY: 2600 }], ['submarino', { camY: 3000, waters: sea }],
    ['cascadas_02', {}], ['escuela', {}], ['guadalajara', {}]]) {
    for (const stage of ['back', 'front']) {
      const f = run(theme, stage, o);
      assert.equal(f.depth(), 0, `${theme}/${stage}: save/restore parejos`);
      assert.ok(f.minDepth() >= 0);
      assert.ok(f.log.includes('clip'), `${theme}/${stage}: recorta a los muros del mundo`);
    }
  }
  // La Luna en lo alto: planetas y asteroides lejanos con «aclarar» (quedan detrás de lo pintado claro).
  assert.ok(run('espacial', 'back', { camY: 0 }).sets.some(([k, v]) => k === 'globalCompositeOperation' && v === 'lighten'));
  // Bajo el horizonte lunar el fondo no dibuja nada (el cielo se quedó arriba).
  assert.ok(!run('espacial', 'back', { camY: 2600 }).log.includes('stroke'));
  assert.ok(!run('espacial', 'back', { camY: 2600 }).log.includes('drawImage'));
  // El mar: corrientes con rayas que viajan (guiones animados) solo dentro del agua.
  const s1 = run('submarino', 'back', { camY: 3000, waters: sea }), s2 = run('submarino', 'back', { camY: 3000, waters: sea, T: 5.2 });
  assert.ok(s1.log.includes('stroke') && s1.log.includes('setLineDash'));
  const offs = (f) => f.sets.filter(([k]) => k === 'lineDashOffset').map(([, v]) => v).join();
  assert.notEqual(offs(s1), offs(s2), 'las rayas de la corriente avanzan con el tiempo');
  assert.ok(!run('submarino', 'back', { camY: 3000, waters: [] }).log.includes('stroke'), 'sin agua a la vista no hay corrientes');
  assert.ok(!run('submarino', 'back', { camY: 3000, waters: [Object.assign({}, sea[0], { painted: true })] }).log.includes('stroke'));
});

test('profundidad: apagadas en cuartos secretos, con la opción y fuera de un tramo', () => {
  const G = fakeGame('submarino', { camY: 3000, waters: [{ x1: -900, x2: 900, y: 1989, y2: 6833, sea: true }] });
  for (const [g, o] of [[Object.assign({}, G, { room: {} }), { q: 1 }], [G, { q: 1, off: true }], [Object.assign({}, G, { tramo: 9 }), { q: 1 }]]) {
    const f = fakeCtx(); DL.draw(f.ctx, g, viewOf(g), 1, 'back', o);
    assert.equal(f.log.length, 0);
  }
  // Calidad baja: sin primer plano.
  const f = fakeCtx(); DL.draw(f.ctx, G, viewOf(G), 1, 'front', { q: 0.6 });
  assert.ok(!f.log.includes('stroke') && !f.log.includes('drawImage'));
});

test('profundidad: conectada al dibujo, a la página y a la precarga; sin la capa vieja de meteoritos', () => {
  const render = read('js/app/render.js'), html = read('Se_Me_Fue_El_Camion.html'), sw = read('sw.js');
  assert.match(render, /DL\.draw\(ctx, G, V, T, 'back', dlo\)/);
  assert.match(render, /DL\.draw\(ctx, G, V, T, 'front', dlo\)/);
  assert.ok(render.indexOf("'back', dlo") < render.indexOf('drawSolids(G, V);\n    drawZips'), 'el fondo va antes de muros y plataformas');
  assert.ok(render.indexOf("'front', dlo") > render.indexOf('drawPlayer(G, T);\n    drawWaters(G, V, true)'), 'el primer plano va después de Sofía');
  assert.ok(html.includes('<script src="js/app/depth_layers.js?v=60.18.0"></script>'));
  assert.ok(sw.includes('"js/app/depth_layers.js?v=60.18.0"'));
  assert.ok(!render.includes("'layers/05_basura_meteoritos.png'") && !sw.includes('05_basura_meteoritos'));
  assert.ok(read('tools/assets_retirados.txt').split('\n').includes('assets/parallax/espacial/depth_v5/layers/05_basura_meteoritos.png'), 'tampoco va en el paquete');
  assert.equal(NS.CONFIG.version, '60.18.0');
  assert.match(sw, /CACHE_PREFIX \+ '60\.18\.0'/);
});
