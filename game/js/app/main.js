/* ¡Se me fue el camión! — arranque del navegador.
   Bucle: paso fijo de 1/60 s con acumulador (máx. 5 pasos por fotograma, dt real acotado a 0,1 s);
   la simulación no depende de la tasa de refresco. Al ocultar la pestaña se pausa y se suelta toda entrada. */
(function (root) {
  'use strict';
  const NS = root.CAMION;
  const C = NS.CONFIG, ST = NS.STORY, R = NS.Render;
  const DT = C.phys.dt || 1 / 60, MAX_STEPS = 5;
  const params = new URLSearchParams(location.search);
  const QA = params.has('qa'), MANUAL = QA && params.get('manual') === '1';
  // V60: la pantalla de título se salta en las pruebas automáticas (?qa=1) salvo que se pida con title=1.
  const SHOW_TITLE = !QA || params.get('title') === '1';

  /* ---------- Almacenamiento (opcional: algunos visores lo bloquean) ---------- */
  const store = {
    get(k, d) { try { const v = root.localStorage.getItem(k); return v === null ? d : v; } catch (_) { return d; } },
    set(k, v) { try { root.localStorage.setItem(k, String(v)); } catch (_) { /* sin almacenamiento */ } }
  };
  const SAVE_KEY = 'camion-v36-save';
  const LEVEL_COUNT = NS.LEVELS.LEVEL_SEQUENCE.length;
  function loadSave() {
    let s = null;
    for (const key of [SAVE_KEY, 'camion-v35-save', 'camion-v34-save', 'camion-v33-save']) {
      try { s = JSON.parse(store.get(key, 'null')); } catch (_) { s = null; }
      if (s && typeof s === 'object') break;
    }
    if (!s || typeof s !== 'object') {
      // Migración desde la v21: tramos desbloqueados y récords.
      s = NS.Game.defaultSave();
      s.unlocked = Math.max(1, Math.min(LEVEL_COUNT, +store.get('camion-unlocked', '1') || 1));
      s.bestScore = +store.get('camion-best-score', '0') || 0;
      s.bestDepth = +store.get('camion-descent-best', '0') || 0;
    }
    s.unlocked = Math.max(1, Math.min(LEVEL_COUNT, +s.unlocked || 1));
    return s;
  }
  /* V50 · Opciones. Cada una se guarda en localStorage como camion-opt-<nombre>.
     Las de música/efectos pasaron de SÍ/NO a volumen (se migra el valor anterior). */
  const OPTION_SPEC = {
    difficulty: ['facil', 'normal', 'dificil'],
    musicVol: [0, 25, 50, 75, 100], sfxVol: [0, 25, 50, 75, 100],
    vib: [true, false], shake: ['normal', 'suave', 'no'], zoom: ['cerca', 'normal', 'lejos'],
    ctlSize: ['chico', 'normal', 'grande'], textSize: ['normal', 'grande'], lefty: [false, true], landingRing: [true, false],
    catsHelp: [true, false], relaxed: [false, true], freeSelect: [false, true], cinematics: [true, false], fps: [false, true],
    ninaLook: ['original', 'rosa'],   // V58.6: ropa de calle (Guadalajara y la isla); el uniforme, el buzo y el astronauta van por nivel
    misiones: ['obligatorias', 'opcionales'],   // V58.8.24: contratos de tramo (js/core/contracts.js)
    graphics: ['ultra', 'alta', 'rendimiento'],
    camMode: ['dinamica', 'clasica'],
    weatherFx: ['vivo', 'suave', 'apagado'],
    hudGuide: ['completo', 'minimal', 'pro'],
    gdlRoute: ['clasica', 'epica']
  };
  const OPTION_PRESETS = {
    cine: { label: '🎬 CINE', vals: { graphics: 'ultra', weatherFx: 'vivo', camMode: 'dinamica', hudGuide: 'minimal', shake: 'normal' } },
    arcade: { label: '⚡ ARCADE PRO', vals: { graphics: 'alta', weatherFx: 'suave', camMode: 'dinamica', hudGuide: 'pro', shake: 'suave', fps: true } },
    accesible: { label: '💚 ACCESIBLE', vals: { graphics: 'alta', weatherFx: 'suave', camMode: 'clasica', hudGuide: 'completo', relaxed: true, textSize: 'grande', ctlSize: 'grande', landingRing: true, catsHelp: true } },
    rendimiento: { label: '🔋 FLUIDO', vals: { graphics: 'rendimiento', weatherFx: 'apagado', camMode: 'clasica', hudGuide: 'completo', shake: 'no' } }
  };
  const readOpt = (k, def) => {
    const raw = store.get('camion-opt-' + k, null);
    if (raw === null) return def;
    const list = OPTION_SPEC[k];
    if (typeof def === 'boolean') return raw === '1';
    if (typeof def === 'number') { const n = +raw; return list.includes(n) ? n : def; }
    return list.includes(raw) ? raw : def;
  };
  const opt = {
    difficulty: store.get('camion-opt-diff', store.get('camion-opt-hard', '0') === '1' ? 'dificil' : 'normal'),
    musicVol: readOpt('musicVol', store.get('camion-opt-music', '1') === '1' ? 100 : 0),
    sfxVol: readOpt('sfxVol', store.get('camion-opt-sfx', '1') === '1' ? 100 : 0),
    vib: readOpt('vib', true), shake: readOpt('shake', 'normal'), zoom: readOpt('zoom', 'normal'),
    ctlSize: readOpt('ctlSize', 'normal'), textSize: readOpt('textSize', 'normal'), lefty: readOpt('lefty', false), landingRing: readOpt('landingRing', true),
    catsHelp: readOpt('catsHelp', true), relaxed: readOpt('relaxed', false), freeSelect: readOpt('freeSelect', false),
    cinematics: readOpt('cinematics', true), fps: readOpt('fps', false),
    ninaLook: readOpt('ninaLook', 'original'),
    misiones: readOpt('misiones', 'obligatorias'),
    graphics: readOpt('graphics', 'alta'),
    camMode: readOpt('camMode', 'dinamica'),
    weatherFx: readOpt('weatherFx', 'vivo'),
    hudGuide: readOpt('hudGuide', 'completo'),
    gdlRoute: readOpt('gdlRoute', 'clasica')
  };
  const contractMode = () => (opt.misiones === 'opcionales' ? 'opcional' : true);
  if (!C.difficulty[opt.difficulty]) opt.difficulty = 'normal';
  Object.defineProperty(opt, 'music', { get: () => opt.musicVol > 0, enumerable: false });
  Object.defineProperty(opt, 'sfx', { get: () => opt.sfxVol > 0, enumerable: false });
  const cinematicSeen = () => !opt.cinematics || store.get('camion-cinematic-seen', '0') === '1';
  // V58.2: la llegada al mar (Sofía asombrada + recuerdo con su papito Estoker) se ve la primera vez que empieza la misión 3.
  const MARINE_CINE_KEY = 'camion-cinematic-marino-seen';
  const GDL_CINE_KEY = 'camion-cinematic-guadalajara-seen';
  const SPACE_CINE_KEY = 'camion-cinematic-espacio-seen';
  const PARAFALLS_CINE_KEY = 'camion-cinematic-parafalls-seen';
  const marineCineSeen = () => store.get(MARINE_CINE_KEY, '0') === '1';
  const guadalajaraCineSeen = () => store.get(GDL_CINE_KEY, '0') === '1';
  const parafallsCineSeen = () => store.get(PARAFALLS_CINE_KEY, '0') === '1';
  const refreshCineMenu = () => { if (NS.ToxiPlayer) NS.ToxiPlayer.refreshMenu(!!G.save.epilogue, marineCineSeen(), guadalajaraCineSeen(), parafallsCineSeen(), store.get(SPACE_CINE_KEY, '0') === '1'); };
  // El reproductor carga después de este archivo: al estar listo recibe el vestuario y pinta los botones del menú.
  root.addEventListener('camion:toxiplayer-ready', () => {
    if (NS.ToxiPlayer.setLook) NS.ToxiPlayer.setLook(opt.ninaLook);
    refreshCineMenu();
  });
  const FOE_TIPS = {
    guardian: 'GUARDIÁN · levanta el brazo antes de cargar: salta o espera a que se canse',   // V58.8.39: mismo formato que los demás
    rat: 'RATA · cae encima, patéala o usa DASH',
    dog: 'PERRO · avisa antes de embestir: salta y contraataca',
    bravo: 'PERRO BRAVO · el DASH rebota: písalo o patéalo cuando se maree',
    chile: 'CHILE · dispara semillas: el DASH las rompe',
    bat: 'MURCIÉLAGO · despierta si te acercas y te persigue',
    pigeon: 'PALOMA · suelta «regalitos» si pasas debajo',
    kid: 'NIÑO · lanza piedras de lejos y embiste de cerca',
    piranha: 'PIRAÑA · vigila el agua y esquiva su carrera',
    shark: 'TIBURÓN · espera a que termine de embestir y golpéalo mareado',
    pulpo: 'PULPO · se infla antes de lanzar tinta: esquívala o rómpela con DASH',
    poseidon: 'POSEIDÓN · embiste con el tridente y lanza olas: golpéalo cuando quede mareado',
    drone: 'DRON · esquiva la marca y destruye su plasma con DASH',
    crab: 'CANGREJO · corre de lado: písalo, patéalo o usa DASH',
    robot: 'ROBOT · embiste tras encender su visor: salta y golpéalo cuando se maree',
    // V58.7 · zonas secretas
    pulpito: 'PULPITO · de cerca se encoge y suelta un tentazo; de lejos escupe tinta: el DASH la rompe',
    buzito: 'NIÑO BUZO · arroja piedras bajo el agua: esquívalas nadando o rómpelas con DASH',
    marciano: 'MARCIANO · su puño brilla antes de disparar: muévete en cuanto lo veas',
    astronino: 'NIÑO ASTRONAUTA · lanza piedras lunares de lejos y embiste de cerca'
  };
  const seenFoeKinds = new Set();
  const bossCinematicSeen = new Set();

  /* ---------- Módulos ---------- */
  const canvas = document.getElementById('game');
  R.init(canvas);
  const audio = NS.Audio.createAudio(opt);
  const G = NS.Game.createGame({ save: loadSave(), difficulty: opt.difficulty, onSave: (s) => store.set(SAVE_KEY, JSON.stringify(s)),
    assist: { catsHelp: opt.catsHelp, relaxed: opt.relaxed, contracts: contractMode() } });
  const input = NS.Input.createInput({ onDebug: () => { const on = R.toggleDebug(); ui.toast(on ? 'DEPURACIÓN: SÓLIDOS ROJOS · SUPERFICIES VERDES · BAJABLES ROSAS' : 'DEPURACIÓN DESACTIVADA', 3); },
    // V59.1.0 · Mando: navegar paneles, enfocar el botón principal al abrirlos y avisar al conectarlo.
    onPadNav: (action) => ui.padNav(action),
    onPadActive: () => ui.usingPad(),
    onPadConnect: () => ui.toast('MANDO CONECTADO · A SALTA · X PATEA · B DASH · Y GATAS · START PAUSA', 2, 4) });
  const ui = NS.UI.createUI({
    start: (mission, tramo) => startRun(mission, tramo),
    retry: () => { audio.ensure(); input.releaseAll(); ui.clearOverlays(); if (bossRush) { retryBossRush(); return; } if (cross) { retryCross(); return; } if (chase) { retryChase(); return; } G.retry(); afterStart(); },
    retryFromCheckpoint: () => { audio.ensure(); input.releaseAll(); ui.clearOverlays(); if (bossRush) { retryBossRush(); return; } if (cross) { retryCross(); return; } if (chase) { retryChase(); return; } G.retry(); afterStart(); },
    menu: () => toMenu(),
    togglePause: () => togglePause(),
    option: (k) => setOption(k),
    preset: (id) => applyPreset(id),
    resetProgress: () => resetProgress(),
    story: () => playStory(),
    cine: () => openCine(),
    movie: (i, all) => playMovie(i, all),
    epilogue: () => playEpilogue(),
    // V58.8.27 · Tienda de mejoras: compra con el banco de cristales y guarda al instante.
    getSave: () => G.save,
    buy: (id) => {
      audio.ensure();
      const r = NS.Upgrades ? NS.Upgrades.buy(G.save, id) : { ok: false };
      // V60: comprar también puede desbloquear logros (primera mejora, todo al máximo); se anuncian en la tienda.
      if (r.ok) { r.achievements = NS.Progress ? NS.Progress.check(G.save) : []; store.set(SAVE_KEY, JSON.stringify(G.save)); audio.sfx(r.achievements.length ? 'key' : 'item'); } else audio.sfx('alert');
      ui.paintMenu(G, opt);
      return r;
    },
    // V60.20 / V60.21 · Centro Evolution y Torneo de Jefes (Boss Rush).
    setEvolution: (k, v) => setEvolution(k, v),
    resetEvolution: () => resetEvolution(),
    startBossRush: () => startBossRush(0),
    click: () => { audio.ensure(); audio.sfx('ui'); },
    hover: () => { if (audio.context && audio.context.state === 'running') audio.sfx('uiHover'); },
    titleStart: () => leaveTitle()
  });
  /* V60 · Título → menú: el toque desbloquea el audio del navegador y arranca la música del menú. */
  let titleOn = false;
  function leaveTitle() {
    if (!titleOn) return;
    titleOn = false;
    audio.ensure(); audio.sfx('ui');
    menuMusic();
    ui.show('menu');
    document.body.classList.add('menuEnter');
    root.setTimeout(() => document.body.classList.remove('menuEnter'), 1100);
  }
  /** Música del menú (la misma canción de fondo, sin ambiente de calle). Llamarla otra vez no la reinicia. */
  function menuMusic() { audio.setTramo(0, false, 'menu'); if (opt.music) audio.start(); }

  /* V58.8.24 · MISIÓN ESPECIAL · LA CALZADA y V60.7.0 · MISIÓN ESPECIAL · PISTA DE CROSS (terracería y trucos).
     Mientras alguna está activa, el bucle simula y dibuja su modo en lugar del mundo de plataformas. */
  const CR = NS.ChaseRender;
  if (CR) CR.init(canvas);
  const MXR = NS.MotocrossRender;
  if (MXR) MXR.init(canvas);
  const BRR = NS.BossRushRender;
  if (BRR) BRR.init(canvas);
  let chase = null, cross = null, bossRush = null;
  const CALZADA_CINE_KEY = 'camion-cinematic-calzada-seen';

  /* V60.20 · Sistema Evolution (modificadores Turbo/Espejo/Speedrun, 5 Auras y 5 Filtros de Arte). */
  function evoCfg() {
    const def = NS.Evolution ? NS.Evolution.DEFAULT_CFG : { turbo: false, mirror: false, speedrun: false, aura: 'clasica', filter: 'original' };
    return Object.assign({}, def, (G.save && G.save.evolution) || {});
  }
  function applyEvolution(persist) {
    const EV = NS.Evolution;
    if (!EV) return;
    const e = evoCfg();
    G.evo = e;
    R.setOptions({ aura: e.aura });
    const body = document.body;
    body.classList.toggle('mirrorMode', !!e.mirror);
    for (const f of EV.FILTERS) {
      body.classList.toggle('filter-' + f.id, f.id !== 'original' && e.filter === f.id);
    }
    if (persist) store.set(SAVE_KEY, JSON.stringify(G.save));
    ui.paintMenu(G, opt);
  }
  function setEvolution(k, v) {
    const EV = NS.Evolution;
    if (!EV) return;
    EV.ensureSave(G.save);
    G.save.evolution[k] = v;
    applyEvolution(true);
    audio.ensure(); audio.sfx('ui');
  }
  function resetEvolution() {
    const EV = NS.Evolution;
    if (!EV) return;
    EV.ensureSave(G.save);
    G.save.evolution = Object.assign({}, EV.DEFAULT_CFG);
    applyEvolution(true);
    ui.toast('MODOS EVOLUTION RESTAURADOS', 2, 1.8);
  }
  const CTL_MODES = {
    chase: { jump: ['↑', 'CARRIL ↑'], down: ['↓', 'CARRIL ↓'], kick: ['◒', 'PATADA'], dash: ['✦', 'NITRO'], cats: ['🐾', 'GATAS'], stick: 'MANEJAR' },
    cross: { jump: ['↑', 'RAMPA'], down: ['🌀', 'LÁTIGO'], kick: ['★', 'SUPERMAN'], dash: ['✦', 'NITRO'], cats: ['🐾', 'SIN MANOS'], stick: 'INCLINAR' }
  };
  const ctlSaved = new Map();
  function relabelControls(mode) {
    const map = mode && CTL_MODES[mode];
    for (const k of ['jump', 'down', 'kick', 'dash', 'cats']) {
      const b = document.querySelector('.ctl[data-key="' + k + '"]'); if (!b) continue;
      const sm = b.querySelector('small'), sp = b.querySelector('span');
      if (map) { if (!ctlSaved.has(k)) ctlSaved.set(k, [sp && sp.textContent, sm && sm.textContent, b.getAttribute('aria-label')]); if (sp) sp.textContent = map[k][0]; if (sm) sm.textContent = map[k][1]; b.setAttribute('aria-label', map[k][1]); }
      else if (ctlSaved.has(k)) { const [a, c, l] = ctlSaved.get(k); if (sp) sp.textContent = a; if (sm) sm.textContent = c; if (l) b.setAttribute('aria-label', l); }
    }
    const lbl = document.getElementById('stickLabel');
    if (lbl) { if (map) { lbl.dataset.prev = lbl.dataset.prev || lbl.textContent; lbl.textContent = map.stick; } else if (lbl.dataset.prev) lbl.textContent = lbl.dataset.prev; }
    document.body.classList.toggle('chaseMode', !!map);
    document.body.classList.toggle('crossMode', mode === 'cross');
  }
  function startChase(section, skipIntro) {
    audio.ensure();
    exitCross();
    exitBossRush();
    const practice = !!opt.freeSelect;
    const go = () => {
      input.releaseAll(); ui.clearOverlays();
      chase = NS.Chase.createChase({ difficulty: opt.difficulty, practice, seed: 6, upgrades: NS.Upgrades ? NS.Upgrades.effects(G.save) : null });
      chase.newRun({ section });
      if (G.world) G.state = 'menu';
      relabelControls('chase');
      ui.show(null);
      R.preload(CR.urls(), 3).catch(() => {});
      audio.setTramo(0, false, 'calzada');
      if (opt.music) audio.start();
      audio.sfx('motor'); audio.sfx('honk');
      acc = 0;
      handleChaseEvents(chase.drainEvents());
    };
    if (!skipIntro && section === 0 && opt.cinematics && store.get(CALZADA_CINE_KEY, '0') !== '1' && NS.ToxiPlayer) {
      const done = () => { if (!practice) store.set(CALZADA_CINE_KEY, '1'); refreshCineMenu(); go(); };
      if (!NS.ToxiPlayer.play({ set: 'calzada', finishLabel: '¡ARRANCA!', onDone: done })) go();
    } else go();
  }
  function exitChase() {
    if (!chase) return;
    if (audio.engine) audio.engine(false);
    chase = null; relabelControls(false);
  }
  function retryChase() { if (!chase) return; chase.retry(); ui.show(null); if (opt.music) audio.start(); audio.sfx('motor'); handleChaseEvents(chase.drainEvents()); }

  function startCross(trackIndex) {
    if (!NS.Motocross || !MXR) return;
    audio.ensure();
    exitChase();
    exitBossRush();
    const practice = !!opt.freeSelect;
    input.releaseAll(); ui.clearOverlays();
    cross = NS.Motocross.createMotocross({ difficulty: opt.difficulty, practice, upgrades: NS.Upgrades ? NS.Upgrades.effects(G.save) : null });
    cross.newRun({ track: trackIndex | 0 });
    if (G.world) G.state = 'menu';
    relabelControls('cross');
    ui.show(null);
    R.preload(MXR.urls(), 3).catch(() => {});
    audio.setTramo(0, false, 'cross');
    if (opt.music) audio.start();
    audio.engine(true, 0, false);
    acc = 0;
    if (interp) interp.reset();
    handleCrossEvents(cross.drainEvents());
  }
  function exitCross() {
    if (!cross) return;
    if (audio.engine) audio.engine(false);
    cross = null; relabelControls(false);
  }
  function retryCross() { if (!cross) return; cross.retry(); ui.show(null); if (opt.music) audio.start(); audio.engine(true, 0, false); if (interp) interp.reset(); handleCrossEvents(cross.drainEvents()); }

  /* V60.20 · TORNEO DE JEFES (Boss Rush Arena · 6 rondas consecutivas). */
  function startBossRush(startRound = 0) {
    if (!NS.BossRush || !BRR) return;
    audio.ensure();
    exitChase();
    exitCross();
    exitBossRush();
    const practice = !!opt.freeSelect;
    input.releaseAll(); ui.clearOverlays();
    bossRush = NS.BossRush.createBossRush({ difficulty: opt.difficulty, practice, upgrades: NS.Upgrades ? NS.Upgrades.effects(G.save) : null });
    if (startRound > 0) bossRush.newRun(startRound | 0);
    if (G.world) G.state = 'menu';
    document.body.classList.add('bossRushMode');
    ui.show(null);
    R.preload(BRR.urls(), 3).catch(() => {});
    audio.setTramo(0, false, 'bossrush');
    if (opt.music) audio.start();
    acc = 0;
    handleBossRushEvents(bossRush.drainEvents());
  }
  function exitBossRush() {
    if (!bossRush) return;
    bossRush = null;
    document.body.classList.remove('bossRushMode');
  }
  function retryBossRush() {
    if (!bossRush) return;
    bossRush.retry();
    ui.show(null);
    audio.setTramo(0, false, 'bossrush');
    if (opt.music) audio.start();
    acc = 0;
    handleBossRushEvents(bossRush.drainEvents());
  }
  function handleBossRushEvents(list) {
    const PRG = NS.Progress, counts = !!(PRG && bossRush && !bossRush.practice);
    let check = false;
    for (const e of list) {
      switch (e.type) {
        case 'sfx': audio.sfx(e.name); break;
        case 'bossKo':
          audio.vibrate && audio.vibrate([30, 35, 50]);
          if (counts) { PRG.add(G.save, 'bosses', 1); check = true; }
          break;
        case 'cats':
          if (counts) { PRG.add(G.save, 'cats', 1); check = true; }
          break;
        case 'parry':
          audio.vibrate && audio.vibrate(22);
          break;
        case 'super':
          audio.vibrate && audio.vibrate([25, 20, 45]);
          break;
        case 'hurt':
          ui.hurtFlash();
          audio.vibrate && audio.vibrate(38);
          if (e.lives === 1) audio.sfx('lowHealth');
          break;
        case 'won': {
          audio.stop(); audio.sfx('win'); audio.sfx('luna'); audio.sfx('morita');
          let res = { improved: false, gemsEarned: 0 }, achievements = [];
          if (bossRush && !bossRush.practice) {
            res = NS.BossRush.applySave(G.save, e.summary);
            if (PRG) {
              if (res.gemsEarned > 0) PRG.add(G.save, 'gems', res.gemsEarned);
              achievements = PRG.check(G.save);
            }
            store.set(SAVE_KEY, JSON.stringify(G.save));
            ui.paintMenu(G, opt);
          }
          ui.showBossRushResult({ won: true, summary: e.summary, improved: res.improved, gemsEarned: res.gemsEarned, bank: G.save.bank, practice: !!(bossRush && bossRush.practice), achievements });
          break;
        }
        case 'gameover': {
          audio.stop(); audio.sfx('lose');
          let res = { improved: false, gemsEarned: 0 }, achievements = [];
          if (bossRush && !bossRush.practice) {
            res = NS.BossRush.applySave(G.save, e.summary);
            if (PRG) {
              PRG.add(G.save, 'deaths', 1);
              if (res.gemsEarned > 0) PRG.add(G.save, 'gems', res.gemsEarned);
              achievements = PRG.check(G.save);
            }
            store.set(SAVE_KEY, JSON.stringify(G.save));
            ui.paintMenu(G, opt);
          }
          ui.showBossRushResult({ won: false, summary: e.summary, improved: res.improved, gemsEarned: res.gemsEarned, bank: G.save.bank, practice: !!(bossRush && bossRush.practice), achievements });
          break;
        }
        default: break;
      }
    }
    if (check && bossRush && (bossRush.state === 'playing' || bossRush.state === 'between')) {
      const got = PRG.check(G.save);
      if (got.length) { for (const a of got) ui.achievement(a); audio.sfx('key'); store.set(SAVE_KEY, JSON.stringify(G.save)); }
    }
  }
  function handleCrossEvents(list) {
    for (const e of list) {
      switch (e.type) {
        case 'message': ui.toast(e.text, e.priority, 2.4); break;
        case 'chapter': ui.chapter(e.index, { title: e.track.title, line: e.track.subtitle, driver: 'Rampea las montañas de tierra y cae alineada para multiplicar tu combo.' }, e.total, true); break;
        case 'sfx': audio.sfx(e.name); break;
        case 'boost': audio.vibrate && audio.vibrate(20); break;
        case 'hoop': audio.vibrate && audio.vibrate([22, 18, 28]); break;
        case 'crate': audio.vibrate && audio.vibrate(18); break;
        case 'crash': ui.hurtFlash(); audio.vibrate && audio.vibrate(45); break;
        case 'checkpoint': if (!cross.practice) { NS.Motocross.applyCheckpoint(G.save, cross.trackIndex); saveNow(); } break;
        case 'gameover':
          audio.stop(); audio.sfx('lose');
          if (!cross.practice && NS.Progress) { NS.Progress.add(G.save, 'deaths', 1); saveNow(); }
          ui.showCrossResult({ won: false, stats: e.stats, track: e.track, reason: e.reason });
          break;
        case 'victory': {
          audio.sfx('win'); audio.sfx('luna'); audio.sfx('morita');
          let banked = null;
          if (!cross.practice) { banked = NS.Motocross.applyVictory(G.save, e.stats); saveNow(); }
          ui.showCrossResult({ won: true, stats: e.stats, stars: e.stars, rank: e.rank, nextTrack: e.nextTrack, banked, bank: G.save.bank });
          break;
        }
        default: break;
      }
    }
  }
  function saveNow() { if (!(chase && chase.practice) && !(cross && cross.practice) && !(bossRush && bossRush.practice)) store.set(SAVE_KEY, JSON.stringify(G.save)); }
  function handleChaseEvents(list) {
    // V60: la Calzada (fuera de práctica) también cuenta derribos, jefes, ayudas de las gatas y caídas.
    const PRG = NS.Progress, counts = !!(PRG && chase && !chase.practice);
    let check = false;
    for (const e of list) {
      if (counts) { PRG.chaseEvent(G.save, e); if (e.type === 'takedown' || e.type === 'bossDefeated' || e.type === 'cats') check = true; }
      switch (e.type) {
        case 'message': ui.toast(e.text, e.priority, 2); break;
        case 'chapter': ui.chapter(e.index, { title: e.section.title, line: e.section.line, driver: e.index === 4 ? 'Al fondo, la barranca. Del otro lado sigue el camino a Puente Grande.' : 'Sirenas a lo lejos. ¡No te detengas!' }, e.total, true); if (chase.t > 0.5) audio.sfx('chapter'); break;
        case 'checkpoint': audio.sfx('checkpoint'); if (!chase.practice) { NS.Chase.applyCheckpoint(G.save, e.section); saveNow(); } ui.toast('PUNTO DE REAPARICIÓN · TRAMO ' + (e.section + 1), 2, 1.6); break;
        case 'sfx': audio.sfx(e.name); break;
        case 'hurt': audio.sfx('hurt'); ui.hurtFlash(); audio.vibrate && audio.vibrate(40); break;
        case 'boost': audio.vibrate && audio.vibrate(20); break;
        case 'cats': audio.sfx('cats'); audio.sfx('lunaAlert'); break;
        case 'takedown': audio.sfx('otroGato'); break;
        case 'foeWindup': if (e.foe.boss) audio.bossCue('drone', 'windup', 0); else audio.sfx('alert'); break;
        case 'bossIntro': audio.bossCue('drone', 'intro', 0); ui.toast('JEFE: ' + e.foe.name, 4, 2.6); break;
        case 'bossHit': audio.bossCue('drone', 'hit', 0); break;
        case 'bossPhase': audio.bossCue('drone', 'windup', 0); break;
        case 'bossDefeated': audio.bossCue('drone', 'defeat', 0); break;
        case 'finale': ui.clearOverlays(); audio.stop(); audio.sfx('honk'); break;
        case 'splash': audio.vibrate && audio.vibrate([40, 30, 60]); break;
        case 'gameover':
          audio.stop(); audio.sfx('lose');
          ui.showChaseResult({ won: false, stats: e.stats, section: e.section, reason: e.reason });
          break;
        case 'victory': {
          audio.sfx('win'); audio.sfx('luna'); audio.sfx('morita');
          let achievements = [];
          if (!chase.practice) { NS.Chase.applyVictory(G.save, e.stats); if (PRG) achievements = PRG.check(G.save); saveNow(); }
          const show = () => ui.showChaseResult({ won: true, stats: e.stats, stars: e.stars, best: G.save.chase, achievements });
          if (opt.cinematics && NS.ToxiPlayer && NS.ToxiPlayer.play({ set: 'calzada_fin', finishLabel: 'CONTINUAR', onDone: show })) break;
          show();
          break;
        }
        default: break;
      }
    }
    if (check && chase && chase.state === 'playing') {
      const got = PRG.check(G.save);
      if (got.length) { for (const a of got) ui.achievement(a); audio.sfx('key'); saveNow(); }
    }
  }

  /** Aplica las opciones a cada módulo (se llama al arrancar y tras cada cambio). */
  function applyOptions() {
    G.assist.catsHelp = opt.catsHelp; G.assist.relaxed = opt.relaxed; G.assist.contracts = contractMode();
    G.camMode = opt.camMode;
    const sh = { normal: 1, suave: 0.45, no: 0 }[opt.shake];
    R.setOptions({ shake: sh, landingRing: opt.landingRing, ninaLook: opt.ninaLook, graphics: opt.graphics, weatherFx: opt.weatherFx, hudGuide: opt.hudGuide });
    if (CR) CR.setOptions({ shake: sh, fx: opt.graphics === 'rendimiento' ? 0.55 : 1 });
    if (MXR) MXR.setOptions({ shake: sh });
    if (BRR) BRR.setOptions({ shake: sh, graphics: opt.graphics, weatherFx: opt.weatherFx });
    if (NS.ToxiPlayer && NS.ToxiPlayer.setLook) NS.ToxiPlayer.setLook(opt.ninaLook);
    const zf = { cerca: 0.86, normal: 1, lejos: 1.2 }[opt.zoom] || 1;
    G.viewScale = zf;
    const body = document.body;
    body.style.setProperty('--ctl-scale', String({ chico: 0.84, normal: 1, grande: 1.2 }[opt.ctlSize] || 1));
    body.classList.toggle('lefty', !!opt.lefty);
    body.classList.toggle('bigText', opt.textSize === 'grande');   // V59.2.0: marcador, avisos y letreros más grandes
    body.classList.toggle('showFps', !!opt.fps);
    if (body.dataset) { body.dataset.hudGuide = opt.hudGuide; body.dataset.graphics = opt.graphics; }
    audio.setVolumes(opt.musicVol / 100, opt.sfxVol / 100);
    resize();
  }

  function applyPreset(id) {
    const p = OPTION_PRESETS[id];
    if (!p) return;
    audio.ensure();
    for (const [k, v] of Object.entries(p.vals)) {
      if (!OPTION_SPEC[k]) continue;
      opt[k] = v;
      store.set('camion-opt-' + k, typeof v === 'boolean' ? (v ? '1' : '0') : String(v));
    }
    applyOptions();
    ui.paintOpts(opt);
    ui.paintMenu(G, opt);
    audio.sfx('ui');
    ui.toast('PERFIL ' + p.label + ' ACTIVADO', 1.8, 2);
  }

  // V58.6: los botones rápidos MÚSICA y EFECTOS (pausa) apagan y vuelven a encender el sonido. Antes llamaban a
  // 'music'/'sfx', que no existían en OPTION_SPEC (desde V50 son volúmenes), y tocarlos no hacía nada.
  const lastVol = { musicVol: 100, sfxVol: 100 };
  function setOption(k) {
    audio.ensure();
    const inActivePlay = () => G.state === 'playing' || G.state === 'transition' || (bossRush && bossRush.state !== 'paused') || (chase && chase.state === 'playing') || (cross && cross.state === 'playing');
    if (k === 'music' || k === 'sfx') {
      const key = k + 'Vol';
      if (opt[key] > 0) { lastVol[key] = opt[key]; opt[key] = 0; } else opt[key] = lastVol[key] || 100;
      store.set('camion-opt-' + key, String(opt[key]));
      if (key === 'musicVol') { if (opt.music && inActivePlay()) audio.start(); else if (!opt.music) audio.stop(); }
      applyOptions(); ui.paintOpts(opt); audio.sfx('ui');
      return;
    }
    const list = OPTION_SPEC[k];
    if (!list) return;
    const cur = opt[k], i = list.indexOf(cur);
    const next = list[(i + 1) % list.length];
    opt[k] = next;
    if (k === 'difficulty') { store.set('camion-opt-diff', next); G.difficulty = next; }
    else store.set('camion-opt-' + k, typeof next === 'boolean' ? (next ? '1' : '0') : String(next));
    if (k === 'musicVol') { if (opt.music && inActivePlay()) audio.start(); else if (!opt.music) audio.stop(); }
    applyOptions();
    ui.paintOpts(opt);
    if (k === 'freeSelect' || k === 'gdlRoute') ui.paintMenu(G, opt);
    audio.sfx('ui');
    if (k === 'vib' && opt.vib) audio.vibrate(30);
  }

  function resetProgress() {
    for (const key of [SAVE_KEY, 'camion-v35-save', 'camion-v34-save', 'camion-v33-save', 'camion-unlocked', 'camion-best-score', 'camion-descent-best', 'camion-cinematic-seen', MARINE_CINE_KEY, GDL_CINE_KEY, SPACE_CINE_KEY, 'camion-cinematic-calzada-seen', PARAFALLS_CINE_KEY]) {
      try { root.localStorage.removeItem(key); } catch (_) { /* sin almacenamiento */ }
    }
    for (let i = 0; i < 40; i++) { try { root.localStorage.removeItem('camion-boss-cinematic-v38-scene-' + i); } catch (_) { /* nada */ } }
    bossCinematicSeen.clear();
    G.save = NS.Game.defaultSave();
    if (NS.Progress) NS.Progress.ensure(G.save);
    applyEvolution(false);
    store.set(SAVE_KEY, JSON.stringify(G.save));
    ui.paintMenu(G, opt);
    refreshCineMenu();
    ui.toast('PROGRESO BORRADO', 2, 2);
  }

  function startRun(mission, tramo, skipIntro) {
    audio.ensure();
    if (mission === 'bossrush') { startBossRush(tramo | 0); return; }
    if (mission === 'calzada') { startChase(tramo | 0, skipIntro); return; }
    if (mission === 'motocross') { startCross(tramo | 0); return; }
    exitChase();
    exitCross();
    exitBossRush();
    const isSpecial = typeof mission === 'string' && NS.LEVELS && NS.LEVELS.SPECIAL_MISSIONS && NS.LEVELS.SPECIAL_MISSIONS[mission];
    if (!isSpecial) mission = mission | 0;
    tramo = tramo | 0;
    if (mission === 1 && opt.gdlRoute === 'epica') tramo = Math.max(0, Math.min(4, tramo));
    const practice = !!opt.freeSelect; // acceder a cualquier tramo no falsifica el progreso ni fuerza práctica
    const go = () => {
      if (!practice && mission === 0 && tramo === 0) store.set('camion-cinematic-seen', '1');
      input.releaseAll(); ui.clearOverlays();
      if(mission===2){bossCinematicSeen.delete('practice:2');bossCinematicSeen.delete('story:2');}
      G.evoSpeedrun = null;
      G.newRun({ mission, startTramo: tramo, difficulty: opt.difficulty, practice, gdlRoute: opt.gdlRoute });
      afterStart();
    };
    if (!skipIntro && mission === 0 && tramo === 0 && !cinematicSeen()) {
      if (NS.ToxiPlayer && NS.ToxiPlayer.play({ set: 'prologo', onDone: go })) return;
      ui.showCinematic(go);
    } else if (!skipIntro && mission === 1 && tramo === 0 && opt.cinematics && !guadalajaraCineSeen() && NS.ToxiPlayer) {
      const arrive = () => { if (!practice) store.set(GDL_CINE_KEY, '1'); refreshCineMenu(); go(); };
      // V58.8.30: la llegada al centro ya va con la ropa de calle con la que se juega Guadalajara.
      if (!NS.ToxiPlayer.play({ set: 'guadalajara', look: opt.ninaLook, finishLabel: '¡AL CENTRO!', onDone: arrive })) go();
    } else if (!skipIntro && mission === 2 && tramo === 0 && opt.cinematics && !marineCineSeen() && NS.ToxiPlayer) {
      // Terminarla o saltarla cuenta como vista (se repite desde el menú) y en ambos casos empieza la misión.
      const dive = () => { if (!practice) store.set(MARINE_CINE_KEY, '1'); refreshCineMenu(); go(); };
      if (!NS.ToxiPlayer.play({ set: 'marino', look: opt.ninaLook, finishLabel: '¡AL AGUA!', onDone: dive })) go();
    } else if (!skipIntro && mission === 3 && tramo === 0 && opt.cinematics && store.get(SPACE_CINE_KEY, '0') !== '1' && NS.ToxiPlayer) {
      const land = () => { if (!practice) store.set(SPACE_CINE_KEY, '1'); refreshCineMenu(); go(); };
      if (!NS.ToxiPlayer.play({ set: 'espacio', finishLabel: '¡A LA ESTACIÓN!', onDone: land })) go();
    } else if (!skipIntro && mission === 4 && tramo === 0 && opt.cinematics && !parafallsCineSeen()) {
      const enterParafalls = () => { if (!practice) store.set(PARAFALLS_CINE_KEY, '1'); refreshCineMenu(); go(); };
      if (!NS.ToxiPlayer || !NS.ToxiPlayer.play({ set: 'parafalls', finishLabel: '¡AL PARAFALLS!', onDone: enterParafalls })) go();
    } else go();
  }
  function playStory() {
    audio.ensure();
    if (NS.ToxiPlayer && NS.ToxiPlayer.play({ set: 'prologo', onDone: (fin) => { if (fin) startRun(0, 0, true); } })) return true;
    return false;
  }
  function playEpilogue() { audio.ensure(); return !!(NS.ToxiPlayer && NS.ToxiPlayer.play({ set: 'epilogo' })); }
  /* ---------- V60.2 · La película (V60.3: de corrido) ----------
     Todas las cinemáticas del juego en el orden de la historia, con las de los jefes (sin su «plan de batalla»), una
     tras otra y con una tarjeta de título negra entre cada una. 🎬 PELÍCULA la pasa completa, desde el principio. */
  const CINE = [
    { set: 'prologo', title: '¡SONÓ LA CAMPANA!', kicker: 'LA ESCUELA · PRÓLOGO', line: 'Sofía sale del salón con Luna y Morita. En la mochila lleva seis llaves que nadie debe ver.' },
    { boss: 'dog', title: 'EL PERRO FURIOSO', kicker: 'LA ESCUELA · JEFE', line: 'Un ladrido retumba en la azotea: alguien bloquea la escalera hacia abajo.' },
    { set: 'guadalajara', title: 'RUMBO A GUADALAJARA', kicker: 'GUADALAJARA · LLEGADA', line: 'En el camión, Sofía cambia el uniforme por su ropa de calle. Destino: el centro.' },
    { boss: 'kid', title: 'EL DUEÑO DEL PERRO', kicker: 'GUADALAJARA · JEFE', line: 'El perro se escapó, y su dueño, de 12 años, cree que Sofía lo asustó.' },
    { set: 'calzada', title: '¡POR FIN, LA RUTA 6!', kicker: 'LA CALZADA · LA MOTO', line: 'Junto al Parque Agua Azul espera una moto que Sofía conoce muy bien.' },
    { set: 'calzada_fin', title: 'EL VUELO', kicker: 'LA CALZADA · EL FINAL', line: 'Al final de la Calzada, el puente de la barranca… y el río abajo.' },
    { set: 'marino', title: '¿DÓNDE ESTOY?', kicker: 'EL SUBMARINO · LLEGADA', line: 'Sofía despierta en una isla y recuerda lo que Papito Estoker le contaba del mar.' },
    { boss: 'poseidon', title: 'POSEIDÓN, REY DEL MAR', kicker: 'EL SUBMARINO · JEFE', line: 'En el santuario del fondo, una figura enorme cierra el paso con su tridente.' },
    { set: 'espacio', title: 'RUMBO A LA LUNA', kicker: 'EL ESPACIO · LLEGADA', line: 'Una cápsula en el fondo del mar lleva a la estación sobre el cráter.' },
    { boss: 'drone', title: 'EL EMPERADOR MARCIANO', kicker: 'EL ESPACIO · JEFE', line: 'Frente al módulo de regreso a la Tierra, algo flota y cierra el paso.' },
    { set: 'parafalls', title: 'EL PORTAL DE PARAFALLS', kicker: 'CASCADAS DEL CIELO · LLEGADA', line: 'De vuelta en la Tierra, una luz entre las cascadas abre un portal.' },
    { set: 'epilogo', title: 'JUSTO A TIEMPO', kicker: 'ESCENA FINAL', line: 'A 500 metros del muro de Puente Grande, las seis llaves llegan a su destino.' }
  ];
  const cineChapters = () => CINE.map((c, i) => Object.assign({}, c, { n: i + 1 }));
  // V60.3: 🎬 PELÍCULA pasa la historia completa de corrido, sin lista ni candados (como ver una película).
  function openCine() { audio.ensure(); if (G.state !== 'menu') return; playMovie(0, true); }
  let movieRun = 0;
  /** all: todos los capítulos desde `from`; si no, solo el capítulo `from`. */
  function playMovie(from, all) {
    const list = cineChapters().filter((c, i) => (all ? i >= from : i === from));
    if (!list.length) return;
    audio.ensure();
    const run = ++movieRun;
    const bar = document.getElementById('cineBar');
    const finish = () => { if (run !== movieRun) return; movieRun++; if (bar) bar.hidden = true; document.body.classList.remove('cineMovie'); toMenu(); };
    let k = 0;
    const step = () => {
      if (run !== movieRun) return;
      if (k >= list.length) { finish(); return; }
      const c = list[k++], last = k >= list.length;
      ui.showCineCard(c, k, list.length, () => {
        if (run !== movieRun) return;
        if (bar) { bar.textContent = 'CAPÍTULO ' + String(c.n).padStart(2, '0') + ' · ' + c.title; bar.hidden = false; }
        // Terminar o saltar el capítulo sigue con el siguiente; para salir de la película está la tarjeta (✕ SALIR).
        const done = () => { if (bar) bar.hidden = true; step(); };
        const ok = c.set ? NS.ToxiPlayer && NS.ToxiPlayer.play({ set: c.set, look: opt.ninaLook, finishLabel: last ? 'FIN ■' : 'CONTINUAR ▶', onDone: done })
          : ui.showBossCinematic({ kind: c.boss }, done, { movie: true });
        if (!ok) done();
      }, finish);
    };
    step();
  }
  /* La Toxifamilia: entrega una mision SOLO al completar sus escenas.
     Mantiene intacta la seleccion normal del menu y no repite el intro de Sofía. */
  root.addEventListener('camion:toxifamilia:start-mission', (event) => {
    if (G.state !== 'menu') return;
    const detail = event && event.detail || {};
    const m = detail.mission, tramo = detail.tramo;
    if (Number.isInteger(m) && m >= 0 && m < ((NS.LEVELS && NS.LEVELS.MISSIONS && NS.LEVELS.MISSIONS.length) || 0) &&
        Number.isInteger(tramo) && tramo >= 0 && tramo < LEVEL_COUNT) {
      startRun(m, tramo, true);
    }
  });

  function afterStart() {
    seenFoeKinds.clear();
    ui.show(null);
    acc = 0;
    G.evo = evoCfg();
    if (NS.Evolution && G.evo.speedrun && !G.evoSpeedrun && G.world) {
      G.evoSpeedrun = NS.Evolution.createSpeedrun(G.missionId, G.save, G.world.scenes.length);
    }
    R.enterWorld(G.missionId);
    R.preload(R.entryArt(G)).catch(() => {});
    // V58.3: primero el tema (para que el mar arranque directo con su banda sonora) y luego la música.
    audio.setTramo(G.tramo, !!G.room, sceneTheme(G.tramo));
    if (opt.music) audio.start();
    handleEvents(G.drainEvents());
  }
  function toMenu() {
    // V60: volver de un panel del menú (guía, logros…) no corta la música; volver de una partida sí la cambia.
    const fromPlay = !!bossRush || !!chase || !!cross || G.state !== 'menu';
    if (fromPlay) audio.stop();
    input.releaseAll(); ui.clearOverlays();
    // V60: guarda los contadores de la partida (tiempo jugado, enemigos…); en práctica G.save no cambió.
    if (G.run && !G.run.practice) store.set(SAVE_KEY, JSON.stringify(G.save));
    exitChase();
    exitCross();
    exitBossRush();
    G.evoSpeedrun = null;
    if (G.world) { G.state = 'menu'; }
    ui.paintMenu(G, opt); ui.show('menu');
    if (!titleOn) menuMusic();
  }
  const sceneTheme = (i) => { const sc = G.world && G.world.scenes[i]; return sc ? (sc.bg === 'metro' ? 'metro' : sc.bg === 'barranca' ? 'huentitan' : sc.theme) : 'guadalajara'; };
  // V58.8.43 / V60.7 / V60.20: la pausa muestra la misión del tramo actual, La Calzada, Pista de Cross o Torneo de Jefes.
  function showPause() { ui.paintPause(bossRush || chase || cross ? null : G, bossRush || cross || chase); ui.show('pausePanel'); }
  function togglePause() {
    if (bossRush) {
      if (bossRush.state === 'paused') { bossRush.state = bossRush._resumeState || 'playing'; input.releaseAll(); ui.show(null); audio.resume(); }
      else if (bossRush.state === 'playing' || bossRush.state === 'intro' || bossRush.state === 'between') { bossRush._resumeState = bossRush.state; bossRush.state = 'paused'; input.releaseAll(); audio.pause(); showPause(); }
      return;
    }
    if (cross) {
      if (cross.state === 'paused') { cross.state = 'playing'; input.releaseAll(); ui.show(null); audio.resume(); }
      else if (cross.state === 'playing') { cross.state = 'paused'; input.releaseAll(); audio.pause(); showPause(); }
      return;
    }
    if (chase) {
      if (chase.state === 'paused') { chase.state = 'playing'; input.releaseAll(); ui.show(null); audio.resume(); }
      else if (chase.state === 'playing') { chase.state = 'paused'; input.releaseAll(); audio.pause(); showPause(); }
      return;
    }
    if (G.state === 'paused') { G.resume(); input.releaseAll(); ui.show(null); audio.resume(); }
    else if (G.state === 'playing' || G.state === 'transition') { G.pause(); input.releaseAll(); audio.pause(); showPause(); }
  }

  // Avisos de combate útiles, limitados para no llenar la pantalla en móviles.
  let combatHintT = -999;
  function combatHint(message, priority = 3) {
    const now = G.run ? G.run.t : (G.world ? G.world.t : 0);
    if (now - combatHintT < 1.7) return;
    combatHintT = now;
    ui.toast(message, priority, 1.6);
  }

  /* ---------- Eventos del juego → interfaz y audio ---------- */
  function handleEvents(list) {
    for (const e of list) {
      switch (e.type) {
        case 'message': ui.toast(e.text, e.priority); break;
        case 'chapter': {
          // V58.8.24: el cartel del tramo presenta su misión (por qué, objetivo, efecto y opcional).
          const CTS = NS.Contracts, c = e.contract;
          const ch = c && CTS ? { title: e.chapter.title, line: c.why, driver: CTS.briefText(c) + (c.bonus ? ' · ' + CTS.bonusText(c).replace(/^✓ /, '') : '') } : e.chapter;
          ui.chapter(e.index, ch, G.world.scenes.length, e.scene && e.scene.def && e.scene.def.isNew);
          if (G.evoSpeedrun && NS.Evolution && e.index > 0) NS.Evolution.recordSplit(G.evoSpeedrun, e.index);
        } audio.setTramo(e.index, false, sceneTheme(e.index)); if (G.run && G.run.t > 0.5) audio.sfx('chapter'); break;
        case 'sfx': audio.sfx(e.name); break;
        case 'bossWindup':
          e.foe.bossWindupStart = animT;
          audio.bossCue(e.foe.kind, 'windup', e.foe.scene);
          break;
        case 'bossHit':
          impact(HIT_STOP.boss);
          e.foe.bossHitStart = animT;
          G.shakeT = Math.max(G.shakeT || 0, 0.18);
          audio.bossCue(e.foe.kind, 'hit', e.foe.scene);
          break;
        case 'bossPhase':
          // El cambio de fase tiene un único disparo por jefe al 50 % de vida.
          if (e.foe) {
            audio.bossCue(e.foe.kind, 'windup', e.foe.scene);
            audio.sfx('bossPhase');
            ui.toast('¡SEGUNDA FASE! ' + (e.foe.bossName || 'EL JEFE') + ' SE ACELERA', 4, 3);
          }
          break;
        case 'bossBlock':
          combatHint('EL JEFE BLOQUEA DE FRENTE · ESQUIVA Y ATACA POR DETRÁS', 3);
          audio.sfx('alert'); break;
        case 'clank':
          combatHint('ARMADURA ACTIVA · ESPERA A QUE EL PERRO SE MAREE', 3);
          audio.sfx('alert'); break;
        case 'foeHit':
          audio.sfx('stomp');
          break;
        case 'hurt': audio.sfx(e.kind === 'fall' ? 'hard' : 'hurt'); if (G.run && G.run.lives === 1) audio.sfx('lowHealth'); ui.hurtFlash(); break;
        case 'shieldBreak': audio.sfx('hurt'); break;
        case 'dying': audio.stop(); audio.sfx('lose'); break;
        case 'gameover': ui.showGameOver(e, G); break;
        case 'victoryStart': audio.stop(); if (G.mission < 2) { audio.sfx('honk'); audio.sfx('motor'); } audio.sfx('win'); audio.sfx('luna'); audio.sfx('morita'); break;
        case 'victory': {
          if (G.evoSpeedrun && NS.Evolution) {
            const canSavePb = !(G.run && G.run.practice) && e.fullRun !== false;
            const sr = NS.Evolution.finishSpeedrun(G.evoSpeedrun, canSavePb ? G.save : null);
            if (canSavePb && sr.newPb) {
              store.set(SAVE_KEY, JSON.stringify(G.save));
              ui.toast('⏱️ ¡NUEVO RÉCORD SPEEDRUN: ' + NS.Evolution.fmtSpeedTime(sr.total) + '!', 4, 3.2);
            }
          }
          ui.showVictory(e); refreshCineMenu(); break;
        }
        case 'gem': audio.sfx('gem'); break;
        case 'power': audio.sfx('power'); break;
        case 'key': audio.sfx('key'); break;
        case 'item': audio.sfx('item'); ui.itemCard(e.item, e.first, e.count, e.total); break;
        case 'achievement': audio.sfx('key'); ui.achievement(e.a); break;   // V60
        case 'gateOpen': audio.sfx('gate'); break;
        case 'doorEnter': audio.sfx('door'); break;
        case 'secretFound': audio.sfx('item'); audio.vibrate && audio.vibrate([30, 40, 30]); break;   // V58.7
        case 'secretNear': audio.sfx('drip'); break;   // V58.7: un goteo apenas audible junto a la grieta
        case 'doorSwap': {
          if (interp) interp.reset();
          audio.setTramo(G.tramo, !!e.room, sceneTheme(G.tramo));
          if (e.room && !e.room.secret && !e.room.schoolArt && e.room.theme !== 'gruta') {
            const sub = ['assets/scenes/underwater/v59/canal_inundado_redisenio.webp', 'assets/scenes/underwater/v59/bosque_algas.webp', 'assets/scenes/underwater/v59/fosa_azul.webp'];
            const roomSrc = e.room.sceneTheme === 'submarino' ? sub[Math.abs(e.room.index | 0) % 3]
              : e.room.sceneTheme === 'espacial' ? 'assets/scenes/rooms/room_boveda_lunar.webp'
              : e.room.sceneBg === 'barranca' ? 'assets/cinematica/llegadas/gruta_cascada.webp'
              : e.room.sceneBg === 'metro' ? null
              : 'assets/scenes/rooms/room_boveda_tapatia.webp';
            if (roomSrc) R.preload([roomSrc], 1).catch(() => {});
          }
          break;
        }
        case 'checkpoint': audio.sfx('checkpoint'); audio.sfx(((e.cp?.scene ?? G.tramo) % 2) ? 'morita' : 'luna'); break;
        case 'companionWarning':
          audio.sfx(e.cat === 'morita' ? 'moritaAlert' : 'lunaAlert');
          ui.toast((e.cat === 'morita' ? 'MORITA' : 'LUNA') + ': ¡CUIDADO!', 2, 0.9);
          break;
        case 'companionAssist':
          audio.sfx(e.cat === 'morita' ? 'moritaAlert' : 'lunaAlert');
          ui.toast((e.cat === 'morita' ? 'MORITA' : 'LUNA') + ' distrajo al enemigo', 2, 1.1);
          break;
        case 'companionPurr': audio.sfx(e.cat === 'morita' ? 'moritaPurr' : 'lunaPurr'); break;
        case 'catCommand': audio.sfx('cats'); audio.sfx(e.cat === 'morita' ? 'moritaAlert' : 'lunaAlert'); audio.vibrate && audio.vibrate(25); break;
        case 'catScratch': audio.sfx('stomp'); audio.sfx('luna'); break;   // V58.2: el arañazo de Luna al caer sobre el enemigo
        case 'ropeGrab': audio.sfx('zip'); break;
        case 'ropeJump': case 'ropeDrop': audio.sfx('zipOff'); break;
        case 'crate': audio.sfx('stomp'); break;
        case 'enemyDiscovered':
          // V58.2: el otro gato maúlla al encontrar un enemigo (con su propio enfriamiento en audio.js).
          if (e.foe && !e.foe.dead && (e.foe.scene | 0) >= G.tramo) audio.sfx('otroGato');
          if (e.foe?.isBoss && e.foe.secret) {
            // V58.7: jefe de una zona secreta: aviso propio, sin la cinemática de los jefes de las dos primeras paradas.
            e.foe.bossIntroStart = animT;
            G.shakeT = Math.max(G.shakeT || 0, 0.1);
            audio.bossCue(e.foe.kind, 'intro', e.foe.scene);
            ui.toast('JEFE SECRETO: ' + e.foe.bossName, 4, 2.6);
          } else if (e.foe?.isBoss) {
            if ((e.foe.scene | 0) < G.tramo) break; // jefe de un tramo ya superado que asoma arriba: sin aviso
            e.foe.bossIntroStart = animT;
            const sceneIndex = e.foe.scene | 0;
            const introIndex = ui.bossCinematicIndex(e.foe.kind);
            const seenKey = 'camion-boss-cinematic-v38-scene-' + introIndex;
            const sessionKey = (G.run.practice ? 'practice:' : 'story:') + introIndex;
            const allowCine = sceneIndex < 2 || e.foe.kind === 'poseidon';
            const firstIntro = introIndex != null && opt.cinematics && allowCine &&
              !bossCinematicSeen.has(sessionKey) && (e.foe.kind==='poseidon'||store.get(seenKey, '0') !== '1');
            const showing = firstIntro && ui.showBossCinematic(e.foe, () => {
              if (!G.run.practice) store.set(seenKey, '1');
              input.releaseAll(); ui.show(null); G.resume(); audio.resume();
            });
            if (showing) {
              bossCinematicSeen.add(sessionKey);
              input.releaseAll(); G.shakeT = 0; G.pause(); audio.pause();
            } else {
              G.shakeT = Math.max(G.shakeT || 0, 0.1);
              ui.toast((G.world.scenes[e.foe.scene]?.def?.final ? 'JEFE FINAL: ' : 'JEFE: ') + e.foe.bossName, 4, 2.5);
            }
            audio.bossCue(e.foe.kind, 'intro', sceneIndex);
          } else if (e.foe && !seenFoeKinds.has(e.foe.kind)) {
            // V50: la primera vez que aparece cada tipo de enemigo se explica cómo vencerlo (antes, cada
            // enemigo nuevo mostraba "¡CUIDADO, ENEMIGO!" y sonaba como si hubieras tomado un cristal).
            seenFoeKinds.add(e.foe.kind);
            audio.sfx('alert');
            ui.toast(FOE_TIPS[e.foe.kind] || '¡CUIDADO, ENEMIGO!', 3, 3.2);
          }
          break;
        case 'foeKilled':
          impact(e.foe?.isBoss ? HIT_STOP.bossDown : HIT_STOP.foe);   // V60
          if (e.foe?.isBoss) {
            e.foe.bossDefeatStart = animT;
            G.shakeT = Math.max(G.shakeT || 0, 0.22);
            audio.bossCue(e.foe.kind, 'defeat', e.foe.scene);
            setTimeout(() => audio.sfx('otroGato'), 1450);
            ui.toast(ST.MESSAGES.bossDefeated + ': ' + e.foe.bossName, 4, 2.2);
          } else { audio.sfx('stomp'); audio.sfx('otroGato'); }
          break;
        case 'sign': ui.sign(e.sign.text); break;
        case 'contractMain': audio.sfx('item'); audio.vibrate && audio.vibrate([30, 40, 30]); break;
        case 'contractBonus': audio.sfx('key'); break;
        case 'contractFail': audio.stop(); audio.sfx('lose'); break;
        case 'windWarn': audio.sfx('alert'); break;
        case 'busSeen': {
          const goals = { submarino: 'LA ESCOTILLA ESTÁ CERCA', espacial: 'EL MÓDULO ESPERA EN LA BASE', parafalls: 'EL PORTAL ESTÁ EN LA REPISA CIRCULAR', huentitan: '¡LA CABINA DEL TELEFÉRICO TE ESPERA!', metro_l3: '¡EL TREN EXPRÉS L3 ESTÁ EN EL ANDÉN!' };
          ui.toast(goals[G.missionId] || ST.MESSAGES.busWaiting, 3, 3.2);
          if (G.mission < 2) audio.sfx('honk');
          break;
        }
        case 'rescued': if (interp) interp.reset(); ui.toast('VUELVES A LA ÚLTIMA PARADA', 2); break;
        case 'runStart': if (interp) interp.reset(); break;
        default: break;
      }
    }
  }

  // La toma de llegada se dibuja en el mismo Canvas que la partida. El ensayo de cámara
  // usa un estado de práctica independiente para que un replay nunca altere el guardado.
  let landing = null, lastMenuPaint = -Infinity;
  NS.Arrival = {
    show(mission) {
      if (!Number.isInteger(mission)) { landing = null; return; }
      const shot = NS.Game.createGame({});
      shot.newRun({ mission, practice: true, difficulty: opt.difficulty });
      shot.setView(root.innerWidth, root.innerHeight);
      const cp = shot.checkpoint, floor = cp.plat;
      const direction = cp.x - floor.x1 >= floor.x2 - cp.x ? 1 : -1;
      const origin = NS.util.clamp(cp.x - direction * 85, floor.x1 + 17, floor.x2 - 17);
      landing = { shot, origin, direction, elapsed: 0 };
      R.enterWorld(shot.missionId);
      R.preload(R.entryArt(shot)).catch(() => {});
      paintLanding(0);
    }
  };
  function paintLanding(dt) {
    const { shot, origin, direction } = landing, cp = shot.checkpoint, p = shot.P;
    const floor = cp.plat, t = landing.elapsed += dt;
    const reduced = root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const progress = reduced ? 1 : Math.min(1, t / 1.7);
    const ease = progress * progress * (3 - 2 * progress);
    p.x = origin + (cp.x - origin) * ease; p.y = floor.y - p.h / 2;
    p.face = direction; p.vx = reduced ? 0 : (cp.x - origin) * 6 * progress * (1 - progress) / 1.7;
    p.state = Math.abs(p.vx) > 4 ? 'run' : 'idle'; p.animT = p.stateT = reduced ? 0 : t;
    for (const [name, side] of [['luna', -1], ['morita', 1]]) {
      const cat = shot.companions.agents[name];
      cat.x = NS.util.clamp(p.x + side * 44, floor.x1 + 9, floor.x2 - 9);
      cat.y = floor.y; cat.moving = p.state === 'run'; cat.face = direction;
    }
    const v = shot.view, b = shot.world.bounds;
    shot.cam.x = v.w >= b.x2 - b.x1 ? (b.x1 + b.x2 - v.w) / 2 :
      NS.util.clamp(cp.x - v.w / 2, b.x1, b.x2 - v.w);
    // En retrato se acerca el plano a la superficie para que el mural ocupe la toma.
    const footRatio = v.pxW < v.pxH && !shot.world.shore ? .51 : .64;
    shot.cam.y = cp.y - v.h * footRatio;
    shot.world.t = reduced ? 0 : t;
    R.draw(shot, shot.world.t);
  }

  /* ---------- Bucle ---------- */
  let acc = 0, last = performance.now(), animT = 0, errors = 0, hudT = 0, qAcc = 0, qN = 0, quality = 1;
  // V60 · Interpolación del dibujo (js/core/interp.js). Estados en los que cada paso avanza el reloj del mundo.
  const interp = NS.Interp ? NS.Interp.createInterp() : null;
  // V60 · Pausa de impacto: al vencer a un enemigo o golpear a un jefe el mundo se congela unas centésimas (el golpe
  // «pesa»). Solo frena el reloj del bucle: la simulación da los mismos pasos, nada más un poco después.
  let hitStop = 0;
  const HIT_STOP = { foe: 0.045, boss: 0.08, bossDown: 0.16 };
  const impact = (s) => { if (opt.shake !== 'no' && !MANUAL) hitStop = Math.max(hitStop, s); };
  const LIVE_STATES = new Set(['playing', 'transition', 'dying', 'victory']);
  function frame(now) {
    const frameElapsed = Math.max(0, (now - last) / 1000);
    const real = Math.min(0.1, frameElapsed);
    last = now;
    try {
      input.poll(now);   // V59.1.0: el mando se lee cada cuadro (también en pausa, en los menús y en las cinemáticas)
      if (NS.ToxiPlayer && NS.ToxiPlayer.active) {
        acc = 0; qAcc = 0; qN = 0;
        if (audio.engine) audio.engine(false);
        if (landing) paintLanding(real);
        root.requestAnimationFrame(frame);
        return;
      }
      if (input.consumePause()) togglePause();
      if (input.consumeRestart && input.consumeRestart()) {
        if (bossRush && bossRush.state === 'playing') { retryBossRush(); ui.toast('⚔️ TORNEO REINICIADO', 2, 1.3); }
        else if (!chase && !cross && G.evoSpeedrun && G.state === 'playing') { startRun(G.mission, 0, true); ui.toast('⏱️ SPEEDRUN REINICIADO', 2, 1.3); }
      }
      if (bossRush) {
        if (!MANUAL) {
          const turboMul = evoCfg().turbo ? 1.35 : 1;
          acc += real * turboMul;
          const steps = Math.min(MAX_STEPS, Math.floor(acc / DT));
          for (let i = 0; i < steps; i++) {
            if (bossRush.state === 'playing' && !bossRush.practice && NS.Progress) NS.Progress.add(G.save, 'time', DT);
            bossRush.step(DT, input.snapshot()); acc -= DT;
          }
          if (steps === MAX_STEPS) acc = 0;
        }
        animT += real;
        handleBossRushEvents(bossRush.drainEvents());
        if (bossRush && bossRush.P) {
          const sb = document.querySelector('#touch .ctl.super');
          if (sb) {
            const frac = Math.max(0, Math.min(1, (bossRush.P.superMeter || 0) / 100));
            sb.style.setProperty('--super', frac.toFixed(2));
            sb.classList.toggle('ready', frac >= 1);
          }
          const cbBtn = document.querySelector('#touch .ctl.cats');
          if (cbBtn && bossRush.cats) {
            const cdFrac = Math.max(0, Math.min(1, (bossRush.cats.cd || 0) / Math.max(1, bossRush.cats.maxCD || 5.5)));
            cbBtn.style.setProperty('--cd', cdFrac.toFixed(2));
            cbBtn.classList.toggle('ready', cdFrac <= 0.001);
          }
        }
        ui.tick(real);
        tickFps(real);
        if (bossRush) BRR.draw(bossRush, animT, evoCfg());
        if (!MANUAL && bossRush && bossRush.state === 'playing') adaptQuality(frameElapsed, now);
        root.requestAnimationFrame(frame);
        return;
      }
      if (cross) {
        if (!MANUAL) {
          const turboMul = cross.state === 'playing' && evoCfg().turbo ? 1.35 : 1;
          acc += real * turboMul;
          const steps = Math.min(MAX_STEPS, Math.floor(acc / DT));
          for (let i = 0; i < steps; i++) {
            if (interp && i === steps - 1) interp.captureCross(cross);
            if (cross.state === 'playing' && !cross.practice && NS.Progress) NS.Progress.add(G.save, 'time', DT);
            cross.step(DT, input.snapshot()); acc -= DT;
          }
          if (steps === MAX_STEPS) acc = 0;
        }
        animT += real;
        handleCrossEvents(cross.drainEvents());
        if (cross && audio.engine) {
          const P = cross.P, live = cross.state === 'playing' && P && P.crashT <= 0;
          audio.engine(live, P ? Math.min(1.2, P.vx / NS.Motocross.TUNE.vMax + (P.grounded ? 0 : 0.12)) : 0, !!(P && P.boostT > 0));
        }
        ui.tick(real);
        tickFps(real);
        const lerpOn = !!(interp && !MANUAL && cross && interp.applyCross(cross, acc / DT));
        try { MXR.draw(cross, animT, evoCfg()); } finally { if (lerpOn) interp.restore(); }
        if (!MANUAL && cross.state === 'playing') adaptQuality(frameElapsed, now);
        root.requestAnimationFrame(frame);
        return;
      }
      if (chase) {
        if (!MANUAL) {
          const turboMul = chase.state === 'playing' && evoCfg().turbo ? 1.35 : 1;
          acc += real * turboMul;
          // V60: antes del último paso del cuadro se guarda dónde estaba cada cosa, para dibujar en el punto intermedio.
          const steps = Math.min(MAX_STEPS, Math.floor(acc / DT));
          for (let i = 0; i < steps; i++) {
            if (interp && i === steps - 1) interp.captureChase(chase);
            // V60: tiempo jugado (fuera de práctica) mientras se maneja.
            if (chase.state === 'playing' && !chase.practice && NS.Progress) NS.Progress.add(G.save, 'time', DT);
            chase.step(DT, input.snapshot()); acc -= DT;
          }
          if (steps === MAX_STEPS) acc = 0;
        }
        animT += real;
        handleChaseEvents(chase.drainEvents());
        // V58.8.30: motor de la moto, con el tono de la velocidad (en el salto final suena hasta el chapuzón).
        if (chase && audio.engine) {
          const P = chase.P, live = chase.state === 'playing' || (chase.state === 'finale' && !(chase.finale && chase.finale.splash));
          audio.engine(live, P ? P.v / NS.Chase.TUNE.vMax : 0, !!(P && P.boostT > 0));
        }
        ui.tick(real);
        tickFps(real);
        const lerpOn = !!(interp && !MANUAL && chase && interp.applyChase(chase, acc / DT));
        try { CR.draw(chase, animT, evoCfg()); } finally { if (lerpOn) interp.restore(); }
        // V58.8.30: la Calzada también adapta la resolución y recorta sus efectos en equipos lentos (antes salía antes
        // de llegar al ajuste de abajo y nunca se adaptaba).
        if (!MANUAL && chase.state === 'playing') adaptQuality(frameElapsed, now);
        root.requestAnimationFrame(frame);
        return;
      }
      if (!MANUAL) {
        const turboMul = G.state === 'playing' && evoCfg().turbo ? 1.35 : 1;
        if (hitStop > 0 && G.state === 'playing') hitStop = Math.max(0, hitStop - real);
        else { hitStop = 0; acc += real * turboMul; }
        const steps = Math.min(MAX_STEPS, Math.floor(acc / DT));
        for (let i = 0; i < steps; i++) {
          if (interp && i === steps - 1) interp.captureGame(G);
          G.step(DT, input.snapshot());
          if (G.evoSpeedrun && !G.evoSpeedrun.finished && G.state === 'playing') {
            G.evoSpeedrun.t += DT;
            if (G.evoSpeedrun.lastSplitT > 0) G.evoSpeedrun.lastSplitT = Math.max(0, G.evoSpeedrun.lastSplitT - DT);
          }
          acc -= DT;
        }
        if (steps === MAX_STEPS) acc = 0;
      }
      animT = G.world ? G.world.t : animT + real;
      handleEvents(G.drainEvents());
      if (G.state === 'playing' && G.run) {
        const c = G.run.combo | 0;
        const tier = c >= 12 ? 4 : c >= 8 ? 3 : c >= 5 ? 2 : c >= 3 ? 1 : 0;
        if (tier > (frame._comboTier | 0)) audio.sfx('comboUp');
        frame._comboTier = tier;
      } else frame._comboTier = 0;
      if (audio.setFever) {
        const P = G.state === 'playing' ? G.P : null;
        audio.setFever(!!(P && (P.recreo || P.fiestaTapatia || P.mareaPoseidon || P.supernova || P.hyperBlox || P.espirituBarranca || P.trenExpres)));
      }
      ui.tick(real);
      tickFps(real);
      hudT -= real;
      if (hudT <= 0) { ui.hud(G); hudT = 0.1; }
      if (G.state !== 'menu' || (!titleOn && now - lastMenuPaint >= 1200)) {
        // V60: posiciones y reloj de animación en el punto intermedio entre los dos últimos pasos (ver js/core/interp.js).
        // El reloj solo se corre hacia atrás si la simulación avanzó (en pausa o en un panel se dibuja tal cual).
        const a = Math.min(1, acc / DT), live = LIVE_STATES.has(G.state);
        const lerpOn = !!(interp && !MANUAL && live && interp.applyGame(G, a));
        try { R.draw(G, lerpOn ? animT - (1 - a) * DT : animT); } finally { if (lerpOn) interp.restore(); }
        lastMenuPaint = now;
      }
    } catch (err) {
      errors++;
      console.error(err);
      if (errors < 4) ui.toast('Error del juego: ' + (err && err.message ? err.message : err), 9, 5);
    }
    if (!MANUAL && G.state === 'playing') adaptQuality(frameElapsed, now);
    root.requestAnimationFrame(frame);
  }
  /* Resolución adaptativa: si el promedio de fotograma pasa de ~21 ms (menos de ~47 fps) baja la calidad.
     V58.8.30: antes solo subía con cuadros de menos de 14,5 ms, imposible en una pantalla de 60 Hz (el navegador entrega
     un cuadro cada 16,7 ms): tras cualquier tirón pasajero el juego se quedaba con menos resolución toda la sesión. Ahora
     sube un 5 % tras tres tramos seguidos a 60 fps (< 17,5 ms) y espera 8 s después de cada bajada (sin oscilar). */
  let qGood = 0, qHoldUntil = 0;
  function adaptQuality(frameElapsed, now) {
    qAcc += Math.min(.25, frameElapsed); qN++;
    if (qN < 36) return;
    const avg = qAcc / qN;
    qAcc = 0; qN = 0;
    if (avg > 0.021) {
      qGood = 0; qHoldUntil = now + 8000;
      if (quality > 0.55) { quality = Math.max(0.55, quality - 0.10); R.setQuality(quality); }   // V51: piso 55 %
    } else if (avg < 0.0175) {
      if (++qGood >= 3 && quality < 1 && now >= qHoldUntil) { quality = Math.min(1, quality + 0.05); R.setQuality(quality); qGood = 0; }
    } else qGood = 0;
    if (CR && CR.setOptions) CR.setOptions({ fx: quality });
    if (MXR && MXR.setOptions) MXR.setOptions({ fx: quality });
  }

  function resize() { R.resize(); G.setView(root.innerWidth, root.innerHeight); if (landing) landing.shot.setView(root.innerWidth, root.innerHeight); }
  let fpsT = 0, fpsN = 0;
  function tickFps(real) {
    if (!opt.fps) return;
    fpsT += real; fpsN++;
    if (fpsT >= 0.5) { const el = document.getElementById('fpsMeter'); if (el) el.textContent = Math.round(fpsN / fpsT) + ' FPS · ' + Math.round(G.view.zoom * 100) + '%'; fpsT = 0; fpsN = 0; }
  }
  root.addEventListener('resize', resize);
  root.addEventListener('orientationchange', () => setTimeout(resize, 120));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      input.releaseAll();
      if (bossRush && (bossRush.state === 'playing' || bossRush.state === 'intro' || bossRush.state === 'between')) { bossRush._resumeState = bossRush.state; bossRush.state = 'paused'; showPause(); }
      else if (cross && cross.state === 'playing') { cross.state = 'paused'; showPause(); }
      else if (chase && chase.state === 'playing') { chase.state = 'paused'; showPause(); }
      else if (!bossRush && !chase && !cross && (G.state === 'playing' || G.state === 'transition')) { G.pause(); showPause(); }
      audio.suspend();
    } else { last = performance.now(); acc = 0; qAcc = 0; qN = 0; }
  });

  /* ---------- Carga ---------- */
  async function boot() {
    ui.setLoading('CARGANDO ESCENARIOS…', false);
    applyOptions();
    applyEvolution(false);
    // Fondo del menú: la azotea del tramo 1, congelada.
    G.newRun({ mission: 0, practice: true, startTramo: 0, difficulty: opt.difficulty });
    G.state = 'menu'; G.drainEvents();
    // V60: una partida de antes reconoce de una vez los logros que ya había cumplido (un solo aviso en el menú).
    const already = NS.Progress ? NS.Progress.check(G.save) : [];
    if (already.length) { store.set(SAVE_KEY, JSON.stringify(G.save)); ui.menuNotice('🏆 ' + (already.length === 1 ? '1 LOGRO DESBLOQUEADO' : already.length + ' LOGROS DESBLOQUEADOS') + ' CON TU PROGRESO'); }
    ui.paintMenu(G, opt);
    titleOn = SHOW_TITLE;
    ui.show(titleOn ? 'title' : 'menu');
    refreshCineMenu();
    root.requestAnimationFrame(frame);
    R.enterWorld(G.missionId);
    const essential = R.entryArt(G);
    // Cuatro recursos críticos se solicitan en paralelo; las listas generales conservan el límite de 3.
    let timer;
    const loading = R.preload(essential, 4, (loaded, total) => ui.titleProgress(loaded / Math.max(1, total)));
    const res = await Promise.race([loading, new Promise((r) => { timer = setTimeout(() => r(null), titleOn ? 6000 : 1500); })]);
    clearTimeout(timer);
    ui.titleProgress(1);
    ui.setLoading('JUGAR HISTORIA', true);
    ui.titleReady();
    if (QA && params.has('bossround')) {
      titleOn = false;
      if (params.get('mirror') === '1') setEvolution('mirror', true);
      startBossRush(Number(params.get('bossround')) || 0);
      if (params.get('super') === '1' && bossRush && bossRush.P) bossRush.P.superMeter = 100;
    } else if (QA && params.has('mission')) {
      titleOn = false;
      const mRaw = params.get('mission');
      const mArg = (mRaw === 'calzada' || mRaw === 'motocross' || mRaw === 'huentitan' || mRaw === 'metro_l3' || mRaw === 'bossrush') ? mRaw : (Number(mRaw) || 0);
      const tIdx = Number(params.get('tramo')) || 0;
      opt.freeSelect = true;
      startRun(mArg, tIdx, true);
      if (params.get('finale') === '1' && G.world && G.world.bus) {
        ui.clearOverlays();
        const fx = G.world.bus.doorX1 - 80, fy = G.world.bounds.streetY;
        Object.assign(G.P, NS.Physics.createPlayer(fx, fy), { ground: G.world.street, invuln: 10, region: 'main' });
        G.tramo = Math.max(0, G.world.scenes.length - 1);
        G.room = null; G.region = 'main';
        G.updateCamera(0, true);
      } else if (params.get('secret') === 'aula' && G.world) {
        ui.clearOverlays();
        const sr = G.world.rooms.find((r) => r.secret === 'aula_escolar');
        if (sr && sr.entry && sr.entry.to) {
          const floor = G.world.platforms.find((p) => p.region === sr.id && Math.abs(p.y - sr.y2) < 1) || null;
          G.room = sr; G.region = sr.id;
          Object.assign(G.P, NS.Physics.createPlayer(sr.entry.to.x, floor ? floor.y : sr.entry.to.y), { ground: floor, invuln: 10, region: sr.id });
          G.updateCamera(0, true);
        }
      } else if (params.get('room') === '1' && G.world) {
        ui.clearOverlays();
        const rm = G.world.rooms.find((r) => !r.secret && r.scene === tIdx);
        if (rm && rm.entry && rm.entry.to) {
          const sub = ['assets/scenes/underwater/v59/canal_inundado_redisenio.webp', 'assets/scenes/underwater/v59/bosque_algas.webp', 'assets/scenes/underwater/v59/fosa_azul.webp'];
          const roomSrc = rm.sceneTheme === 'submarino' ? sub[Math.abs(rm.index | 0) % 3]
            : rm.sceneTheme === 'espacial' ? 'assets/scenes/rooms/room_boveda_lunar.webp'
            : rm.sceneBg === 'barranca' ? 'assets/cinematica/llegadas/gruta_cascada.webp'
            : rm.sceneBg === 'metro' ? null
            : 'assets/scenes/rooms/room_boveda_tapatia.webp';
          if (roomSrc) await R.preload([roomSrc], 1).catch(() => {});
          const pl = G.world.platforms.find((p) => p.region === rm.id && rm.entry.to.x >= p.x1 && rm.entry.to.x <= p.x2 && Math.abs(p.y - rm.entry.to.y) < 12) || null;
          G.room = rm; G.region = rm.id;
          Object.assign(G.P, NS.Physics.createPlayer(rm.entry.to.x, pl ? pl.y : rm.entry.to.y), { ground: pl, invuln: 10, region: rm.id });
          G.updateCamera(0, true);
        }
      }
    }
    prepareOffline();
    if (!res) ui.toast('Algunos gráficos terminarán de cargar durante la partida.', 2, 3);
    else if (res.some((ok) => !ok)) ui.toast('No se pudo cargar todo el arte: extrae el ZIP completo con la carpeta assets.', 5, 6);
  }

  root.addEventListener('error', (e) => { if (errors++ < 4) ui.toast('Error: ' + (e.message || 'desconocido'), 9, 5); });
  function prepareOffline() {
    if (!('serviceWorker' in navigator) || !/^https?:/.test(location.protocol) || QA) return;
    const install = () => navigator.serviceWorker.register('sw.js').catch(() => {});
    if (root.requestIdleCallback) root.requestIdleCallback(install, { timeout: 2000 });
    else root.setTimeout(install, 450);
  }

  if (QA) {
    root.CAMION_QA = {
      G, input, R, ui, opt, audio,
      step(n, inp) { for (let i = 0; i < n; i++) G.step(DT, Object.assign({ left: false, right: false, jumpPressed: false, jumpHeld: false, dashPressed: false, downPressed: false, upHeld: false, downHeld: false }, typeof inp === 'function' ? inp(i) : inp || {})); handleEvents(G.drainEvents()); ui.hud(G); },
      draw() { R.draw(G, G.world ? G.world.t : 0); },
      start: startRun, menu: toMenu, togglePause,
      get chase() { return chase; },
      chaseStep(n, inp) { for (let i = 0; i < n; i++) chase.step(DT, Object.assign({}, typeof inp === 'function' ? inp(i) : inp || {})); handleChaseEvents(chase.drainEvents()); },
      chaseDraw(t) { CR.draw(chase, t == null ? chase.t : t, evoCfg()); },
      get cross() { return cross; },
      crossStep(n, inp) { for (let i = 0; i < n; i++) cross.step(DT, Object.assign({}, typeof inp === 'function' ? inp(i) : inp || {})); handleCrossEvents(cross.drainEvents()); },
      crossDraw(t) { MXR.draw(cross, t == null ? cross.t : t, evoCfg()); },
      get bossRush() { return bossRush; },
      startBossRush,
      bossRushStep(n, inp) { for (let i = 0; i < n; i++) bossRush.step(DT, Object.assign({}, typeof inp === 'function' ? inp(i) : inp || {})); handleBossRushEvents(bossRush.drainEvents()); },
      bossRushDraw(t) { BRR.draw(bossRush, t == null ? bossRush.t : t, evoCfg()); },
      setEvolution,
      resetEvolution,
      showEvolution: () => ui.showEvolution()
    };
  }
  boot().catch((err) => { console.error(err); ui.setLoading('RECARGAR E INTENTAR', true); ui.toast('Error al iniciar: ' + (err.message || err), 9, 8); });
})(typeof globalThis !== 'undefined' ? globalThis : window);
