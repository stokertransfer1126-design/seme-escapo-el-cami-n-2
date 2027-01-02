# V60.23.0 · Edición Guadalajara Reinventada & Opciones Premium

- **Guadalajara reinventada de arriba abajo (`assets/scenes/guadalajara_v23/`, `js/core/levels.js`, `js/core/guadalajara_tapatio.js`, `js/app/render.js`, `js/app/audio.js`):**
  - **4 nuevas pinturas panorámicas WebP q85 sin bordes estirados:** `01_centro_colonial_bajo.webp` (continuación colonial inferior/lateral), `02_plaza_jacarandas_epica.webp` (reemplaza el final borroso), `03_anden_tren_ligero_epico.webp` (reemplaza el andén estirado) y `04_guadalajara_horizonte_fiesta.webp` (horizonte de Catedral y faroles sobre el cielo superior y laterales).
  - **Cero vacío morado lateral y cero corte brusco:** integración full-bleed sobre `guadalajara`, `centro_historico` y `portales`, `topHaze` cálido translúcido y suavizado de superposición arquitectónica (`0.26`).
  - **Arquitectura Tapatía artesanal:** cornisas de cantera esculpida con ménsulas de herrería curva, pilastras coloniales difuminadas con faroles cálidos radiales, buganvilias y medallones de talavera.
  - **Props artesanales + Globos de Cantoya:** rediseño total de carritos de Tejuino/Tortas/Elotes (ruedas con rayos, vitrina, vapor), bocina de mariachi barnizada con sombrero bordado, tótem LED `R6`, huacales de naranjas y toldos festivos; **1 Globo de Cantoya interactivo por tramo** que recarga *dash* aéreo (`+300 PTS × racha`, `+2 ◆`, `+26` Fiesta, `lanternPop` SFX, cero alteración de físicas) y fanfarria de mariachi en terceras durante *Fiesta Tapatía*.
  - **Ruta dual:** **Clásica (14 tramos)** o **Tour Épico (5 distritos curados: Centro → Tlaquepaque → Parque Metropolitano → Andén Tren Ligero → Plaza de las Jacarandas)** con selector directo (`#gdlRoutePill`) en el menú.
- **Mejora integral de los puntos más débiles del resto del juego (`js/app/render.js`, `js/app/chase_render.js`, `js/app/boss_rush_render.js`, `js/app/depth_layers.js`):**
  - **El Submarino:** portales de burbuja bioluminiscentes sin bordes negros, ostras nácar 3D estriadas con haz de luz, cofres de roble/latón dorado y caracolas en espiral rosada.
  - **El Espacio:** plataformas móviles sci-fi anti-gravedad con propulsores gemelos de plasma, halos orbitales y estrellas fugaces.
  - **La Escuela:** barda de mampostería cálida con guardapolvo terracota, juntas escalonadas, remate de concreto y destellos de vidrio; columpio tubular sombreado con cadenas y llanta labrada.
  - **La Calzada:** autos, patrullas, SUVs Zopilotes, motos y tráiler blindado con degradados metálicos, parabrisas reflectantes, haces de faros, reflejos de sirena y remaches/llamas de escape.
  - **Torneo de Jefes:** separación limpia entre `★ ¡ATURDIDO! ×1.5 DAÑO ★` y números flotantes escalonados (`±28`), más focos temáticos y partículas ambientales.
- **Suite de Opciones Premium (`Se_Me_Fue_El_Camion.html`, `css/v60_pro.css`, `js/app/main.js`, `js/app/ui.js`):**
  - **4 Perfiles Rápidos de 1 clic:** `🎬 CINE`, `⚡ ARCADE PRO`, `💚 ACCESIBLE` y `🔋 FLUIDO`.
  - **5 nuevas opciones persistentes:** `graphics` (`ultra`/`alta`/`rendimiento`), `camMode` (`dinamica`/`clasica`), `weatherFx` (`vivo`/`suave`/`apagado`), `hudGuide` (`completo`/`minimal`/`pro`) y `gdlRoute` (`clasica`/`epica`).

# V60.22.0 · Edición Épica (Reconstrucción Integral de Huentitán, Metro L3, Aula Secreta, Interiores y Pista de Cross)

- **Barranca de Huentitán reconstruida (`SPECIAL_MISSIONS.huentitan`, 3 etapas épicas):**
  - Pasa de 1 tramo reciclado a **3 escenarios propios**: *Mirador Dr. Atl y Malacate* (`barranca_verde.webp`, liana oscilante `arc`), *Puente de Arcediano y Río Santiago* (`02_puente_arcediano_rapidos.webp`, laguna nadable, piraña furiosa y Murciélago Rey) y *Cascadas Termales y Templo del Cañón* (`03_cascadas_termales_templo.webp`, terrazas simétricas, géiser y *Señor de la Barranca*).
  - **2 cascadas escénicas** por etapa que recargan *dash* aéreo y suman racha, más final temático propio: **Cabina del Teleférico** sobre el Río Santiago turquesa.
- **Metro Línea 3 reconstruido (`SPECIAL_MISSIONS.metro_l3`, 3 etapas épicas):**
  - Pasa de 1 tramo a **3 escenarios propios**: *Viaducto Elevado Ávila Camacho* (`01_viaducto_elevado_l3.webp`), *Bóveda de Transbordo y Doble Vía* (`metro_linea3.webp`) y *Gran Terminal Subterránea Catedral L3* (`03_gran_terminal_catedral_l3.webp`), con `robot_centinela` con patrón de abanico de 3 orbes al enfurecerse.
  - **2 arcos de energía L3** por etapa, refugios de tren validados en las 3 dificultades, perfiles `TOXI_STYLE` propios y final temático **Tren Expreso Línea 3**.
- **Aula Secreta y 22+ cámaras interiores ilustradas (`SECRET_ROOMS.aula_escolar`, `drawRoomBackground`):**
  - *Aula Secreta del Archivo* remasterizada (`scale: 0.78`, 10 repisas alineadas al mobiliario con saltos cómodos, 22 cristales, corazón, 6 enemigos incluyendo `maestro` de 7 HP, haces de sol, aura cian del portal y resaltes cálidos en bordes).
  - *Submarino* reutiliza las 3 pinturas `underwater/v59/*.webp` (cáusticas y burbujas), *Espacio* estrena `room_boveda_lunar.webp` (escáner y estrellas), *Barranca* usa `gruta_cascada.webp` (luciérnagas), *Metro L3* estrena *Control Técnico L3* (mapa LED animado) y *Guadalajara* estrena `room_boveda_tapatia.webp` (faroles y reflejos).
- **Pista de Cross evolucionada (`js/core/motocross.js`, `js/app/motocross_render.js`):**
  - Cada pista tiene ahora su propio panorama (`pista_cross.webp`, `pista_canon_roca.webp`, `pista_volcan_nocturno.webp` con resplandor de cráter y brasas), **aros de fuego aéreos** (`+350 pts`, `+28` nitro, turbo y fuegos artificiales), **cajas acrobáticas destruibles** (`+2 ◆`, `+180 pts`, `+15` nitro sin frenar) y fuegos artificiales en aterrizajes perfectos.

# V60.21.0 · Edición Maestra (Pulido Meticuloso Total: Espejo 100 % Legible, Proyectiles/Telegrafías Artesanales, Móvil/Mando, Auras en Motos y Logros Integrados)

- **Modo Espejo 100 % consistente en campaña y Torneo de Jefes (`js/app/render.js`, `js/app/boss_rush_render.js`, `js/app/input.js`):**
  - `render.js` (`text`) y `boss_rush_render.js` (`mText`) detectan automáticamente la matriz espejada (`ctx.getTransform().a < 0`) y contra-voltean localmente cada rótulo (escuela, estaciones, `LUNA`/`MORITA`, `¡CUIDADO!`, `▲ IMPULSO ▲`, `★ ¡ATURDIDO!`, números flotantes y `✦ ¡PARRY!`) para que todos los textos del mundo se lean siempre al derecho.
  - `input.js` corrige la simetría de controles `← / →` cuando **Modo Espejo** está activo dentro del **Torneo de Jefes** (manteniendo sin invertir *La Calzada* y *Pista de Cross*), añade **gatillo `LT` en mando** para lanzar **⚡ Onda Estelar** y reconoce `F/Q/R` al ocultar controles táctiles en PC.
- **Torneo de Jefes artesanal (`js/app/boss_rush_render.js`, `js/core/boss_rush.js`):**
  - **Proyectiles animados únicos por jefe (`drawProjectile`):** chanclas búmeran giratorias y barriles con mecha para *Doña Tóxica*, olas cortantes y columnas de géiser para *Poseidón*, orbes de plasma con anillo orbital para el *Emperador Marciano*, ondas de choque rasas, piedras/borradores giratorios y **destello cian de ventana de PARRY** al acercarse a Sofía.
  - **Telegrafías claras antes de cada ataque:** carril de peligro con flechas `>>>` para cargas/turbo, mira parabólica de impacto para saltos *slam*, círculos burbujeantes antes de géiseres y grieta dimensional en teletransportes.
  - **Animación multi-cuadro para los 6 jefes** (Perro Furioso, Maestro Enojón, Dueño del Perro, Poseidón, Emperador Marciano y Doña Tóxica sobre una **Moto Turbo** rediseñada con faro dorado, carenado metálico, manubrio y llantas con rayos giratorios) y separación automática de números flotantes respecto a las plataformas.
- **Controles táctiles, Auras unificadas, Audio táctil y Carrera integrada (`css/v60_pro.css`, `js/app/chase_render.js`, `js/app/motocross_render.js`, `js/app/main.js`, `js/app/ui.js`, `Se_Me_Fue_El_Camion.html`):**
  - **Botón táctil `⚡ SUPER` corregido en móvil:** anclado absolutamente debajo de `🐾 GATAS` (con soporte `body.lefty`, pantallas ≤390 px y paisaje compacto) con anillo cónico de carga (`--super`), pulso `.ready` al 100 % y sincronización de recarga de `🐾 GATAS`.
  - **Auras Evolution y Modo Turbo ×1.35 en TODOS los modos:** las llamas de nitro, polvo turbo y rayos de velocidad en *La Calzada* y *Pista de Cross* adoptan el Aura elegida (incluyendo Nitro Arcoíris) y responden a Turbo ×1.35.
  - **Micro-SFX masterizados conectados:** `comboUp` en hitos de combo (`×3/×5/×8/×12`), `bossPhase` en Fase II de campaña, `lowHealth` al quedar con `1 ♥` y `uiHover` discreto en escritorio tras desbloquear audio.
  - **Progreso, Guía y Restaurar Evolution:** el Torneo de Jefes ahora alimenta las estadísticas de carrera (`bosses`, `cats`, `gems`, `deaths`) y desbloquea logros en vivo; `🏆 LOGROS` muestra tus récords de Torneo de Jefes y Speedrun; `#evolutionPanel` suma el botón **`↺ RESTAURAR`** en 1 toque y `#guide` documenta todas las mecánicas nuevas.

# V60.20.0 · Edición Evolution (Torneo de Jefes 6 Rondas, Medidor de Estilo D→SSS, Centro Evolution, Speedrun, Turbo/Espejo, Auras y Filtros)

- **Nuevo modo arcade · ⚔️ Torneo de Jefes (Boss Rush Arena · 6 rondas) (`js/core/boss_rush.js`, `js/app/boss_rush_render.js`):**
  - Arena multinivel con 6 jefes consecutivos en escenarios temáticos: **Perro Furioso**, **El Maestro Enojón** (sprites animados desde `atlas.png`), **Dueño del Perro**, **Poseidón · Rey del Mar**, **Emperador Marciano** y la jefa final inédita **Doña Tóxica · Moto Turbo** (con pasadas turbo, chanclas búmeran y barriles).
  - **Mecánicas nuevas de combate:** doble salto, plataformas trampolín, **PARRY** con patada o *dash* para romper proyectiles (`+180 pts`, `+16` de Super), asistencia de **Luna y Morita** (aturde al jefe y suelta orbes de vida/energía), **⚡ Onda Estelar [F / Q / botón ⚡ SUPER]** al 100 % que limpia proyectiles e inflige daño masivo, Fase II al ≤50 % HP, cámara lenta al K.O., calificación `C → S+` y recompensa de cristales directo al banco (`+25 ◆` por ronda + bono de campeona).
- **Sistema Evolution y Medidor de Estilo en vivo (`js/core/evolution.js`, `js/app/render.js`, `js/app/ui.js`, `js/app/main.js`, `css/v60_pro.css`):**
  - **Medidor de Estilo Arcade (`D → C → B → A → S → SS → SSS`):** recompensa variedad de acciones en toda la campaña y el Torneo de Jefes con halo especial al alcanzar `SSS` (100 % opt-in en capa visual durante campaña para mantener determinismo de replays).
  - **Centro Evolution (`#evolutionPanel` + accesos rápidos `.evoQuickBar` y `⚡ MODOS`):**
    - **⏱️ Modo Speedrun:** cronómetro de milisegundos, parciales por tramo con delta frente a tu récord personal (`PB`) y reinicio rápido con la tecla **`R`**.
    - **⚡ Modo Turbo ×1.35:** acelera la acción un 35 % en campaña y Torneo de Jefes.
    - **🪞 Modo Espejo:** invierte horizontalmente el mundo y los controles `← / →` en niveles de plataformas (manteniendo HUD y popups siempre legibles).
    - **Estudio de Auras de Sofía (5 estilos):** Clásica, Solar, Galáctica, Esmeralda y **Arcoíris** animada aplicada a estelas, *dash*, fiebre y Onda Estelar.
    - **Filtros de Atmósfera GPU (5 estilos):** Original HD, **Neón Cyber**, **Cine Dorado**, **Arcade CRT** (con *scanlines*) y **Noche Estelar**.
- **Banda sonora y efectos nuevos (`js/app/audio.js`):**
  - Nuevo tema sintético de combate **`bossrush` a 152 BPM** con doble bombo y 5 SFX dedicados (`superBlast`, `styleUp`, `bossKo`, `roundStart`, `parry`).

# V60.19.0 · Edición Premium Completa (Game Feel AAA, Audio Masterizado, HUD/Menú Pro y ZIP Optimizado)

- **Correcciones críticas de QA (P1 / P2 / P3):**
  - **Sin HUDs encimados en Guadalajara (`js/app/render.js`):** `drawGuadalajaraHud` cede limpiamente en *Barranca Verde* y *Metro Línea 3*, `drawHuentitanMetroHud` corrige su escala HiDPI (`cw / dpr` con `setTransform(dpr, …)`), respeta el cartel de capítulo (`bannerOn`) y dibuja avisos flotantes con contorno; además el aviso `TREN L3` se sujeta debajo de la franja del HUD superior para no solaparse.
  - **Estabilidad en niveles especiales y limpieza de HUD (`js/core/world.js`, `js/app/ui.js`):** `world.js` garantiza `chapter.title` válido para *Barranca de Huentitán* y *Metro Línea 3* (corrigiendo el `TypeError` al entrar), `paintStops` muestra las misiones reales de ambos niveles y `clearOverlays()` oculta `#builderHud` al cambiar de Parafalls a *Pista de Cross*, *La Calzada* o al menú.
  - **Cinemática y pluralización limpias (`js/app/ui.js`, `Se_Me_Fue_El_Camion.html`):** `CINEMATIC[2]` apunta al WebP precargado (`terminal_guadalajara_amanecer.webp`) y el HUD alterna dinámicamente entre `1 CRISTAL` y `N CRISTALES`.
- **Game Feel y Pulido Visual Premium (100 % capa visual, cero deriva en replays):**
  - **Estelas de velocidad (`drawPlayerAfterimages`):** siluetas luminosas y trazos de movimiento detrás de Sofía en *dash*, patadas rápidas y modos especiales (*Fever*).
  - **Números y logros flotantes (`drawFloatingPopups`):** popups animados con contorno sobre la acción (`+1 ◆`, `+N`, `¡COMBO ×N!`, `♥ +1 VIDA`, `◈ ¡ESCUDO!`).
  - **Barra cinemática universal de jefes (`drawUniversalBossHud`):** medidor inferior con nombre del jefe, drenaje blanco retardado al golpearlo, muescas de HP, brillo de Fase II y pista de combate en vivo (`¡ATURDIDO · ATACA!` / `¡ESQUIVA!`) para todos los jefes (sin duplicar `#poseidonMeter`).
  - **Post-procesado sutil (`drawPremiumPostFx`, `js/app/motocross_render.js`, `js/app/chase_render.js`):** viñeta cinematográfica suave, aura lateral radiante en modos *Fever*, líneas periféricas de velocidad (dash, caída rápida y nitro en *Pista de Cross*) y pulso carmesí en bordes al quedar con `1 ♥`.
- **Interfaz, Menú Móvil y Audio Masterizado (`css/v60_pro.css`, `js/app/audio.js`):**
  - **HUD de vidrio pulido y móvil vertical:** `#hud .pill` con brillo superior, animación `.hudPop` al sumar puntos/cristales, pulso `.lowLife`, controles táctiles discretos en escritorio con ratón y botón **`JUGAR`** fijo (`position: sticky`) en teléfonos verticales.
  - **Masterización Web Audio (`masterOut`):** bus compresor/limitador (`DynamicsCompressorNode`) que evita saturación al superponer música y varios SFX, racha musical pentatónica al juntar cristales seguidos y nuevos micro-SFX (`uiHover`, `comboUp`, `bossPhase`, `lowHealth`).
- **Distribución ZIP optimizada:** empaquetado limpio sin archivos de desarrollo ni PNGs fuente duplicados con versión WebP (~53 MB ahorrados, `0` recursos faltantes en `sw.js`).

# V60.18.0 · Mejora Completa Nivel por Nivel (Sin Cortes Cielo→Azoteas, Arquitectura Propia) + Roblox Completo

- **Puentes arquitectónicos y atmosféricos entre tramos de Guadalajara (`js/app/render.js`):**
  - Nueva función `drawTramoHorizonBridge` aplicada tanto sobre las franjas de fondo (`drawSceneBands`) como sobre paneles trazados (`joinOverPanel`) para unir cada tramo con continuidad visual (siluetas de azoteas con pretiles/tinacos/antenas/cúpulas y guirnaldas de papel picado, túnel con franja vino en Metro L3, acantilados verdes con lianas en Barranca y copas frondosas en Parque Metropolitano), eliminando saltos secos del cielo a las azoteas.
- **Identidad visual única nivel por nivel (`js/app/render.js`, `js/app/depth_layers.js`):**
  - `drawNeighborhood` abandona el estilo genérico y dibuja detalles propios en cada tramo de Guadalajara: muros de roca con helechos y luciérnagas en *Barranca Verde*, troncos y faroles en *Parque Metropolitano*, azulejo y franja vino en *Metro L3*, toldos rayados en *Mercado Tapatío*, fachadas coloridas con buganvilias en *Tlaquepaque*, pretiles con tinacos y antenas en *Azoteas*, arcos de cantera en *Centro/Portales/Zapopan*, señalización de terminal en *Arcadas/Andén* y racimos violetas / neón nocturno en *Plaza de las Jacarandas* y *Colonias de Noche*.
  - `depth_layers.js` añade pétalos de `buganvilia` en *Tlaquepaque/Mercado* y motas cálidas nocturnas en tramos nocturnos.
- **Parafalls Roblox · Construcción, Demolición y Rebrote (`js/core/parafalls_roblox.js`, `js/core/game.js`, `js/app/render.js`, `js/app/audio.js`, `js/app/ui.js`):**
  - **Romper bloques construidos (`tryBreakBlock`):** al patear o hacer *dash* contra un bloque Roblox colocado (que no estés pisando), se destruye con partículas y SFX `blockBreak`, devolviendo `+1` madera (`🪵`) y `+40 PTS`.
  - **Vista previa fantasma y ayuda en HUD:** mientras Sofía tiene madera disponible, se proyecta la silueta translúcida con *studs* del bloque antes de construir, acompañada de la guía `[↓ / S] CONSTRUIR BLOQUE ROBLOX · PATEA PARA ROMPER`.
  - **Rebrote de árboles y súper tala:** los árboles talados rebrotan automáticamente a los `14 s` (`treeRegrow`) y en **Modo Hyper Blox** se talan de 1 solo golpe; el resumen final incluye árboles talados y bloques construidos.
- **Audio remasterizado integrado (`js/app/audio.js`, `js/app/main.js`, `sw.js`, `assets/audio/propuesta-v60.17/`):**
  - Integración de los audios remasterizados de *«¡otro gato!»* (WAV), motor continuo en *Pista de Cross* (`crossEngine`) y disparo arcade en armas.
  - Sincronización de versión `60.18.0` en `js/core/config.js`, `Se_Me_Fue_El_Camion.html` y `sw.js`.

# V60.17.0 · Parafalls Roblox (Talar Árboles + Construcción Libre) + Transiciones Suaves sin Cortes

- **Nivel de Roblox (Parafalls · Cascadas del Cielo) (`js/core/parafalls_roblox.js`, `js/core/game.js`, `js/app/render.js`, `js/app/audio.js`):**
  - **9 Árboles Roblox Talables (3 por tramo):** estilo bloque/voxel con *studs*, barra de vida (`3` golpes con patada, dash o caída), sacudida con astillas/hojas, animación de tala y caída, que otorgan **`+2` madera Roblox (`🪵`, hasta `12`)**, `+2` cristales, `+220 PTS × racha` y `+20` energía **Hyper Blox**.
  - **Construcción libre de bloques Roblox (`tryPlaceBlock`):** en el aire, en suelo sólido o avanzando, al pulsar **BAJAR (`S/↓`)** con madera disponible se coloca un bloque/puente sólido con *studs* (`88×14`, paleta Roblox, hasta `12` bloques activos simultáneos) directamente en `W.platforms` para crear puentes, escalones y atajos; arranca con `2` de madera desde el inicio.
  - **HUD y sonido:** el panel superior de Parafalls muestra **`🌳 árboles`** y **`🪵 madera`**, con 3 efectos nuevos (`woodChop`, `treeFall`, `blockPlace`).
- **Transiciones atmosféricas más naturales entre tramos de Guadalajara (`js/app/render.js`):**
  - Ampliación del puente de fundido vertical (`165 u` en franjas y hasta `115 u` sobre paneles pintados) con bruma arquitectónica para evitar saltos bruscos del cielo a las azoteas al bajar entre tramos.
  - Sincronización de versión `60.17.0` en `js/core/config.js`, `Se_Me_Fue_El_Camion.html` y `sw.js`.

# V60.16.0 · Niveles Dedicados: Barranca de Huentitán y Metro Línea 3

- **Acceso directo desde el menú principal (`js/core/levels.js`, `js/app/ui.js`, `css/v60_pro.css`, `js/app/main.js`):**
  - **🌿 BARRANCA DE HUENTITÁN (`huentitan`):** nueva tarjeta dedicada en el menú principal con arte propio, vista previa, banda sonora original (*BARRANCA DE HUENTITÁN · AVENTURA*) y pantalla de victoria con desglose de rango y bono de cristales.
  - **🚇 METRO LÍNEA 3 (`metro_l3`):** nueva tarjeta dedicada en el menú principal con arte propio, vista previa, banda sonora original (*METRO LÍNEA 3 · EXPRÉS NOCTURNO*) y pantalla de victoria con desglose de rango y bono de cristales.
- **Nuevas dinámicas interactivas deterministas (`js/core/huentitan_metro.js`, `js/app/render.js`, `js/app/audio.js`, `js/core/game.js`):**
  - **Barranca de Huentitán:** 3 Miradores panorámicos con telescopio y banderín, 6 Pitayas silvestres luminosas (curan `+1 ♥` o dan `+3 ◆`), 3 Tótems de Eco del Cañón (aturden enemigos cercanos `2.5 s`), 3 Corrientes Térmicas ascendentes, aves ambientales planeando y **¡MODO ESPÍRITU DE LA BARRANCA!** (`9 s`, `×2` puntos, imán `185 u`, dash `2 HP`).
  - **Metro Línea 3 (Mi Tren):** 5 Torniquetes Mi Movilidad (recargan dash aéreo), 3 Palancas de Señal Ferroviaria (aturden enemigos `2.6 s` y suman `+3 s` al reloj de contrarreloj), 5 Boletos Dorados Exprés, 3 Muelles de Andén y **¡MODO TREN EXPRÉS L3!** (`9 s`, `×2` puntos, imán `190 u`, dash `2 HP`).
  - Ambas mecánicas funcionan tanto al jugarlos desde sus tarjetas dedicadas como al cruzarlos dentro de la campaña de Guadalajara.
  - 6 efectos de sonido nuevos (`miradorPing`, `pitayaPop`, `canyonEcho`, `turnstileBeep`, `signalSwitch`, `expressStart`) + integración con el modo Fever de la banda sonora.
  - Sincronización de versión `60.16.0` en `js/core/config.js`, `Se_Me_Fue_El_Camion.html` y `sw.js`.

# V60.15.0 · Menú Principal Pro y Optimizado

- **Rediseño visual profesional (`Se_Me_Fue_El_Camion.html`, `css/v60_pro.css`, `js/app/ui.js`):**
  - **Encabezado flotante con efecto vidrio esmerilado (`.menuHead`):** incorpora 3 tarjetas KPI alineadas (**`% COMPLETADO`** con barra animada, **`◆ BANCO`** de cristales en vivo y **`OBJETOS 0/6`**).
  - **Tarjetas de mundos de alto contraste:** bordes nítidos, realce superior interno, anillo luminoso del color de cada mundo al seleccionar, medallas metálicas de rango (`S/A/B/C`) y barra de avance inferior.
  - **Consola de lanzamiento y vista previa (`.menuPlayCol`, `.worldHero`):** insignia de **banda sonora en vivo (`#worldTrack`)** para cada mundo, tarjeta de misión con borde de acento (`#tramoInfo`), selector táctil de paradas (`#tramos`), botón **`JUGAR`** con relieve 3D siempre despejado y barra inferior tipo *dock* de 5 accesos.
- **Optimización real de rendimiento (`js/app/ui.js`, `css/v60_pro.css`, `js/app/main.js`):**
  - **Reciclaje de nodos DOM en `paintMenu`:** las 7 tarjetas de mundo se crean una sola vez y solo actualizan atributos/texto cuando cambian; `#tramos` y `#collection` usan caché por clave y `DocumentFragment`.
  - **Cero reflow síncrono:** reemplazo de `void menuEl.offsetWidth` por `requestAnimationFrame` al cambiar de mundo.
  - **CSS 100 % GPU:** eliminación del costoso `filter: blur()` sobre el fondo animado a pantalla completa + `contain: layout style` en las columnas del menú.
  - **Ahorro >92 % de repintado inactivo:** el canvas detrás del menú opaco pasa de repintarse cada `90 ms` a `1200 ms`.
  - Sincronización de versión `60.15.0` en `js/core/config.js`, `Se_Me_Fue_El_Camion.html` y `sw.js`.

# V60.14.0 · Banda Sonora Multimundo + Frames Completos de Sofía (Uniforme, Rosa y Astronauta)

- **Banda sonora dinámica por mundo (`js/app/audio.js`, `js/app/main.js`):**
  - **4 composiciones originales sintetizadas en Web Audio (32 pasos, bajo + colchón armónico + melodía principal + batería kick/snare/hi-hat, sincronizadas al tempo y al volumen del jugador):**
    - `espacial`: **LUNA HUECA · SYNTHWAVE** (Am–F–C–G, atmósfera espacial retro).
    - `parafalls`: **CASCADAS DEL CIELO · OBBY POP** (C–G–Am–F, energético y brillante).
    - `cross`: **PISTA DE CROSS · FREESTYLE ROCK** (Em–G–A–B, guitarras/sinte con empuje).
    - `calzada`: **LA CALZADA · PERSECUCIÓN NOCTURNA** (Dm–Bb–C–A, tensión de persecución en moto).
  - **Conservación de temas clásicos:** `escuela` y `guadalajara` mantienen `cancion_fondo_v40.mp3`, y `submarino` mantiene `mar_chinos_de_seda_fondo_v58_3.mp3`; el ambiente callejero se silencia automáticamente en `espacial`, `parafalls` y `cross`.
  - **Capa musical dinámica Fever (`audio.setFever`):** al activar cualquier modo especial (*¡Hora del Recreo!*, *¡Fiesta Tapatía!*, *¡Marea de Poseidón!*, *Modo Supernova* o *Hyper Blox*), la música añade arpegios brillantes sobre las pistas MP3 o sube una octava la melodía y los platillos en las pistas synth.
- **16 frames faltantes generados e integrados (`js/app/render.js`, `sw.js`):**
  - **Sofía Uniforme Escolar (`assets/player/variants/uniforme/`):** `jump_01.png`, `fall_01.png`, `hurt_01.png`, `dead_01.png`, `climb_01.png`, `hang_01.png` (21/21 frames completos, sin recurrir al vestido rojo).
  - **Sofía Rosa (`assets/player/variants/rosa/`):** `jump_01.png`, `fall_01.png`, `hurt_01.png`, `dead_01.png`, `climb_01.png`, `hang_01.png` (21/21 frames completos).
  - **Sofía Astronauta (`assets/player/astronauta/`):** `climb.webp`, `hang.webp`, `dead.webp` y pose dedicada `jetpack.webp` para el propulsor lunar (19/19 frames completos).
  - Sincronización de versión `60.14.0` en `js/core/config.js`, `Se_Me_Fue_El_Camion.html` y `sw.js`.

# V60.13.0 · Misión 3: El Submarino (Aventura Abisal Interactiva)

- **Nuevo sistema marino determinista aislado a `submarino` (`js/core/submarino_abisal.js`, sin DOM, repartido en los 3 tramos: La Isla, La Ciudad Hundida y El Abismo):**
  - **9 Perlas Abisales Gigantes (3 por tramo):** ostras luminosas que recargan el dash y otorgan `+300 PTS × racha`, `+2 cristales` y `+28` carga **MAREA DE POSEIDÓN**.
  - **9 Aros de Corriente Turbo (3 por tramo):** aros de burbujas que encadenan la **Racha Marina (`×1..×5`)**, recargan el dash aéreo, dan `+180 PTS × racha`, `+1 cristal` y `+22` carga Marea.
  - **6 Cofres del Tesoro Hundido (2 por tramo):** al patearlos o hacer dash se abren con lluvia de burbujas doradas, `+1 ♥` si falta vida (o `+4 cristales` si está llena), `+260 PTS × racha` y `+26` carga Marea.
  - **6 Caracolas Sónicas (2 por tramo):** al golpearlas lanzan ondas acústicas submarinas que **aturden por `2,5 s` a enemigos marinos cercanos**, con `+250 PTS × racha`, `+2 cristales` y `+25` carga Marea.
  - **¡MODO MAREA DE POSEIDÓN! (`9 s` al llegar a `100`):** aura oceánica turquesa/dorada, imán de cristales (`190 u`), puntuación `×2` y dash potenciado (`2 HP`).
- **Detalle ambiental, HUD, Audio y Resultados (`js/app/render.js`, `js/app/audio.js`, `js/app/ui.js`):**
  - Columnas de burbujas bioluminiscentes en los tramos sumergidos, panel superior compacto (`🦪 / 🫧 / 💰 / 🐚` + barra **🔱 MAREA DE POSEIDÓN**), 5 efectos marinos sintetizados (`pearlGet`, `bubbleRing`, `chestOpen`, `conchWave`, `mareaStart`), tarjeta **`AVENTURA ABISAL (Rango S/A/B/C)`** en victoria y récords guardados en `save.submarinoAbisal` con bono al banco de cristales.
  - Sincronización de versión `60.13.0` en `js/core/config.js`, `Se_Me_Fue_El_Camion.html` y `sw.js`.

## QA V60.13.0

- `node --test tests/v60_13_submarino_abisal.test.js`: 3/3; `node --test tests/campaign_progress.test.js`: 6/6; `node --test tests/web_delivery.test.js`: 5/5; suite completa `272/272` (0 fallos).
- `node --check` en todos los módulos modificados y nuevos (`sw.js` incluido): sin errores.
- No probado en un teléfono Android físico ni empaquetado en APK.

# V60.12.0 · Misión 2: Guadalajara (Vida Tapatía Interactiva · Ruta 6)

- **Nuevo sistema tapatío determinista aislado a `guadalajara` (`js/core/guadalajara_tapatio.js`, sin DOM, repartido en los 14 tramos):**
  - **14 Carritos de Tejuino, Tortas Ahogadas y Elotes (1 por tramo):** puestitos callejeros con toldo rayado y vapor; otorgan `+1 ♥` (o **Escudo Tapatío** si la vida está llena), `+250 PTS × racha`, `+2 cristales` y `+28` carga **¡FIESTA TAPATÍA!**.
  - **14 Bocinas de Mariachi con sombrero charro (1 por tramo):** tocan fanfarria de trompetas, lanzan notas doradas y **aturden por `2,6 s` a enemigos cercanos**, con `+280 PTS × racha`, `+2 cristales` y `+30` carga Fiesta.
  - **14 Paradas Exprés Ruta 6 (1 por tramo):** señal azul/amarilla `R6` que registra el paso, recarga el dash aéreo, otorga `+180 PTS × racha`, `+1 cristal` y `+20` carga Fiesta.
  - **14 Huacales de Naranjas (1 por tramo):** al patearlos o usar dash estallan golpeando enemigos cercanos (`+200 PTS × racha`, `+2 cristales`, `+22` carga Fiesta).
  - **14 Toldos Tapatíos saltarines (1 por tramo):** impulsan hacia arriba (`vy = -670`) al saltar manteniendo `SALTAR`.
  - **¡MODO FIESTA TAPATÍA! (`9 s` al llegar a `100`):** lluvia de pétalos de jacaranda y chispas doradas, aura violeta/dorada en Sofía, imán de cristales (`185 u`), puntuación `×2` y dash potenciado (`2 HP`).
- **Detalle ambiental, HUD, Audio y Resultados (`js/app/render.js`, `js/app/audio.js`, `js/app/ui.js`):**
  - Guirnaldas de focos cálidos y sombrillas coloridas (en Centro Histórico, Mercado Tapatío y Tlaquepaque), HUD superior compacto (`🥤 / 🎺 / 🚏 / 🍊` + barra **🎺 FIESTA TAPATÍA**), 5 efectos tapatíos sintetizados (`tejuinoSip`, `mariachiFanfare`, `rutaStop`, `crateBurst`, `fiestaStart`), tarjeta **`RUTA TAPATÍA (Rango S/A/B/C)`** en victoria y récords guardados en `save.guadalajaraTapatio` con bono al banco de cristales.
  - Sincronización de versión `60.12.0` en `js/core/config.js`, `Se_Me_Fue_El_Camion.html` y `sw.js`.

## QA V60.12.0

- `node --test tests/v60_12_guadalajara_tapatio.test.js`: 3/3; `node --test tests/campaign_progress.test.js`: 6/6; `node --test tests/web_delivery.test.js`: 5/5; suite completa `269/269` (0 fallos).
- `node --check` en todos los módulos modificados y nuevos (`sw.js` incluido): sin errores.
- No probado en un teléfono Android físico ni empaquetado en APK.

# V60.11.0 · Misión 1: La Escuela (Posada Escolar Interactiva y Detalle Ambiental)

- **Nuevo sistema interactivo escolar aislado a `escuela` (`js/core/escuela_posada.js`, sin DOM):**
  - **9 Piñatas de la Posada (3 por tramo):** estrellas mexicanas de 7 picos con flecos y física de péndulo colgando de cuerdas; al golpearlas (2 golpes o 1 con dash/Recreo) explotan en dulces, confeti multicolor, `+3 cristales`, `+300 PTS × racha`, `+28` carga **¡RECREO!** y escudo o corazón de apoyo.
  - **9 Casilleros Escolares (3 por tramo):** casilleros metálicos interactivos con rejillas y calcomanías; al patearlos o usar dash se abre la puerta revelando cuadernos de colores, `+2 cristales`, `+200 PTS × racha`, `+20` carga **¡RECREO!** y lonche sorpresa (`+1 ♥` si falta vida).
  - **6 Timbres Escolares (2 por tramo):** campanas rojas clásicas que vibran y lanzan ondas acústicas visibles al tocarlas/patearlas, **aturdiendo por `2,4 s` a enemigos cercanos**, con `+250 PTS × racha` y `+25` carga **¡RECREO!**.
  - **6 Pelotas Escolares (fútbol y básquet, 2 por tramo):** al patearlas o hacer dash salen disparadas rebotando y **golpean enemigos a distancia** (`⚽ ¡GOLAZO ESCOLAR!`, `+220 PTS × racha`, `+2 cristales`, `+22` carga **¡RECREO!**).
  - **6 Colchonetas de Educación Física (2 por tramo):** al saltar sobre ellas manteniendo `SALTAR`, impulsan hacia arriba (`vy = -660`) para alcanzar piñatas altas y atajos.
  - **¡MODO HORA DEL RECREO! (`9 s` al llegar a `100`):** confeti multicolor, aura festiva en Sofía, imán de cristales (`180 u`), puntuación `×2` y dash potenciado (`2 HP`).
- **Detalle ambiental, HUD, Audio y Resultados (`js/app/render.js`, `js/app/audio.js`, `js/app/ui.js`):**
  - **12 Guirnaldas de Papel Picado** con banderines troquelados de 6 colores festivos mecidos con el viento, **6 Aviones de Papel** planeando con estela punteada por los pasillos, confeti animado y HUD superior compacto (`🪅 / 🗄 / 🔔 / ⚽` + barra **🔔 HORA DEL RECREO**).
  - 6 efectos escolares sintetizados (`pinataHit`, `pinataBreak`, `lockerOpen`, `schoolBell`, `ballKick`, `recreoStart`), tarjeta `POSADA ESCOLAR (Rango S/A/B/C)` en victoria y récords guardados en `save.escuelaPosada` con bono al banco de cristales.
  - Sincronización de versión `60.11.0` en `js/core/config.js`, `Se_Me_Fue_El_Camion.html` y `sw.js`.

## QA V60.11.0

- `node --test tests/v60_11_escuela_posada.test.js`: 3/3; `node --test tests/campaign_progress.test.js`: 6/6; `node --test tests/web_delivery.test.js`: 5/5; suite completa `266/266` (0 fallos).
- `node --check` en todos los módulos modificados y nuevos (`sw.js` incluido): sin errores.
- No probado en un teléfono Android físico ni empaquetado en APK.

# V60.10.0 · El Espacio (Luna Hueca — Sistema Orbital & Propulsor Jetpack)

- **Nuevo sistema espacial determinista aislado a `espacial` (`js/core/espacial_orbital.js`, sin DOM):**
  - **Propulsor Jetpack Lunar (`js/core/physics.js`, `js/core/espacial_orbital.js`):** mantener `SALTAR` en descenso activa el propulsor con barra de combustible (`0..100`, recarga rápida en suelo `+85/s`, `+45` por aro, `+35` por célula, infinito en Modo Supernova), chorro luminoso en Sofía, mayor control lateral (`+28 %`), cero daño por caída y etiqueta táctil dinámica (`JETPACK` / `PROPULSOR`).
  - **Células Solares (6 totales):** núcleos de plasma en pedestales holográficos repartidos por Luna Hueca; cargan el Módulo de Regreso, otorgan `+300 PTS × racha`, `+2 cristales`, `+35` combustible Jetpack y `+30` carga Supernova.
  - **Aros de Impulso Gravitacional (8 totales):** anillos de plasma cian/violeta en zonas abiertas que impulsan hacia arriba al saltar/propulsarse (`vy = -290`), recargan el dash aéreo y combustible Jetpack, encadenan la **Racha Orbital (`×1..×5`)** y cargan Supernova.
  - **Antenas Satelitales (4 totales):** balizas con radar giratorio que transmiten señal a la Tierra, conceden **Escudo Orbital** o **+1 Corazón**, `+250 PTS × racha` y `+25` carga Supernova.
  - **Meteoritos Estelares desviables:** lluvia anunciada con haz luminoso de trayectoria (`1,15 s`); al patear o usar dash contra un meteorito en el aire Sofía lo desvía (`☄ METEORITO DESVIADO`, `+350 PTS × racha`, `+3 cristales`, `+40` combustible y `+35` Supernova).
  - **MODO SUPERNOVA (9 s al llegar a 100):** aura estelar dorada/violeta, **Jetpack infinito**, imán de cristales (`190 u`), puntuación `×2` y dash potenciado (`2 HP`).
- **HUD Orbital, Audio y Resultados (`js/app/render.js`, `js/app/audio.js`, `js/app/ui.js`):**
  - HUD superior compacto con contadores (`⚡ Células`, `◎ Aros`, `📡 Antenas`, `☄ Meteoritos`, racha) y barras paralelas de **JETPACK** y **SUPERNOVA** con contraste adaptable (se oculta automáticamente mientras el letrero de tramo está visible).
  - 6 efectos espaciales sintetizados (`jetpackPulse`, `spaceCell`, `spaceRing`, `spaceSat`, `meteorParry`, `supernovaOn`), desglose `DESAFÍO ORBITAL (Rango S/A/B/C)` en victoria y récords guardados en `save.espacialOrbital` con bono al banco de cristales.
  - Sincronización de versión `60.10.0` en `js/core/config.js`, `Se_Me_Fue_El_Camion.html` y `sw.js`.

## QA V60.10.0

- `node --test tests/v60_10_espacial_orbital.test.js`: 4/4; `node --test tests/campaign_progress.test.js`: 6/6 (incluyendo `espacio-route.json`); `node --test tests/*.test.js`: 263/263 (0 fallos).
- `node --check` en todos los módulos modificados y nuevos (`sw.js` incluido): sin errores.
- Verificación visual en navegador real (`1280 × 720`, 0 errores de consola y 0 peticiones fallidas):
  - Carga completa de Luna Hueca con Sofía astronauta, Luna y Morita con casco espacial, Célula Solar inicial, Aro Gravitacional, HUD Orbital superior despejado (`⚡ 1/6 · ◎ 0/8 · 📡 0/4`, barras `🚀 JETPACK` y `SUPERNOVA`) y chorro del propulsor Jetpack activo en vuelo.
- No probado en un teléfono Android físico ni empaquetado en APK.

# V60.9.0 · Manejo Simplificado de Cross, Menú Despejado, Arte de Moto/Sofía y Nubes Parallax en Parafalls

- **Manejo simplificado en Pista de Cross (`js/core/motocross.js`, `js/app/input.js`, `Se_Me_Fue_El_Camion.html`, `css/v60_pro.css`):**
  - Controles táctiles reducidos a solo 3 botones grandes e intuitivos en `crossMode`: **`↶ ATRÁS`**, **`↷ ADELANTE`** y **`⚡ ACELERAR`** (ocultando el joystick y los botones de plataformas). En teclado: `↑ / W / Espacio` aceleran y `← / →` (o `A / D`) inclinan la moto.
  - Física más fluida y disfrutable: aceleración con mejor respuesta en subidas, caballito combinado (`ACELERAR + ATRÁS`), despegue natural en rampas con nitro automático al llegar cargado a rampas pronunciadas, auto-nivelado suave al soltar la inclinación en el aire y tolerancias de aterrizaje más nobles.
- **Menú principal ajustado sin encimamientos (`css/v60_pro.css`):**
  - Reajuste de alturas de tarjetas de mundo, portada `worldHero` y pie `menuFoot` para que el botón de inicio (`#start` / `▶ JUGAR DESDE EL INICIO`) quede siempre despejado, visible y sin taparse en pantallas horizontales y verticales.
- **Nuevos assets pintados generados e integrados (`sw.js`, `js/app/motocross_render.js`, `js/app/depth_layers.js`, `js/app/render.js`, `js/app/art_data.js`):**
  - **Moto de Cross dedicada (`assets/motocross/moto_cross_sheet.webp`, 4 poses):** rodar, caballito, salto aéreo y golpe, con Sofía, llantas de tacos, suspensión naranja y Luna y Morita atrás.
  - **Nubes en parallax para Parafalls (`clouds_back.webp` y `clouds_front.webp`):** nubes pintadas con bordes suaves que fluyen detrás y por delante de las plataformas (aclarándose suavemente alrededor de Sofía).
  - **6 poses faltantes de Sofía (`assets/player/sofia/`):** `jump_01.png`, `fall_01.png`, `hurt_01.png`, `dead_01.png`, `climb_01.png` y `hang_01.png` con anclas en `art_data.js`, mapeo en `NINA` y respaldo seguro para variantes de vestuario.

## QA V60.9.0

- `node --test tests/v60_9_cross_menu_art.test.js`: 3/3; `node --test tests/*.test.js`: 259/259 (0 fallos).
- `node --check` en todos los módulos JS modificados y `sw.js`: sin errores.
- Verificación visual en navegador real (`1280 × 712`, 0 errores de consola):
  - Menú principal: `#start` completamente despejado sin solapes con tarjetas ni pie.
  - Pista de Cross: nueva moto de cross (`moto_cross_sheet.webp`) y controles táctiles reducidos a `↶ ATRÁS`, `↷ ADELANTE` y `⚡ ACELERAR`.
  - Parafalls: nubes pintadas en parallax detrás y delante de las plataformas, con suavizado de bordes aplicado para evitar cortes rectos.
- No probado en un teléfono Android físico ni empaquetado en APK.

# V60.8.0 · Parafalls Roblox Obby (Objetivos, Dinámicas y Sistema de Juego)

- **Nuevo sistema Roblox Obby aislado a Parafalls (`js/core/parafalls_roblox.js`, sin DOM):**
  - **Balizas Blox del Portal (9 totales, 3 por tramo):** pedestales cúbicos que se encienden al tocar, patear o usar dash; proyectan un rayo luminoso hacia el cielo, cargan el portal final (`PORTAL BLOX · X/9 BALIZAS` / `★ PORTAL SOBRECARGADO ★`), otorgan `+250 PTS × racha`, `+2 cristales`, `+28` de energía Hyper Blox y un bono extra al iluminar las 3 del tramo.
  - **Aros del Cielo (12 totales, 4 por tramo):** aros holográficos en pleno vuelo que impulsan hacia arriba (`vy = -310`), recargan los dashes aéreos, reinician la altura de caída, encadenan la **Racha Obby (`×1` a `×5`)** y cargan energía Hyper Blox.
  - **Resortes Blox (6 totales, 2 por tramo):** jump pads neón con bobina animada (`vy = -740`) en repisas laterales para alcanzar rutas aéreas, aros altos y balizas.
  - **Cajas de Suministros en Paracaídas / Airdrops (6 totales, 2 por tramo):** cajas cúbicas que descienden con paracaídas rojo y blanco al acercarse Sofía; al abrirlas (patada, puñetazo, dash, pisada o salto) conceden `+200 PTS × racha`, `+3 cristales`, `+34` de energía Hyper Blox y un suministro útil (escudo, corazón o `+1` tablón para los talleres de construcción).
  - **Bloques Fase Obby (6 totales, 2 por tramo):** plataformas neón con tacos tipo bloque que alternan entre sólido (`2,8 s`), aviso parpadeante (`0,9 s`) y desvanecido (`1,4 s`), sin alterar la geometría declarada ni la ruta base del nivel.
  - **Racha Obby y MODO HYPER BLOX:** al llenar el medidor (`100`), Sofía entra 9 s en **MODO HYPER BLOX** con aura dorada de cubos orbitando, `+20 %` velocidad, imán de cristales (`185 u`), puntuación `×2` y dash de `2 HP`. Además, los 3 talleres de construcción (`parafallsBuild`) y los derribos en combate alimentan el sistema Obby.
- **Nuevas mecánicas de movimiento y combate en Parafalls (`js/core/physics.js`, `js/core/enemies.js`):**
  - **Paracaídas Roblox:** mantener `SALTAR` al caer en Parafalls abre la cúpula del paracaídas, frena la caída (`vy <= 145`), mejora el control aéreo (`+35 %`), evita el daño por caída, cambia el estado a `parachute` (pose `glide` de Sofía Roblox) y actualiza la etiqueta táctil (`PARACAÍDAS` / `PLANEAR`).
  - **Puñetazo Blox en combo:** encadenar un segundo ataque (`< 0,85 s`) dispara el **Puñetazo Blox** con onda expansiva, mayor alcance (`82 u`) y `2 HP` de daño (derriba a un Guardián de un solo golpe), conservando intactas las cajas de colisión de los demás mundos.
- **Contratos, HUD, Audio y Resultados (`js/core/contracts.js`, `js/core/game.js`, `js/app/render.js`, `js/app/audio.js`, `js/app/ui.js`):**
  - Nuevos tipos de contrato `balizas` y `aros` para los 3 tramos de **Cascadas del Cielo** (`parafalls_1`: 2 balizas / 3 aros; `parafalls_2`: 3 aros / 2 balizas con viento; `parafalls_3`: 2 balizas / intacto).
  - HUD compacto Obby en la parte superior central (balizas, aros, cajas, racha y medidor **HYPER BLOX** con contraste adaptable y ocultamiento automático mientras se muestra el letrero de tramo), 7 nuevos efectos sintetizados en `js/app/audio.js`, persistencia en reintentos, desglose `DESAFÍO ROBLOX OBBY` (rango `S/A/B/C` y porcentaje) en victoria y récords guardados en `save.parafallsObby` con bono al banco de cristales.
  - Sincronización de versión `60.8.0` en `js/core/config.js`, `Se_Me_Fue_El_Camion.html` y `sw.js`.

## QA V60.8.0

- `node --test tests/parafalls_roblox_dynamics.test.js`: 5/5; `node --test tests/*.test.js`: 256/256 (0 fallos, incluidas las rutas grabadas de campaña, `parafalls_v2`, `parafalls_builds`, `llegadas_y_terreno` y `web_delivery`).
- `node --check` en todos los módulos JS modificados y nuevos (`sw.js` incluido): sin errores.
- Verificación visual en navegador real (`1280 × 720`, 0 errores de consola y 0 peticiones fallidas):
  - Carga completa de `scene_01.webp`, `atmosphere_01.webp`, `foreground_01.webp`, Sofía Roblox (`sofia_atlas.png`) y Luna/Morita Roblox (`atlas.png`).
  - Separación limpia entre el letrero inicial `TRAMO 1 / 3 · ¡NIVEL NUEVO!` y el HUD superior Obby (`◈ / ◎ / ▣` + `HYPER BLOX`), sin encimamientos.
  - Despliegue real del **Paracaídas Roblox** con pose `glide` sobre las cascadas, cruce de **Aro del Cielo** (`◎ 1/4`), encendido de **Baliza Blox** (`◈ BALIZA DE LA CUMBRE +500`, rayo vertical y actualización de misión `BALIZAS BLOX 1/2`), **Resorte Blox** y **Caja de Paracaídas** (`PATEA / SALTA`).
- No probado en un teléfono Android físico ni empaquetado en APK.

# V60.7.0 · Barranca Verde, Tren del Metro L3 y Pista de Cross (Terracería)

- **Pista de Cross · Terracería (nueva Misión Especial):**
  - Nuevo motor determinista de motocross 2D lateral (`js/core/motocross.js`) y dibujado dedicado (`js/app/motocross_render.js`), integrado junto a La Calzada en el menú principal (`★ PISTA DE CROSS`) con arte propio (`assets/motocross/pista_cross.webp`, 177 KB precargado en la PWA).
  - Tres pistas seleccionables (**Lomas de Terracería**, **Cañón de los Saltos** y **Volcán del Freestyle**) con montañas de tierra continuas, mesetas, whoops, mega-rampas, zanjas, lodo, bandas turbo, checkpoints y arcos de cristales.
  - Física de despegue en rampas (`↑ RAMPA`), control de inclinación en el aire (`←/→` para **BACKFLIP** y **FRONTFLIP**), trucos acrobáticos (**SUPERMAN**, **SIN MANOS**, **LÁTIGO**, **ESTRELLA**) y **CABALLITO** en suelo, con multiplicador de combo aéreo, recarga de nitro, evaluación de aterrizaje (**PERFECTO ×1,5 / LIMPIO / TORPE / CAÍDA**), récords por pista, banco de cristales, interpolación de cuadros y soporte de teclado, táctil y mando.
- **Tren del Metro Línea 3 (`metro`):**
  - Acabado visual mejorado en `js/app/render.js`: vía con balasto y durmientes, semáforos ferroviarios parpadeantes, refugios verdes con flecha de aviso, haz de faros acercándose durante el aviso y vagón articulado L3 (plata/turquesa/naranja, pantógrafo con chispas, ventanas iluminadas y bogies).
  - Iluminación nocturna en `drawContractFx`: los refugios verdes, semáforos y faros del tren L3 iluminan el túnel oscuro en el contrato de noche. Audio de aviso y paso renovado en `js/app/audio.js`.
- **Barranca Verde (`barranca_verde`):**
  - Perfil de estilo propio en `js/core/toxifamilia_style.js` (`CAÑÓN DE LA BARRANCA`), capas de profundidad de cañón en `js/app/depth_layers.js` (bruma, pájaros y hojas verdes en vez de pétalos de jacaranda; en el túnel del Metro se reemplazan por polvo subterráneo), y crédito de jefe (**Murciélago de la Barranca**) añadido en `js/app/ui.js`.
- **Pulido de carga y dibujo (`js/app/render.js`, `js/app/motocross_render.js`, `js/core/motocross.js`):**
  - `entryArt` ahora precarga también la textura de plataforma del tramo y las poses clave `air_01` y `land_01` de Sofía para evitar parpadeos de silueta al iniciar, saltar o recibir daño.
  - Protección `_noMirror` en el fondo procedural de respaldo del Metro para que los letreros nunca se inviertan, y mosaico espejo sin costuras + cámara anclada al terreno durante saltos altos en la Pista de Cross.

## QA V60.7.0

- `node --test tests/motocross.test.js tests/v60_7_barranca_metro_cross.test.js`: 8/8; `node --test tests/*.test.js`: 251/251 (0 fallos).
- `node --check` en todos los módulos JS modificados y nuevos (`sw.js` incluido): sin errores.
- Verificación visual en navegador real (1280 × 720, 0 errores de consola y 0 errores de red):
  - Menú principal con `★ PISTA DE CROSS` junto a `★ LA CALZADA` y selector de las 3 pistas de terracería.
  - **Pista de Cross**: fondo `pista_cross.webp` en mosaico sin costuras, montañas de tierra esculpidas ancladas a la cámara, Sofía en moto azul con Luna y Morita, trucos aéreos (`SUPERMAN · 220 ×1`) y HUD.
  - **Metro Línea 3**: fondo pintado `metro_linea3.webp`, refugios verdes `REFUGIO`, semáforos de alerta, cuenta regresiva `TREN L3` y haz de faros del tren iluminando el túnel nocturno.
  - **Barranca Verde**: fondo pintado `barranca_verde.webp`, etiqueta `CAÑÓN DE LA BARRANCA`, plataformas de piedra con musgo, tablones, lianas y sprites completos de Sofía, Luna y Morita.
- No probado en un teléfono Android físico ni empaquetado en APK.

# V60.6.2 · Construcción, puentes y pasadizos en Parafalls

- Se amplían las tres grutas opcionales existentes con tablones recogibles (inventario de 4), tres planos y construcciones persistentes: puente, elevador oscilante y pasadizo de dos tramos.
- Las piezas usan las plataformas y la física del juego; BAJAR/ARMAR construye junto al plano, con avisos de coste, inventario lleno y confirmación. HUD, ayuda, render y precarga PWA están integrados.
- Aislado a la misión Parafalls; no se reemplazan escenas ni se alteran otros niveles.

## QA V60.6.2

- `node --test tests/parafalls_builds.test.js`: 8/8; `node --test tests/*.test.js`: 243/243.
- `node --check` en módulos y pruebas modificados; `git diff --check`: sin errores.
- Vista previa local: HUD y ARMAR táctil comprobados; se construyeron el puente, elevador y pasadizo. La física confirmó colisión del puente, transferencia del elevador y aterrizaje entre tramos del pasadizo.
- No probado en un teléfono Android físico ni empaquetado en APK.

# V60.6.1 · Fondos originales para los niveles restantes de Guadalajara

- Se generan los PNG `assets/scenes/generated/azoteas_colonia.png` (1584 × 2816), `metro_linea3.png` (1584 × 2816) y `tlaquepaque_callejon.png` (2816 × 1584).
- Copias WebP usadas por el runtime: `azoteas_colonia.webp` (380 KB), `metro_linea3.webp` (433 KB) y `tlaquepaque_callejon.webp` (671 KB).
- Azoteas, Metro y Tlaquepaque enlazan sus WebP y conservan sus fondos procedurales como respaldo; los tres WebP se precargan en la PWA.
- Los otros niveles ya contaban con arte de fondo propio; este lote cubre los tres que faltaban. No cambia geometría, progresión ni mecánicas.

## QA V60.6.1

- `node --test tests/*.test.js`: 230/230 pasan. El grupo focalizado de fondos nuevos, Barranca, PWA, versiones y render: 22/22.
- `node --check` en config, niveles, render y service worker; `git diff --check`: sin errores.

# V60.6.0 · Arte original para Barranca Verde

- Fondo vertical generado para el nivel: `assets/scenes/generated/barranca_verde.png` (1824 × 2280, 6.8 MB).
- Se usa `assets/scenes/generated/barranca_verde.webp` en runtime (695 KB); el service worker lo precarga para jugar sin conexión.
- Si la imagen todavía no está disponible, el pintor procedural existente queda como respaldo. Las plataformas, lianas, mapa y progresión no cambian.

## QA V60.6.0

- `node --test tests/*.test.js`: 227/227 pasan; el grupo focalizado de arte, Barranca, render y versiones: 17/17.
- `node --check` en los JS modificados, `node --check sw.js`, verificación de los archivos/URLs de arte y `git diff --check`: sin errores.
- **Validadores de alcance y cristales no ejecutables:** `level_check.js` y `gem_check.js` requieren `tests/reach.js`, que falta en este checkout.
- **No probado:** recorrido manual del juego en navegador o teléfono real.

# V60.5.0 · Barranca Verde antes de la Plaza final

- Nueva parada vertical de Guadalajara con repisas de roca, tablones, una plataforma móvil y tirolesas de liana; reutiliza las colisiones, piezas, enemigos y jefe ya presentes.
- Fondo procedural de barranca boscosa, sin dependencias de red ni nuevos archivos de arte.
- Capítulo y letrero propios; Plaza de las Jacarandas permanece como final. Se desplazan de forma explícita los índices narrativos de submarino, Luna y Cascadas del Cielo.
- Menú y PWA actualizados a V60.5.0. El service worker precarga el fondo desde código y no requiere recursos nuevos.

## QA V60.5.0

- `node --test tests/*.test.js`: 226/226 pasan. `node --test tests/barranca_level.test.js`: 3/3 pasan, incluida la ejecución del pintor procedural en un lienzo simulado.
- `node --check` en los módulos y pruebas JS modificados, `node --check sw.js` y `git diff --check`: sin errores.
- **Validadores de alcance y cristales no ejecutables:** `tools/niveles/level_check.js` y `gem_check.js` dependen de `tests/reach.js`, que no existe en este checkout.
- **No probado:** recorrido manual en navegador ni en teléfono real.

# V60.4.0 · Arte del Drive «Seme» en La Calzada, la Luna y el mar

Se revisó la carpeta «Seme» del Drive y se integró el arte que el juego no tenía. Todo es decoración: no hay choques,
objetos, enemigos ni mecánicas nuevas.

## 1. La Calzada (`js/app/chase_render.js`), paquete «Calzada parallax V59.3.1»

- **Jacarandas y faroles** fijos en la banqueta del panorama; **gente** (familia, muchacho, ciclista, señora, el de la
  fruta) que camina por la banqueta con su propia velocidad; **autos de fondo** (rojo, taxi, azul, camión) pegados a la
  guarnición, más chicos, con menos color y algo transparentes para que no se confundan con el tráfico que estorba.
- **Cambios respecto del documento del paquete** (decisiones revisables):
  - Árboles y faroles con factor 1 (fijos en la banqueta), no 1,12: con 1,12 correrían más rápido que la calle
    estando detrás de ella.
  - Peatones y autos con velocidad propia en el mundo (peatones 30–150 u/s; autos 220 u/s), no con un factor fijo:
    así no patinan. Con la moto a 560 u/s los autos se ven a 0,61 de la calle (el documento pedía 0,62).
  - Los autos del arte miran a la izquierda; se voltean para que vayan en nuestro sentido (si no, irían en reversa).
- Con calidad de efectos < 75 % no se dibujan gente ni autos (quedan árboles y faroles). La bruma de los autos se
  aplica una vez a una copia de la hoja, no en cada cuadro.
- PNG de 1,0 MiB → WebP de 248 KB (alfa sin pérdida, comprobado píxel a píxel).

## 2. La Luna (`js/app/depth_layers.js`), paquete «mar y espacio V58.7»

- Los dos planetas lejanos (con anillo y rojo) son ahora los **pintados**; los **asteroides medios** se cambiaron por
  **meteoritos pintados** que cruzan despacio en la dirección de su estela y aparecen y se apagan sin saltos.
- No se agregaron más planetas: el fondo pintado ya tiene un planeta con anillo, la Tierra y una luna grande.
- Los recortes de meteoritos traían pedazos de los vecinos en las orillas: se limpiaron (se deja la pieza mayor).
  Quedaron fuera el 01 y el 06, cuya estela no deja claro hacia dónde van.
- Hoja nueva `assets/parallax/espacial/depth_v6/cielo_luna.webp` (512 × 360, 57 KB). Mientras no carga (o en las
  pruebas, sin cargador) se ve lo dibujado con código.

## 3. El mar (`js/app/depth_layers.js`)

- **Corrientes turquesa pintadas** (columnas): a la imagen original se le desvanecieron las puntas de arriba y abajo
  porque no empata en vertical; las columnas se enciman y no se ven cortes. Solo en lo hondo (desde 1200 u bajo la
  superficie) y **solo con calidad alta (≥ 90 %)**, porque llenan mucha pantalla.
- **Ballenas, ballenato y un leviatán amable** que nadan lejos a la derecha (factor 0,3), tenues cerca de la
  superficie y más visibles en lo hondo; nunca a menos de 220 u de la superficie.
- Hojas nuevas `assets/parallax/marino/depth_v5/corrientes.webp` (105 KB) y `fauna.webp` (68 KB).

## 4. Lo que se revisó y no se integró

- **Atlas del tiburón**: es el mismo arte que ya usa el juego (`assets/production/tiburon_feroz/atlas.png`; diferencia
  media 2,2 / 255, solo por recompresión).
- **Capas «hojas de jacaranda» y «luz volumétrica»** (Guadalajara de noche): puntitos sueltos de baja resolución y conos
  de luz muy tenues; Guadalajara ya tiene flores de jacaranda dibujadas con código desde V60.3.
- **Capas de Guadalajara V58.8** (tráfico y árboles en tiras espejadas): las reemplaza el paquete V59.3.1 de arriba.
- **Compuestos «10_…_integrado»**, planetas sueltos sol dorado, azul, luna lila y lunas pequeñas: no se usaron para no
  saturar el cielo (se pueden sumar con el mismo esquema).
- **Frases V3** (`phrases_es-MX_V3.json`): de 238 textos, 60 ya están en el juego; el resto describe otro diseño
  (llaves USB perdidas, guion después de los créditos, «Ruta 6 · desvío orbital», otros jefes y niveles). Cambiarlos es
  una decisión de historia: no se tocaron.
- Guiones de misión, plantillas de buceo y los ZIP grandes de versiones viejas: no son arte que le falte al juego.

## Costo (Chromium sin pantalla, CPU, 1280 × 720, 200 dibujos)

- Capas del mar en el abismo: de 1,1–2,3 ms a 2,2–4,0 ms por cuadro con calidad alta (las corrientes pintadas son
  1–1,7 ms de eso; con calidad < 90 % no se dibujan). Cielo de la Luna: sin cambio (0,75–0,9 ms).
- Cuadro de La Calzada: de ~3,0 a ~3,4 ms.

## QA

- `node --test tests/*.test.js`: 220/220 (nuevo `tests/v60_4_arte_drive.test.js`: hojas WebP con alfa y cuadros dentro de
  la hoja, la Calzada dibuja las cuatro capas sin cambiar el recorrido y las quita con calidad baja, la Luna y el mar
  usan sus hojas, nada pintado junto a la superficie, versión y precarga).
- `tools/qa/qa_teclado.js`, `qa_mando.js`, `qa_23_tramos.js`: sin errores.
- Capturas de la Calzada (1280 × 720, 844 × 390, 390 × 844), del cielo de la Luna y del mar (isla, ciudad hundida y
  abismo en cuatro puntos) antes y después.
- **No probado**: teléfonos reales (sobre todo el costo de las corrientes pintadas), una partida completa a mano.

## Archivos

`js/app/chase_render.js`, `js/app/depth_layers.js`, `js/core/config.js`, `Se_Me_Fue_El_Camion.html`, `sw.js` (CACHE
60.4.0; precarga las 7 hojas), 7 WebP nuevos, `tests/v60_4_arte_drive.test.js`, `tests/v60_3_profundidad.test.js`
(versión).

# V60.3.0 · Profundidad en los mundos y la película de corrido

## 1. Capas de profundidad (parallax) — `js/app/depth_layers.js` (nuevo)

Dibujadas con el código, sin imágenes nuevas. Cada capa se mueve a su propia velocidad respecto de la cámara (lejos:
menos que el mundo; cerca: más) y sale de una retícula con azar fijo por celda: siempre lo mismo en el mismo lugar, sin
guardar estado. Fondo: después de la lámina pintada y antes de muros, plataformas y personajes. Primer plano: después
de Sofía, y se apaga cerca del centro de la pantalla para no tapar el juego.

- **La Luna**: dos planetas lejanos (uno con anillo, otro con su luna) casi quietos en la pantalla mientras la Luna
  pintada pasa, un cinturón de asteroides lejano que deriva, asteroides medios que giran, y rocas grandes desenfocadas
  en primer plano (también en las cavernas). Planetas y asteroides lejanos se pintan en modo «aclarar»: sobre el cielo
  oscuro se ven y sobre las montañas, la estación o el satélite pintados (más claros) no, así quedan detrás de ellos
  sin necesitar una máscara del horizonte. Se quitó la capa vieja `05_basura_meteoritos` (polígonos grises
  translúcidos que se veían por todo el cielo).
- **El mar**: corrientes marinas en dos profundidades (banda de bordes suaves, tres hebras de rayas que viajan en el
  sentido del flujo y motas arrastradas; cada franja va en sentido contrario a la vecina), rayos de luz desde la
  superficie que se apagan con la profundidad, bancos de peces lejanos (oscuros cerca de la superficie, claros en lo
  hondo), y corrientes y nieve marina desenfocadas en primer plano. Solo dentro del agua del mar.
- **Cascadas del Cielo**: bruma que corre y pájaros lejanos; bruma y gotas en primer plano.
- **La Escuela y Guadalajara**: pájaros lejanos; hojas (escuela) o flores de jacaranda (Guadalajara) en primer plano.
- Sin capas en los cuartos secretos ni con calidad de dibujo baja (< 70 %: sin primer plano). Con «reducir
  movimiento» del sistema no hay deriva; el parallax de la cámara queda.
- **Las corrientes dibujadas son decoración**: no empujan. Las que empujan siguen siendo las del juego (burbujas,
  flechas de aviso y estelas blancas, sin cambios).

**Costo** (Chromium sin pantalla, CPU, 200 dibujos de las dos capas, 1280 × 720): mar 1,2–1,5 ms por cuadro; cielo de
la Luna 0,8 ms; Cascadas 0,6 ms; escuela, Guadalajara y las cavernas de la Luna ≤ 0,12 ms.

## 2. La película, de corrido

- 🎬 PELÍCULA ya no abre una lista: pasa **toda la historia desde el capítulo 1**, sin candados (V60.2 solo dejaba ver
  lo que ya se había visto en el juego). Cada capítulo empieza con su tarjeta negra de título; ✕ SALIR (ESC / B) en la
  tarjeta vuelve al menú, y al terminar el capítulo 12 también.
- Ver la película no marca nada como visto: las cinemáticas siguen saliendo al jugar (comprobado comparando el
  `localStorage` antes y después).
- Se quitó el panel de capítulos (`#cinePanel`, su CSS y su código).

## Archivos

`js/app/depth_layers.js` (nuevo), `js/app/render.js` (llama las dos capas; sin la capa de meteoritos),
`js/app/main.js`, `js/app/ui.js`, `css/v60_2_cine.css`, `Se_Me_Fue_El_Camion.html`, `sw.js` (precarga
`depth_layers.js`; ya no `05_basura_meteoritos.png`; `?v=` y `CACHE` → `60.3.0`), `js/core/config.js`.
Pruebas: `tests/v60_3_profundidad.test.js` (nueva); `v60_2_menu_cine`, `guadalajara_transition`,
`parafalls_cinematic` y `v58_8_21_visual` ajustadas. `tools/qa/qa_mando.js`: la película con el mando.

## QA

- `node --test tests/*.test.js`: 216 de 216. La prueba nueva falla si las capas lejanas de la Luna dejan de pintarse
  en modo «aclarar».
- Chromium (Playwright): recorrido de interfaz idéntico al de V60.2.0 a 1280 × 720, 844 × 390, 390 × 844 y
  360 × 740; teclado, mando y los 23 tramos sin errores de consola; la película completa con una partida nueva (12
  capítulos, vuelve al menú).
- Capturas con y sin capas: cielo y cavernas de la Luna, la isla, la ciudad hundida y el abismo, Cascadas, escuela y
  Guadalajara, a 1280 × 720 y 390 × 844.
- **Conocido:** las capas lejanas se pintan encima de la lámina (que es opaca): a veces un planeta nuevo cruza uno
  pintado. Las rocas de primer plano son poco densas: en algunos puntos de la Luna no aparece ninguna.
- **No probado:** teléfonos reales (el costo en un teléfono de gama baja), una partida jugada a mano.

# V60.2.0 · Menú: selector de paradas con detalle y LA PELÍCULA

Solo menú y cinemáticas. La física, los niveles, los enemigos y el arte de los mundos no cambian.

## 1. Selector de paradas

- Tocar una parada la **elige** (queda en el color de acento) y abajo aparece su detalle en un recuadro compacto:
  `PARADA k/n`, el nombre, las medallas ganadas (✓ terminada, ★ opcional) y, en el renglón chico, el objetivo
  obligatorio, el efecto del tramo (lluvia, noche, viento…) y el **opcional** (`Contracts.planText`). En La Calzada
  dice el nombre del tramo de la persecución.
- **Tocar otra vez la parada elegida la juega**; el botón grande dice `▶ JUGAR PARADA n` cuando la elegida no es la de
  CONTINUAR. Cambiar de mundo olvida la parada elegida. Antes, un toque en la parada empezaba a jugar de inmediato.
- Teléfono acostado (≤ 550 px de alto) y parado (≤ 860 px): paradas de 30 px (lo mínimo del recorrido de interfaz),
  tarjeta del mundo más baja, ★ en lugar de «OPCIONAL:», dificultad y récords en un renglón. Así el detalle cabe sin
  empujar los récords bajo la franja de botones.

## 2. LA PELÍCULA (🎬 PELÍCULA en la franja de abajo)

- Un solo botón reemplaza HISTORIA y los botones sueltos de repetir cinemáticas (prólogo/epílogo, mar, Guadalajara,
  espacio, Parafalls). Abre un panel con **▶ VER LA PELÍCULA** y la lista de 12 capítulos, en el orden de la historia:

  | # | Capítulo | Cinemática | Se abre |
  |---|---|---|---|
  | 01 | ¡SONÓ LA CAMPANA! | prólogo | siempre |
  | 02 | EL PERRO FURIOSO | jefe de La Escuela | al ver al jefe en el juego |
  | 03 | RUMBO A GUADALAJARA | llegada a Guadalajara | al verla en el juego |
  | 04 | EL DUEÑO DEL PERRO | jefe de Guadalajara | al ver al jefe |
  | 05 | ¡POR FIN, LA RUTA 6! | entrada a La Calzada | al verla |
  | 06 | EL VUELO | final de La Calzada | al ganar la persecución |
  | 07 | ¿DÓNDE ESTOY? | llegada al mar | al verla |
  | 08 | POSEIDÓN, REY DEL MAR | jefe del mar | al ver al jefe |
  | 09 | RUMBO A LA LUNA | llegada al espacio | al verla |
  | 10 | EL EMPERADOR MARCIANO | jefe de la Luna | al ver al jefe |
  | 11 | EL PORTAL DE PARAFALLS | llegada a Parafalls | al verla |
  | 12 | JUSTO A TIEMPO | epílogo | al terminar la historia |

  Los cerrados muestran `???` y cómo se abren (sin destripar el título).
- **VER LA PELÍCULA** pasa todos los capítulos abiertos seguidos. Cada uno empieza con una **tarjeta negra con franjas
  de cine** (número, mundo, título y una frase), que avanza sola en 3,2 s (o con ▶ VER / ENTER / A). Durante la
  cinemática hay franjas negras arriba y abajo y el capítulo escrito en la de arriba. Saltar o terminar un capítulo
  sigue con el siguiente; **✕ SALIR** (ESC / B) en la tarjeta deja la película. Al final vuelve al panel.
- Las escenas de los jefes salen sin su «PLAN DE BATALLA» (son instrucciones de juego, no historia); la cuenta dice
  `SECUENCIA 01 / 02` y el último botón `CONTINUAR ▶`. El rótulo de la escena («TRAMO 1 · LA ESCUELA») se queda.
- Un capítulo suelto se ve tocándolo en la lista.
- Las frases de las tarjetas salen del guion que ya estaba (`toxifamilia.js`, `story.js`, `ui.js`); no se inventó
  historia nueva.

## Archivos

`css/v60_2_cine.css` (nueva, después de `v60_pro.css`), `js/app/ui.js`, `js/app/main.js` (`CINE`, `playMovie`),
`js/core/contracts.js` (`planText`), `js/app/toxifamilia_cinematic.js` (quita los botones sueltos),
`Se_Me_Fue_El_Camion.html`, `sw.js` (precarga el CSS nuevo; `?v=` y `CACHE` → `60.2.0`), `js/core/config.js`.
Pruebas: `tests/v60_2_menu_cine.test.js` (nueva); `v58_8_20`, `guadalajara_transition`, `parafalls_cinematic` y
`v58_8_21_visual` ajustadas (el clic de parada ahora elige; los replays están en la película; versiones).
`tools/qa/qa_mando.js`: el paso de cinemáticas recorre panel → tarjeta → prólogo.

## QA

- `node --test tests/*.test.js`: 212 de 212.
- Chromium (Playwright):
  - Recorrido de interfaz a 1280 × 720, 844 × 390, 390 × 844 y 360 × 740: salida idéntica a la de V60.1.0.
  - Teclado y mando (`qa_teclado.js`, `qa_mando.js`) y los 23 tramos: sin errores de consola.
  - Las 28 paradas, una por una, a 1280 × 720, 1920 × 1080, 844 × 390, 740 × 360, 667 × 375 y 390 × 844: el detalle
    no se corta y «ELIGE TU MUNDO» no se encima con el título.
  - Récords largos («Mejor tiempo 12:34 · Récord 128450 pts · 7 llegadas · Banco 2350 ◆»): no quedan bajo la franja
    de botones a 844 × 390, 667 × 375 ni 390 × 844.
  - La película completa (12 capítulos con todo abierto): orden, avance solo de la tarjeta, jefes con 2 escenas,
    salir con ESC en la tarjeta y volver al panel al final.
- **Conocido:** a 360 × 740 con Guadalajara elegida, el menú se desplaza 23 px (en V60.1.0 ya se desplazaba 21 px; los
  demás mundos no se desplazan).
- **No probado:** teléfonos y tabletas reales, lectores de pantalla y la actualización de una instalación PWA existente.

# V60.1.0 · Acabado de los mundos pintados y de los bordes

Solo dibujo, salvo la cámara del mar, la Luna y Parafalls (punto 3). La física, los niveles y los enemigos no cambian.

## 1. Sofía al saltar y aterrizar

- Polvo al aterrizar (0,35 s; 0,5 s en un aterrizaje duro); se estira al despegar y se aplasta más en un aterrizaje
  duro (`render.js` · `drawLandDust`, `drawPlayer`).

## 2. Guadalajara

- Bruma en el borde alto del dibujo del tramo 1 (`topHaze`). Antes, una línea recta entre el atardecer morado y el
  cielo azul del dibujo.
- En Centro Histórico y Los Portales, el fundido de la unión entre tramos se repite sobre la pintura
  (`joinOverPanel`). Antes, un corte recto a lo ancho del panel.
- **Muros:** la cámara se asoma 50 u más allá de los muros y ahí se veía una losa lisa oscura: **77 px a 1280 × 720
  en los dos extremos de los 13 tramos** (medido en capturas). Ahora no se pinta la losa: el fondo, que ya estaba
  pintado detrás, sigue a la vista y se oscurece hacia afuera (`drawSolids` · `edgeShade`, 0,85 al límite de la
  cámara). El muro físico y la cámara no cambian.
  - Se probó primero llevar la cámara hasta el muro, como en los mundos pintados. Se descartó: cambia qué está «en
    pantalla» (enemigos que se activan cerca de la vista, gatas que eligen enemigos visibles) y la partida grabada de
    la campaña (`campaign_progress.test.js`) dejó de terminar Guadalajara. No se cambia el juego de la misión principal
    por un detalle de dibujo.

## 3. Mar, Luna y Parafalls: la cámara ya no pasa de los muros ni del borde de la lámina

- `game.js` · `cameraBounds`, la misma regla que ya tenía la escuela. Antes se asomaba 50 u y se veía el muro al
  empezar casi todos sus tramos (77 px a 1280 × 720, 41 px a 844 × 390, 63 px a 390 × 844, 110 px a 1920 × 1080).
  Ahora, 0.
- Parafalls mide 926 u: con el teléfono acostado o en 21:9 la vista es más ancha que el mundo y la cámara queda
  centrada. Ahí los lados se rellenan con la lámina en espejo, oscurecida hacia afuera (`mirrorSides`, `edgeShade`).
- **Ojo, no es solo dibujo:** en esos tres mundos la cámara llega hasta 50 u menos a los lados; lo que depende de
  «estar en pantalla» cambia en esa franja. Las partidas grabadas del mar y de Parafalls siguen pasando.

## 4. Parafalls

- **Cielo arriba de la primera lámina.** Al empezar, la cámara se asoma ~56 u por encima del dibujo y ahí había un
  relleno azul liso (`#2684d3`, ~85 px a 1280 × 720) con un borde recto contra el cielo pintado (más claro). Ahora
  (`topCap`, `drawTopCap`): el color del 2 % de arriba de la lámina, promediado en 8 tramos a lo ancho, se estira hacia
  arriba y se oscurece poco a poco hacia el azul de borde; el borde alto del dibujo se funde hacia él en 90 u. Medido
  en la unión, en las 1280 columnas (cámara en lo más alto, izquierda, centro y derecha): antes, un salto de hasta 200
  niveles por canal entre la fila de arriba y la de abajo (las nubes blancas del dibujo contra el azul liso); ahora,
  ≤ 3, lo mismo que entre dos filas vecinas de ese cielo.
  - Sin espejo (el avión saldría de cabeza) y sin `getImageData` (funciona aunque el lienzo quede «manchado»).
  - Dos errores corregidos en el camino: con 48 tramos se veían rayas verticales; y estirar la fila con suavizado
    dejaba el borde de abajo con alfa ~0,8 (el escalón seguía). Además se pinta después de las capas de ambiente de la
    cascada, que solo cubren la lámina.
- **Unión entre cascadas.** Cada cascada es una pintura aparte y se veía un corte recto a lo ancho. Ahora un banco de
  nubes (`cloudBank`), casi todo hacia abajo: la salida del tramo 1 está 11 u arriba de la unión y se sigue viendo. Su
  borde alto ya no es una línea: bultos grandes tapan la unión y, encima, bultos chicos de altura y paso irregulares
  (la cresta sube hasta ~20 u).

## Costo

Chromium sin pantalla, CPU, mediana de 40 dibujos a 1280 × 720 forzando el rasterizado:

| Vista | V60.0.0 | V60.1.0 |
|---|---|---|
| Parafalls, cámara en lo más alto posible | 8,0 ms | 9,1 ms |
| Parafalls, cámara en la unión | 11,2 ms | 11,1 ms |
| Guadalajara, extremo izquierdo | 12,2 ms | 12,0 ms |

La de arriba es la vista más cara para el cielo nuevo (cubre ~260 u); al empezar el tramo la cámara se asoma ~56 u.

## Archivos

`js/app/render.js`, `js/core/game.js`, `js/core/config.js` (versión), `Se_Me_Fue_El_Camion.html` y `sw.js`
(`?v=` de los tres y `CACHE` → `60.1.0`, para que una instalación PWA reciba el cambio). Pruebas:
`tests/v60_camara_pintados.test.js` (nueva), `tests/rendimiento_capas.test.js` y `tests/v58_8_21_visual.test.js`.

## QA

- `node --test tests/*.test.js`: 209 de 209 pasan. La prueba de cámara falla con la cámara anterior.
- Chromium (Playwright), sin errores de consola:
  - Los 23 tramos (`tools/qa/qa_23_tramos.js`): 23 capturas, sin errores ni archivos faltantes.
  - Recorrido de interfaz (`tools/qa/tour_interfaz.js`) a 1280 × 720, 844 × 390 y 390 × 844: salida idéntica a la de
    V60.0.0 (lo que marca —paneles de opciones, tienda y guía que se desplazan— ya estaba).
  - Capturas de Parafalls (inicio de cada tramo, uniones a la izquierda, centro y derecha, lo más alto) a 1280 × 720,
    844 × 390 y 390 × 844, y de Guadalajara en los dos extremos de los 13 tramos a 1280 × 720, 844 × 390 y 390 × 844.
- **No probado:** teléfonos y tabletas reales, pantallas de alta frecuencia reales, la actualización de una instalación
  PWA existente y una partida jugada a mano.

# V60.0.0 · De demo a juego completo: presentación, menú, progreso, créditos y fluidez

V60 retoma el plan de `docs/CONTINUAR_V59_3_0.md` (continuar, logros, estadísticas y créditos) y agrega la entrada al
juego, un menú nuevo, dibujo interpolado y golpes con más peso. La física, los niveles, los enemigos y el arte de los
mundos no cambian.

## 1. Entrada al juego: pantalla de título

- Al abrir el juego aparece una portada animada antes del menú: la fachada de la escuela, el camión de la Ruta 6 que se
  va (humo incluido), Sofía corriendo tras él con Luna y Morita, y el logo «¡SE ME FUE EL CAMIÓN!».
- La barra de la portada es la carga real: los recursos esenciales se cargan por partes y la barra avanza con ellos.
  Cuando terminan, el botón cambia a «▶ TOCA PARA EMPEZAR».
- Se entra con ENTER, ESPACIO, el botón A del mando, un clic o un toque en cualquier parte. La música del menú empieza
  ahí (los navegadores no dejan sonar audio antes de que la persona toque algo).
- El menú entra con una animación corta. Con «reducir movimiento» del sistema, la portada y el menú no se animan.
- Para QA, `?qa=1` salta la portada; `?qa=1&title=1` la muestra.

## 2. Menú principal

- El menú ocupa toda la pantalla, con el arte del mundo elegido de fondo y un fundido al cambiar de mundo.
- **CONTINUAR.** El botón grande dice «▶ CONTINUAR · PARADA n» (o «TRAMO n» en La Calzada) y sigue desde la parada más
  lejana del mundo elegido. Un mundo terminado se juega desde el inicio. Empezar desde el principio sigue siendo el
  botón «1» de las paradas, y la parada desde donde se continúa se marca en la lista.
- Al abrir el juego queda elegido el siguiente mundo de la historia que falta terminar.
- Cada mundo muestra su avance (barra) y «✓ TERMINADA» cuando ya se ganó. Arriba, el porcentaje completado del juego.
- Botón nuevo «🏆 LOGROS» en la fila de abajo.

## 3. Progreso: logros, estadísticas y porcentaje

Nuevo `js/core/progress.js` (lógica pura, sobre el mismo guardado, clave `camion-v36-save`).

- **26 logros** en cinco grupos: historia (uno por mundo; el último es «historia completa»), colección (llaves USB,
  escena post-créditos, zonas secretas), combate (jefes, jefes secretos, enemigos, ayudas de las gatas, derribos en La
  Calzada), habilidad (calificación S, «sin un rasguño», difícil, objetivos opcionales de los tramos) y tienda
  (mejoras y cristales al banco). Los que tienen meta muestran su avance («12 / 20»).
- Al conseguir uno aparece la tarjeta dorada «🏆 LOGRO DESBLOQUEADO», en la cola de tarjetas (no se encima con el letrero
  del tramo). Los logros de una misión también salen en su pantalla de resultados.
- **Estadísticas:** tiempo jugado, enemigos, jefes, cristales al banco, ayudas de las gatas, derribos, caídas, llegadas,
  récord y mejor tiempo, y la mejor calificación de cada mundo.
- **Porcentaje completado:** misiones terminadas, llaves USB, zonas secretas y logros, cada uno vale lo mismo por pieza.
- Panel «PROGRESO» (botón LOGROS) con todo lo anterior y la lista de los 26 logros con su avance.
- El modo práctica no cuenta: ni logros, ni estadísticas, ni misiones terminadas.

### Partidas guardadas de antes de V60

Antes no se guardaba qué misiones estaban terminadas. Al abrir una partida vieja se deduce así: cuenta como terminada
la misión que tiene calificación (se da al ganarla, desde V58.8.27), La Calzada si tiene victorias, Cascadas del Cielo
si ya se vio el epílogo, o una misión cuya última parada se alcanzó **y** cuya misión siguiente ya se empezó.

Limitaciones, dichas tal cual:

- Desde V58.8.20 todas las misiones están abiertas. Quien llegó a la última parada de un mundo y luego empezó el
  siguiente sin ganar el primero queda con ese mundo como terminado.
- Los contadores nuevos (tiempo jugado, enemigos, caídas…) empiezan en cero: antes no se guardaban.
- Los logros que ya se cumplían con lo guardado se reconocen al abrir el juego, una sola vez, con el aviso
  «🏆 n LOGROS DESBLOQUEADOS CON TU PROGRESO» en el menú.

## 4. Créditos

- Rodillo de créditos desde el panel de progreso y, al ganar la última misión, con el botón «▶ CRÉDITOS» del resultado.
- Muestra a los protagonistas, la Toxifamilia, los jefes de cada mundo, los mundos, la música del mundo marino y el arte
  que aportó el autor. Se detiene con «GRACIAS POR JUGAR» al centro.
- **No inventa nombres.** Los roles de personas (creador, historia, pruebas de juego) están vacíos en
  `CONFIG.credits` (`js/core/config.js`) y solo aparecen los que tengan nombres escritos ahí.
- Si después viene la escena post-créditos (las seis llaves USB), «SALTAR» lleva al final del rodillo y deja el botón
  «▶ ESCENA POST-CRÉDITOS»; no la pierde.

## 5. Fluidez: dibujo interpolado

La simulación sigue en pasos fijos de 1/60 s (mismo resultado en cualquier pantalla). Antes se dibujaba el último paso
completo: en pantallas de 90, 120 o 144 Hz se repetían cuadros, y a 60 Hz con tirones había cuadros con dos pasos y
cuadros sin ninguno. Ahora, nuevo `js/core/interp.js`, cada cuadro se dibuja en el punto intermedio entre los dos
últimos pasos: Sofía, cámara, gatas, enemigos, proyectiles, partículas, plataformas móviles y, en La Calzada, la moto,
el tráfico y la cámara. Después de dibujar se devuelve el valor exacto, así que la simulación no cambia (prueba
`v60_fluidez`: misma partida con y sin interpolar). Los teletransportes (reaparecer, puertas) no se barren.

Medido:

| Dónde | Qué | Antes | Ahora |
|---|---|---|---|
| Node, Sofía corriendo en piso plano | error del avance por cuadro (relativo a un paso) a 60 Hz con ±1,5 ms, 90, 120 y 144 Hz | 0,21 · 0,71 · 1,00 · 1,18 | 0 en los cuatro |
| Chromium (sin pantalla), Guadalajara, 127 cuadros | cuadros repetidos · desviación media de la velocidad en pantalla | 17 · 0,395 | 0 · 0,181 |
| Chromium (sin pantalla), La Calzada, 150 cuadros | cuadros repetidos · desviación media | 32 · 0,43 | 0 · 0 |

En Guadalajara queda desviación porque Sofía acelera, salta y choca durante la medición. **No medido:** un teléfono o
una pantalla de 120 Hz reales.

## 6. Golpes con más peso

- Pausa breve al pegar: 45 ms al vencer a un enemigo, 80 ms al golpear a un jefe y 160 ms al vencerlo. Detiene el
  reloj del cuadro, no la lógica. Se apaga con «Sacudida de pantalla: NO» (Opciones) y en el modo de QA manual.
- Al usar el teclado se ocultan los controles táctiles; vuelven al tocar la pantalla.

## 7. Menús con teclado

- ESC regresa en los paneles, igual que B en el mando: cierra opciones (a la pausa si se abrieron desde ahí), guía,
  mejoras, logros y créditos, y salta las cinemáticas. En la pausa, ESC sigue reanudando; en los resultados no hace
  nada.
- **Error de antes corregido:** ESC en la cinemática de un jefe reanudaba el juego sin cerrarla bien, y la cinemática no
  quedaba marcada como vista (volvía a salir en la siguiente sesión). Ahora hace lo mismo que «SALTAR».

## 8. Otros arreglos

- **Fuga de la práctica (error de antes):** en práctica, el guardado se copiaba solo un nivel y las medallas de los
  contratos de tramo se colaban al guardado real la siguiente vez que algo guardaba. Ahora la práctica trabaja sobre
  una copia completa (`tests/v60_progreso_juego.test.js` falla con la copia de antes).
- Resultado de la última misión: «▶ CRÉDITOS» arriba y las otras dos acciones lado a lado; el panel ya no se desplaza
  (antes de este ajuste se desplazaba 11 px a 1280 × 720 y 7 px a 390 × 844).
- Al volver al menú desde una partida se guarda el progreso (los contadores no se pierden).

## Archivos

- Nuevos: `js/core/progress.js` (ya en la rama desde V59.3.0 en curso, ahora cargado), `js/core/interp.js`,
  `css/v60_pro.css`, `tests/v60_fluidez.test.js`, `tests/v60_progreso_juego.test.js`.
- Cambian: `js/core/game.js`, `js/core/chase.js`, `js/core/config.js`, `js/app/main.js`, `js/app/ui.js`,
  `js/app/audio.js` (sin ambiente de calle en el menú), `js/app/input.js`, `Se_Me_Fue_El_Camion.html`, `sw.js`
  (`CACHE` → `60.0.0` y precarga de los archivos nuevos).

## QA

- `node --test tests/*.test.js`: 205 de 205 pasan.
- Chromium (Playwright), sin errores de consola:
  - Recorrido de interfaz (`tools/qa/tour_interfaz.js`) a 1280 × 720, 844 × 390 y 390 × 844. Frente a V59.2.0, la única
    diferencia que marcó la auditoría fue el desplazamiento de la victoria final, ya corregido.
  - Los 23 tramos (`tools/qa/qa_23_tramos.js`): 23 capturas, sin errores ni archivos faltantes.
  - Teclado (`qa_teclado.js`) y mando (`qa_mando.js`, `qa_mando_menu.js`): mismo resultado que V59.2.0; además, con
    mando, A en la portada, la fila de abajo llega a LOGROS, B cierra el panel y salta los créditos.
  - ESC en logros, créditos (incluido el salto con escena post-créditos), opciones desde la pausa y cinemática de jefe.
  - Partida vieja simulada en `localStorage`: elige La Calzada, dice «CONTINUAR · TRAMO 2», avisa 6 logros y marca 26 %.
- **No probado:** teléfonos y tabletas reales, pantallas de alta frecuencia reales, la actualización de una instalación
  PWA existente y un recorrido completo de la historia jugado a mano.
