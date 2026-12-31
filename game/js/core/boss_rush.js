/* ¡Se me fue el camión! — V60.20.0 · TORNEO DE JEFES (BOSS RUSH ARENA · 6 RONDAS).
   Modo arcade completamente nuevo y distinto: arena de combate de varios niveles con 6 jefes consecutivos,
   cada uno con su escenario temático, ataques telegrafiados, fase 2, asistencia de Luna y Morita,
   medidor de estilo en vivo y ¡ONDA ESTELAR (SUPER PODER)! al cargar 100 %.
   Lógica pura sin DOM (determinista, 60 Hz, 100 % verificable con node --test). */
(function (root) {
  'use strict';
  const NS = root.CAMION = root.CAMION || {};

  const ARENA = { w: 960, h: 540, floorY: 458, leftX: 52, rightX: 908 };

  const ROUNDS = [
    {
      id: 'dog', name: 'PERRO FURIOSO', title: 'RONDA 1 · AZOTEA AL ATARDECER',
      subtitle: 'Salta su embestida y patéalo cuando quede mareado.',
      theme: 'rooftop', hp: 10, gravity: 1.0, speed: 300, color: '#f97316', accent: '#fde047',
      w: 62, h: 50, sprite: 'dog',
      plats: [
        { x1: 145, x2: 315, y: 342, bounce: false },
        { x1: 645, x2: 815, y: 342, bounce: false },
        { x1: 395, x2: 565, y: 245, bounce: true }
      ]
    },
    {
      id: 'maestro', name: 'EL MAESTRO ENOJÓN', title: 'RONDA 2 · PATIO ESCOLAR',
      subtitle: 'Esquiva la regla gigante y los borradores voladores.',
      theme: 'school', hp: 12, gravity: 1.0, speed: 270, color: '#ef4444', accent: '#fbbf24',
      w: 58, h: 74, sprite: 'maestro',
      plats: [
        { x1: 120, x2: 290, y: 332, bounce: false },
        { x1: 400, x2: 560, y: 266, bounce: false },
        { x1: 670, x2: 840, y: 332, bounce: false }
      ]
    },
    {
      id: 'kid', name: 'DUEÑO DEL PERRO', title: 'RONDA 3 · CENTRO TAPATÍO',
      subtitle: 'Ráfagas de piedras y saltos con caída en onda.',
      theme: 'guadalajara', hp: 13, gravity: 1.0, speed: 325, color: '#e11d48', accent: '#c084fc',
      w: 54, h: 68, sprite: 'kid',
      plats: [
        { x1: 165, x2: 335, y: 346, bounce: true },
        { x1: 625, x2: 795, y: 346, bounce: true },
        { x1: 380, x2: 580, y: 228, bounce: false }
      ]
    },
    {
      id: 'poseidon', name: 'POSEIDÓN · REY DEL MAR', title: 'RONDA 4 · SANTUARIO ABISAL',
      subtitle: 'Lanza olas de tridente y géiseres desde el fondo marino.',
      theme: 'abyss', hp: 16, gravity: 0.76, speed: 285, color: '#0ea5e9', accent: '#38bdf8',
      w: 76, h: 90, sprite: 'poseidon',
      plats: [
        { x1: 115, x2: 275, y: 340, bounce: false },
        { x1: 390, x2: 570, y: 278, bounce: true },
        { x1: 685, x2: 845, y: 340, bounce: false }
      ]
    },
    {
      id: 'emperador', name: 'EMPERADOR MARCIANO', title: 'RONDA 5 · CRÁTER LUNAR',
      subtitle: 'Gravedad lunar, teletransporte y abanico de orbes plasma.',
      theme: 'moon', hp: 17, gravity: 0.62, speed: 260, color: '#a855f7', accent: '#f0abfc',
      w: 70, h: 86, sprite: 'emperador',
      plats: [
        { x1: 140, x2: 300, y: 328, bounce: false },
        { x1: 660, x2: 820, y: 328, bounce: false },
        { x1: 385, x2: 575, y: 215, bounce: false }
      ]
    },
    {
      id: 'toxica', name: 'DOÑA TÓXICA · MOTO TURBO', title: 'RONDA FINAL · PUENTE GRANDE',
      subtitle: '¡La jefa suprema! Esquiva sus pasadas turbo y chanclas búmeran.',
      theme: 'storm', hp: 20, gravity: 0.96, speed: 380, color: '#f43f5e', accent: '#ffe566',
      w: 88, h: 74, sprite: 'toxica',
      plats: [
        { x1: 120, x2: 295, y: 336, bounce: true },
        { x1: 665, x2: 840, y: 336, bounce: true },
        { x1: 375, x2: 585, y: 222, bounce: false }
      ]
    }
  ];

  const TUNE = {
    moveSpeed: 335,
    accel: 2600,
    gravity: 1380,
    jumpVy: -595,
    doubleJumpVy: -535,
    dashSpeed: 760,
    dashDur: 0.17,
    dashCD: 0.52,
    kickDur: 0.22,
    kickCD: 0.30,
    catsCD: 5.5,
    superMax: 100
  };

  const RANKS = ['C', 'B', 'A', 'S', 'S+'];

  function computeRank(S) {
    const timeBonus = S.t <= 125 ? 30 : S.t <= 170 ? 22 : S.t <= 220 ? 14 : 6;
    const hitScore = Math.max(0, 38 - S.hits * 6);
    const styleBonus = S.style ? Math.min(24, S.style.peakTier * 4) : 0;
    const hpBonus = Math.round((S.P.lives / Math.max(1, S.P.maxLives)) * 12);
    const total = timeBonus + hitScore + styleBonus + hpBonus;
    const rank = total >= 92 && S.hits <= 1 ? 'S+' : total >= 78 ? 'S' : total >= 60 ? 'A' : total >= 42 ? 'B' : 'C';
    return { rank, points: total };
  }

  function applySave(save, result) {
    if (!save || !result) return { improved: false, gemsEarned: 0 };
    if (NS.Evolution) NS.Evolution.ensureSave(save);
    const br = save.bossRush || (save.bossRush = { wins: 0, bestRound: 0, bestTime: 0, bestScore: 0, bestRank: '' });
    let improved = false;
    if (result.roundsCleared > (br.bestRound | 0)) { br.bestRound = result.roundsCleared; improved = true; }
    if (result.score > (br.bestScore | 0)) { br.bestScore = result.score; improved = true; }
    if (result.won) {
      br.wins = (br.wins | 0) + 1;
      if (!br.bestTime || result.time < br.bestTime) { br.bestTime = Number(result.time.toFixed(2)); improved = true; }
      if (!br.bestRank || RANKS.indexOf(result.rank) > RANKS.indexOf(br.bestRank)) { br.bestRank = result.rank; improved = true; }
    }
    const gemsEarned = result.roundsCleared * 25 + (result.won ? 120 : 0) + (result.rank === 'S+' ? 80 : result.rank === 'S' ? 45 : 0);
    if (NS.Upgrades && gemsEarned > 0) NS.Upgrades.deposit(save, gemsEarned);
    return { improved, gemsEarned };
  }

  function createBossRush(opts = {}) {
    const EV = NS.Evolution;
    const up = opts.upgrades || {};
    const diffMul = opts.difficulty === 'facil' ? 0.8 : opts.difficulty === 'dificil' ? 1.22 : 1.0;
    const baseLives = (opts.difficulty === 'facil' ? 6 : opts.difficulty === 'dificil' ? 4 : 5) + (up.lives | 0);
    const catsMaxCD = up.catsCooldown ? up.catsCooldown(TUNE.catsCD) : TUNE.catsCD;

    let rngState = (opts.seed | 0) || 20260;
    const rand = () => {
      rngState = (rngState * 1664525 + 1013904223) >>> 0;
      return rngState / 4294967296;
    };

    const S = {
      mode: 'bossRush',
      state: 'playing', // 'intro' | 'playing' | 'between' | 'paused' | 'won' | 'gameover'
      practice: !!opts.practice,
      difficulty: opts.difficulty || 'normal',
      roundIndex: 0,
      roundsCleared: 0,
      t: 0,
      phaseT: 0,
      score: 0,
      combo: 0,
      comboT: 0,
      hits: 0,
      supersUsed: 0,
      parries: 0,
      shakeT: 0,
      flashT: 0,
      flashCol: '#ffffff',
      slowT: 0,
      banner: { text: '', sub: '', t: 0, col: '#fde047' },
      style: EV ? EV.createStyleMeter() : null,
      P: null,
      boss: null,
      projectiles: [],
      pickups: [],
      particles: [],
      popups: [],
      cats: { cd: 0, maxCD: catsMaxCD, activeT: 0, lunaX: 160, lunaY: ARENA.floorY, moritaX: 120, moritaY: ARENA.floorY, strikeT: 0 },
      events: [],
      ROUNDS,
      ARENA
    };

    const emit = (type, data) => S.events.push(Object.assign({ type }, data || {}));
    const spawnPopup = (x, y, text, col = '#ffe566', big = false) => {
      if (S.popups.length >= 16) S.popups.shift();
      S.popups.push({ x, y, text, col, big, age: 0, dur: big ? 1.1 : 0.8 });
    };
    const burst = (x, y, col, n = 10, spd = 220) => {
      for (let i = 0; i < n; i++) {
        if (S.particles.length >= 90) S.particles.shift();
        const a = rand() * Math.PI * 2, v = spd * (0.35 + rand() * 0.75);
        S.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, r: 2.5 + rand() * 3.5, col, life: 0.35 + rand() * 0.35, maxLife: 0.7 });
      }
    };

    function spawnRound(idx) {
      const def = ROUNDS[idx];
      S.roundIndex = idx;
      S.projectiles.length = 0;
      S.pickups.length = 0;
      const maxHp = Math.max(6, Math.round(def.hp * diffMul));
      S.boss = {
        id: def.id,
        name: def.name,
        def,
        x: ARENA.w - 190,
        y: def.id === 'emperador' || def.id === 'poseidon' ? 255 : ARENA.floorY - def.h / 2,
        vx: 0,
        vy: 0,
        w: def.w,
        h: def.h,
        face: -1,
        hp: maxHp,
        maxHp,
        trailHp: maxHp,
        enraged: false,
        state: 'idle', // 'idle' | 'windup' | 'attack' | 'recover' | 'dizzy' | 'dead'
        stateT: 0.85,
        atkKind: 'charge',
        atkCount: 0,
        flashT: 0,
        targetX: 240,
        targetY: ARENA.floorY - 30
      };
      S.state = 'intro';
      S.phaseT = 1.35;
      S.banner = { text: def.title, sub: 'VS  ' + def.name + '  ·  ' + def.subtitle, t: 1.65, col: def.accent };
      emit('sfx', { name: 'roundStart' });
      emit('roundStart', { round: idx, boss: def });
    }

    function newRun(startRound = 0) {
      S.t = 0;
      S.score = 0;
      S.combo = 0;
      S.comboT = 0;
      S.hits = 0;
      S.supersUsed = 0;
      S.parries = 0;
      S.roundsCleared = 0;
      S.shakeT = 0;
      S.flashT = 0;
      S.slowT = 0;
      S.particles.length = 0;
      S.popups.length = 0;
      S.style = EV ? EV.createStyleMeter() : null;
      S.P = {
        x: 190,
        y: ARENA.floorY - 25,
        vx: 0,
        vy: 0,
        w: 32,
        h: 50,
        face: 1,
        ground: true,
        jumpsLeft: 2,
        dashT: 0,
        dashCD: 0,
        kickT: 0,
        kickCD: 0,
        kickHit: false,
        invuln: 0.6,
        shield: !!up.shield,
        lives: baseLives,
        maxLives: baseLives,
        superMeter: 35,
        superWaveT: 0,
        animT: 0,
        state: 'idle',
        afterimages: []
      };
      S.cats.cd = 0;
      S.cats.strikeT = 0;
      S.cats.lunaX = S.P.x - 36;
      S.cats.lunaY = ARENA.floorY;
      S.cats.moritaX = S.P.x - 66;
      S.cats.moritaY = ARENA.floorY;
      spawnRound(Math.max(0, Math.min(ROUNDS.length - 1, startRound | 0)));
    }

    function damageBoss(dmg, src, knockX = 0) {
      const B = S.boss, P = S.P;
      if (!B || B.state === 'dead') return;
      const mult = B.state === 'dizzy' ? 1.5 : 1;
      const actual = Math.max(1, Math.round(dmg * mult));
      B.hp = Math.max(0, B.hp - actual);
      B.flashT = 0.22;
      if (knockX) B.vx += knockX;
      S.combo++;
      S.comboT = 4.2;
      const stRes = EV ? EV.addStyle(S.style, src, src === 'super' ? 36 : src === 'stomp' ? 20 : 14) : { tierUp: false, tier: { mult: 1 } };
      const pts = Math.round(actual * 110 * (stRes.tier ? stRes.tier.mult : 1) * (1 + Math.min(2, S.combo * 0.12)));
      S.score += pts;
      P.superMeter = Math.min(TUNE.superMax, P.superMeter + (src === 'super' ? 0 : 12 + actual * 3));
      S.shakeT = Math.max(S.shakeT, src === 'super' ? 0.32 : 0.14);
      burst(B.x, B.y, B.def.accent, src === 'super' ? 24 : 10, src === 'super' ? 360 : 210);
      // Evita que los números flotantes choquen con el aviso ★ ¡ATURDIDO! o con etiquetas de plataformas cercanas.
      let popY = B.y - B.h * (B.state === 'dizzy' ? 1.16 : 0.58);
      for (const pl of B.def.plats) {
        if (B.x >= pl.x1 - 45 && B.x <= pl.x2 + 45 && Math.abs(popY - pl.y) < 34) popY = pl.y - 38;
      }
      spawnPopup(B.x + (rand() - 0.5) * 26, popY, '-' + actual + (B.state === 'dizzy' ? ' ¡CRÍTICO!' : ''), B.state === 'dizzy' ? '#ffe566' : '#ffffff', B.state === 'dizzy' || src === 'super');
      emit('sfx', { name: 'bossHit' });
      if (stRes.tierUp) emit('sfx', { name: 'styleUp' });

      if (!B.enraged && B.hp > 0 && B.hp <= Math.ceil(B.maxHp * 0.5)) {
        B.enraged = true;
        B.flashT = 0.4;
        S.banner = { text: '¡FASE II · FURIA!', sub: B.name + ' AUMENTA SU VELOCIDAD', t: 1.5, col: '#ff5d73' };
        burst(B.x, B.y, '#ff5d73', 22, 300);
        emit('sfx', { name: 'bossPhase' });
      }
      if (B.hp <= 0) {
        B.state = 'dead';
        S.roundsCleared++;
        S.score += 750 + S.roundIndex * 250;
        S.slowT = 0.55;
        S.flashT = 0.28;
        S.flashCol = '#fff6cc';
        S.projectiles.length = 0;
        burst(B.x, B.y, '#ffe566', 32, 380);
        burst(B.x, B.y, B.def.color, 24, 290);
        emit('sfx', { name: 'bossKo' });
        emit('bossKo', { round: S.roundIndex, boss: B.def, roundsCleared: S.roundsCleared });
        if (S.roundIndex + 1 >= ROUNDS.length) {
          S.state = 'won';
          const rk = computeRank(S);
          S.banner = { text: '¡CAMPEONA DEL TORNEO!', sub: '6/6 JEFES DERROTADOS · RANGO ' + rk.rank, t: 3.5, col: '#fde047' };
          emit('sfx', { name: 'win' });
          emit('won', { summary: summary(), rank: rk.rank, rankPoints: rk.points });
        } else {
          S.state = 'between';
          S.phaseT = 2.0;
          S.banner = { text: '¡K.O.! · RONDA ' + (S.roundIndex + 1) + ' SUPERADA', sub: '¡+1 ♥ RECUPERADO! SIGUIENTE JEFE EN CAMINO…', t: 1.9, col: '#7ef2ff' };
          if (P.lives < P.maxLives) {
            P.lives++;
            spawnPopup(P.x, P.y - 42, '♥ +1 VIDA', '#ff82a9', true);
          }
          P.superMeter = Math.min(TUNE.superMax, P.superMeter + 20);
        }
      }
    }

    function hurtPlayer(knockDir) {
      const P = S.P;
      if (P.invuln > 0 || P.dashT > 0 || S.state !== 'playing') return;
      if (P.shield) {
        P.shield = false;
        P.invuln = 1.0;
        burst(P.x, P.y, '#69f0ff', 16, 240);
        spawnPopup(P.x, P.y - 40, '◈ ¡ESCUDO ABSORBIÓ!', '#69f0ff', true);
        emit('sfx', { name: 'clank' });
        return;
      }
      P.lives = Math.max(0, P.lives - 1);
      P.invuln = 1.25;
      P.vx = (knockDir || -1) * 260;
      P.vy = -280;
      S.hits++;
      S.combo = 0;
      S.shakeT = 0.28;
      S.flashT = 0.22;
      S.flashCol = '#ff385c';
      if (EV) EV.hurtStyle(S.style);
      burst(P.x, P.y, '#ff5d73', 14, 220);
      emit('sfx', { name: 'hurt' });
      emit('hurt', { lives: P.lives });
      if (P.lives <= 0) {
        S.state = 'gameover';
        S.banner = { text: 'FIN DEL TORNEO', sub: 'LLEGASTE A LA RONDA ' + (S.roundIndex + 1) + ' DE ' + ROUNDS.length, t: 3, col: '#ff8090' };
        emit('sfx', { name: 'lose' });
        emit('gameover', { summary: summary() });
      }
    }

    function triggerSuper() {
      const P = S.P, B = S.boss;
      if (!P || S.state !== 'playing' || P.superMeter < TUNE.superMax) return false;
      P.superMeter = 0;
      P.superWaveT = 0.65;
      P.invuln = Math.max(P.invuln, 1.15);
      S.supersUsed++;
      S.slowT = 0.22;
      S.flashT = 0.25;
      S.flashCol = '#ffe99a';
      S.shakeT = 0.34;
      // Destruye todos los proyectiles del jefe y otorga puntos extra.
      const cleared = S.projectiles.length;
      if (cleared) {
        for (const q of S.projectiles) burst(q.x, q.y, '#7ef2ff', 6, 180);
        S.projectiles.length = 0;
        S.score += cleared * 80;
      }
      S.banner = { text: '⚡ ¡ONDA ESTELAR!', sub: 'SOFÍA, LUNA Y MORITA UNEN FUERZAS', t: 1.2, col: '#fde047' };
      emit('sfx', { name: 'superBlast' });
      emit('super', { cleared });
      if (B && B.state !== 'dead') damageBoss(4, 'super', (B.x >= P.x ? 1 : -1) * 260);
      return true;
    }

    function triggerCats() {
      const P = S.P, B = S.boss, C = S.cats;
      if (C.cd > 0 || S.state !== 'playing' || !B || B.state === 'dead') return false;
      C.cd = C.maxCD;
      C.strikeT = 0.65;
      emit('sfx', { name: 'cats' });
      emit('cats', { round: S.roundIndex });
      // Luna ataca directo al jefe (aturde si estaba recuperándose); Morita suelta un orbe de energía/super.
      damageBoss(2, 'cats', (B.x >= P.x ? 1 : -1) * 140);
      if (B.state !== 'dead' && B.state !== 'dizzy' && B.hp > 0) {
        B.state = 'dizzy';
        B.stateT = 1.45;
        B.vx = 0;
        spawnPopup(B.x, B.y - B.h * 0.8, '🐾 ¡LUNA LO MAREÓ!', '#a3ff8f', true);
      }
      S.pickups.push({ x: Math.max(90, Math.min(ARENA.w - 90, P.x + P.face * 75)), y: Math.max(180, P.y - 45), kind: P.lives < P.maxLives && rand() < 0.45 ? 'heart' : 'super', t: 0 });
      return true;
    }

    function stepBoss(dt) {
      const B = S.boss, P = S.P;
      if (!B || B.state === 'dead') return;
      const def = B.def, rage = B.enraged ? 1.28 : 1.0;
      if (B.flashT > 0) B.flashT = Math.max(0, B.flashT - dt);
      if (B.trailHp > B.hp) B.trailHp = Math.max(B.hp, B.trailHp - Math.max(0.05, (B.trailHp - B.hp) * 4.5 * dt));
      B.stateT -= dt;

      const flying = def.id === 'emperador' || def.id === 'poseidon';
      if (!flying) {
        B.vy += TUNE.gravity * def.gravity * dt;
        B.y += B.vy * dt;
        if (B.y + B.h / 2 >= ARENA.floorY) {
          B.y = ARENA.floorY - B.h / 2;
          B.vy = 0;
        }
      } else {
        const hoverY = def.id === 'emperador' ? 210 + Math.sin(S.t * 3.1) * 48 : 295 + Math.sin(S.t * 2.4) * 38;
        B.y += (hoverY - B.y) * Math.min(1, dt * 3.6);
      }
      B.x += B.vx * dt;
      B.vx *= Math.pow(0.08, dt);
      if (B.x < ARENA.leftX + B.w / 2) { B.x = ARENA.leftX + B.w / 2; B.vx = Math.abs(B.vx) * 0.5; }
      if (B.x > ARENA.rightX - B.w / 2) { B.x = ARENA.rightX - B.w / 2; B.vx = -Math.abs(B.vx) * 0.5; }

      if (B.state === 'idle') {
        B.face = P.x < B.x ? -1 : 1;
        // Acercamiento suave antes de telegrafiar ataque.
        const dist = P.x - B.x;
        if (Math.abs(dist) > 260) B.x += Math.sign(dist) * def.speed * 0.36 * rage * dt;
        if (B.stateT <= 0) {
          B.atkCount++;
          const roll = B.atkCount % 3;
          B.atkKind = def.id === 'emperador' ? (roll === 0 ? 'teleport' : 'fan')
            : def.id === 'poseidon' ? (roll === 0 ? 'wave' : roll === 1 ? 'charge' : 'geyser')
            : def.id === 'toxica' ? (roll === 0 ? 'turboSweep' : roll === 1 ? 'chancla' : 'barrels')
            : (roll === 0 ? 'charge' : roll === 1 ? 'volley' : 'slam');
          B.state = 'windup';
          B.stateT = Math.max(0.42, (B.enraged ? 0.52 : 0.68));
          B.targetX = P.x;
          B.targetY = P.y;
          emit('sfx', { name: 'bossWindup' });
        }
      } else if (B.state === 'windup') {
        B.face = P.x < B.x ? -1 : 1;
        if (B.stateT <= 0) {
          B.state = 'attack';
          if (B.atkKind === 'charge' || B.atkKind === 'turboSweep') {
            B.vx = B.face * def.speed * (B.atkKind === 'turboSweep' ? 2.15 : 1.85) * rage;
            B.stateT = B.atkKind === 'turboSweep' ? 0.72 : 0.62;
            if (B.atkKind === 'turboSweep') emit('sfx', { name: 'nitro' });
          } else if (B.atkKind === 'slam') {
            B.vy = -520;
            B.vx = (P.x - B.x) * 1.45;
            B.stateT = 0.85;
          } else if (B.atkKind === 'volley' || B.atkKind === 'fan' || B.atkKind === 'wave' || B.atkKind === 'chancla' || B.atkKind === 'barrels') {
            const count = B.atkKind === 'fan' ? (B.enraged ? 5 : 3) : B.atkKind === 'barrels' ? 3 : B.enraged ? 3 : 2;
            const ang0 = Math.atan2(P.y - B.y, P.x - B.x);
            for (let i = 0; i < count; i++) {
              const spread = (i - (count - 1) / 2) * (B.atkKind === 'fan' ? 0.28 : 0.19);
              const spd = (B.atkKind === 'wave' ? 360 : 325) * rage;
              S.projectiles.push({
                x: B.x + B.face * 24,
                y: B.y - 6,
                vx: Math.cos(ang0 + spread) * spd,
                vy: B.atkKind === 'barrels' ? -240 - i * 45 : Math.sin(ang0 + spread) * spd,
                r: B.atkKind === 'wave' ? 16 : 11,
                kind: B.atkKind,
                col: def.accent,
                gravity: B.atkKind === 'barrels' ? 680 : 0,
                life: 3.4,
                boomerang: B.atkKind === 'chancla'
              });
            }
            emit('sfx', { name: 'shoot' });
            B.stateT = 0.45;
          } else if (B.atkKind === 'geyser') {
            for (let i = 0; i < (B.enraged ? 3 : 2); i++) {
              const gx = Math.max(110, Math.min(ARENA.w - 110, P.x + (i - 0.5) * 170));
              S.projectiles.push({ x: gx, y: ARENA.floorY - 12, vx: 0, vy: -440 * rage, r: 16, kind: 'geyser', col: '#38bdf8', gravity: 0, life: 1.4 });
            }
            emit('sfx', { name: 'splashBig' });
            B.stateT = 0.55;
          } else if (B.atkKind === 'teleport') {
            burst(B.x, B.y, '#d97aff', 14, 220);
            B.x = P.x > ARENA.w / 2 ? 175 + rand() * 140 : ARENA.w - 175 - rand() * 140;
            burst(B.x, B.y, '#7ef2ff', 14, 220);
            const ang = Math.atan2(P.y - B.y, P.x - B.x);
            S.projectiles.push({ x: B.x, y: B.y, vx: Math.cos(ang) * 350 * rage, vy: Math.sin(ang) * 350 * rage, r: 12, kind: 'orb', col: '#f0abfc', gravity: 0, life: 3.0 });
            B.stateT = 0.45;
          }
        }
      } else if (B.state === 'attack') {
        if (B.atkKind === 'slam' && B.y + B.h / 2 >= ARENA.floorY - 2 && B.vy >= 0 && B.stateT < 0.65) {
          // Onda de choque al caer al suelo.
          for (const dir of [-1, 1]) {
            S.projectiles.push({ x: B.x + dir * 24, y: ARENA.floorY - 14, vx: dir * 340 * rage, vy: 0, r: 14, kind: 'shock', col: def.color, gravity: 0, life: 1.6 });
          }
          S.shakeT = Math.max(S.shakeT, 0.18);
          emit('sfx', { name: 'hard' });
          B.state = 'dizzy';
          B.stateT = B.enraged ? 1.15 : 1.45;
          return;
        }
        if (B.stateT <= 0) {
          const leaveDizzy = B.atkKind === 'charge' || B.atkKind === 'turboSweep';
          B.state = leaveDizzy ? 'dizzy' : 'recover';
          B.stateT = leaveDizzy ? (B.enraged ? 1.15 : 1.55) : (B.enraged ? 0.52 : 0.72);
        }
      } else if (B.state === 'dizzy' || B.state === 'recover') {
        if (B.stateT <= 0) {
          B.state = 'idle';
          B.stateT = B.enraged ? 0.42 : 0.68;
        }
      }
    }

    function step(dt, inp = {}) {
      if (S.state === 'paused' || S.state === 'won' || S.state === 'gameover') return;
      const realDt = Math.min(0.05, Math.max(0, dt));
      const scale = S.slowT > 0 ? 0.36 : 1;
      if (S.slowT > 0) S.slowT = Math.max(0, S.slowT - realDt);
      const stepDt = realDt * scale;
      if (S.shakeT > 0) S.shakeT = Math.max(0, S.shakeT - realDt);
      if (S.flashT > 0) S.flashT = Math.max(0, S.flashT - realDt);
      if (S.banner.t > 0) S.banner.t = Math.max(0, S.banner.t - realDt);

      // Partículas y popups avanzan siempre para que K.O. y transiciones se vean vivos.
      for (let i = S.particles.length - 1; i >= 0; i--) {
        const pt = S.particles[i];
        pt.life -= realDt;
        pt.x += pt.vx * stepDt;
        pt.y += pt.vy * stepDt;
        pt.vy += 420 * stepDt;
        if (pt.life <= 0) S.particles.splice(i, 1);
      }
      for (let i = S.popups.length - 1; i >= 0; i--) {
        const pp = S.popups[i];
        pp.age += realDt;
        pp.y -= 42 * realDt;
        if (pp.age >= pp.dur) S.popups.splice(i, 1);
      }

      if (S.state === 'intro') {
        S.phaseT -= realDt;
        if (S.phaseT <= 0) S.state = 'playing';
        return;
      }
      if (S.state === 'between') {
        S.phaseT -= realDt;
        if (S.phaseT <= 0) spawnRound(S.roundIndex + 1);
        return;
      }

      S.t += stepDt;
      if (S.comboT > 0) { S.comboT -= stepDt; if (S.comboT <= 0) S.combo = 0; }
      if (EV) EV.tickStyle(S.style, stepDt);

      const P = S.P, B = S.boss, def = B.def;
      P.animT += stepDt;
      if (P.invuln > 0) P.invuln = Math.max(0, P.invuln - stepDt);
      if (P.dashCD > 0) P.dashCD = Math.max(0, P.dashCD - stepDt);
      if (P.kickCD > 0) P.kickCD = Math.max(0, P.kickCD - stepDt);
      if (P.kickT > 0) P.kickT = Math.max(0, P.kickT - stepDt);
      if (P.superWaveT > 0) P.superWaveT = Math.max(0, P.superWaveT - realDt);
      if (S.cats.cd > 0) S.cats.cd = Math.max(0, S.cats.cd - stepDt);
      if (S.cats.strikeT > 0) S.cats.strikeT = Math.max(0, S.cats.strikeT - stepDt);

      // Movimiento horizontal y salto doble.
      const dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
      if (dir) P.face = dir;
      if (inp.dashPressed && P.dashCD <= 0) {
        P.dashT = TUNE.dashDur;
        P.dashCD = TUNE.dashCD;
        P.vx = P.face * TUNE.dashSpeed;
        P.vy = 0;
        emit('sfx', { name: 'dash' });
      }
      if (inp.kickPressed && P.kickCD <= 0) {
        P.kickT = TUNE.kickDur;
        P.kickCD = TUNE.kickCD;
        P.kickHit = false;
        emit('sfx', { name: 'kick' });
      }
      if (inp.catsPressed) triggerCats();
      if (inp.superPressed) triggerSuper();

      if (P.dashT > 0) {
        P.dashT = Math.max(0, P.dashT - stepDt);
        if (P.afterimages.length >= 8) P.afterimages.shift();
        P.afterimages.push({ x: P.x, y: P.y, face: P.face, age: 0, dur: 0.22 });
      } else {
        const want = dir * TUNE.moveSpeed;
        const delta = want - P.vx;
        const maxD = TUNE.accel * stepDt;
        P.vx += Math.max(-maxD, Math.min(maxD, delta));
        if (inp.jumpPressed && P.jumpsLeft > 0) {
          P.vy = P.ground ? TUNE.jumpVy : TUNE.doubleJumpVy;
          P.ground = false;
          P.jumpsLeft--;
          emit('sfx', { name: 'jump' });
          burst(P.x, P.y + P.h / 2, '#e2f4ff', 5, 110);
        }
        P.vy += TUNE.gravity * def.gravity * stepDt;
      }

      const prevBottom = P.y + P.h / 2;
      P.x = Math.max(ARENA.leftX + P.w / 2, Math.min(ARENA.rightX - P.w / 2, P.x + P.vx * stepDt));
      P.y += P.vy * stepDt;
      P.ground = false;

      // Plataformas de la arena (bajables si se pulsa downPressed).
      if (P.vy >= 0 && !inp.downHeld) {
        for (const pl of def.plats) {
          if (P.x + P.w * 0.35 >= pl.x1 && P.x - P.w * 0.35 <= pl.x2 && prevBottom <= pl.y + 8 && P.y + P.h / 2 >= pl.y) {
            P.y = pl.y - P.h / 2;
            if (pl.bounce) {
              P.vy = TUNE.jumpVy * 1.16;
              P.jumpsLeft = 1;
              emit('sfx', { name: 'bounce' });
              burst(P.x, pl.y, '#ffe566', 8, 160);
            } else {
              P.vy = 0;
              P.ground = true;
              P.jumpsLeft = 2;
            }
            break;
          }
        }
      }
      if (P.y + P.h / 2 >= ARENA.floorY) {
        P.y = ARENA.floorY - P.h / 2;
        P.vy = 0;
        P.ground = true;
        P.jumpsLeft = 2;
      }
      P.state = P.dashT > 0 ? 'dash' : P.kickT > 0 ? 'kick' : !P.ground ? (P.vy < 0 ? 'jump' : 'fall') : Math.abs(P.vx) > 25 ? 'run' : 'idle';
      for (let i = P.afterimages.length - 1; i >= 0; i--) {
        P.afterimages[i].age += stepDt;
        if (P.afterimages[i].age >= P.afterimages[i].dur) P.afterimages.splice(i, 1);
      }

      // Acompañantes Luna y Morita siguen a Sofía (y Luna salta hacia el jefe cuando ataca).
      const lx = S.cats.strikeT > 0 ? B.x : P.x - P.face * 38;
      const ly = S.cats.strikeT > 0 ? B.y : ARENA.floorY;
      S.cats.lunaX += (lx - S.cats.lunaX) * Math.min(1, stepDt * 9);
      S.cats.lunaY += (ly - S.cats.lunaY) * Math.min(1, stepDt * 9);
      S.cats.moritaX += ((P.x - P.face * 68) - S.cats.moritaX) * Math.min(1, stepDt * 6);
      S.cats.moritaY = ARENA.floorY;

      stepBoss(stepDt);

      // Ataques de Sofía contra el jefe (patada, dash o pisotón).
      if (B && B.state !== 'dead') {
        const dx = B.x - P.x, dy = B.y - P.y;
        const reachX = (B.w + P.w) * 0.52;
        const reachY = (B.h + P.h) * 0.52;
        if (P.kickT > 0 && !P.kickHit && Math.abs(dx) < reachX + 38 && Math.abs(dy) < reachY + 18 && Math.sign(dx || P.face) === P.face) {
          P.kickHit = true;
          damageBoss(2, 'kick', P.face * 150);
        } else if (Math.abs(dx) < reachX && Math.abs(dy) < reachY) {
          if (P.vy > 90 && P.y < B.y - B.h * 0.12) {
            // Pisotón limpio desde arriba!
            P.vy = TUNE.jumpVy * 0.85;
            P.jumpsLeft = 1;
            damageBoss(2, 'stomp', Math.sign(dx || 1) * 120);
          } else if (P.dashT > 0) {
            P.dashT = 0;
            P.vx = -Math.sign(dx || P.face) * 210;
            P.vy = -180;
            damageBoss(2, 'dash', Math.sign(dx || 1) * 200);
          } else if (B.state !== 'dizzy') {
            hurtPlayer(P.x < B.x ? -1 : 1);
          }
        }
      }

      // Proyectiles: Sofía puede romper/desviar proyectiles con PATADA o DASH (¡PARRY!).
      for (let i = S.projectiles.length - 1; i >= 0; i--) {
        const q = S.projectiles[i];
        q.life -= stepDt;
        if (q.boomerang && q.life < 2.2) q.vx += (B.x - q.x) * 1.15 * stepDt;
        q.vy += (q.gravity || 0) * stepDt;
        q.x += q.vx * stepDt;
        q.y += q.vy * stepDt;
        if (q.gravity && q.y > ARENA.floorY - q.r) { q.y = ARENA.floorY - q.r; q.vy = -Math.abs(q.vy) * 0.65; }
        if (q.life <= 0 || q.x < -60 || q.x > ARENA.w + 60 || q.y < -80 || q.y > ARENA.h + 80) {
          S.projectiles.splice(i, 1);
          continue;
        }
        const dist = Math.hypot(q.x - P.x, q.y - P.y);
        if ((P.kickT > 0 || P.dashT > 0) && dist < q.r + 36) {
          S.projectiles.splice(i, 1);
          S.parries++;
          P.superMeter = Math.min(TUNE.superMax, P.superMeter + 16);
          S.score += 180;
          if (EV) EV.addStyle(S.style, 'parry', 24);
          burst(q.x, q.y, '#7ef2ff', 10, 240);
          spawnPopup(q.x, q.y - 16, '✦ ¡PARRY! +180', '#7ef2ff', true);
          emit('sfx', { name: 'parry' });
          emit('parry', { parries: S.parries });
          continue;
        }
        if (dist < q.r + 16) {
          S.projectiles.splice(i, 1);
          hurtPlayer(q.vx >= 0 ? 1 : -1);
        }
      }

      // Orbes de Morita (vida o recarga super).
      for (let i = S.pickups.length - 1; i >= 0; i--) {
        const pk = S.pickups[i];
        pk.t += stepDt;
        if (pk.t > 9) { S.pickups.splice(i, 1); continue; }
        if (Math.hypot(pk.x - P.x, pk.y - P.y) < 34) {
          S.pickups.splice(i, 1);
          if (pk.kind === 'heart') {
            P.lives = Math.min(P.maxLives, P.lives + 1);
            spawnPopup(P.x, P.y - 38, '♥ +1 VIDA', '#ff82a9', true);
          } else {
            P.superMeter = Math.min(TUNE.superMax, P.superMeter + 35);
            spawnPopup(P.x, P.y - 38, '⚡ +35 SUPER', '#fde047', true);
          }
          emit('sfx', { name: 'power' });
        }
      }
    }

    function summary() {
      const rk = computeRank(S);
      return {
        won: S.state === 'won',
        roundsCleared: S.roundsCleared,
        totalRounds: ROUNDS.length,
        time: S.t,
        score: S.score,
        hits: S.hits,
        parries: S.parries,
        supersUsed: S.supersUsed,
        peakStyle: S.style && NS.Evolution ? NS.Evolution.STYLE_TIERS[S.style.peakTier].id : 'D',
        rank: rk.rank,
        rankPoints: rk.points
      };
    }

    function drainEvents() {
      const out = S.events.slice();
      S.events.length = 0;
      return out;
    }

    newRun(0);
    return Object.assign(S, { newRun, retry: () => newRun(0), step, triggerSuper, triggerCats, drainEvents, summary, computeRank });
  }

  NS.BossRush = { createBossRush, ROUNDS, ARENA, TUNE, RANKS, computeRank, applySave };
})(typeof globalThis !== 'undefined' ? globalThis : window);
