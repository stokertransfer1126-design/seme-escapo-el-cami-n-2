// V60.12.0 · Misión 2 · Guadalajara: Vida Tapatía Interactiva (tejuinos, mariachis,
// paradas Ruta 6, huacales de naranjas, toldos saltarines y ¡Modo Fiesta Tapatía!).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load } = require('./helpers');

const ROOT = path.resolve(__dirname, '..');
const NS = load();

test('V60.12.0: Guadalajara construye 14 carritos, 14 mariachis, 14 paradas R6, 14 huacales y 14 toldos', () => {
  const G = NS.Game.createGame({ save: { missions: { escuela: 3, guadalajara: 1 } } });
  G.newRun({ mission: 1, practice: true });
  const D = G.run.guadalajaraTapatio;
  assert.ok(D, 'guadalajaraTapatio debe inicializarse en Misión 2');
  assert.equal(D.stalls.length, 14);
  assert.equal(D.mariachis.length, 14);
  assert.equal(D.stops.length, 14);
  assert.equal(D.crates.length, 14);
  assert.equal(D.awnings.length, 14);
  assert.ok(D.lights.length >= 24);
  // Otros mundos no crean guadalajaraTapatio
  const G2 = NS.Game.createGame();
  G2.newRun({ mission: 0, practice: true });
  assert.equal(G2.run.guadalajaraTapatio, undefined);
});

test('V60.12.0: Carritos, mariachis, paradas R6, huacales, toldos y ¡Modo Fiesta Tapatía!', () => {
  const G = NS.Game.createGame({ save: { missions: { escuela: 3, guadalajara: 1 } } });
  G.newRun({ mission: 1, practice: true });
  const P = G.P, D = G.run.guadalajaraTapatio;
  const idle = { left: false, right: false, jumpPressed: false, jumpHeld: false, kickPressed: false, dashPressed: false, downHeld: false, upHeld: false };

  // 1) Carrito de Tejuino
  const st = D.stalls[0];
  P.x = st.x; P.y = st.y - 26;
  G.step(1 / 60, idle);
  assert.equal(st.used, true);
  assert.equal(D.stallsGot, 1);

  // 2) Bocina de Mariachi aturde enemigos cercanos al activarla
  const mar = D.mariachis[0];
  const foe = G.world.foes.find((f) => f.scene === mar.scene && f.region === 'main' && !f.dead);
  if (foe) { foe.x = mar.x + 80; foe.y = mar.y; foe.stunT = 0; }
  P.x = mar.x; P.y = mar.y - 24; P.kickT = 0.15;
  G.step(1 / 60, idle);
  assert.equal(mar.played, true);
  assert.equal(D.mariachisPlayed, 1);
  if (foe) assert.ok(foe.stunT >= 2.2, 'mariachi debe aturdir enemigos cercanos');

  // 3) Parada Exprés Ruta 6
  const stop = D.stops[0];
  P.x = stop.x; P.y = stop.y - 28; P.kickT = 0;
  G.step(1 / 60, idle);
  assert.equal(stop.checked, true);
  assert.equal(D.stopsChecked, 1);

  // 4) Huacal de Naranjas al patear + disparo de ¡FIESTA TAPATÍA!
  const cr = D.crates[0];
  P.x = cr.x; P.y = cr.y - 16; P.kickT = 0.15;
  G.step(1 / 60, idle);
  assert.equal(cr.smashed, true);
  assert.equal(D.cratesSmashed, 1);
  assert.ok(D.fiestaT > 0, 'encadenar carrito + mariachi + parada + huacal debe activar ¡FIESTA TAPATÍA!');
  assert.equal(P.fiestaTapatia, true);

  // 5) Toldo Tapatío impulsa al caer manteniendo SALTAR
  const aw = D.awnings[0];
  P.x = aw.x; P.y = aw.y - P.h / 2 - 4; P.vx = 0; P.vy = 80; P.kickT = 0; P.ground = null;
  G.step(1 / 60, Object.assign({}, idle, { jumpHeld: true }));
  assert.ok(P.vy <= -500, 'toldo tapatío debe impulsar hacia arriba');

  // 6) Resumen y guardado de récord
  const sum = NS.GuadalajaraTapatio.summary(D);
  assert.ok(sum.pct > 0 && sum.bonusBank > 0);
  const save = { bank: 10 };
  const added = NS.GuadalajaraTapatio.applyVictory(save, sum);
  assert.equal(added, sum.bonusBank);
  assert.equal(save.bank, 10 + sum.bonusBank);
  assert.ok(save.guadalajaraTapatio.bestStalls >= 1);
});

test('V60.12.0: HTML y Service Worker sincronizan guadalajara_tapatio.js', () => {
  const html = fs.readFileSync(path.join(ROOT, 'Se_Me_Fue_El_Camion.html'), 'utf8');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.ok(html.includes('<script src="js/core/guadalajara_tapatio.js?v=60.23.0"></script>'));
  assert.ok(sw.includes('"js/core/guadalajara_tapatio.js?v=60.23.0"'));
});
