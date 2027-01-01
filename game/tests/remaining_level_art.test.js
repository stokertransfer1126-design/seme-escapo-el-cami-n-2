// V60.6.1 · Arte propio y precarga de los tres fondos que faltaban en Guadalajara.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load } = require('./helpers');
const NS = load();

const ROOT = path.resolve(__dirname, '..');
const TARGETS = [
  { id: 'azoteas', bg: 'azoteas', png: 'assets/scenes/generated/azoteas_colonia.png', webp: 'assets/scenes/generated/azoteas_colonia.webp', size: [1584, 2816] },
  { id: 'metro', bg: 'metro', png: 'assets/scenes/generated/metro_linea3.png', webp: 'assets/scenes/generated/metro_linea3.webp', size: [1584, 2816] },
  { id: 'tlaquepaque', bg: 'tlaquepaque', png: 'assets/scenes/generated/tlaquepaque_callejon.png', webp: 'assets/scenes/generated/tlaquepaque_callejon.webp', size: [2816, 1584] }
];

test('Azoteas, Metro y Tlaquepaque usan su WebP y conservan el pintor procedural de respaldo', () => {
  require('../js/app/render.js');
  for (const target of TARGETS) {
    const scene = NS.LEVELS.LEVEL_SEQUENCE.find((level) => level.id === target.id);
    assert.ok(scene, target.id + ' existe en la secuencia');
    assert.equal(scene.file, target.webp, target.id + ' apunta a su WebP');
    assert.equal(scene.bg, target.bg, target.id + ' conserva el fondo de respaldo');
    assert.equal(typeof NS.Render.PAINTERS[target.bg], 'function', target.id + ' conserva su pintor');
  }
});

test('cada fondo nuevo tiene PNG fuente válido y WebP optimizado incluido en la precarga PWA', () => {
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  for (const target of TARGETS) {
    const pngPath = path.join(ROOT, target.png);
    const webpPath = path.join(ROOT, target.webp);
    const png = fs.readFileSync(pngPath);
    const webp = fs.readFileSync(webpPath);
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', target.id + ' PNG');
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], target.size, target.id + ' dimensiones PNG');
    assert.equal(webp.subarray(0, 4).toString(), 'RIFF', target.id + ' cabecera RIFF');
    assert.equal(webp.subarray(8, 12).toString(), 'WEBP', target.id + ' formato WebP');
    assert.ok(webp.length > 10_000 && webp.length < 1_000_000, target.id + ' WebP comprimido');
    assert.ok(sw.includes('"' + target.webp + '"'), target.id + ' en precarga PWA');
  }
});

test('V60.22.0 renueva la versión del juego, los módulos cambiados y la caché PWA', () => {
  const html = fs.readFileSync(path.join(ROOT, 'Se_Me_Fue_El_Camion.html'), 'utf8');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.equal(NS.CONFIG.version, '60.22.0');
  assert.match(sw, /CACHE_PREFIX \+ '60\.22\.0'/);
  for (const [file, v] of [['js/core/config.js', '60.22.0'], ['js/core/boss_rush.js', '60.21.0'], ['js/app/render.js', '60.22.0'], ['js/app/chase_render.js', '60.21.0'], ['js/app/motocross_render.js', '60.22.0'], ['js/app/boss_rush_render.js', '60.21.0'], ['js/app/input.js', '60.21.0'], ['js/app/ui.js', '60.22.0'], ['js/app/main.js', '60.22.0']]) {
    assert.ok(html.includes('<script src="' + file + '?v=' + v + '"></script>'), 'HTML: ' + file);
    assert.ok(sw.includes('"' + file + '?v=' + v + '"'), 'PWA: ' + file);
  }
});
