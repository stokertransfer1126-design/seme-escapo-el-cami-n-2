/* ¡Se me fue el camión! — V60.20.0 · SISTEMA EVOLUTION (sin DOM).
   Gestiona:
   1) Modificadores de partida (Turbo ×1.35, Modo Espejo, Modo Speedrun con parciales en vivo).
   2) Personalización visual de Sofía (5 Auras/Estelas y 5 Filtros de atmósfera).
   3) Medidor de Estilo en vivo estilo arcade (D → C → B → A → S → SS → SSS) con variedad de acciones.
   4) Cronómetro Speedrun con deltas por tramo y récords personales persistentes.
   100 % opt-in: en campaña estándar con modificadores apagados no altera física ni replays grabados. */
(function (root) {
  'use strict';
  const NS = root.CAMION = root.CAMION || {};

  const AURAS = [
    { id: 'clasica',   name: 'CLÁSICA',    icon: '⚡', col: '#69f0ff', col2: '#ffd866', desc: 'Estela cian y oro clásica.' },
    { id: 'solar',     name: 'SOLAR',      icon: '🔥', col: '#ff7b29', col2: '#ffe266', desc: 'Llamarada solar naranja y ámbar.' },
    { id: 'galactica', name: 'GALÁCTICA',  icon: '🌌', col: '#c084fc', col2: '#38bdf8', desc: 'Nebulosa violeta y estrella cian.' },
    { id: 'esmeralda', name: 'ESMERALDA',  icon: '💚', col: '#34d399', col2: '#bef264', desc: 'Brillo jade y lima de la barranca.' },
    { id: 'arcoiris',  name: 'ARCOÍRIS',   icon: '🌈', col: '#ff5fa2', col2: '#7ef2ff', rainbow: true, desc: 'Estela prismática multicolor animada.' }
  ];

  const FILTERS = [
    { id: 'original',  name: 'ORIGINAL HD',   icon: '✨', desc: 'Color y contraste nativos.' },
    { id: 'cyberpunk', name: 'NEÓN CYBER',    icon: '🌆', desc: 'Saturación eléctrica y brillo neón.' },
    { id: 'dorado',    name: 'CINE DORADO',   icon: '🌅', desc: 'Gradación cálida cinematográfica.' },
    { id: 'retro',     name: 'ARCADE CRT',    icon: '👾', desc: 'Líneas de escaneo retro y contraste vivo.' },
    { id: 'nocturno',  name: 'NOCHE ESTELAR', icon: '🌙', desc: 'Atmósfera azul índigo mágica.' }
  ];

  const STYLE_TIERS = [
    { id: 'D',   min: 0,   label: 'DESPEGANDO',  col: '#94a3b8', glow: '#cbd5e1', mult: 1.0 },
    { id: 'C',   min: 18,  label: 'CON RITMO',   col: '#38bdf8', glow: '#7dd3fc', mult: 1.1 },
    { id: 'B',   min: 42,  label: 'BRILLANTE',   col: '#34d399', glow: '#86efac', mult: 1.25 },
    { id: 'A',   min: 72,  label: 'ASOMBROSA',   col: '#fbbf24', glow: '#fde68a', mult: 1.4 },
    { id: 'S',   min: 110, label: '¡SUPREMA!',   col: '#fb923c', glow: '#fed7aa', mult: 1.6 },
    { id: 'SS',  min: 155, label: '¡ESTELAR!',   col: '#e879f9', glow: '#f5d0fe', mult: 1.85 },
    { id: 'SSS', min: 210, label: '¡IMPARABLE!', col: '#fde047', glow: '#7ef2ff', mult: 2.2, rainbow: true }
  ];

  const DEFAULT_CFG = {
    turbo: false,
    mirror: false,
    speedrun: false,
    aura: 'clasica',
    filter: 'original'
  };

  function auraById(id) {
    return AURAS.find((a) => a.id === id) || AURAS[0];
  }
  function filterById(id) {
    return FILTERS.find((f) => f.id === id) || FILTERS[0];
  }
  function auraColor(id, T) {
    const a = auraById(id);
    if (!a.rainbow) return [a.col, a.col2];
    const h1 = Math.floor(((T || 0) * 140) % 360);
    const h2 = (h1 + 90) % 360;
    return [`hsl(${h1},95%,66%)`, `hsl(${h2},95%,68%)`];
  }

  function ensureSave(save) {
    if (!save || typeof save !== 'object') return save;
    if (!save.evolution || typeof save.evolution !== 'object') save.evolution = Object.assign({}, DEFAULT_CFG);
    else {
      save.evolution.turbo = !!save.evolution.turbo;
      save.evolution.mirror = !!save.evolution.mirror;
      save.evolution.speedrun = !!save.evolution.speedrun;
      if (!AURAS.some((a) => a.id === save.evolution.aura)) save.evolution.aura = 'clasica';
      if (!FILTERS.some((f) => f.id === save.evolution.filter)) save.evolution.filter = 'original';
    }
    if (!save.speedrunPbs || typeof save.speedrunPbs !== 'object') save.speedrunPbs = {};
    if (!save.bossRush || typeof save.bossRush !== 'object') {
      save.bossRush = { wins: 0, bestRound: 0, bestTime: 0, bestScore: 0, bestRank: '' };
    }
    return save;
  }

  /* ---------- Medidor de Estilo en vivo (D → SSS) ---------- */
  function createStyleMeter() {
    return {
      pts: 0,
      peakPts: 0,
      tierIndex: 0,
      peakTier: 0,
      lastAction: '',
      repeatCount: 0,
      popT: 0,
      bannerT: 0,
      bannerText: '',
      decayHold: 0
    };
  }

  function tierFor(pts) {
    let idx = 0;
    for (let i = STYLE_TIERS.length - 1; i >= 0; i--) {
      if (pts >= STYLE_TIERS[i].min) { idx = i; break; }
    }
    return idx;
  }

  /** Suma puntos de estilo con bono por variedad de acción. Devuelve { tierUp, tier }. */
  function addStyle(sm, action, basePts) {
    if (!sm) return { tierUp: false, tier: STYLE_TIERS[0] };
    const same = sm.lastAction === action;
    sm.repeatCount = same ? sm.repeatCount + 1 : 0;
    sm.lastAction = action;
    // Variar acciones premia más; repetir la misma da rendimiento decreciente.
    const mult = same ? Math.max(0.35, 1 - sm.repeatCount * 0.22) : 1.18;
    const prevTier = sm.tierIndex;
    sm.pts = Math.min(265, sm.pts + basePts * mult);
    sm.peakPts = Math.max(sm.peakPts, sm.pts);
    sm.tierIndex = tierFor(sm.pts);
    sm.peakTier = Math.max(sm.peakTier, sm.tierIndex);
    sm.popT = 0.28;
    sm.decayHold = 1.6;
    const tierUp = sm.tierIndex > prevTier;
    if (tierUp) {
      sm.bannerT = 1.35;
      sm.bannerText = STYLE_TIERS[sm.tierIndex].id + ' · ' + STYLE_TIERS[sm.tierIndex].label;
    }
    return { tierUp, tier: STYLE_TIERS[sm.tierIndex] };
  }

  function hurtStyle(sm) {
    if (!sm) return;
    sm.pts = Math.max(0, sm.pts * 0.42 - 18);
    sm.tierIndex = tierFor(sm.pts);
    sm.repeatCount = 0;
    sm.decayHold = 0;
    sm.popT = 0.22;
  }

  function tickStyle(sm, dt) {
    if (!sm || !(dt > 0)) return;
    if (sm.popT > 0) sm.popT = Math.max(0, sm.popT - dt);
    if (sm.bannerT > 0) sm.bannerT = Math.max(0, sm.bannerT - dt);
    if (sm.decayHold > 0) {
      sm.decayHold = Math.max(0, sm.decayHold - dt);
      return;
    }
    if (sm.pts > 0) {
      // Decaimiento más vivo en rangos altos para mantener la adrenalina.
      const rate = 5.5 + sm.tierIndex * 3.1;
      sm.pts = Math.max(0, sm.pts - rate * dt);
      sm.tierIndex = tierFor(sm.pts);
    }
  }

  function styleInfo(sm) {
    const idx = sm ? sm.tierIndex : 0;
    const cur = STYLE_TIERS[idx] || STYLE_TIERS[0];
    const next = STYLE_TIERS[idx + 1] || null;
    const frac = next ? Math.max(0, Math.min(1, ((sm ? sm.pts : 0) - cur.min) / (next.min - cur.min))) : 1;
    return { tier: cur, next, frac, index: idx };
  }

  /* ---------- Cronómetro Speedrun con parciales ---------- */
  function fmtSpeedTime(sec) {
    const totalCs = Math.round(Math.max(0, Number(sec) || 0) * 100);
    const m = Math.floor(totalCs / 6000);
    const whole = Math.floor((totalCs % 6000) / 100);
    const cs = totalCs % 100;
    return String(m).padStart(2, '0') + ':' + String(whole).padStart(2, '0') + '.' + String(cs).padStart(2, '0');
  }

  function fmtDelta(delta) {
    const sign = delta <= 0 ? '-' : '+';
    const a = Math.abs(delta);
    return sign + a.toFixed(2) + 's';
  }

  function createSpeedrun(missionId, save, totalTramos) {
    const pb = save && save.speedrunPbs && save.speedrunPbs[missionId] ? save.speedrunPbs[missionId] : null;
    return {
      missionId,
      totalTramos: Math.max(1, totalTramos | 0),
      t: 0,
      splits: {},
      lastSplitDelta: null,
      lastSplitT: 0,
      pbTotal: pb ? pb.total : null,
      pbSplits: pb && pb.splits ? pb.splits : {},
      finished: false,
      newPb: false
    };
  }

  function recordSplit(sr, tramoIndex) {
    if (!sr || sr.finished) return null;
    const key = String(tramoIndex);
    if (sr.splits[key] != null) return null;
    sr.splits[key] = sr.t;
    const pbSplit = sr.pbSplits[key];
    const delta = Number.isFinite(pbSplit) ? sr.t - pbSplit : null;
    sr.lastSplitDelta = delta;
    sr.lastSplitT = 3.2;
    return { tramo: tramoIndex, time: sr.t, delta };
  }

  function finishSpeedrun(sr, save) {
    if (!sr || sr.finished) return { newPb: false, total: sr ? sr.t : 0 };
    sr.finished = true;
    const prev = sr.pbTotal;
    const improved = prev == null || sr.t < prev;
    sr.newPb = improved;
    if (improved && save) {
      ensureSave(save);
      save.speedrunPbs[sr.missionId] = {
        total: Number(sr.t.toFixed(3)),
        splits: Object.assign({}, sr.splits)
      };
    }
    return { newPb: improved, total: sr.t, delta: prev != null ? sr.t - prev : null };
  }

  NS.Evolution = {
    AURAS,
    FILTERS,
    STYLE_TIERS,
    DEFAULT_CFG,
    auraById,
    filterById,
    auraColor,
    ensureSave,
    createStyleMeter,
    addStyle,
    hurtStyle,
    tickStyle,
    styleInfo,
    fmtSpeedTime,
    fmtDelta,
    createSpeedrun,
    recordSplit,
    finishSpeedrun
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
