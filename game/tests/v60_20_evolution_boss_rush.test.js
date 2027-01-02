// V60.20.0 · Edición Evolution:
// 1) Sistema Evolution (5 Auras + Arcoíris animado, 5 Filtros GPU, Medidor de Estilo D→SSS, Cronómetro Speedrun con splits/PB).
// 2) Modo arcade Torneo de Jefes (Boss Rush Arena · 6 rondas consecutivas incluyendo Doña Tóxica · Moto Turbo, Parry, Luna/Morita, Onda Estelar).
// 3) Audio battle anthem bossrush (152 BPM) + 5 SFX nuevos, guardas de Modo Espejo y sincronización PWA V60.20.0.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load } = require('./helpers');

const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

const NS = load();
require(path.join(ROOT, 'js/core/evolution.js'));
require(path.join(ROOT, 'js/core/boss_rush.js'));

test('V60.20.0: Evolution expone 5 Auras (con Arcoíris animado), 5 Filtros, Estilo D→SSS con bono de variedad y Speedrun con splits/PB', () => {
  const EV = NS.Evolution;
  assert.ok(EV, 'CAMION.Evolution debe estar cargado');
  assert.equal(EV.AURAS.length, 5);
  assert.equal(EV.FILTERS.length, 5);
  assert.deepEqual(EV.STYLE_TIERS.map((t) => t.id), ['D', 'C', 'B', 'A', 'S', 'SS', 'SSS']);

  // Aura arcoíris cambia de tono con el tiempo.
  const [r1] = EV.auraColor('arcoiris', 0.1);
  const [r2] = EV.auraColor('arcoiris', 1.2);
  assert.match(r1, /^hsl\(/);
  assert.notEqual(r1, r2, 'el aura arcoíris debe animar su tono con el reloj');

  // Bono por variedad vs repetición en Medidor de Estilo.
  const smVar = EV.createStyleMeter();
  const smRep = EV.createStyleMeter();
  const actions = ['kick', 'stomp', 'dash', 'parry', 'cats'];
  for (let i = 0; i < 6; i++) {
    EV.addStyle(smVar, actions[i % actions.length], 20);
    EV.addStyle(smRep, 'kick', 20);
  }
  assert.ok(smVar.pts > smRep.pts, 'variar acciones debe otorgar más estilo que repetir la misma');
  for (let i = 0; i < 10; i++) EV.addStyle(smVar, actions[i % actions.length], 25);
  assert.equal(EV.styleInfo(smVar).tier.id, 'SSS', 'encadenar acciones variadas debe alcanzar rango SSS');
  EV.hurtStyle(smVar);
  assert.ok(EV.styleInfo(smVar).index < 6, 'recibir daño reduce el rango de estilo');
  const beforeDecay = smVar.pts;
  EV.tickStyle(smVar, 1.5);
  assert.ok(smVar.pts < beforeDecay, 'el medidor decae con el tiempo sin acciones');

  // Speedrun splits y récord personal (PB).
  const save = {};
  EV.ensureSave(save);
  const sr1 = EV.createSpeedrun('escuela', save, 3);
  sr1.t = 12.5;
  const sp1 = EV.recordSplit(sr1, 1);
  assert.equal(sp1.delta, null, 'primera carrera no tiene delta previo');
  sr1.t = 34.25;
  const fin1 = EV.finishSpeedrun(sr1, save);
  assert.equal(fin1.newPb, true);
  assert.equal(save.speedrunPbs.escuela.total, 34.25);

  const sr2 = EV.createSpeedrun('escuela', save, 3);
  sr2.t = 10.0;
  const sp2 = EV.recordSplit(sr2, 1);
  assert.ok(sp2.delta < 0, 'ir más rápido que el PB debe marcar delta negativo');
  assert.equal(EV.fmtDelta(sp2.delta), '-2.50s');
  assert.equal(EV.fmtSpeedTime(65.07), '01:05.07');
  sr2.t = 40.0;
  const fin2 = EV.finishSpeedrun(sr2, save);
  assert.equal(fin2.newPb, false, 'un tiempo peor no sobrescribe el PB');
  assert.equal(save.speedrunPbs.escuela.total, 34.25);
});

test('V60.20.0: Boss Rush Arena simula 6 rondas hasta Doña Tóxica Turbo, Parry, Luna/Morita, Onda Estelar y guardado con cristales', () => {
  const BR = NS.BossRush;
  assert.ok(BR, 'CAMION.BossRush debe estar cargado');
  assert.equal(BR.ROUNDS.length, 6);
  assert.equal(BR.ROUNDS[5].id, 'toxica');
  assert.match(BR.ROUNDS[5].name, /DOÑA TÓXICA/);

  const S = BR.createBossRush({ difficulty: 'normal', seed: 42 });
  assert.equal(S.state, 'intro');
  // Avanza la cortinilla de introducción (1.35 s) hasta entrar en combate.
  for (let i = 0; i < 95; i++) S.step(1 / 60, {});
  assert.equal(S.state, 'playing');

  // Prueba PARRY de un proyectil con PATADA.
  S.projectiles.push({ x: S.P.x + 18, y: S.P.y, vx: -180, vy: 0, r: 10, kind: 'orb', col: '#fff', gravity: 0, life: 2 });
  const scoreBeforeParry = S.score;
  const superBeforeParry = S.P.superMeter;
  S.step(1 / 60, { kickPressed: true });
  assert.equal(S.parries, 1, 'patear un proyectil cercano debe registrar PARRY');
  assert.ok(S.score >= scoreBeforeParry + 180);
  assert.ok(S.P.superMeter >= superBeforeParry + 16);
  const parryEvs = S.drainEvents();
  assert.ok(parryEvs.some((e) => e.type === 'sfx' && e.name === 'parry'));

  // Prueba asistencia de Luna y Morita (daña, aturde al jefe y suelta orbe).
  const hpBeforeCats = S.boss.hp;
  assert.equal(S.triggerCats(), true);
  assert.ok(S.boss.hp < hpBeforeCats);
  assert.equal(S.boss.state, 'dizzy');
  assert.equal(S.pickups.length, 1);

  // Prueba ⚡ Onda Estelar al 100 %: limpia proyectiles y golpea fuerte al jefe.
  S.P.superMeter = 100;
  S.projectiles.push({ x: 500, y: 300, vx: -100, vy: 0, r: 12, kind: 'orb', col: '#fff', gravity: 0, life: 2 });
  const hpBeforeSuper = S.boss.hp;
  assert.equal(S.triggerSuper(), true);
  assert.equal(S.projectiles.length, 0, 'Onda Estelar destruye todos los proyectiles activos');
  assert.equal(S.supersUsed, 1);
  assert.ok(S.boss.hp < hpBeforeSuper);

  // Avanza derrotando a los 6 jefes consecutivos mediante Onda Estelar para validar progresión completa y Fase II.
  let sawEnraged = false;
  let wonEvent = null;
  for (let guard = 0; guard < 1200 && !wonEvent; guard++) {
    if (S.boss && S.boss.enraged) sawEnraged = true;
    if (S.state === 'playing') {
      S.P.invuln = 1;
      S.P.superMeter = 100;
      S.triggerSuper();
    }
    S.step(1 / 60, {});
    for (const ev of S.drainEvents()) {
      if (ev.type === 'won') wonEvent = ev;
    }
  }
  assert.ok(sawEnraged, 'los jefes deben entrar en Fase II al bajar a ≤50 % HP');
  assert.ok(wonEvent, 'derrotar los 6 jefes debe emitir evento won');
  assert.equal(wonEvent.summary.roundsCleared, 6);
  assert.ok(BR.RANKS.includes(wonEvent.summary.rank));

  // Persistencia y recompensa de cristales en el banco.
  const save = NS.Game.defaultSave();
  const applied = BR.applySave(save, wonEvent.summary);
  assert.equal(applied.improved, true);
  assert.ok(applied.gemsEarned >= 270, 'ganar las 6 rondas debe depositar +270 ◆ o más');
  assert.equal(save.bossRush.wins, 1);
  assert.equal(save.bossRush.bestRound, 6);
  assert.ok(save.bank >= applied.gemsEarned);
});

test('V60.20.0: Audio añade tema synth bossrush y 5 SFX nuevos; BossRushRender referencia solo assets existentes', () => {
  const audioSrc = read('js/app/audio.js');
  assert.match(audioSrc, /'bossrush'/);
  assert.match(audioSrc, /bossrush:\s*\{[^}]*stepMs:\s*186/);
  for (const sfxName of ['superBlast', 'styleUp', 'bossKo', 'roundStart', 'parry']) {
    assert.ok(audioSrc.includes(sfxName + ': () =>'), 'audio.js debe incluir SFX ' + sfxName);
  }

  // Ejecución en vivo de los 5 SFX nuevos y trackInfo('bossrush') con Web Audio simulado.
  require(path.join(ROOT, 'js/app/audio.js'));
  const prevAC = global.AudioContext;
  let tones = 0;
  try {
    global.AudioContext = class FakeAC {
      constructor() { this.currentTime = 0; this.sampleRate = 44100; this.state = 'running'; this.destination = {}; }
      resume() {}
      createBuffer(_, len) { return { getChannelData: () => new Float32Array(len) }; }
      createBufferSource() { return { buffer: null, connect() {}, start() {}, stop() {} }; }
      createGain() { return { gain: { value: 1, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {}, setTargetAtTime() {} }, connect() {}, disconnect() {} }; }
      createOscillator() { tones++; return { type: 'sine', frequency: { value: 440, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {}, setTargetAtTime() {} }, connect() {}, start() {}, stop() {} }; }
      createBiquadFilter() { return { type: 'lowpass', frequency: { value: 1000, setValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} }, Q: { value: 1 }, connect() {} }; }
    };
    const A = NS.Audio.createAudio({ music: true, sfx: true, musicVol: 100, sfxVol: 100, vib: false });
    A.ensure();
    A.setTramo(0, false, 'bossrush');
    assert.equal(A.trackInfo().theme, 'bossrush');
    assert.equal(A.trackInfo().synth, true);
    for (const s of ['superBlast', 'styleUp', 'bossKo', 'roundStart', 'parry']) A.sfx(s);
    assert.ok(tones >= 12, 'los 5 SFX nuevos deben sintetizar tonos Web Audio');
  } finally {
    if (prevAC) global.AudioContext = prevAC; else delete global.AudioContext;
  }

  // Comprueba que cada recurso usado por BossRushRender exista en disco y que maestro use frames.csv.
  const brrSrc = read('js/app/boss_rush_render.js');
  assert.ok(brrSrc.includes('maestro_enojon/frames.csv'), 'maestro debe usar recortes exactos de frames.csv');
  const assetRefs = [...brrSrc.matchAll(/'(assets\/[^']+)'/g)].map((m) => m[1]);
  assert.ok(assetRefs.length >= 20);
  for (const rel of assetRefs) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), 'BossRushRender referencia asset faltante: ' + rel);
  }

  // Input resguarda mirrorMode para no invertir controles en modos no espejados (Calzada / Cross),
  // pero SÍ invierte en Boss Rush porque boss_rush_render.js espeja horizontalmente la arena.
  const inpSrc = read('js/app/input.js');
  assert.ok(inpSrc.includes('consumeRestart'), 'input.js debe exportar consumeRestart (tecla R)');
  assert.ok(inpSrc.includes('superPressed'), 'input.js debe exponer superPressed (F / Q / LT / táctil)');
  assert.ok(inpSrc.includes("!cl.contains('chaseMode') && !cl.contains('crossMode')"), 'mirrorMode resguarda Calzada y Cross');
  assert.ok(!inpSrc.includes("!cl.contains('bossRushMode')"), 'mirrorMode sí invierte controles en Boss Rush para coincidir con el canvas espejado');
});

test('V60.20.0: HTML, CSS, config.js y Service Worker sincronizados para Edición Evolution y Maestra', () => {
  const html = read('Se_Me_Fue_El_Camion.html');
  const css = read('css/v60_pro.css');
  const sw = read('sw.js');

  assert.equal(NS.CONFIG.version, '60.23.0');
  assert.match(sw, /CACHE_PREFIX \+ '60\.23\.0'/);
  for (const id of ['evolutionPanel', 'btnQuickBossRush', 'btnQuickEvo', 'btnEvolution', 'btnStartBossRush', 'evoMods', 'evoAuras', 'evoFilters', 'evoReset']) {
    assert.ok(html.includes('id="' + id + '"'), 'HTML falta #' + id);
  }
  assert.ok(html.includes('data-key="super"'), 'HTML incluye botón táctil ⚡ SUPER');
  for (const cls of ['filter-cyberpunk', 'filter-dorado', 'filter-retro', 'filter-nocturno', 'bossRushMode']) {
    assert.ok(css.includes(cls), 'v60_pro.css falta .' + cls);
  }
  for (const [mod, v] of [
    ['css/v60_pro.css', '60.23.0'], ['js/core/config.js', '60.23.0'], ['js/core/evolution.js', '60.20.0'],
    ['js/core/boss_rush.js', '60.21.0'], ['js/app/render.js', '60.23.0'], ['js/app/boss_rush_render.js', '60.23.0'],
    ['js/app/input.js', '60.21.0'], ['js/app/audio.js', '60.23.0'], ['js/app/ui.js', '60.23.0'], ['js/app/main.js', '60.23.0']
  ]) {
    assert.ok(html.includes(mod + '?v=' + v), 'HTML v=' + v + ': ' + mod);
    assert.ok(sw.includes('"' + mod + '?v=' + v + '"'), 'SW v=' + v + ': ' + mod);
  }
});
