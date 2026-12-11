# Propuesta V60.17 — línea «¡otro gato!»

Audio recibido por WhatsApp y remasterizado para integración en el juego.

## Archivos

- `sofia_otro_gato_whatsapp_remaster.wav`: versión recomendada para el juego, PCM 16-bit, mono, 48 kHz.
- `sofia_otro_gato_whatsapp_remaster.mp3`: alternativa comprimida, 192 kbps, mono, 48 kHz.

## Ajustes aplicados

Se retiraron los primeros 0,5 segundos con ruido de fondo, se aplicó limpieza ligera, compresión suave, normalización aproximada a -16 LUFS, limitación de pico y una cola corta para evitar cortes bruscos. La interpretación original se conserva.

## Integración sugerida

Usar el WAV como línea de voz en el evento de aparición de otro gato. La rama de propuesta ya conecta este WAV desde `js/app/audio.js`; `main` permanece sin cambios hasta revisar el Pull Request.
