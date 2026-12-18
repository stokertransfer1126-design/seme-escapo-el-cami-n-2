// V60.17.0 · Parafalls Roblox: 9 árboles talables, madera Roblox y construcción libre de bloques sólidos.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load } = require('./helpers');

const ROOT = path.join(__dirname, '..');
const NS = load();

test('V60.17.0: Parafalls genera 9 árboles Roblox talables, 3 golpes talan un árbol y dan +2 madera', () => {
  const pfIdx = NS.LEVELS.MISSIONS.findIndex((m) => m.id === 'parafalls');
  const G = NS.Game.createGame({});
  G.newRun({ mission: pfIdx, difficulty: 'normal', seed: 101 });
  const rx = G.run.parafallsRoblox;
  assert.equal(rx.trees.length, 9, '3 árboles por tramo × 3 tramos');
  assert.equal(rx.wood, 2, 'arranca con 2 de madera Roblox para construir de inmediato');

  const tr = rx.trees[0];
  G.P.x = tr.x;
  G.P.y = tr.y - G.P.h / 2;
  let fell = null;
  for (let i = 0; i < 3; i++) {
    tr.hitCD = 0;
    G.P.kickT = 0.2;
    const evs = NS.ParafallsRoblox.update(G.world, G.P, rx, 'main', 0.016);
    const f = evs.find((e) => e.type === 'treeFell');
    if (f) fell = f;
  }
  assert.ok(fell, '3 golpes deben talar el árbol Roblox');
  assert.equal(tr.chopped, true);
  assert.equal(rx.wood, 4, 'talar un árbol debe sumar +2 madera Roblox');
});

test('V60.17.0: Construcción libre coloca bloques sólidos Roblox en W.platforms usando madera', () => {
  const pfIdx = NS.LEVELS.MISSIONS.findIndex((m) => m.id === 'parafalls');
  const G = NS.Game.createGame({});
  G.newRun({ mission: pfIdx, difficulty: 'normal', seed: 101 });
  const rx = G.run.parafallsRoblox;
  const beforePlats = G.world.platforms.length;

  // En el aire con BAJAR coloca un bloque sólido Roblox
  G.P.ground = null;
  const res = NS.ParafallsRoblox.tryPlaceBlock(G.world, G.P, rx, 'main', { downPressed: true });
  assert.equal(res.handled, true);
  assert.equal(res.type, 'freeBlock');
  assert.equal(rx.wood, 1);
  assert.equal(rx.placedBlocks.length, 1);
  assert.equal(G.world.platforms.length, beforePlats + 1);
  assert.equal(res.block.robloxBlock, true);
});

test('V60.17.0: HTML y Service Worker sincronizan versión de parafalls_roblox', () => {
  const html = fs.readFileSync(path.join(ROOT, 'Se_Me_Fue_El_Camion.html'), 'utf8');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const ver = NS.CONFIG.version;
  assert.ok(ver);
  assert.ok(sw.includes("CACHE_PREFIX + '" + ver + "'"));
  const m = html.match(/<script src="(js\/core\/parafalls_roblox\.js\?v=[^"]+)"><\/script>/);
  assert.ok(m, 'HTML versiona parafalls_roblox.js');
  assert.ok(sw.includes('"' + m[1] + '"'), 'SW precarga la misma versión de parafalls_roblox.js');
});
