// V60.19.0 · Edición Premium Completa:
// 1) Correcciones P1/P2/P3 (sin doble HUD en Guadalajara, Huentitán/Metro HiDPI + bannerOn + callouts,
//    paintStops correcto para Huentitán y Metro L3, CINEMATIC[2] WebP, pluralización 1 CRISTAL / N CRISTALES).
// 2) Game feel premium 100% visual (estelas dash/fever, popups flotantes, barra universal de jefes, post-FX).
// 3) Audio masterizado (DynamicsCompressorNode con respaldo seguro, escala pentatónica en cristales, micro-SFX).
// 4) Sincronización de versión 60.19.0 y menú móvil vertical con botón JUGAR fijo.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load } = require('./helpers');

const ROOT = path.join(__dirname, '..');
const NS = load();
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

test('V60.19.0: corrige doble HUD Guadalajara/Huentitán-Metro, escala DPR, bannerOn y callouts', () => {
  const render = read('js/app/render.js');
  const gdlIdx = render.indexOf('function drawGuadalajaraHud(G, T)');
  const gdlBody = render.slice(gdlIdx, gdlIdx + 700);
  assert.ok(gdlBody.includes('HM.barranca.scenes.includes(G.tramo) || HM.metro.scenes.includes(G.tramo)'),
    'drawGuadalajaraHud debe ceder en Barranca Verde y Metro Línea 3');

  const hmIdx = render.indexOf('function drawHuentitanMetroHud(G, T)');
  const hmBody = render.slice(hmIdx, hmIdx + 2800);
  assert.ok(hmBody.includes('const W = cw / dpr;'), 'drawHuentitanMetroHud usa ancho lógico W = cw / dpr');
  assert.ok(hmBody.includes('ctx.setTransform(dpr, 0, 0, dpr, 0, 0);'), 'drawHuentitanMetroHud usa transformación DPR');
  assert.ok(hmBody.includes('if (bannerOn) return;'), 'drawHuentitanMetroHud respeta el cartel de capítulo');
  assert.ok(hmBody.includes('callout = B.callout') && hmBody.includes('callout = M.callout'),
    'drawHuentitanMetroHud renderiza callouts de Barranca y Metro');
});

test('V60.19.0: render.js, motocross_render.js y chase_render.js integran el motor visual Premium sin alterar simulación', () => {
  const render = read('js/app/render.js');
  const mx = read('js/app/motocross_render.js');
  const ch = read('js/app/chase_render.js');

  for (const fn of ['updatePremiumFx', 'drawPlayerAfterimages', 'drawFloatingPopups', 'drawUniversalBossHud', 'drawPremiumPostFx']) {
    assert.ok(render.includes('function ' + fn + '(G, T)'), 'render.js define ' + fn);
    assert.ok(render.includes(fn + '(G, T);'), 'draw() invoca ' + fn);
  }
  assert.ok(render.includes("if (f.kind === 'poseidon') continue;"), 'drawUniversalBossHud no duplica #poseidonMeter');
  assert.ok(mx.includes('Líneas de velocidad en nitro/vuelo rápido'), 'motocross_render.js añade líneas de velocidad y post-FX');
  assert.ok(ch.includes('Viñeta nocturna cinematográfica'), 'chase_render.js añade viñeta y pulso de vida baja');
});

test('V60.19.0: corrige paintStops (Huentitán/Metro L3), CINEMATIC WebP y pluralización CRISTAL/CRISTALES', () => {
  const ui = read('js/app/ui.js');
  const html = read('Se_Me_Fue_El_Camion.html');
  assert.ok(ui.includes("else if (M.id === 'calzada' && CH && CH.SECTIONS[k])"),
    'paintStops solo aplica secciones de La Calzada a calzada (no a huentitan ni metro_l3)');
  assert.ok(!ui.includes('terminal_guadalajara_amanecer.png'), 'CINEMATIC[2] ya no apunta a PNG sin precarga');
  assert.ok(ui.includes('terminal_guadalajara_amanecer.webp'), 'CINEMATIC[2] usa WebP precargado');
  assert.ok(html.includes('id="gemsLabel"'), 'HTML incluye #gemsLabel para pluralización');
  assert.ok(ui.includes("r.gems === 1 ? 'CRISTAL' : 'CRISTALES'"), 'ui.js alterna CRISTAL y CRISTALES');
});

test('V60.19.0: Audio masterizado con DynamicsCompressorNode, racha pentatónica en cristales y micro-SFX', () => {
  require('../js/app/audio.js');
  let compCreated = 0, tones = 0;
  class FakeAC {
    constructor() { this.state = 'running'; this.currentTime = 0; this.destination = { kind: 'dest' }; this.sampleRate = 44100; }
    resume() {}
    createDynamicsCompressor() {
      compCreated++;
      return { threshold: { value: 0 }, knee: { value: 0 }, ratio: { value: 0 }, attack: { value: 0 }, release: { value: 0 }, connect() {} };
    }
    createGain() { return { gain: { value: 1, setValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} }, connect() {}, disconnect() {} }; }
    createOscillator() { tones++; return { type: 'sine', frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} }, connect() {}, start() {}, stop() {} }; }
    createBiquadFilter() { return { type: 'lowpass', frequency: { setValueAtTime() {} }, Q: { value: 1 }, connect() {} }; }
    createBuffer() { return { getChannelData: () => new Float32Array(8) }; }
    createBufferSource() { return { connect() {}, start() {}, stop() {} }; }
  }
  const prevAC = global.AudioContext;
  global.AudioContext = FakeAC;
  try {
    const A = NS.Audio.createAudio({ music: false, sfx: true, vib: false });
    A.sfx('gem');
    A.sfx('gem');
    A.sfx('comboUp');
    A.sfx('bossPhase');
    A.sfx('lowHealth');
    A.sfx('uiHover');
    assert.equal(compCreated, 1, 'crea un único DynamicsCompressorNode maestro');
    assert.ok(A.master, 'expone el compresor maestro en audio.master');
    assert.ok(tones >= 10, 'dispara los tonos de gem pentatónico y micro-SFX premium');
  } finally {
    if (prevAC) global.AudioContext = prevAC; else delete global.AudioContext;
  }
});

test('V60.19.0: CSS Premium (HUD glass, sticky JUGAR en portrait) y versión 60.19.0 sincronizada en HTML y SW', () => {
  const css = read('css/v60_pro.css');
  const html = read('Se_Me_Fue_El_Camion.html');
  const sw = read('sw.js');

  assert.ok(css.includes('V60.19 · EDICIÓN PREMIUM'), 'v60_pro.css incluye bloque V60.19');
  assert.ok(css.includes('#hud #score.hudPop'), 'v60_pro.css incluye animación hudPop');
  assert.ok(css.includes('#hud #life.lowLife'), 'v60_pro.css incluye pulso lowLife');
  assert.ok(css.includes('#menu #start{position:sticky;bottom:'), 'portrait fija el botón JUGAR');
  assert.equal(NS.CONFIG.version, '60.21.0');
  assert.match(sw, /CACHE_PREFIX \+ '60\.21\.0'/);
  for (const [mod, v] of [['css/v60_pro.css', '60.21.0'], ['js/core/config.js', '60.21.0'], ['js/core/world.js', '60.19.0'], ['js/app/render.js', '60.21.0'], ['js/app/chase_render.js', '60.21.0'], ['js/app/motocross_render.js', '60.21.0'], ['js/app/audio.js', '60.20.0'], ['js/app/ui.js', '60.21.0']]) {
    assert.ok(html.includes(mod + '?v=' + v), 'HTML v=' + v + ': ' + mod);
    assert.ok(sw.includes(mod + '?v=' + v), 'SW v=' + v + ': ' + mod);
  }
});

test('V60.19.0 QA fixes: Huentitán y Metro L3 emiten chapter.title válido, #builderHud se limpia y TREN L3 respeta el HUD', () => {
  for (const id of ['huentitan', 'metro_l3']) {
    const G = NS.Game.createGame({ difficulty: 'normal' });
    G.newRun({ mission: id, difficulty: 'normal', practice: true });
    const evs = G.drainEvents();
    const chEv = evs.find((e) => e.type === 'chapter');
    assert.ok(chEv && chEv.chapter && typeof chEv.chapter.title === 'string' && chEv.chapter.title.length > 0,
      id + ' debe emitir chapter.title válido sin lanzar TypeError');
  }
  const ui = read('js/app/ui.js');
  const clearIdx = ui.indexOf('function clearOverlays()');
  const clearBody = ui.slice(clearIdx, clearIdx + 600);
  assert.ok(clearBody.includes("const bh = $('builderHud');") && clearBody.includes("document.body.dataset.builder = 'false'"),
    'clearOverlays limpia #builderHud para que no se filtre a Cross/Calzada/Menú');
  const render = read('js/app/render.js');
  assert.ok(render.includes('const cueY = Math.max(V.y1 + 128, y - 28);'),
    'el aviso TREN L3 se mantiene debajo de la franja del HUD superior');
});

