# Propuesta V60.17 — línea «¡otro gato!»

Audio recibido por WhatsApp y remasterizado para integración en el juego.

## Archivos

- `sofia_otro_gato_whatsapp_remaster.wav`: versión recomendada para el juego, PCM 16-bit, mono, 48 kHz.
- `sofia_otro_gato_whatsapp_remaster.mp3`: alternativa comprimida, 192 kbps, mono, 48 kHz.

## Ajustes aplicados

Se sustituyó por el nuevo remaster recibido: se redujo de forma conservadora el sonido de fondo, se limpiaron graves y agudos molestos, se aplicó compresión suave, normalización aproximada a -16 LUFS y limitación para evitar saturación. La interpretación completa del nuevo archivo se conserva; duración del WAV integrado: aproximadamente 2,07 s.

## Integración sugerida

Usar el WAV como línea de voz en el evento de aparición de otro gato. La rama de propuesta ya conecta este WAV desde `js/app/audio.js`; `main` permanece sin cambios hasta revisar el Pull Request.


## Efectos de cross y armas

- `motocross_motor_loop.mp3`: loop continuo del motor de la moto de cross; se reproduce solo en el nivel `cross` y adapta su velocidad y ganancia a la velocidad y al nitro.
- `motocross_engine_rev.mp3`: aceleración breve del motor, conectada al evento `nitro`.
- `arma_disparo_arcade.mp3`: disparo arcade conectado al evento `shoot` de armas y enemigos; el tono Web Audio original queda como respaldo si el archivo no puede reproducirse.

La rama de propuesta precarga los tres archivos desde `game/sw.js`; `main` no se modifica.
