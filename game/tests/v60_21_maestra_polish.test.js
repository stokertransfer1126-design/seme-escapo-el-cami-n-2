// V60.21.0 · Edición Maestra (Pulido Meticuloso Total):
// 1) Texto legible en Modo Espejo (render.js text() + boss_rush_render.js mText()) y simetría de entrada en Boss Rush.
// 2) Gamepad LT (botón 6) → Onda Estelar, teclas F/Q/R en detector teclado.
// 3) Boss Rush: 6 jefes animados (BOSS_FRAMES + frames.csv), proyectiles artesanales + aviso PARRY,
//    telegraphs de ataque, Moto Turbo detallada de Doña Tóxica y eventos estructurados → NS.Progress + logros.
// 4) Auras Evolution + Modo Turbo ×1.35 en Pista de Cross y La Calzada; botón ↺ RESTAURAR en Centro Evolution;
//    botón táctil ⚡ SUPER anclado sin mover el grid 2×2; 4 micro-SFX cableados y sincronización PWA V60.21.0.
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

/** Contexto Canvas 2D con pila de transformación real para verificar counter-flip en Modo Espejo. */
function makeTransformCtx() {
  const stack = [{ a: 1, d: 1 }];
  let cur = { a: 1, d: 1 };
  let depth = 0, minDepth = 0;
  const textDraws = [];
  const target = {};
  const ctx = new Proxy(target, {
    get(t, k) {
      if (k in t) return t[k];
      if (k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern') return () => ({ addColorStop() {} });
      if (k === 'measureText') return (s) => ({ width: String(s).length * 7 });
      if (k === 'getTransform') return () => ({ a: cur.a, b: 0, c: 0, d: cur.d, e: 0, f: 0 });
      if (k === 'setTransform') return (a, b, c, d) => {
        if (typeof a === 'object' && a) { cur = { a: a.a, d: a.d }; }
        else { cur = { a: a == null ? 1 : a, d: d == null ? 1 : d }; }
      };
      if (k === 'save') return () => { depth++; stack.push({ a: cur.a, d: cur.d }); };
      if (k === 'restore') return () => { depth--; minDepth = Math.min(minDepth, depth); cur = stack.pop() || { a: 1, d: 1 }; };
      if (k === 'scale') return (sx, sy) => { cur.a *= sx; cur.d *= sy; };
      if (k === 'fillText' || k === 'strokeText') return (txt, x, y) => {
        textDraws.push({ op: k, text: String(txt), x, y, a: cur.a, align: t.textAlign || 'start' });
      };
      return () => {};
    },
    set(t, k, v) { t[k] = v; return true; }
  });
  return { ctx, textDraws, depth: () => depth, minDepth: () => minDepth };
}

test('V60.21.0: render.js y boss_rush_render.js contra-espejan el texto en Modo Espejo para leerlo siempre de izquierda a derecha', () => {
  const renderSrc = read('js/app/render.js');
  const textIdx = renderSrc.indexOf('function text(s, x, y, size, color');
  assert.ok(textIdx > 0, 'render.js debe definir text()');
  const textBody = renderSrc.slice(textIdx, textIdx + 700);
  assert.ok(textBody.includes('ctx.getTransform()') && textBody.includes('m.a < 0'), 'render.js text() detecta escala horizontal negativa');
  assert.ok(textBody.includes('ctx.scale(-1, 1)'), 'render.js text() aplica contra-espejo local');
  assert.ok(textBody.includes("align === 'left' ? 'right' : align === 'right' ? 'left' : align"), 'render.js text() invierte left/right al contra-espejar');

  // Prueba en vivo de BossRushRender.draw() en Modo Espejo en las 6 rondas con todos los tipos de proyectil y estado aturdido.
  require(path.join(ROOT, 'js/app/boss_rush_render.js'));
  const prevImg = global.Image, prevDpr = global.devicePixelRatio;
  const savedRender = NS.Render;
  global.Image = function FakeImg() { this.complete = true; this.naturalWidth = 256; this.naturalHeight = 256; };
  global.devicePixelRatio = 1;
  NS.Render = { image: (src) => ({ src, complete: true, naturalWidth: 256, naturalHeight: 256 }) };
  try {
    const f = makeTransformCtx();
    NS.BossRushRender.init({ width: 960, height: 540, clientWidth: 960, clientHeight: 540, getContext: () => f.ctx });

    for (let r = 0; r < 6; r++) {
      const S = NS.BossRush.createBossRush({ difficulty: 'normal', seed: 100 + r });
      if (r > 0) S.newRun(r);
      for (let i = 0; i < 95; i++) S.step(1 / 60, {});
      // Inyecta proyectiles artesanales, pickups y estados windup/attack/dizzy.
      S.boss.state = r === 5 ? 'dizzy' : (r % 2 === 0 ? 'windup' : 'attack');
      S.boss.atkKind = r === 5 ? 'turboSweep' : (r === 3 ? 'geyser' : (r === 4 ? 'teleport' : 'slam'));
      S.projectiles = [
        { x: S.P.x + 28, y: S.P.y, vx: -140, vy: 0, r: 13, kind: 'chancla', col: '#ff52a8', life: 2 },
        { x: 520, y: 380, vx: -120, vy: 20, r: 14, kind: 'barrels', col: '#b87038', life: 2 },
        { x: 600, y: 360, vx: -160, vy: 0, r: 14, kind: 'wave', col: '#32dcff', life: 2 },
        { x: 420, y: 400, vx: 0, vy: -260, r: 15, kind: 'geyser', col: '#6cf0ff', life: 2 },
        { x: 380, y: 448, vx: -200, vy: 0, r: 16, kind: 'shock', col: '#ff6446', life: 2 },
        { x: 640, y: 260, vx: -100, vy: 40, r: 11, kind: 'orb', col: '#c070ff', life: 2 },
        { x: 560, y: 300, vx: -110, vy: -30, r: 11, kind: 'fan', col: '#ffd966', life: 2 },
        { x: 500, y: 310, vx: -110, vy: -10, r: 10, kind: 'rock', col: '#e2e8f0', life: 2 }
      ];
      S.pickups.push({ x: 300, y: 350, vy: -60, kind: 'super', life: 6 });
      S.popups.push({ x: S.boss.x, y: S.boss.y - 60, text: '-6 ¡CRÍTICO!', col: '#ffdf66', big: true, age: 0.1, dur: 0.8 });

      f.textDraws.length = 0;
      NS.BossRushRender.draw(S, 2.5 + r * 0.4, { mirror: true, aura: 'arcoiris', filter: 'cyberpunk' });
      assert.equal(f.depth(), 0, `ronda ${r + 1}: save/restore equilibrados`);
      assert.ok(f.minDepth() >= 0, `ronda ${r + 1}: sin restore de más`);
      // Cada texto dentro de la arena espejada debe haberse dibujado con a > 0 gracias a mText().
      const mirroredBad = f.textDraws.filter((d) => d.a < 0);
      assert.equal(mirroredBad.length, 0, `ronda ${r + 1}: no debe quedar ningún texto dibujado al revés (${mirroredBad.map((x) => x.text).join(', ')})`);
      if (S.boss.def.plats.some((p) => p.bounce)) {
        assert.ok(f.textDraws.some((d) => d.text.includes('IMPULSO')), `ronda ${r + 1}: dibuja ▲ IMPULSO ▲`);
      }
      if (r === 5) {
        assert.ok(f.textDraws.some((d) => d.text.includes('ATURDIDO')), 'ronda 6: dibuja aviso ★ ¡ATURDIDO! ★ legible');
        assert.ok(f.textDraws.some((d) => d.text.includes('CRÍTICO')), 'ronda 6: dibuja popup de daño legible');
      }
    }
  } finally {
    NS.Render = savedRender;
    if (prevImg === undefined) delete global.Image; else global.Image = prevImg;
    if (prevDpr === undefined) delete global.devicePixelRatio; else global.devicePixelRatio = prevDpr;
  }
});

test('V60.21.0: input.js espeja controles en Boss Rush (y no en Calzada/Cross) y mapea Gamepad LT (botón 6) a Onda Estelar', () => {
  require(path.join(ROOT, 'js/app/input.js'));
  const prevWin = global.window, prevDoc = global.document;
  const prevNavDesc = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const classes = new Set();
  const winListeners = {};
  let fakePad = null;
  global.window = {
    addEventListener: (t, fn) => { (winListeners[t] = winListeners[t] || []).push(fn); },
    removeEventListener: () => {}
  };
  global.document = {
    getElementById: () => null,
    querySelectorAll: () => [],
    body: {
      dataset: {},
      classList: {
        contains: (c) => classes.has(c),
        add: (c) => classes.add(c),
        remove: (c) => classes.delete(c)
      }
    }
  };
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: { getGamepads: () => (fakePad ? [fakePad] : []) }
  });
  try {
    const inp = NS.Input.createInput();
    const fireKey = (type, code) => (winListeners[type] || []).forEach((fn) => fn({ code, repeat: false, preventDefault() {} }));

    // 1) En Boss Rush + Modo Espejo: ArrowRight se traduce a left = true.
    classes.clear();
    classes.add('mirrorMode');
    classes.add('bossRushMode');
    fireKey('keydown', 'ArrowRight');
    const sBr = inp.snapshot();
    assert.equal(sBr.left, true, 'En Boss Rush espejado, derecha física debe mover hacia la izquierda del mundo invertido');
    assert.equal(sBr.right, false);

    // 2) En Calzada + Modo Espejo: NO invierte controles.
    classes.clear();
    classes.add('mirrorMode');
    classes.add('chaseMode');
    const sCh = inp.snapshot();
    assert.equal(sCh.right, true, 'En La Calzada el Modo Espejo no debe invertir controles');
    assert.equal(sCh.left, false);

    // 3) En Pista de Cross + Modo Espejo: NO invierte controles.
    classes.clear();
    classes.add('mirrorMode');
    classes.add('crossMode');
    const sCr = inp.snapshot();
    assert.equal(sCr.right, true, 'En Pista de Cross el Modo Espejo no debe invertir controles');
    assert.equal(sCr.left, false);
    fireKey('keyup', 'ArrowRight');

    // 4) Gamepad LT (botón 6) dispara superPressed solo en flanco de subida.
    classes.clear();
    classes.add('bossRushMode');
    const mkPad = (pressed) => ({
      connected: true,
      axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: pressed.includes(i), value: pressed.includes(i) ? 1 : 0 }))
    });
    fakePad = mkPad([6]);
    inp.poll(100);
    const sLt1 = inp.snapshot();
    assert.equal(sLt1.superPressed, true, 'Gamepad LT (botón 6) debe activar superPressed');
    // Mantener LT pulsado no dispara un segundo flanco.
    inp.poll(116);
    const sLt2 = inp.snapshot();
    assert.equal(sLt2.superPressed, false, 'LT sostenido no repite superPressed');
    // Soltar y volver a pulsar sí dispara.
    fakePad = mkPad([]);
    inp.poll(132);
    inp.snapshot();
    fakePad = mkPad([6]);
    inp.poll(148);
    assert.equal(inp.snapshot().superPressed, true, 'Volver a pulsar LT dispara superPressed');
    inp.destroy();
  } finally {
    if (prevWin === undefined) delete global.window; else global.window = prevWin;
    if (prevDoc === undefined) delete global.document; else global.document = prevDoc;
    if (prevNavDesc) Object.defineProperty(globalThis, 'navigator', prevNavDesc);
    else delete globalThis.navigator;
  }
});

test('V60.21.0: Boss Rush emite eventos estructurados (cats, parry, super, hurt, bossKo) y evita solapar popups con plataformas', () => {
  const S = NS.BossRush.createBossRush({ difficulty: 'normal', seed: 7 });
  for (let i = 0; i < 95; i++) S.step(1 / 60, {});
  S.drainEvents();

  // Evento cats
  assert.equal(S.triggerCats(), true);
  assert.ok(S.drainEvents().some((e) => e.type === 'cats'), 'triggerCats debe emitir evento estructurado cats');

  // Evento parry
  S.projectiles.push({ x: S.P.x + 16, y: S.P.y, vx: -150, vy: 0, r: 10, kind: 'chancla', col: '#ff5', life: 2 });
  S.step(1 / 60, { kickPressed: true });
  assert.ok(S.drainEvents().some((e) => e.type === 'parry'), 'PARRY debe emitir evento estructurado parry');

  // Evento super
  S.P.superMeter = 100;
  assert.equal(S.triggerSuper(), true);
  assert.ok(S.drainEvents().some((e) => e.type === 'super'), 'triggerSuper debe emitir evento estructurado super');

  // Evento hurt con lives restantes
  S.P.invuln = 0;
  S.P.shield = false;
  S.P.dashT = 0;
  S.P.kickT = 0;
  S.projectiles.push({ x: S.P.x, y: S.P.y, vx: 0, vy: 0, r: 18, kind: 'orb', col: '#f44', life: 2 });
  S.step(1 / 60, {});
  const hurtEv = S.drainEvents().find((e) => e.type === 'hurt');
  assert.ok(hurtEv && typeof hurtEv.lives === 'number', 'recibir golpe en Boss Rush debe emitir hurt con lives');

  // Evento bossKo y separación de popups respecto a etiquetas de plataforma (▲ IMPULSO ▲).
  const plat = S.boss.def.plats[0];
  S.boss.hp = 1;
  S.boss.x = (plat.x1 + plat.x2) / 2;
  S.boss.y = plat.y + S.boss.h * 0.58;
  S.P.superMeter = 100;
  S.popups.length = 0;
  S.triggerSuper();
  const koEv = S.drainEvents().find((e) => e.type === 'bossKo');
  assert.ok(koEv && koEv.round === 0 && koEv.boss && koEv.boss.id === 'dog', 'derrotar jefe debe emitir bossKo con round y boss.id');
  const dmgPop = S.popups.find((p) => p.text.startsWith('-'));
  assert.ok(dmgPop, 'debe generar popup de daño');
  assert.ok(Math.abs(dmgPop.y - plat.y) >= 34, 'el popup de daño debe esquivar la altura de la etiqueta ▲ IMPULSO ▲');
});

test('V60.21.0: BossRushRender anima los 6 jefes con assets reales y ChaseRender/MotocrossRender soportan Auras Evolution', () => {
  require(path.join(ROOT, 'js/app/boss_rush_render.js'));
  const brrSrc = read('js/app/boss_rush_render.js');
  const swSrc = read('sw.js');

  assert.ok(brrSrc.includes('const BOSS_FRAMES ='), 'BossRushRender define BOSS_FRAMES');
  assert.ok(brrSrc.includes('function drawProjectile('), 'BossRushRender define drawProjectile para proyectiles propios');
  for (const kind of ["'chancla'", "'barrels'", "'wave'", "'geyser'", "'shock'", "'orb'", "'fan'"]) {
    assert.ok(brrSrc.includes(kind), 'drawProjectile contempla ' + kind);
  }
  const vm = require('node:vm');
  const swSandbox = { URL, self: { registration: { scope: 'http://localhost/' }, addEventListener() {}, skipWaiting() {}, clients: { claim() {} } }, caches: {}, Response: function () {} };
  vm.runInNewContext(swSrc + '\n;this.__ASSETS = PRECACHE;', swSandbox);
  const swAssetSet = new Set(swSandbox.__ASSETS || []);
  for (const u of NS.BossRushRender.urls()) {
    assert.ok(fs.existsSync(path.join(ROOT, u)), 'asset faltante en disco: ' + u);
    assert.ok(swAssetSet.has(u), 'asset faltante en sw.js PRECACHE: ' + u);
  }

  // ChaseRender y MotocrossRender aceptan 3er parámetro evoCfg con aura personalizada (incl. arcoiris) y sin él.
  const prevRender = NS.Render;
  NS.Render = { image: (src) => ({ src, complete: true, naturalWidth: 1024, naturalHeight: 1024 }), ready: () => true };
  try {
    require(path.join(ROOT, 'js/app/chase_render.js'));
    require(path.join(ROOT, 'js/app/motocross_render.js'));

    const fc = makeTransformCtx();
    NS.ChaseRender.init({ width: 1280, height: 720, clientWidth: 1280, clientHeight: 720, getContext: () => fc.ctx });
    const C = NS.Chase.createChase({ seed: 11, difficulty: 'normal' });
    C.newRun({ section: 0 });
    C.P.boostT = 0.8;
    NS.ChaseRender.draw(C, 1.0);
    NS.ChaseRender.draw(C, 1.4, { aura: 'arcoiris', turbo: true });
    assert.equal(fc.depth(), 0, 'ChaseRender conserva save/restore con evoCfg');

    const fm = makeTransformCtx();
    NS.MotocrossRender.init({ width: 1280, height: 720, clientWidth: 1280, clientHeight: 720, getContext: () => fm.ctx });
    const M = NS.Motocross.createMotocross({ difficulty: 'normal' });
    M.newRun({ track: 0 });
    M.P.boostT = 0.7;
    NS.MotocrossRender.draw(M, 1.0);
    NS.MotocrossRender.draw(M, 1.4, { aura: 'arcoiris', turbo: true });
    assert.equal(fm.depth(), 0, 'MotocrossRender conserva save/restore con evoCfg');
  } finally {
    NS.Render = prevRender;
  }
});

test('V60.21.0: CSS táctil ⚡ SUPER sin romper grid 2×2, botón ↺ RESTAURAR, logros/progreso, micro-SFX y versión 60.21.0', () => {
  const css = read('css/v60_pro.css');
  const html = read('Se_Me_Fue_El_Camion.html');
  const ui = read('js/app/ui.js');
  const main = read('js/app/main.js');
  const sw = read('sw.js');
  const cl = read('CHANGELOG_V60.md');

  // CSS móvil .ctl.super anclado con position:absolute y responsive
  assert.ok(css.includes('body.bossRushMode #touch .ctl.super{display:flex;position:absolute;left:-64px;bottom:4px'), 'v60_pro.css ancla .ctl.super fuera del grid 2×2');
  assert.ok(css.includes('body.bossRushMode.lefty #touch .ctl.super'), 'v60_pro.css espeja .ctl.super en modo zurdo');
  assert.ok(css.includes('var(--super,0)') && css.includes('.ctl.super.ready'), 'v60_pro.css incluye anillo --super y pulso .ready');
  assert.ok(css.includes('.evoActions{') && css.includes('grid-template-columns:auto 1fr'), 'v60_pro.css acomoda .evoActions en 2 columnas');

  // HTML: botón #evoReset, eyebrow Edición Maestra, guía y tienda actualizadas
  assert.ok(html.includes('id="evoReset"'), 'HTML incluye #evoReset');
  assert.ok(html.includes('EDICIÓN ÉPICA · SOFÍA, LUNA Y MORITA'), 'HTML actualiza el eyebrow a Edición Maestra');
  assert.ok(html.includes('TORNEO DE JEFES') && html.includes('CENTRO EVOLUTION') && html.includes('PARAFALLS'), 'guía HTML cubre Parafalls, Torneo de Jefes y Centro Evolution');
  assert.ok(html.includes('LT') && html.includes('F / Q'), 'guía HTML documenta F/Q y gatillo LT');

  // UI: progreso con Torneo de Jefes + Speedrun PBs, logros en resultado Boss Rush, hover mouse-only y evoReset
  assert.ok(ui.includes('TORNEO DE JEFES') && ui.includes('RÉCORDS SPEEDRUN'), 'ui.js muestra Torneo de Jefes y Récords Speedrun en Progreso');
  assert.ok(ui.includes('achLine(e && e.achievements)'), 'showBossRushResult muestra logros recién desbloqueados');
  assert.ok(ui.includes("$('evoReset').onclick"), 'ui.js conecta #evoReset');
  assert.ok(ui.includes("e.pointerType !== 'mouse'") && ui.includes('cb.hover()'), 'ui.js dispara hover solo con ratón y con throttle');

  // Main: resetEvolution, stats Boss Rush → NS.Progress, 4 micro-SFX cableados, sincronía táctil y Turbo/Aura en Cross y Calzada
  assert.ok(main.includes('function resetEvolution()'), 'main.js implementa resetEvolution');
  assert.ok(main.includes("case 'bossKo':") && main.includes("PRG.add(G.save, 'bosses', 1)"), 'Boss Rush suma jefes derrotados a save.stats');
  assert.ok(main.includes("audio.sfx('uiHover')") && main.includes("audio.sfx('comboUp')") && main.includes("audio.sfx('bossPhase')") && main.includes("audio.sfx('lowHealth')"), 'main.js cablea los 4 micro-SFX');
  assert.ok(main.includes("sb.style.setProperty('--super'"), 'main.js actualiza el anillo --super del botón táctil');
  assert.ok(main.includes('MXR.draw(cross, animT, evoCfg())'), 'Pista de Cross recibe evoCfg() para Auras Evolution');
  assert.ok(main.includes('CR.draw(chase, animT, evoCfg())'), 'La Calzada recibe evoCfg() para Auras Evolution');
  assert.ok(main.includes("params.has('bossround')"), 'boot() soporta ?qa=1&bossround=N para QA directo de cualquier ronda');

  // Versión y changelog
  assert.equal(NS.CONFIG.version, '60.23.0');
  assert.equal(NS.CONFIG.build, 'v60-23-0-guadalajara-reinventada');
  assert.match(sw, /CACHE_PREFIX \+ '60\.23\.0'/);
  assert.ok(cl.includes('V60.21.0'), 'CHANGELOG_V60.md documenta V60.21.0');
});
