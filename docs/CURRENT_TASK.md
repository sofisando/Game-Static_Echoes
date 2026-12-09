# Tarea actual

## Estado
- Puerta del laboratorio (Sótano): se desbloquea con la caldera encendida y **se mantiene abierta solo mientras haya presión**; implementado, pendiente de prueba manual.
- Ventanas del living + caldera automática: implementado, pendiente de prueba manual.
- Base estable: toggles, prompt/diálogo condicional, efectos sin diálogo y estado dinámico conservado entre escenas.

## Objetivo
Cerrar la cadena: abrir ambas ventanas del living → living frío → `caldera_encendida` → puerta del laboratorio desbloqueada → agua caliente en las canillas.

## Cambios realizados
- Puerta del laboratorio (`sotano`): interacción `Puerta_lab`.
  - `requirements_flags: caldera_encendida`.
  - `dialogoLocked: Está cerrada...|Parece estar conectada a la caldera` (sin caldera).
  - Sin `dialogo`: con caldera encendida, el efecto se ejecuta directo.
  - `effects_flags: puerta_desbloqueada` y `once: true`: desbloqueo permanente; no abre directamente.
  - Regla automática nueva en Sótano: `abrir_puerta_lab` si `puerta_desbloqueada|caldera_encendida`.
    - Sin presión, la puerta se cierra; cuando vuelve la presión, se reabre sola.
  - El mueble ya era dinámico (`falseGid: 927`, `trueGid: 928`) y no se tocó.
- Zona de interacción: `x=20`, `y=64`, `40x46`, `prompt: Abrir puerta`.
- Ventanas (`living-cocina`): muebles dinámicos con `falseGid: 3988`/`trueGid: 3989` y flags independientes.
- Regla automática en Tiled (`Automaticos`): `caldera_encendida` si `ventana_izquierda_abierta|ventana_derecha_abierta`.
- `automaticFlags.ts` (nuevo), `removeFlag` en `bucleState.ts`, integración en `BaseScene`.
- `living-cocina.ts`: tileset `Ventanas` agregado al `MapConfig`.

## Archivos modificados
- `src/game/data/bucleState.ts`
- `src/game/systems/automaticFlags.ts` (nuevo)
- `src/game/scenes/BaseScene.ts`
- `src/game/data/maps/living-cocina.ts`
- `src/game/systems/dialogue.ts`, `interaction.ts`, `types/interactive.ts` (diálogo condicional previo)
- `public/assets/tiled/maps/living-cocina/living-cocina.json` y `.tmx`
- `public/assets/tiled/maps/sotano/sotano.json` y `.tmx`
- `public/assets/tiled/maps/baño/Baño.json` y `.tmx`
- `docs/ARCHITECTURE.md` y este documento

## Verificación
- Tipos (`npx tsc --noEmit`): OK.
- Compilación/build (`npm run build`): OK.
- Datos: `sotano.json` JSON válido; `sotano.tmx` XML válido; `nextlayerid: 12`, `nextobjectid: 20`.
- Auditoría: `Puerta_lab` requiere `caldera_encendida` y desbloquea con `puerta_desbloqueada`; la regla `Automaticos` deriva `abrir_puerta_lab` a partir de `puerta_desbloqueada|caldera_encendida`.
- Prueba funcional manual: **pendiente**.
  - Caldera apagada → puerta muestra "Está cerrada... | Parece estar conectada a la caldera".
  - Caldera encendida → E desbloquea la puerta sin diálogo; la puerta se abre.
  - Cerrar las ventanas (sin presión) → la puerta se cierra al volver al Sótano.
  - Reabrir ambas ventanas → la puerta se reabre sola, sin repetir la interacción.
  - Cadena completa ventanas → caldera → puerta → agua caliente.
- No marcar como verificado hasta completar la prueba manual.

## Decisiones
- `dialogoLocked` solo para el bloqueo real; con la caldera encendida no hay diálogo y el efecto corre directo.
- El desbloqueo (`puerta_desbloqueada`) es permanente; la apertura (`abrir_puerta_lab`) es derivada y depende de la presión.
- `once` se aplica al desbloqueo; una vez desbloqueada, la puerta ya no vuelve a pedir interacción.
- `caldera_encendida` es flag derivada; el `stateFlag` de las ventanas sigue siendo propio de cada ventana.

## Pendiente
- Probar en runtime el flujo completo.
- Ajustar zonas de interacción en Tiled si el prompt no aparece a distancia cómoda (ventanas y puerta).
- Definir la interacción que otorga la pista del vapor (`requirements_flags: caldera_encendida|banera_abierta`).
- No descartar los cambios locales existentes.

## Próxima actualización
Reemplazar este documento al cerrar la validación o al iniciar otra tarea significativa.

---

## Sesión: jugabilidad movil

### Estado
- Implementado (pendiente de prueba manual en dispositivo móvil/táctil).

### Objetivo
- Permitir jugar en celular manteniendo la jugabilidad de escritorio (E/F) mediante botones táctiles en pantalla.

### Cambios realizados
- `src/game/systems/mobileControls.ts` (nuevo): controles táctiles en pantalla (estilo joystick virtual).
  - Joystick virtual izquierdo: base + thumb, arrastre con `pointerdown/pointermove/pointerup`, dead-zone y clamp al radio. Genera `MovementInput` (left/right/up/down) consumido por la misma lógica de movimiento.
  - Botones de acción derechos: `E` (interactuar/avanzar diálogo) y `F` (transición/cambiar escena), pulso único (equivalente a `JustDown`).
  - Multitouch: `scene.input.addPointer(2)` y tracking por `pointer.id` (mover + acción simultánea).
  - UI fija en pantalla: `scrollFactor(0,0,true)` + escala/posición compensando zoom de cámara (patrón de `ui.ts`).
- `src/game/entities/Player.ts`: `updatePlayer` acepta un `MovementInput` opcional (teclado + táctil combinados, sin duplicar lógica).
- `src/game/systems/transitions.ts`: `updateTransitions` acepta `mobilePressed` y una tecla `F` opcional (misma lógica de transición).
- `src/game/scenes/BaseScene.ts`: integra controles móviles, enruta `E` táctil al mismo handler que la tecla E, y limpia controles en `shutdown`.
- `src/game/main.ts`: `scale` FIT + `CENTER_BOTH` y `input.activePointers: 3` para multitouch.
- Fix runtime: se reemplazaron usos runtime de `Phaser.*` no importado (`Phaser.Scale`, `Phaser.Geom`, `Phaser.Scenes`) por imports nombrados (`Scale`, `Geom`, `Scenes`) para evitar pantalla negra/`ReferenceError`.
- Fix móvil (intento 1): se creó el control después de `cameraConfig` y se corrigió el posicionamiento/`scrollFactor` de la UI táctil (causa probable de “no se ven/no responden” en móvil).
- Fix móvil (intento 2): se reimplementó el joystick/botones con `setInteractive` + hit areas circulares (`Geom.Circle`) y listeners de puntero (por `pointer.id`) sobre objetos individuales (sin depender de hit area de Container), para que el toque realmente dispare movimiento/acciones en móvil.
- Ajuste táctil: se agrandó la zona de toque (hit area mayor que lo visual) y se reposicionaron/agrandaron joystick y botones para facilitar el primer toque en celular.
- Ajuste desfasaje táctil: la detección de toque se corre con `TOUCH_OFFSET_X/Y` (compensación empírica) porque en móvil el toque se registraba arriba/izquierda del control visual; también se amplió el radio de detección.
- Controles ocultos en desktop: `createMobileControls` retorna no-op cuando `scene.sys.game.device.os.desktop` es true (en desktop se usa teclado).

### Archivos modificados
- `src/game/systems/mobileControls.ts` (nuevo)
- `src/game/entities/Player.ts`
- `src/game/systems/transitions.ts`
- `src/game/scenes/BaseScene.ts`
- `src/game/main.ts`
- `docs/CURRENT_TASK.md`

### Verificación
- Tipos (`npx tsc --noEmit`): OK.
- Build (`npm run build`): OK (completó “Done” en esta sesión).
- Prueba funcional manual (desktop + móvil/táctil): **pendiente**.
  - Mover con D-pad y con teclado.
  - Pulsar `E` cerca de un interactivo: abre diálogo / ejecuta acción.
  - Pulsar `E` durante diálogo: avanza líneas.
  - Pulsar `F` en zona de transición: cambia de escena.
  - Verificar que los botones no bloqueen el movimiento combinado y que se limpian al cambiar de escena.

### Decisiones
- Controles solo en escenas de juego (`BaseScene`), no en menú/boot/preloader.
- Misma lógica de interacción para teclado y táctil (un único handler) para no duplicar reglas.
- No se modificaron mapas, assets ni contenido de Tiled.

### Pendiente
- Probar en un celular real (o emulador táctil) y ajustar tamaño/posición de botones si tapan UI.
- Considerar ocultar controles en desktop puro (`device.input.touch`) si molestan (hoy se muestran siempre).
- Confirmar que el prompt `[E]`/`[F]` se entienda en móvil (los botones ya muestran E/F).
