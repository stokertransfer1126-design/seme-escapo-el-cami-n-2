// V60.16.0 · Niveles dedicados: Barranca de Huentitán y Metro Línea 3 (Mi Tren).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load } = require('./helpers');

const ROOT = path.join(__dirname, '..');
const NS = load();

test('V60.16.0: SPECIAL_MISSIONS expone Barranca de Huentitán y Metro Línea 3 jugables de forma directa', () => {
  const SP = NS.LEVELS.SPECIAL_MISSIONS;
  assert.ok(SP && SP.huentitan && SP.metro_l3);
  assert.equal(SP.huentitan.levels.length, 3);
  assert.equal(SP.metro_l3.levels.length, 3);

  // Arrancar Barranca de Huentitán directamente
  const G1 = NS.Game.createGame({});
  G1.newRun({ mission: 'huentitan', difficulty: 'normal', seed: 101 });
  assert.equal(G1.missionId, 'huentitan');
  assert.equal(G1.world.scenes.length, 3);
  assert.equal(G1.world.scenes[0].bg, 'barranca');
  const B = G1.run.huentitanMetro.barranca;
  assert.equal(B.miradores.length, 9);
  assert.equal(B.pitayas.length, 18);
  assert.equal(B.totems.length, 9);
  assert.equal(B.thermals.length, 9);
  assert.equal(B.waterfalls.length, 6);

  // Arrancar Metro Línea 3 directamente
  const G2 = NS.Game.createGame({});
  G2.newRun({ mission: 'metro_l3', difficulty: 'normal', seed: 101 });
  assert.equal(G2.missionId, 'metro_l3');
  assert.equal(G2.world.scenes.length, 3);
  assert.equal(G2.world.scenes[0].bg, 'metro');
  const M = G2.run.huentitanMetro.metro;
  assert.equal(M.turnstiles.length, 15);
  assert.equal(M.signals.length, 9);
  assert.equal(M.tickets.length, 15);
  assert.equal(M.springs.length, 9);
  assert.equal(M.arches.length, 6);
});

test('V60.16.0: dinámicas interactivas de Barranca de Huentitán y Metro Línea 3 activan sus modos especiales y resumen', () => {
  const ctx = { emit() {}, message() {}, burst() {} };

  // Barranca: miradores + pitayas + tótem -> ¡Espíritu de la Barranca!
  const G1 = NS.Game.createGame({});
  G1.newRun({ mission: 'huentitan', difficulty: 'normal', seed: 101 });
  const HM1 = G1.run.huentitanMetro, B = HM1.barranca, P1 = G1.P;
  for (const m of B.miradores.filter((q) => q.scene === 0)) { P1.x = m.x; P1.y = m.y; NS.HuentitanMetro.step(HM1, G1, 0.016, {}, ctx); }
  for (const pit of B.pitayas.filter((q) => q.scene === 0).slice(0, 2)) { P1.x = pit.x; P1.y = pit.y + 20; NS.HuentitanMetro.step(HM1, G1, 0.016, {}, ctx); }
  assert.equal(B.miradoresFound, 3);
  assert.equal(B.pitayasGot, 2);
  assert.ok(B.spiritT > 0 && P1.espirituBarranca, 'debe activarse ¡Espíritu de la Barranca!');
  const sumB = NS.HuentitanMetro.summarize(HM1, 'huentitan');
  assert.equal(sumB.mode, 'huentitan');
  assert.ok(sumB.bonusBank >= 4);

  // Metro L3: torniquetes + palanca de señal + boletos -> ¡Modo Tren Exprés L3!
  const G2 = NS.Game.createGame({});
  G2.newRun({ mission: 'metro_l3', difficulty: 'normal', seed: 101 });
  const HM2 = G2.run.huentitanMetro, M = HM2.metro, P2 = G2.P;
  for (const trn of M.turnstiles.filter((q) => q.scene === 0)) { P2.x = trn.x; P2.y = trn.y; NS.HuentitanMetro.step(HM2, G2, 0.016, {}, ctx); }
  P2.x = M.signals[0].x; P2.y = M.signals[0].y; P2.kickT = 0.2;
  NS.HuentitanMetro.step(HM2, G2, 0.016, {}, ctx);
  assert.equal(M.turnstilesPassed, 5);
  assert.equal(M.signalsFlipped, 1);
  assert.ok(M.expressT > 0 && P2.trenExpres, 'debe activarse ¡Modo Tren Exprés L3!');
  const sumM = NS.HuentitanMetro.summarize(HM2, 'metro_l3');
  assert.equal(sumM.mode, 'metro_l3');
  assert.ok(sumM.bonusBank >= 4);
});

test('V60.16.0: HTML y Service Worker sincronizan huentitan_metro.js', () => {
  const html = fs.readFileSync(path.join(ROOT, 'Se_Me_Fue_El_Camion.html'), 'utf8');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.ok(html.includes('<script src="js/core/huentitan_metro.js?v=60.22.0"></script>'));
  assert.ok(sw.includes('"js/core/huentitan_metro.js?v=60.22.0"'));
});
