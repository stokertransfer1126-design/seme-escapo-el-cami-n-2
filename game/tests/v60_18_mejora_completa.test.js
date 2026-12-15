// V60.18.0 · Mejora completa por nivel: puentes de horizonte entre tramos, arquitectura no genérica,
// rebrote de árboles Roblox, súper tala en Hyper Blox, demolición de bloques construidos y vista previa fantasma.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load, input } = require('./helpers');

const ROOT = path.join(__dirname, '..');
const NS = load();
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

test('V60.18.0: render.js y depth_layers.js implementan puentes de horizonte y detalles únicos por tramo', () => {
  const render = read('js/app/render.js');
  const dl = read('js/app/depth_layers.js');
  assert.match(render, /function drawTramoHorizonBridge\(sc, prevSc, ySeam, x1, x2, V\)/);
  assert.match(render, /drawTramoHorizonBridge\(sc, prev \? prev\.sc : \(i > 0 \? W\.scenes\[i - 1\] : null\), a, clip\.x1, clip\.x2, V\)/);
  assert.match(render, /drawTramoHorizonBridge\(sc, prev \? prev\.sc : null, a, x1, x2, V\)/);
  for (const sceneId of ['barranca_verde', 'parque_metropolitano', 'metro', 'mercado_tapatio', 'tlaquepaque', 'azoteas', 'centro_historico', 'portales', 'zapopan', 'arcadas', 'anden_tren_ligero', 'plaza_jacarandas', 'gdl_noche']) {
    assert.ok(render.includes(sceneId), 'drawNeighborhood diferencia ' + sceneId);
  }
  assert.ok(dl.includes("leaf('buganvilia')") || dl.includes("kind === 'buganvilia'"));
  assert.ok(dl.includes("glowDot('nightMote'"));
});

test('V60.18.0: Roblox permite romper bloques construidos (recuperando madera), súper tala Hyper Blox y rebrote de árboles', () => {
  const pfIdx = NS.LEVELS.MISSIONS.findIndex((m) => m.id === 'parafalls');
  const G = NS.Game.createGame({});
  G.newRun({ mission: pfIdx, difficulty: 'normal', seed: 202 });
  const rx = G.run.parafallsRoblox;
  const P = G.P;

  // 1. Colocar un bloque en el aire y luego romperlo con patada para recuperar madera.
  P.ground = null;
  P.x = 100;
  P.y = 400;
  P.face = 1;
  const placed = NS.ParafallsRoblox.tryPlaceBlock(G.world, P, rx, 'main', { downPressed: true });
  assert.equal(placed.handled, true);
  assert.equal(rx.wood, 1);
  assert.equal(rx.placedBlocks.length, 1);

  // Avanza tiempo > 0.25s para evitar demolerlo en el mismo cuadro que se colocó, sin pisarlo.
  G.world.t += 0.35;
  P.ground = null;
  P.x = (placed.block.x1 + placed.block.x2) * 0.5;
  P.y = placed.block.y - P.h * 0.25;
  P.kickT = 0.2;
  const evs = NS.ParafallsRoblox.update(G.world, P, rx, 'main', 0.016);
  assert.ok(evs.some((e) => e.type === 'blockBreak'), 'debe emitir blockBreak al patear bloque construido');
  assert.equal(rx.placedBlocks.length, 0, 'el bloque se elimina de placedBlocks');
  assert.ok(!G.world.platforms.includes(placed.block), 'el bloque se elimina de W.platforms');
  assert.equal(rx.wood, 2, 'recupera +1 madera Roblox al romper el bloque');
  assert.equal(rx.blocksBroken, 1);

  // 2. Súper tala de 1 golpe en Hyper Blox + rebrote tras treeRespawn.
  const tr = rx.trees[0];
  rx.hyperT = 5.0;
  P.x = tr.x;
  P.y = tr.y - P.h * 0.5;
  P.kickT = 0.2;
  const hyperChop = NS.ParafallsRoblox.update(G.world, P, rx, 'main', 0.016);
  assert.ok(hyperChop.some((e) => e.type === 'treeFell'), 'Hyper Blox tala árboles de 1 solo golpe');
  assert.equal(tr.chopped, true);
  assert.equal(tr.respawnT, NS.ParafallsRoblox.TUNE.treeRespawn);

  P.kickT = 0;
  const regrow = NS.ParafallsRoblox.update(G.world, P, rx, 'main', NS.ParafallsRoblox.TUNE.treeRespawn + 0.1);
  assert.ok(regrow.some((e) => e.type === 'treeRegrow'), 'el árbol rebrota al cumplirse treeRespawn');
  assert.equal(tr.chopped, false);
  assert.equal(tr.hp, tr.maxHp);
});

test('V60.18.0: plano fantasma, pista HUD de construcción, SFX blockBreak, resumen Obby y caché PWA 60.18.0', () => {
  const audio = read('js/app/audio.js');
  const ui = read('js/app/ui.js');
  const render = read('js/app/render.js');
  const html = read('Se_Me_Fue_El_Camion.html');
  const sw = read('sw.js');

  assert.match(audio, /blockBreak:\s*\(\)\s*=>/);
  assert.ok(ui.includes("ob.blocksBuilt ? ' · Bloques ' + ob.blocksBuilt : ''"));
  assert.ok(render.includes('Plano fantasma de construcción Roblox'));
  assert.ok(render.includes('CONSTRUIR BLOQUE ROBLOX'));
  assert.equal(NS.CONFIG.version, '60.18.0');
  assert.match(sw, /CACHE_PREFIX \+ '60\.18\.0'/);
  for (const mod of ['js/core/config.js', 'js/core/parafalls_roblox.js', 'js/core/game.js', 'js/app/render.js', 'js/app/depth_layers.js', 'js/app/audio.js', 'js/app/ui.js']) {
    assert.ok(html.includes(mod + '?v=60.18.0'), 'HTML v=60.18.0: ' + mod);
    assert.ok(sw.includes(mod + '?v=60.18.0'), 'SW v=60.18.0: ' + mod);
  }
});
