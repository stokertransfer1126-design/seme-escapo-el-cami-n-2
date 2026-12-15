// V60.8.0 · Parafalls Roblox Obby: paracaídas, balizas Blox, aros del cielo, resortes, cajas, bloques fase, puñetazo Blox y Hyper Blox.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load, input } = require('./helpers');

const NS = load();
require('../js/core/toxifamilia_style.js');
require('../js/app/depth_layers.js');
require('../js/app/render.js');

const ROOT = path.resolve(__dirname, '..');
const PF_INDEX = NS.LEVELS.MISSIONS.findIndex((m) => m.id === 'parafalls');
const DT = 1 / 60;

function pfGame(o = {}) {
  const G = NS.Game.createGame({ assist: Object.assign({ contracts: true }, o.assist || {}), save: o.save });
  G.setView(1280, 720);
  G.newRun({ mission: PF_INDEX, startTramo: o.startTramo || 0, difficulty: o.difficulty || 'normal', practice: o.practice !== false, seed: 821 });
  return G;
}

test('Parafalls Roblox: puebla 9 balizas, 12 aros, 6 resortes, 6 cajas y 6 bloques fase aislados a Parafalls', () => {
  const G = pfGame();
  const rx = G.run.parafallsRoblox;
  assert.ok(rx, 'Parafalls crea el estado de dinámicas Roblox');
  assert.equal(rx.beacons.length, 9);
  assert.equal(rx.rings.length, 12);
  assert.equal(rx.pads.length, 6);
  assert.equal(rx.airdrops.length, 6);
  assert.equal(rx.phaseBlocks.length, 6);
  assert.ok(rx.phaseBlocks.every((pb) => G.world.platforms.includes(pb) && pb.phaseBlock));

  // Otros mundos no crean dinámicas Roblox de Parafalls.
  const esc = NS.Game.createGame({});
  esc.newRun({ mission: 0, practice: true });
  assert.equal(esc.run.parafallsRoblox, undefined);
});

test('Paracaídas Roblox: mantener SALTAR al caer en Parafalls frena la caída, evita daño y usa estado parachute', () => {
  const G = pfGame();
  const P = G.P;
  // Coloca a Sofía en caída libre por encima de una repisa amplia de Parafalls.
  const target = G.world.scenes[0].surfaces[6];
  P.x = (target.x1 + target.x2) / 2;
  P.y = target.y - 420;
  P.vy = 260;
  P.ground = null;
  P.airTopFoot = P.y + P.h / 2;
  let opened = false, sawParachuteState = false, maxVyGliding = 0;
  for (let i = 0; i < 240 && !P.ground; i++) {
    G.step(DT, input({ jumpHeld: true }));
    if (P.parachute) { opened = true; maxVyGliding = Math.max(maxVyGliding, P.vy); }
    if (P.state === 'parachute') sawParachuteState = true;
  }
  assert.ok(opened, 'el paracaídas se despliega manteniendo SALTAR al caer');
  assert.ok(sawParachuteState, 'la animación entra en estado parachute (glide)');
  assert.ok(maxVyGliding <= 150, 'la velocidad de descenso con paracaídas queda acotada (' + maxVyGliding + ')');
  assert.equal(G.run.lives, G.run.maxLives, 'aterrizar tras una caída larga con paracaídas no causa daño');
});

test('Balizas Blox, Aros del Cielo, Resortes, Cajas de Paracaídas, Bloques Fase y contratos de Parafalls', () => {
  const G = pfGame();
  const rx = G.run.parafallsRoblox;
  const P = G.P;
  assert.equal(G.run.contract.main.type, 'balizas');
  assert.equal(G.run.contract.bonus.type, 'aros');

  // 1. Enciende 2 balizas del tramo 1 -> cumple el contrato principal de Parafalls 1.
  for (let i = 0; i < 2; i++) {
    const b = rx.beacons[i];
    P.x = b.x; P.y = b.y - P.h / 2; P.vx = 0; P.vy = 0; P.ground = b.plat;
    G.step(DT, input());
    assert.ok(b.lit, 'baliza ' + i + ' encendida');
  }
  assert.equal(G.run.contract.beacons, 2);
  assert.equal(G.run.contract.mainDone, true, 'encender las balizas cumple el contrato del tramo 1');

  // 2. Atraviesa 3 aros del cielo -> cumple el objetivo opcional, da impulso y sube la racha.
  for (let i = 0; i < 3; i++) {
    const r = rx.rings[i];
    P.x = r.x; P.y = r.y; P.vy = 180; P.ground = null;
    G.step(DT, input());
    assert.ok(r.got, 'aro ' + i + ' recogido');
    assert.ok(P.vy < 0, 'el aro del cielo impulsa hacia arriba');
  }
  assert.equal(G.run.contract.bonusDone, true, 'atravesar 3 aros cumple el opcional');
  assert.ok(rx.hyperT > 0 && P.hyperBlox, 'encadenar balizas y aros activa MODO HYPER BLOX');

  // 3. Resorte Blox impulsa a Sofía con súper salto.
  const pad = rx.pads[0];
  P.x = pad.x; P.y = pad.y - P.h / 2; P.vy = 40; P.ground = pad.plat;
  G.step(DT, input());
  assert.ok(P.vy < -500 && !P.ground, 'resorte Blox lanza hacia arriba');

  // 4. Caja de Paracaídas: desciende al acercarse y se rompe otorgando escudo / tablón / cristales.
  const drop = rx.airdrops[0];
  P.x = drop.landX + 180; P.y = drop.landY - 40; P.ground = null; P.vy = 0;
  G.step(DT, input());
  assert.equal(drop.state, 'falling', 'la caja empieza a bajar en paracaídas');
  P.x = drop.x; P.y = drop.y - 18; P.kickT = 0.18;
  G.step(DT, input());
  assert.equal(drop.state, 'broken', 'la caja se rompe al golpearla');
  assert.equal(P.shield, true, 'la primera caja otorga Escudo Blox');

  // 5. Bloques Fase alternan entre sólido y transparente (`gone`) durante el ciclo.
  const pb = rx.phaseBlocks[0];
  const seenStates = new Set();
  for (let t = 0; t < 360; t++) {
    G.world.t += DT;
    NS.ParafallsRoblox.update(G.world, P, rx, 'main', DT);
    seenStates.add(pb.phaseState);
  }
  assert.ok(seenStates.has('solid') && seenStates.has('warn') && seenStates.has('gone'), 'bloque fase recorre sólido -> aviso -> transparente');

  // 6. Persistencia al reintentar y guardado de victoria (rango Obby y bono en banco).
  G.retry();
  assert.equal(G.run.parafallsRoblox.beacons.filter((b) => b.lit).length, 2, 'balizas sobreviven al reintento');
  assert.equal(G.run.parafallsRoblox.rings.filter((r) => r.got).length, 3, 'aros sobreviven al reintento');
  const save = { bank: 10 };
  const sum = NS.ParafallsRoblox.summary(G.run.parafallsRoblox, G.run.parafallsBuild);
  const bonus = NS.ParafallsRoblox.applyVictory(save, sum);
  assert.ok(bonus > 0 && save.bank === 10 + bonus && save.parafallsObby.bestBeacons === 2);
});

test('Puñetazo Blox en combo (Patada -> Puñetazo) derriba a un Guardián de 2 HP de un solo golpe', () => {
  const G = pfGame({ assist: { contracts: false } });
  const P = G.P;
  const guard = G.world.foes.find((f) => f.kind === 'guardian' && f.region === 'main');
  assert.ok(guard && guard.hp === 2);
  // Primer golpe al aire para abrir la ventana de combo.
  P.x = guard.x - 160; P.y = guard.plat.y - P.h / 2; P.ground = guard.plat; P.face = 1;
  G.step(DT, input({ kickPressed: true }));
  assert.equal(P.robloxPunch, false);
  assert.ok(P.comboKickT > 0);
  // Espera fin de enfriamiento de patada (0.45 s < ventana de 0.85 s) y suelta Puñetazo Blox junto al guardián.
  for (let i = 0; i < 30; i++) G.step(DT, input());
  P.x = guard.x - 45; P.y = guard.plat.y - P.h / 2; P.ground = guard.plat; P.face = 1;
  G.step(DT, input({ kickPressed: true }));
  assert.equal(P.robloxPunch, true, 'el segundo ataque en ventana activa Puñetazo Blox');
  assert.equal(guard.dead, true, 'el Puñetazo Blox derriba al Guardián de 2 HP de un golpe');
});

test('Render dibuja las dinámicas Roblox de Parafalls, paracaídas, portal cargado y HUD Obby sin errores', () => {
  const G = pfGame();
  const rx = G.run.parafallsRoblox;
  rx.beacons[0].lit = true;
  rx.energy = 100; rx.hyperT = 6; G.P.hyperBlox = true; G.P.parachute = true; G.P.ground = null;
  rx.callout = { text: '◈ BALIZA +250', color: '#79ffcf' }; rx.calloutT = 1.5;

  const texts = [];
  const fakeCtx = () => new Proxy({}, {
    get(t, k) {
      if (k in t) return t[k];
      if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => ({ addColorStop() {} });
      if (k === 'getTransform') return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
      if (k === 'measureText') return () => ({ width: 24 });
      return (...args) => { if (k === 'fillText') texts.push(String(args[0])); };
    },
    set(t, k, v) { t[k] = v; return true; }
  });
  const ctx = fakeCtx();
  const prev = { mm: global.matchMedia, w: global.innerWidth, h: global.innerHeight, dpr: global.devicePixelRatio, im: global.Image, doc: global.document };
  global.matchMedia = () => ({ matches: false });
  global.innerWidth = 1280; global.innerHeight = 720; global.devicePixelRatio = 1;
  global.Image = function () { this.complete = false; this.naturalWidth = 0; this.addEventListener = () => {}; };
  global.document = { createElement: () => ({ width: 256, height: 256, getContext: () => fakeCtx() }) };
  try {
    NS.Render.init({ width: 1280, height: 720, style: {}, getContext: () => ctx });
    NS.Render.draw(G, 1.5);
  } finally {
    if (prev.mm === undefined) delete global.matchMedia; else global.matchMedia = prev.mm;
    if (prev.w === undefined) delete global.innerWidth; else global.innerWidth = prev.w;
    if (prev.h === undefined) delete global.innerHeight; else global.innerHeight = prev.h;
    if (prev.dpr === undefined) delete global.devicePixelRatio; else global.devicePixelRatio = prev.dpr;
    if (prev.im === undefined) delete global.Image; else global.Image = prev.im;
    if (prev.doc === undefined) delete global.document; else global.document = prev.doc;
  }
  assert.ok(texts.some((t) => t.includes('HYPER BLOX')), 'dibuja la barra HYPER BLOX en el HUD de Parafalls');
  assert.ok(texts.some((t) => t.includes('◈ BALIZA')), 'dibuja etiquetas de balizas Blox y aviso Obby');

  const html = fs.readFileSync(path.join(ROOT, 'Se_Me_Fue_El_Camion.html'), 'utf8');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.ok(html.includes('js/core/parafalls_roblox.js?v=60.18.0'));
  assert.ok(sw.includes('"js/core/parafalls_roblox.js?v=60.18.0"'));
});
