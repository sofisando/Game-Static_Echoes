# Tarea actual

## Estado
- Sistema reutilizable de inspección de imágenes mediante una escena superpuesta: implementado y verificado en smoke test headless.
- Las interacciones existentes no cambiaron: la inspección solo se abre si el interactivo declara `inspectionImage`.
- Los dos documentos del Sótano añadidos en Tiled ya están configurados y abren su imagen con el prompt `Ver`.
- Durante la inspección el canvas usa interpolación suave para que el texto de las imágenes no se vea pixelado; al cerrar se restaura el modo pixel art.

## Objetivo
Permitir que cualquier objeto interactivo abra una imagen ampliada (por ejemplo, un documento) sin duplicar lógica por objeto:
- escena independiente por encima de la escena jugable;
- fondo oscuro, imagen centrada y proporcional;
- pausa y reanudación de la escena sin reiniciarla;
- cierre con clic/tap fuera del documento o ESC;
- reloj global activo durante la inspección;
- adaptación a distintos tamaños de pantalla.

## Cambios realizados
- `scenes/InspectionScene.ts` (nuevo):
  - fondo negro semitransparente de pantalla completa;
  - imagen centrada, escalada de forma uniforme para entrar con márgenes;
  - recálculo de layout al redimensionar la pantalla;
  - fundido de entrada (primero fondo, después documento) y de salida con tweens;
  - fondo interactivo y documento interactivo separados; `input.topOnly = true` para que tocar el documento no cierre;
  - cierre por clic/tap fuera del documento o ESC;
  - al cerrar, reanuda la escena de origen y se detiene a sí misma;
  - avanza el reloj global mientras la escena jugable está pausada y se cierra si el tiempo se agota;
  - mientras está abierta, cambia la interpolación del canvas a suave (`CanvasInterpolation.setBicubic`) y al cerrar restaura el pixel art (`setCrisp`).
- `systems/inspection.ts` (nuevo): helper `abrirInspeccion(scene, imageKey)` que pausa la escena actual y lanza `InspectionScene` con la clave de imagen y la escena a la que debe volver.
- `types/inspection.ts` (nuevo): datos de la escena de inspección y key de la escena.
- `data/inspections.ts` (nuevo): registro clave → ruta de imagen. Incluye las dos imágenes ya presentes en el proyecto:
  - `documento_registro_tecnico`;
  - `documento_cronograma_personal`.
- `types/interactive.ts`: nueva propiedad opcional `inspectionImage`.
- `systems/interaction.ts`: lectura de la propiedad de Tiled `inspectionImage`.
- `scenes/BaseScene.ts`: al completar una interacción, si existe `inspectionImage`, se abre la inspección.
- `game/main.ts`: `InspectionScene` registrada al final del listado de escenas para renderizarse por encima.
- `public/assets/tiled/maps/sotano/sotano.json` y `sotano.tmx`: se completaron los dos interactivos nuevos del Sótano, conservando las posiciones definidas en Tiled:
  - `documento_registro_tecnico` (x=180, y=66): `interactionId`, `tipo=inspeccionar`, `prompt=Ver`, `inspectionImage=documento_registro_tecnico`.
  - `documento_cronograma_personal` (x=77, y=41.33): `interactionId`, `tipo=inspeccionar`, `prompt=Ver`, `inspectionImage=documento_cronograma_personal`.

## Archivos modificados
- `src/game/scenes/InspectionScene.ts` (nuevo)
- `src/game/systems/inspection.ts` (nuevo)
- `src/game/types/inspection.ts` (nuevo)
- `src/game/data/inspections.ts` (nuevo)
- `src/game/scenes/BaseScene.ts`
- `src/game/systems/interaction.ts`
- `src/game/types/interactive.ts`
- `src/game/main.ts`
- `public/assets/tiled/maps/sotano/sotano.json`
- `public/assets/tiled/maps/sotano/sotano.tmx`
- `docs/idea_animacion_arma.md` (nuevo; diseño futuro de la caja fuerte interactiva)
- `docs/ARCHITECTURE.md` y este documento

## Verificación
- Tipos (`npx tsc --noEmit`): OK.
- Build (`npm run build`): OK.
- Smoke test headless con Chrome + CDP sobre `npm run dev`: OK.
  - Una interacción sin `inspectionImage` sigue funcionando igual y no abre la inspección.
  - Al abrir: la escena jugable queda pausada, `InspectionScene` activa, imagen cargada y centrada.
  - La imagen conserva proporción y queda dentro de 800x600 con márgenes.
  - Clic sobre el documento: no cierra.
  - Reloj: sigue avanzando durante la inspección (~2.5 s medidos).
  - Clic fuera: cierra, detiene la inspección y reanuda la escena.
  - Posición del jugador, scroll de cámara y estado de la escena se conservan.
  - ESC: cierra correctamente.
  - Redimensión a 600x800 y vuelta a 800x600: el documento se recalcula y sigue dentro de los límites.
  - Toque sobre el documento (touch emulado): no cierra.
  - Toque fuera (touch emulado): cierra y reanuda.
  - Si el tiempo se agota durante la inspección: la inspección se cierra, la escena se reanuda y aparece el overlay de fin de partida.
  - Reinicio desde el overlay: OK.
  - La propiedad `inspectionImage` se parsea correctamente desde el objeto de Tiled.
  - Sin excepciones de JavaScript en consola.
- Prueba de los dos documentos del Sótano caminando desde el spawn (sin teletransportar al jugador):
  - El prompt `[ E ] Ver` aparece al acercarse a cada documento.
  - `documento_cronograma_personal`: visible desde debajo de la mesa, a ~24 px del punto de interacción.
  - `documento_registro_tecnico`: visible desde debajo de la consola, a ~3 px del punto de interacción.
  - Al pulsar E se abre `InspectionScene` con la textura correcta en cada caso; el Sótano queda pausado.
  - Al cerrar, el Sótano se reanuda y el jugador conserva la posición.
  - `npx tsc --noEmit` y `npm run build`: OK tras los cambios en los mapas.
- Cambio de interpolación del canvas:
  - `npx tsc --noEmit`: OK.
  - `npm run build`: OK.
  - Verificación visual pendiente: el documento debería verse más suave al abrir la inspección y el juego debe volver al pixel art al cerrar.

## Observaciones
- En `sotano.tmx`/`sotano.json` quedó un rectángulo vacío en la capa `Interactivos` (id 20, x=170, y=59, sin propiedades). No participa en el juego y genera el aviso `Objeto interactivo "" sin interactionId o tipo`. Se conserva porque fue añadido manualmente en Tiled.

## Prueba manual pendiente
- Probar la transición y la legibilidad en un navegador de escritorio y en un dispositivo táctil real.
- Comprobar visualmente que las letras de los documentos se ven más suaves durante la inspección y que el mapa vuelve al pixel art al cerrar.
- Confirmar con el usuario que las posiciones de los dos documentos del Sótano son las definitivas.
- Decidir si se elimina el rectángulo vacío id 20 de la capa `Interactivos`.

## Decisiones
- Las imágenes se registran en `data/inspections.ts`; Tiled solo guarda la clave mediante `inspectionImage`, sin rutas hardcodeadas en escenas.
- La escena jugable se pausa con `scene.pause()` y se reanuda con `scene.resume()`: no se reinicia ni se reconstruye.
- La inspección vive en una escena separada, por lo que es independiente de la cámara y el zoom del mundo.
- El fondo y el documento son interactivos por separado; la prioridad de eventos de Phaser evita que tocar el documento dispare el cierre.
- El reloj global se actualiza desde `InspectionScene` mientras la escena jugable está pausada.
- Si el tiempo se agota durante la inspección, se cierra automáticamente para que la escena muestre el fin de partida.
- Las imágenes de documentos son de alta resolución; se les aplica filtro lineal para que no se vean pixeladas al reducirlas.
- Para la inspección se suaviza temporalmente la ampliación del canvas; el pixel art se restaura al cerrar para no alterar el resto del juego.
