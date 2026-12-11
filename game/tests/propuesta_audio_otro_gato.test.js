// Propuesta V60.17 · integración del remaster de «otro gato».
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const AUDIO_SRC = 'assets/audio/propuesta-v60.17/sofia_otro_gato_whatsapp_remaster.wav';

test('la propuesta usa el WAV remasterizado y lo precarga en el service worker', () => {
  const audio = fs.readFileSync(path.join(ROOT, 'js/app/audio.js'), 'utf8');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.ok(fs.existsSync(path.join(ROOT, AUDIO_SRC)));
  assert.ok(audio.includes(`otroGato: '${AUDIO_SRC}'`));
  assert.ok(sw.includes(`'${AUDIO_SRC}'`));
  assert.match(sw, /CACHE_PREFIX \+ '60\.16\.0-audio-propuesta'/);
});
