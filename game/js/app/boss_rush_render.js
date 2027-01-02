/* ¡Se me fue el camión! — V60.20.0 · RENDERIZADOR DEL TORNEO DE JEFES (BOSS RUSH ARENA).
   Dibuja las 6 arenas temáticas interactivas con fondos reales del juego + atmósfera dinámica,
   sprites de Sofía, Luna, Morita y cada jefe (incluida Doña Tóxica en Moto Turbo en la ronda final),
   estelas personalizadas del Sistema Evolution, Onda Estelar, medidor de Estilo (D → SSS),
   barra de vida del jefe con drenaje blanco retardado y avisos cinematográficos VS / K.O. */
(function (root) {
  'use strict';
  const NS = root.CAMION = root.CAMION || {};

  let canvas = null, ctx = null, shakeMul = 1;
  const imgs = new Map();

  const BG_MAP = {
    rooftop: 'assets/scenes/school_miguel_hidalgo/01_aulas_superiores.webp',
    school: 'assets/scenes/school_miguel_hidalgo/02_patio_escolar.webp',
    guadalajara: 'assets/scenes/guadalajara_pro_v2/bg_centro_historico_pro_v2.webp',
    abyss: 'assets/parallax/marino/abyss_v7/04_santuario_poseidon.webp',
    moon: 'assets/parallax/espacial/depth_v5/background/page_03.webp',
    storm: 'assets/scenes/generated/terminal_guadalajara_amanecer.webp'
  };
  const BOSS_SPRITE = {
    dog: 'assets/enemies/v50/dog/walk_02.png',
    maestro: 'assets/production/maestro_enojon/atlas.png',
    kid: 'assets/enemies/v50/kid/walk_01.png',
    poseidon: 'assets/cinematica/marino/poseidon_rey_00.webp',
    emperador: 'assets/cinematica/espacio/emperador_00.webp',
    toxica: 'assets/cinematica/toxica/toxica_combo_02.webp'
  };
  const BOSS_FRAMES = {
    dog: { walk: ['assets/enemies/v50/dog/walk_02.png', 'assets/enemies/v50/dog/walk_03.png', 'assets/enemies/v50/dog/walk_04.png'], alert: 'assets/enemies/v50/dog/alert_02.png' },
    kid: { walk: ['assets/enemies/v50/kid/walk_01.png', 'assets/enemies/v50/kid/walk_02.png', 'assets/enemies/v50/kid/walk_03.png', 'assets/enemies/v50/kid/walk_04.png'], alert: 'assets/enemies/v50/kid/alert_01.png' },
    poseidon: { walk: ['assets/cinematica/marino/poseidon_rey_00.webp', 'assets/cinematica/marino/poseidon_rey_01.webp', 'assets/cinematica/marino/poseidon_rey_02.webp', 'assets/cinematica/marino/poseidon_rey_03.webp', 'assets/cinematica/marino/poseidon_rey_04.webp', 'assets/cinematica/marino/poseidon_rey_05.webp'] },
    emperador: { walk: ['assets/cinematica/espacio/emperador_00.webp', 'assets/cinematica/espacio/emperador_01.webp', 'assets/cinematica/espacio/emperador_02.webp'] },
    toxica: { walk: ['assets/cinematica/toxica/toxica_combo_02.webp', 'assets/cinematica/toxica/toxica_combo_03.webp', 'assets/cinematica/toxica/toxica_combo_04.webp'] }
  };
  const SOFIA_SPR = {
    idle: 'assets/player/sofia/idle_01.png',
    run1: 'assets/player/sofia/run_01.png',
    run2: 'assets/player/sofia/run_02.png',
    run3: 'assets/player/sofia/run_03.png',
    run4: 'assets/player/sofia/run_04.png',
    jump: 'assets/player/sofia/jump_01.png',
    fall: 'assets/player/sofia/fall_01.png',
    dash: 'assets/player/sofia/air_01.png',
    kick: 'assets/player/sofia/kick_02.png'
  };
  const LUNA_SRC = 'assets/companions/luna.png';
  const MORITA_SRC = 'assets/companions/morita.png';

  function getImg(src) {
    if (!src) return null;
    if (NS.Render && NS.Render.image) {
      const cached = NS.Render.image(src);
      if (ok(cached)) return cached;
    }
    let im = imgs.get(src);
    if (!im) {
      im = new Image();
      im.decoding = 'async';
      im.src = src;
      imgs.set(src, im);
    }
    return im;
  }
  const ok = (im) => !!(im && im.complete && im.naturalWidth > 0);

  function urls() {
    const extra = Object.values(BOSS_FRAMES).flatMap((f) => (f.walk || []).concat(f.alert ? [f.alert] : []));
    return [...new Set([...Object.values(BG_MAP), ...Object.values(BOSS_SPRITE), ...extra, ...Object.values(SOFIA_SPR), LUNA_SRC, MORITA_SRC])];
  }

  function init(el) {
    canvas = el;
    ctx = el ? el.getContext('2d') : null;
  }
  let weatherMul = 1, gfxLow = false;
  function setOptions(o) {
    if (!o) return;
    if (o.shake != null) shakeMul = o.shake;
    if (o.weatherFx != null) weatherMul = { vivo: 1, suave: 0.45, apagado: 0 }[o.weatherFx] ?? 1;
    if (o.graphics != null) gfxLow = o.graphics === 'rendimiento';
  }

  function rr(x, y, w, h, r, fill, stroke, lw = 1.5) {
    r = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  }

  /** Texto legible incluso cuando la arena está en Modo Espejo (escala horizontal negativa). */
  function mText(s, x, y, fill, stroke, lw = 3.2) {
    const m = ctx.getTransform ? ctx.getTransform() : null;
    const flip = !!(m && m.a < 0);
    ctx.save();
    if (flip) { ctx.translate(x, y); ctx.scale(-1, 1); }
    const tx = flip ? 0 : x, ty = flip ? 0 : y;
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.strokeText(s, tx, ty); }
    if (fill) { ctx.fillStyle = fill; ctx.fillText(s, tx, ty); }
    ctx.restore();
  }

  function drawArenaBackdrop(S, A, T) {
    const def = S.boss.def;
    const grads = {
      rooftop: ['#1b1138', '#682c64', '#f29563'],
      school: ['#0e1b33', '#1f365c', '#3c4c7a'],
      guadalajara: ['#17102c', '#3c1e5a', '#b54d7a'],
      abyss: ['#041322', '#0a3350', '#126480'],
      moon: ['#070517', '#1a0f3b', '#331760'],
      storm: ['#0b081a', '#2c103b', '#5c1845']
    }[def.theme] || ['#101725', '#1b2842', '#2d3b5e'];

    const g = ctx.createLinearGradient(0, 0, 0, A.h);
    g.addColorStop(0, grads[0]);
    g.addColorStop(0.55, grads[1]);
    g.addColorStop(1, grads[2]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, A.w, A.h);

    const bg = getImg(BG_MAP[def.theme]);
    if (ok(bg)) {
      ctx.save();
      ctx.globalAlpha = 0.42;
      const sc = Math.max(A.w / bg.naturalWidth, A.h / bg.naturalHeight);
      const dw = bg.naturalWidth * sc, dh = bg.naturalHeight * sc;
      ctx.drawImage(bg, (A.w - dw) / 2, (A.h - dh) / 2, dw, dh);
      ctx.restore();
    }

    // Iluminación ambiental de coliseo + focos cruzados temáticos.
    ctx.save();
    if (!gfxLow) {
      for (let i = 0; i < 2; i++) {
        const sx = i === 0 ? A.w * 0.16 : A.w * 0.84;
        const sway = Math.sin(T * 1.4 + i * 2.2) * 110;
        const beam = ctx.createLinearGradient(sx, 0, sx + sway, A.floorY);
        beam.addColorStop(0, def.accent + '28');
        beam.addColorStop(0.6, 'rgba(255,244,195,0.1)');
        beam.addColorStop(1, 'rgba(255,244,195,0)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(sx - 24, 0); ctx.lineTo(sx + 24, 0);
        ctx.lineTo(sx + sway + 124, A.floorY); ctx.lineTo(sx + sway - 124, A.floorY);
        ctx.closePath(); ctx.fill();
      }
      if (weatherMul > 0) {
        for (let m = 0; m < 12; m++) {
          const mx = ((m * 89 + T * (14 + (m % 3) * 8)) % A.w);
          const my = 60 + ((m * 61 + Math.sin(T * 1.3 + m) * 28) % (A.floorY - 90));
          ctx.fillStyle = 'rgba(255,250,220,' + (0.28 * weatherMul * (0.5 + 0.5 * Math.sin(T * 2.5 + m))).toFixed(2) + ')';
          ctx.beginPath(); ctx.arc(mx, my, 1.8 + (m % 2), 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    // Relámpagos en la ronda final (Puente Grande · Tormenta Eléctrica).
    if (def.theme === 'storm' && Math.sin(T * 5.7) > 0.88) {
      ctx.strokeStyle = 'rgba(255,245,170,0.68)';
      ctx.lineWidth = 2.4;
      const lx = 180 + ((Math.floor(T * 3) * 271) % 600);
      ctx.beginPath();
      ctx.moveTo(lx, 0); ctx.lineTo(lx - 24, 120); ctx.lineTo(lx + 18, 220); ctx.lineTo(lx - 14, 340);
      ctx.stroke();
    }
    ctx.restore();

    // Piso principal de la arena y barandales laterales.
    const fl = ctx.createLinearGradient(0, A.floorY, 0, A.h);
    fl.addColorStop(0, '#2a354d'); fl.addColorStop(0.18, '#182134'); fl.addColorStop(1, '#0b101d');
    ctx.fillStyle = fl;
    ctx.fillRect(0, A.floorY, A.w, A.h - A.floorY);
    ctx.fillStyle = def.accent;
    ctx.fillRect(A.leftX - 10, A.floorY, A.rightX - A.leftX + 20, 4);

    // Muros luminosos de la arena.
    for (const wx of [A.leftX - 10, A.rightX + 2]) {
      rr(wx, 95, 8, A.floorY - 95, 4, 'rgba(255,255,255,0.14)', def.accent, 1.2);
    }

    // Plataformas flotantes (doradas con resortes si son bounce).
    for (const pl of def.plats) {
      const pw = pl.x2 - pl.x1;
      rr(pl.x1, pl.y, pw, 14, 6, pl.bounce ? '#3c250b' : '#16243a', pl.bounce ? '#fde047' : def.accent, 2);
      ctx.fillStyle = pl.bounce ? '#fde047' : 'rgba(255,255,255,0.28)';
      ctx.fillRect(pl.x1 + 8, pl.y + 2, pw - 16, 3);
      if (pl.bounce) {
        const p = 0.5 + 0.5 * Math.sin(T * 8);
        ctx.font = '900 10px system-ui,sans-serif';
        ctx.textAlign = 'center';
        mText('▲ IMPULSO ▲', (pl.x1 + pl.x2) / 2, pl.y - 6, 'rgba(253,224,71,' + (0.52 + p * 0.44).toFixed(2) + ')', 'rgba(10,12,22,0.85)', 2.4);
      }
    }
  }

  function bossFrameImg(def, B, T) {
    const set = BOSS_FRAMES[def.sprite];
    if (set) {
      if ((B.state === 'windup' || B.state === 'attack') && set.alert) {
        const al = getImg(set.alert);
        if (ok(al)) return al;
      }
      if (set.walk && set.walk.length) {
        const rate = Math.abs(B.vx) > 40 ? 9 : 4.2;
        const im = getImg(set.walk[Math.floor(T * rate) % set.walk.length]);
        if (ok(im)) return im;
      }
    }
    return getImg(BOSS_SPRITE[def.sprite]);
  }

  function drawBoss(S, B, T) {
    if (!B || B.state === 'dead') return;
    const def = B.def, A = S.ARENA;
    // Sombra bajo el jefe.
    ctx.fillStyle = 'rgba(4,8,18,0.45)';
    ctx.beginPath();
    ctx.ellipse(B.x, A.floorY + 3, B.w * 0.56, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Avisos telegrafiados claros según el tipo de ataque (windup).
    if (B.state === 'windup') {
      const pulse = 0.55 + 0.45 * Math.sin(T * 24);
      ctx.save();
      if (B.atkKind === 'charge' || B.atkKind === 'turboSweep') {
        // Carril rojo de peligro y flechas direccionales en el suelo.
        const lx1 = B.face > 0 ? B.x : A.leftX;
        const lx2 = B.face > 0 ? A.rightX : B.x;
        const lg = ctx.createLinearGradient(B.x, 0, B.face > 0 ? A.rightX : A.leftX, 0);
        lg.addColorStop(0, 'rgba(255,64,96,' + (0.34 * pulse).toFixed(2) + ')');
        lg.addColorStop(1, 'rgba(255,64,96,0.04)');
        ctx.fillStyle = lg;
        ctx.fillRect(lx1, A.floorY - 38, lx2 - lx1, 38);
        ctx.strokeStyle = 'rgba(255,105,130,' + (0.65 + 0.3 * pulse).toFixed(2) + ')';
        ctx.lineWidth = 2.4;
        for (let i = 1; i <= 4; i++) {
          const cx = B.x + B.face * (i * 58 + ((T * 180) % 58));
          if (cx > A.leftX + 12 && cx < A.rightX - 12) {
            ctx.beginPath();
            ctx.moveTo(cx - B.face * 9, A.floorY - 28);
            ctx.lineTo(cx, A.floorY - 19);
            ctx.lineTo(cx - B.face * 9, A.floorY - 10);
            ctx.stroke();
          }
        }
      } else if (B.atkKind === 'slam') {
        // Mira de impacto en el suelo donde caerá la onda expansiva.
        const tx = Math.max(A.leftX + 36, Math.min(A.rightX - 36, B.targetX));
        ctx.strokeStyle = 'rgba(255,204,70,' + (0.6 + 0.4 * pulse).toFixed(2) + ')';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(tx, A.floorY - 4, 34 + pulse * 10, 9, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([6, 6]);
        ctx.beginPath(); ctx.moveTo(B.x, B.y); ctx.quadraticCurveTo((B.x + tx) / 2, Math.min(B.y, A.floorY) - 160, tx, A.floorY - 4); ctx.stroke();
      } else if (B.atkKind === 'geyser') {
        // Círculos burbujeantes en el suelo antes de que broten los géiseres de Poseidón.
        for (let i = 0; i < (B.enraged ? 3 : 2); i++) {
          const gx = Math.max(110, Math.min(A.w - 110, S.P.x + (i - 0.5) * 170));
          ctx.fillStyle = 'rgba(56,189,248,' + (0.28 * pulse).toFixed(2) + ')';
          ctx.beginPath(); ctx.ellipse(gx, A.floorY - 3, 28, 7, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#7ef2ff'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(gx, A.floorY - 3, 22 + pulse * 8, 6, 0, 0, Math.PI * 2); ctx.stroke();
        }
      } else if (B.atkKind === 'teleport') {
        // Grieta violeta dimensional alrededor del Emperador Marciano.
        ctx.strokeStyle = 'rgba(216,122,255,' + (0.6 + 0.4 * pulse).toFixed(2) + ')';
        ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.ellipse(B.x, B.y, 44 * pulse + 16, 62, 0, 0, Math.PI * 2); ctx.stroke();
      } else {
        ctx.strokeStyle = 'rgba(255,95,115,' + pulse.toFixed(2) + ')';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(B.x, B.y, Math.max(B.w, B.h) * 0.65 + pulse * 8, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([7, 6]);
        ctx.beginPath(); ctx.moveTo(B.x, B.y); ctx.lineTo(B.targetX, B.targetY); ctx.stroke();
      }
      ctx.restore();
    }

    // Aura de Fase II.
    if (B.enraged) {
      const r = Math.max(B.w, B.h) * 0.68 + Math.sin(T * 11) * 5;
      const rg = ctx.createRadialGradient(B.x, B.y, 6, B.x, B.y, r);
      rg.addColorStop(0, 'rgba(255,70,95,0.42)');
      rg.addColorStop(1, 'rgba(255,70,95,0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(B.x, B.y, r, 0, Math.PI * 2); ctx.fill();
    }

    ctx.save();
    ctx.translate(B.x, B.y);
    if (B.flashT > 0) {
      const punch = Math.sin(Math.min(1, B.flashT / 0.22) * Math.PI) * 0.14;
      ctx.scale(1 + punch, 1 - punch);
    }
    if (B.face < 0) ctx.scale(-1, 1);

    // Moto Turbo mejorada para Doña Tóxica (faro dorado, carenado metálico, manubrio, llantas con rayos giratorios y flama).
    if (def.id === 'toxica') {
      const turbo = B.state === 'attack' && B.atkKind === 'turboSweep';
      const fl = (turbo ? 54 : 30) + Math.sin(T * 48) * 12;
      const fg = ctx.createLinearGradient(-44, 18, -44 - fl, 18);
      fg.addColorStop(0, '#fffce0'); fg.addColorStop(0.4, turbo ? '#7ef2ff' : '#ff4d6d'); fg.addColorStop(1, 'rgba(255,60,90,0)');
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.moveTo(-38, 10); ctx.lineTo(-42 - fl, 18); ctx.lineTo(-38, 26); ctx.closePath(); ctx.fill();
      // Haz del faro delantero.
      const hl = ctx.createLinearGradient(44, 11, 128, 18);
      hl.addColorStop(0, 'rgba(255,245,175,0.45)'); hl.addColorStop(1, 'rgba(255,245,175,0)');
      ctx.fillStyle = hl;
      ctx.beginPath(); ctx.moveTo(42, 7); ctx.lineTo(126, -6); ctx.lineTo(126, 28); ctx.lineTo(42, 16); ctx.closePath(); ctx.fill();
      // Carenado aerodinámico + escape + manubrio.
      rr(-44, 6, 88, 20, 10, '#be123c', '#ffe566', 2);
      rr(-20, 1, 46, 9, 5, '#881337', '#fda4af', 1.2);
      ctx.fillStyle = '#fff5b8'; ctx.beginPath(); ctx.ellipse(42, 12, 4.5, 5.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(22, 4); ctx.lineTo(30, -8); ctx.lineTo(37, -8); ctx.stroke();
      // Llantas con rayos que giran según velocidad.
      const spin = T * (turbo ? 24 : 9);
      for (const wx of [-28, 28]) {
        ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(wx, 26, 13, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffe566'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(wx, 26, 7.2, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,235,140,0.75)'; ctx.lineWidth = 1.4;
        for (let k = 0; k < 3; k++) {
          const a = spin + (k * Math.PI) / 3;
          ctx.beginPath(); ctx.moveTo(wx - Math.cos(a) * 6, 26 - Math.sin(a) * 6); ctx.lineTo(wx + Math.cos(a) * 6, 26 + Math.sin(a) * 6); ctx.stroke();
        }
      }
    }

    const im = bossFrameImg(def, B, T);
    if (ok(im)) {
      if (def.sprite === 'maestro') {
        // Coordenadas exactas de assets/production/maestro_enojon/frames.csv según estado de combate.
        const [sx, sy, sw, sh] = B.state === 'dizzy' ? [234, 10, 201, 215]
          : (B.state === 'attack' || B.state === 'windup') ? [1160, 480, 210, 182]
          : Math.abs(B.vx) > 40 ? [10, 10, 204, 215]
          : (Math.floor(T * 4) % 2 === 0 ? [1540, 10, 194, 215] : [895, 10, 195, 215]);
        const sc = Math.min((B.w * 1.45) / sw, (B.h * 1.28) / sh);
        const dw = sw * sc, dh = sh * sc;
        ctx.drawImage(im, sx, sy, sw, sh, -dw / 2, B.h / 2 - dh, dw, dh);
      } else {
        const sc = Math.min((B.w * 1.35) / im.naturalWidth, (B.h * 1.25) / im.naturalHeight);
        const dw = im.naturalWidth * sc, dh = im.naturalHeight * sc;
        ctx.drawImage(im, -dw / 2, -dh / 2 - (def.id === 'toxica' ? 14 : 0), dw, dh);
      }
    } else {
      rr(-B.w / 2, -B.h / 2, B.w, B.h, 14, B.flashT > 0 ? '#ffffff' : def.color, def.accent, 2.5);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(B.w * 0.16, -B.h * 0.14, 5, 0, Math.PI * 2); ctx.fill();
    }
    if (B.flashT > 0.1) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(255,255,255,0.38)';
      ctx.beginPath(); ctx.arc(0, 0, Math.max(B.w, B.h) * 0.45, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // Estrellitas de mareo (¡VENTANA DE CONTRAATAQUE!).
    if (B.state === 'dizzy') {
      for (let i = 0; i < 4; i++) {
        const a = T * 7 + i * (Math.PI / 2);
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(B.x + Math.cos(a) * 26, B.y - B.h * 0.62 + Math.sin(a) * 7, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.font = '900 11px system-ui,sans-serif';
      ctx.textAlign = 'center';
      const stunY = Math.max(92, B.y - B.h * 0.96 - 18);
      mText('★ ¡ATURDIDO! ×1.5 DAÑO ★', B.x, stunY, '#fde047', 'rgba(8,10,20,0.92)', 3.2);
    }
  }

  function drawPlayerAndCats(S, T, auraId) {
    const P = S.P, EV = NS.Evolution;
    const [col1, col2] = EV ? EV.auraColor(auraId || 'clasica', T) : ['#69f0ff', '#ffd866'];

    // Onda Estelar (Super Poder activo).
    if (P.superWaveT > 0) {
      const f = 1 - P.superWaveT / 0.65;
      const rad = 36 + f * 520;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - f);
      ctx.strokeStyle = col2;
      ctx.lineWidth = 14 * (1 - f) + 2;
      ctx.beginPath(); ctx.arc(P.x, P.y, rad, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = col1;
      ctx.lineWidth = 6 * (1 - f) + 1;
      ctx.beginPath(); ctx.arc(P.x, P.y, rad * 0.78, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    // Estelas de Dash / Velocidad con el color de Aura elegido.
    for (const g of P.afterimages) {
      const f = Math.max(0, 1 - g.age / g.dur);
      ctx.save();
      ctx.globalAlpha = f * 0.45;
      ctx.fillStyle = col1;
      ctx.beginPath(); ctx.ellipse(g.x, g.y, 18 * f + 6, 26, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Luna y Morita.
    const luna = getImg(LUNA_SRC), morita = getImg(MORITA_SRC);
    for (const [im, x, y, col] of [[luna, S.cats.lunaX, S.cats.lunaY, '#a3ff8f'], [morita, S.cats.moritaX, S.cats.moritaY, '#ffe082']]) {
      ctx.save();
      if (ok(im)) ctx.drawImage(im, x - 18, y - 34, 36, 36);
      else { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y - 14, 12, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }

    // Sombra de Sofía.
    ctx.fillStyle = 'rgba(4,8,18,0.45)';
    ctx.beginPath(); ctx.ellipse(P.x, S.ARENA.floorY + 3, 20, 5.5, 0, 0, Math.PI * 2); ctx.fill();

    // Escudo activo.
    if (P.shield) {
      ctx.strokeStyle = '#69f0ff'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(P.x, P.y, 34 + Math.sin(T * 7) * 2, 0, Math.PI * 2); ctx.stroke();
    }

    // Sprite de Sofía (reutiliza cuadros ya precargados si alguno aún está cargando).
    const blink = P.invuln > 0 && Math.floor(T * 18) % 2 === 0;
    const key = P.state === 'kick' ? 'kick' : P.state === 'dash' ? 'dash' : P.state === 'jump' ? 'jump' : P.state === 'fall' ? 'fall' : P.state === 'run' ? ('run' + ((Math.floor(P.animT * 10) % 4) + 1)) : 'idle';
    let im = getImg(SOFIA_SPR[key] || SOFIA_SPR.idle);
    if (!ok(im)) im = getImg(SOFIA_SPR.run1);
    if (!ok(im)) im = getImg(SOFIA_SPR.idle);
    if (!ok(im)) im = getImg('assets/ui/worlds_v21/sofia.webp');
    ctx.save();
    ctx.globalAlpha = blink ? 0.45 : 1;
    ctx.translate(P.x, P.y);
    if (P.face < 0) ctx.scale(-1, 1);
    if (ok(im)) {
      ctx.drawImage(im, -28, -32, 56, 62);
    } else {
      // Silueta estilizada de respaldo si la red bloqueó sprites.
      rr(-13, -4, 26, 26, 7, '#ff4d8d', '#fff4f8', 1.8);
      ctx.fillStyle = '#ffd5b8'; ctx.beginPath(); ctx.arc(0, -14, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#241830'; ctx.beginPath(); ctx.arc(-2, -17, 11, Math.PI * 0.95, Math.PI * 2.1); ctx.fill();
      ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(-9, -22, 4, 0, Math.PI * 2); ctx.fill();
    }
    // Arco luminoso de patada.
    if (P.kickT > 0) {
      ctx.strokeStyle = col2; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(12, 0, 32, -0.8, 0.8); ctx.stroke();
    }
    ctx.restore();
  }

  function drawHud(S, W, H, T) {
    const P = S.P, B = S.boss, compact = W < 660;
    const pad = compact ? 10 : 16;

    // Izquierda arriba: Ronda, vidas, tiempo, puntos y barra ⚡ SUPER.
    const lw = compact ? Math.min(230, W * 0.56) : 292;
    const lh = compact ? 74 : 84;
    rr(pad, pad, lw, lh, 12, 'rgba(10,16,30,0.86)', 'rgba(253,224,71,0.52)', 1.5);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fde047';
    ctx.font = '900 ' + (compact ? 9 : 10) + 'px system-ui,sans-serif';
    ctx.fillText('⚔ TORNEO DE JEFES · RONDA ' + (S.roundIndex + 1) + '/' + S.ROUNDS.length, pad + 11, pad + 16);

    let hearts = '';
    for (let i = 0; i < P.maxLives; i++) hearts += (i < P.lives ? '♥' : '♡') + (i < P.maxLives - 1 ? ' ' : '');
    if (P.shield) hearts += ' ◈';
    ctx.fillStyle = P.lives <= 1 ? '#ff4d6d' : '#ff8aa3';
    ctx.font = '900 ' + (compact ? 12 : 14) + 'px system-ui,sans-serif';
    ctx.fillText(hearts, pad + 11, pad + (compact ? 33 : 36));

    const mm = Math.floor(S.t / 60), ss = String(Math.floor(S.t % 60)).padStart(2, '0');
    ctx.textAlign = 'right';
    ctx.fillStyle = '#d8e8f8';
    ctx.font = '800 ' + (compact ? 10 : 11) + 'px system-ui,sans-serif';
    ctx.fillText(S.score + ' PTS · ' + mm + ':' + ss, pad + lw - 11, pad + (compact ? 33 : 36));

    // Barra ⚡ SUPER (ONDA ESTELAR).
    const sx = pad + 11, sy = pad + (compact ? 44 : 50), sw = lw - 22, sh = 12;
    const superReady = P.superMeter >= 100;
    rr(sx, sy, sw, sh, 6, 'rgba(255,255,255,0.14)', superReady ? '#fde047' : null, 1.4);
    const sf = Math.max(0, Math.min(1, P.superMeter / 100));
    if (sf > 0.01) {
      const sg = ctx.createLinearGradient(sx, sy, sx + sw, sy);
      sg.addColorStop(0, superReady ? '#fde047' : '#38bdf8');
      sg.addColorStop(1, superReady ? '#ff7ad9' : '#7ef2ff');
      rr(sx, sy, Math.max(6, sw * sf), sh, 6, sg);
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = superReady ? '#1b0d24' : '#f1f5ff';
    ctx.font = '900 8.5px system-ui,sans-serif';
    ctx.fillText(superReady ? '⚡ ¡ONDA ESTELAR LISTA! [F / Q] ⚡' : '⚡ SUPER ' + Math.floor(P.superMeter) + '%', sx + sw / 2, sy + 9);

    ctx.textAlign = 'left';
    ctx.fillStyle = S.cats.cd > 0 ? '#94a3b8' : '#a3ff8f';
    ctx.font = '800 9px system-ui,sans-serif';
    ctx.fillText(S.cats.cd > 0 ? '🐾 GATAS ' + Math.ceil(S.cats.cd) + 's' : '🐾 GATAS LISTAS [C]', pad + 11, pad + lh - 7);

    // Derecha arriba (a la izquierda de #pause, por encima del muro de la arena): Medidor de Estilo arcade (D → SSS).
    if (S.style && NS.Evolution) {
      const info = NS.Evolution.styleInfo(S.style);
      const swB = compact ? 86 : 98, shB = compact ? 58 : 66;
      const rx = W - pad - swB - (compact ? 54 : 62), ry = pad;
      const pop = S.style.popT > 0 ? 1 + (S.style.popT / 0.28) * 0.16 : 1;
      ctx.save();
      ctx.translate(rx + swB / 2, ry + shB / 2);
      ctx.scale(pop, pop);
      rr(-swB / 2, -shB / 2, swB, shB, 12, 'rgba(10,16,30,0.88)', info.tier.col, 1.8);
      ctx.textAlign = 'center';
      ctx.fillStyle = info.tier.rainbow ? `hsl(${Math.floor((T * 180) % 360)},95%,68%)` : info.tier.col;
      ctx.font = '1000 ' + (compact ? 24 : 28) + 'px system-ui,sans-serif';
      ctx.fillText(info.tier.id, 0, 2);
      ctx.fillStyle = '#e2eef8';
      ctx.font = '900 8px system-ui,sans-serif';
      ctx.fillText(info.tier.label, 0, 14);
      rr(-swB * 0.38, 20, swB * 0.76, 5, 3, 'rgba(255,255,255,0.16)');
      if (info.frac > 0.02) rr(-swB * 0.38, 20, Math.max(4, swB * 0.76 * info.frac), 5, 3, info.tier.col);
      ctx.restore();
    }

    // Abajo al centro: Barra cinemática del jefe actual.
    if (B && B.state !== 'dead') {
      const bw = Math.min(W - (compact ? 32 : 140), compact ? 330 : 480);
      const bh = compact ? 40 : 44;
      const bx = Math.round((W - bw) / 2), by = Math.round(H - bh - (compact ? 94 : 20));
      rr(bx, by, bw, bh, 12, 'rgba(14,10,24,0.9)', B.enraged ? '#ff5d73' : 'rgba(255,204,102,0.65)', B.enraged ? 2.2 : 1.5);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#fff5dd';
      ctx.font = '900 ' + (compact ? 10 : 11.5) + 'px system-ui,sans-serif';
      ctx.fillText(B.name + (B.enraged ? ' · FASE II' : ''), bx + 13, by + 16);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#f9c6d2';
      ctx.fillText(B.hp + ' / ' + B.maxHp, bx + bw - 13, by + 16);

      const gx = bx + 13, gy = by + (compact ? 24 : 26), gw = bw - 26, gh = 10;
      rr(gx, gy, gw, gh, 5, 'rgba(255,255,255,0.14)');
      const frac = Math.max(0, Math.min(1, B.hp / B.maxHp));
      const trail = Math.max(frac, Math.min(1, B.trailHp / B.maxHp));
      if (trail > frac + 0.004) rr(gx, gy, Math.max(5, gw * trail), gh, 5, 'rgba(255,245,215,0.8)');
      if (frac > 0) {
        const bg = ctx.createLinearGradient(gx, gy, gx + gw, gy);
        bg.addColorStop(0, '#e11d48'); bg.addColorStop(0.6, '#f97316'); bg.addColorStop(1, '#fde047');
        rr(gx, gy, Math.max(6, gw * frac), gh, 5, bg);
      }
    }

    // Banner central cinematográfico (VS / FASE II / K.O. / ONDA ESTELAR).
    if (S.banner && S.banner.t > 0 && S.banner.text) {
      const a = Math.min(1, S.banner.t / 0.35);
      ctx.save();
      ctx.globalAlpha = a;
      const bw = Math.min(W - 30, 520), bx = (W - bw) / 2, by = H * 0.20;
      rr(bx, by, bw, 58, 14, 'rgba(8,12,24,0.88)', S.banner.col || '#fde047', 2);
      ctx.textAlign = 'center';
      ctx.fillStyle = S.banner.col || '#fde047';
      ctx.font = '1000 ' + (compact ? 16 : 21) + 'px system-ui,sans-serif';
      ctx.fillText(S.banner.text, W / 2, by + 26);
      ctx.fillStyle = '#e8f1fb';
      ctx.font = '800 ' + (compact ? 10 : 12) + 'px system-ui,sans-serif';
      ctx.fillText(S.banner.sub || '', W / 2, by + 46);
      ctx.restore();
    }
    ctx.textAlign = 'left';
  }

  /** Proyectiles artesanales según el ataque del jefe + destello cian cuando entra en rango de PARRY. */
  function drawProjectile(q, P, A, T) {
    ctx.save();
    ctx.translate(q.x, q.y);
    const spin = T * 14 + (q.x * 0.04);
    const dir = q.vx >= 0 ? 1 : -1;
    if (q.kind === 'chancla') {
      // Chancla búmeran giratoria de Doña Tóxica.
      ctx.rotate(spin);
      rr(-14, -7, 28, 14, 7, '#f43f5e', '#fde047', 2);
      ctx.strokeStyle = '#fff5d6'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-4, -5); ctx.lineTo(6, 0); ctx.lineTo(-4, 5); ctx.stroke();
    } else if (q.kind === 'barrels') {
      // Barril explosivo con aros metálicos y chispa en la mecha.
      ctx.rotate(spin * 0.65);
      rr(-12, -14, 24, 28, 6, '#92400e', '#fbbf24', 1.8);
      ctx.fillStyle = '#334155';
      ctx.fillRect(-12, -7, 24, 3); ctx.fillRect(-12, 4, 24, 3);
      ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(0, -16, 3.5 + Math.sin(T * 30) * 1.4, 0, Math.PI * 2); ctx.fill();
    } else if (q.kind === 'wave') {
      // Ola cortante del tridente de Poseidón.
      if (dir < 0) ctx.scale(-1, 1);
      ctx.fillStyle = 'rgba(14,165,233,0.88)';
      ctx.beginPath();
      ctx.moveTo(-14, -18); ctx.quadraticCurveTo(18, -10, 14, 16);
      ctx.quadraticCurveTo(0, 6, -14, 16); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#e0f7ff'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-6, -15); ctx.quadraticCurveTo(15, -6, 11, 13); ctx.stroke();
    } else if (q.kind === 'geyser') {
      // Columna de agua ascendente desde el suelo marino.
      const colH = Math.max(24, A.floorY - q.y);
      const wg = ctx.createLinearGradient(0, -16, 0, colH);
      wg.addColorStop(0, 'rgba(224,247,255,0.92)');
      wg.addColorStop(0.35, 'rgba(56,189,248,0.72)');
      wg.addColorStop(1, 'rgba(14,165,233,0.12)');
      ctx.fillStyle = wg;
      rr(-14, -14, 28, colH + 14, 12, wg);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, -4, 13 + Math.sin(T * 18) * 3, Math.PI, 0); ctx.stroke();
    } else if (q.kind === 'shock') {
      // Onda de choque rasa sobre el suelo tras un salto slam.
      if (dir < 0) ctx.scale(-1, 1);
      ctx.fillStyle = q.col || '#f97316';
      ctx.beginPath(); ctx.moveTo(-18, 12); ctx.quadraticCurveTo(4, -22, 18, 12); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#fff5cc'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-10, 10); ctx.quadraticCurveTo(4, -14, 14, 10); ctx.stroke();
    } else if (q.kind === 'orb' || q.kind === 'fan') {
      // Orbe de plasma marciano con anillo orbital eléctrico.
      const gr = ctx.createRadialGradient(0, 0, 2, 0, 0, q.r * 1.9);
      gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.45, q.col || '#d97aff'); gr.addColorStop(1, 'rgba(168,85,247,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, q.r * 1.9, 0, Math.PI * 2); ctx.fill();
      ctx.rotate(spin);
      ctx.strokeStyle = 'rgba(240,171,252,0.85)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, 0, q.r * 1.35, q.r * 0.52, 0, 0, Math.PI * 2); ctx.stroke();
    } else {
      // Piedra / borrador giratorio con estela luminosa.
      const gr = ctx.createRadialGradient(0, 0, 2, 0, 0, q.r * 1.7);
      gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.5, q.col || '#fde047'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, q.r * 1.7, 0, Math.PI * 2); ctx.fill();
      ctx.rotate(spin);
      rr(-q.r * 0.72, -q.r * 0.58, q.r * 1.44, q.r * 1.16, 4, '#f8fafc', q.col || '#fbbf24', 1.6);
    }

    // Indicador sutil de ventana de PARRY cuando el proyectil se acerca a Sofía.
    if (P && Math.hypot(q.x - P.x, q.y - P.y) < q.r + 74) {
      ctx.strokeStyle = 'rgba(126,242,255,' + (0.45 + 0.4 * Math.sin(T * 26)).toFixed(2) + ')';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, q.r + 7, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  function draw(S, T, evoCfg) {
    if (!ctx || !canvas || !S || !S.P || !S.boss) return;
    const dpr = (typeof window !== 'undefined' ? window.devicePixelRatio : 1) || 1;
    const W = canvas.width / dpr, H = canvas.height / dpr;
    const A = S.ARENA;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, W, H);

    // Ajuste proporcional de la arena 960×540 dentro del viewport.
    const sc = Math.min(W / A.w, H / A.h);
    const ox = (W - A.w * sc) / 2, oy = (H - A.h * sc) / 2;
    const sh = S.shakeT > 0 && shakeMul > 0 ? Math.min(1, S.shakeT * 3.5) * 10 * shakeMul : 0;
    const sx = sh ? Math.sin(T * 73) * sh : 0, sy = sh ? Math.cos(T * 61) * sh : 0;

    ctx.save();
    ctx.translate(ox + sx, oy + sy);
    ctx.scale(sc, sc);
    if (evoCfg && evoCfg.mirror) {
      ctx.translate(A.w, 0);
      ctx.scale(-1, 1);
    }

    drawArenaBackdrop(S, A, T);

    // Pickups de Morita (con halo y símbolo legible incluso en Modo Espejo).
    for (const pk of S.pickups) {
      const bob = Math.sin(T * 6 + pk.x) * 5;
      const col = pk.kind === 'heart' ? '#ff6b98' : '#fde047';
      ctx.save();
      ctx.globalAlpha = 0.28 + 0.14 * Math.sin(T * 8);
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(pk.x, pk.y + bob, 20, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(pk.x, pk.y + bob, 14, 0, Math.PI * 2); ctx.fill();
      ctx.font = '900 13px system-ui,sans-serif'; ctx.textAlign = 'center';
      mText(pk.kind === 'heart' ? '♥' : '⚡', pk.x, pk.y + bob + 5, '#121828');
    }

    drawBoss(S, S.boss, T);
    drawPlayerAndCats(S, T, evoCfg && evoCfg.aura);

    // Proyectiles personalizados por jefe.
    for (const q of S.projectiles) drawProjectile(q, S.P, A, T);

    // Partículas y números flotantes (siempre legibles en Modo Espejo).
    for (const pt of S.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, pt.life / pt.maxLife));
      ctx.fillStyle = pt.col;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    for (let pi = 0; pi < S.popups.length; pi++) {
      const pp = S.popups[pi];
      const f = pp.age / pp.dur;
      const sideX = (pi % 2 === 0 ? -1 : 1) * 28;
      const offY = (pi % 3) * 14;
      ctx.save();
      ctx.globalAlpha = f > 0.65 ? Math.max(0, 1 - (f - 0.65) / 0.35) : 1;
      ctx.textAlign = 'center';
      ctx.font = '900 ' + (pp.big ? 16 : 13) + 'px system-ui,sans-serif';
      mText(pp.text, pp.x + sideX, pp.y + offY, pp.col, 'rgba(8,10,20,0.92)', 3.5);
      ctx.restore();
    }
    ctx.restore();

    // Flash de impacto o K.O. + franjas de cámara lenta.
    if (S.flashT > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.42, S.flashT * 1.5);
      ctx.fillStyle = S.flashCol || '#ffffff';
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    if (S.slowT > 0.04) {
      const bh = Math.min(H * 0.075, 34 * Math.min(1, S.slowT * 3.5));
      ctx.fillStyle = 'rgba(4,6,14,0.84)';
      ctx.fillRect(0, 0, W, bh); ctx.fillRect(0, H - bh, W, bh);
    }

    drawHud(S, W, H, T);
    ctx.restore();
  }

  NS.BossRushRender = { init, setOptions, draw, urls };
})(typeof globalThis !== 'undefined' ? globalThis : window);
