// Propuesta V60.17 · integración del remaster de «otro gato», cross y armas.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const AUDIO_SRC = 'assets/audio/propuesta-v60.17/sofia_otro_gato_whatsapp_remaster.wav';
const CROSS_MOTOR = 'assets/audio/propuesta-v60.17/motocross_motor_loop.mp3';
const CROSS_REV = 'assets/audio/propuesta-v60.17/motocross_engine_rev.mp3';
const WEAPON_SHOOT = 'assets/audio/propuesta-v60.17/arma_disparo_arcade.mp3';

function read(name) { return fs.readFileSync(path.join(ROOT, name), 'utf8'); }

test('la propuesta usa el WAV remasterizado y lo precarga en el service worker', () => {
  const audio = read('js/app/audio.js');
  const sw = read('sw.js');
  assert.ok(fs.existsSync(path.join(ROOT, AUDIO_SRC)));
  assert.ok(audio.includes(`otroGato: '${AUDIO_SRC}'`));
  assert.ok(sw.includes(`'${AUDIO_SRC}'`));
  assert.match(sw, /CACHE_PREFIX \+ '60\.(17\.0-audio-propuesta|18\.0|19\.0|20\.0|21\.0|22\.0|23\.0)'/);
});

test('la propuesta integra cross y disparo grabados con precarga y conexiones de juego', () => {
  const audio = read('js/app/audio.js');
  const main = read('js/app/main.js');
  const sw = read('sw.js');
  for (const file of [CROSS_MOTOR, CROSS_REV, WEAPON_SHOOT]) assert.ok(fs.existsSync(path.join(ROOT, file)), file);
  for (const file of [CROSS_MOTOR, CROSS_REV, WEAPON_SHOOT]) assert.ok(audio.includes(file), `audio.js: ${file}`);
  for (const file of [CROSS_MOTOR, CROSS_REV, WEAPON_SHOOT]) assert.ok(sw.includes(`'${file}'`), `sw.js: ${file}`);
  assert.match(audio, /theme === 'cross'/);
  assert.match(audio, /shoot: \[AUDIO\.weaponShoot/);
  assert.match(audio, /nitro: \[AUDIO\.crossRev/);
  assert.match(main, /audio\.engine\(true, 0, false\)/);
});
