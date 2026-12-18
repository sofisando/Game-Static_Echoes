# Arquitectura

## Stack
- Phaser 4, TypeScript 5.7 (strict), Vite 6.
- Configuración Phaser: 800x600, pixelArt, física Arcade con debug activo.
- Build con `vite/config.*.mjs`; deploy a GitHub Pages vía Actions (pnpm).

## Arranque
`index.html` → `src/main.ts` → `src/game/main.ts` → Boot → Preloader → MainMenu → Living-Cocina (inicio del juego).

## Escenas
- Jugables (heredan `BaseScene`): Oficina, Pasillo, Baño, LivingCocina, Garaje, Sotano.
- Flujo: Boot, Preloader, MainMenu, GameOver.
- `InspectionScene`, `ComputerScene`, `LockScene` y `ConfrontationScene`: superposiciones que se lanzan por encima de una escena jugable pausada.
- `ConfrontationScene` se dispara al cerrar la computadora si `computadora_desbloqueada` está activa y `topo_enfrentado` no.
- Cada escena jugable solo asocia una key con su `MapConfig`.
- `cueva` existe como mapa/assets pero no está registrada como escena.

## BaseScene
Responsable de: cargar mapa y tilesets, crear capas, colisiones, transiciones, interactivos, jugador, cámara, UI, input y loop de update.
- F: transición. E: interacción / avanzar diálogo (de interacción o disparado automáticamente). El jugador se congela mientras hay diálogo.
- Al completar una interacción: se aplican efectos y se actualizan los objetos dinámicos. Si la interacción declara `inspectionImage`, también se abre `InspectionScene`.

## Sistemas
| Archivo | Responsabilidad |
|---|---|
| `systems/tilemap.ts` | Carga de mapa/tilesets, capas, objetos de Tiled y colisiones. |
| `systems/interaction.ts` | Construye interactivos desde Tiled, detecta el más cercano, valida requisitos y aplica efectos. |
| `systems/dialogue.ts` | Máquina de estados del diálogo; opcional por interacción. |
| `systems/triggeredDialogues.ts` | Diálogos automáticos de contexto disparados por flags/interacciones; se muestran una vez por partida. |
| `systems/inspection.ts` | Abre la escena de inspección sobre la escena actual y la pausa; al cerrar se reanuda sin reiniciar. |
| `systems/confrontation.ts` | Abre la confrontación con el topo sobre la escena actual, que queda pausada y con el jugador bloqueado. |
| `systems/dynamicObjects.ts` | Actualiza frame, posición y visibilidad de objetos según flags. |
| `systems/transitions.ts` | Zonas de cambio de escena. |
| `systems/ui.ts` | Prompts de interacción/transición y caja de diálogo. |
| `systems/camera.ts` | Zoom y seguimiento de cámara. |
| `systems/depthSort.ts` | Cálculo de profundidad por Y (y-sort). |
| `systems/sceneData.ts` | Datos pasados entre escenas (spawn). |
| `systems/tiled.ts` | Lectura de propiedades de Tiled. |
| `systems/gameClock.ts` | Reloj global de 5 minutos; avanza entre escenas. |
| `systems/gameSession.ts` | Inicio/reinicio de partida: estado, reloj y reglas temporales. |
| `systems/timedEvents.ts` | Reglas temporales globales (absolutas y con delay). |
| `systems/timerHud.ts` | Contador en pantalla y overlay de fin de tiempo. |
| `systems/corteLuz.ts` | Overlay de oscuridad sobre el mundo cuando la flag `corte_luz` está activa; se aplica a todas las escenas jugables. |

## Estado y datos
- `data/bucleState.ts`: sets en memoria de clues, flags e interactions.
- `data/triggeredDialogues.ts`: catálogo de diálogos automáticos (flags, flags ausentes, interacciones, escenas y líneas por hablante).
- `data/timedEvents.ts`: reglas temporales globales (chimenea, caldera, termómetro, espejo del baño).
- `data/inspections.ts`: registro de imágenes inspeccionables (clave → ruta del asset).
- No hay persistencia: el estado se pierde al recargar.
- Mapas en `data/maps/*.ts` (key, json, tilesets, layers).
- Jugador: assets en `data/personajes/player.ts`; animaciones en `animations/playerAnimations.ts`.

## Contrato de Tiled
- Capas de tiles: definidas en `MapConfig.layers`; su orden es el orden de dibujo.
- Object layers:
  - `Colisiones`: rectángulos de colisión.
  - `Transiciones`: propiedades `goTo`, `spawn`, `prompt` y `requirements_flags` (opcional; si falta alguna flag, la transición no muestra prompt ni se activa).
  - `Spawn`: cada objeto se referencia por nombre desde `sceneData.spawn`.
  - `Interactivos`: ver propiedades abajo.
  - `Muebles`: objetos gráficos; puede incluir propiedades dinámicas.
  - `Automaticos`: reglas de flags derivadas (ver abajo).
- Listas de propiedades: valores separados por `|`.

### Interactivos
- `interactionId`, `tipo` (`inspeccionar`, `recoger`, `usar`, `activar`), `prompt`, `promptActive`, `dialogo`, `dialogoActive`, `dialogoFlag`, `dialogoLocked`, `once`.
- `inspectionImage` (opcional): clave registrada en `data/inspections.ts`. Al completar la interacción se abre esa imagen en `InspectionScene`.
- Requisitos: `requirements_clues`, `requirements_flags`, `requirements_absent_flags`.
- Efectos: `effects_clues`, `effects_flags`, `effects_toggle_flags`.

### Muebles dinámicos
- `dynamicId`, `stateFlag`, `falseGid`, `trueGid`, `falseX`, `trueX`, `desaparece`.

### Automáticos
- Object layer `Automaticos`; cada objeto usa `name` (flag a derivar) y `requirements_flags`.
- Si se cumplen todos los `requirements_flags`, la flag se agrega; si no, se quita. Se reevalúa al crear la escena y al completar una interacción.
- Es para flags derivadas **instantáneas**. Las reglas con tiempo (absolutas o con delay) van en `data/timedEvents.ts`.

## Reloj y eventos temporales
- Duración de partida: 5 minutos.
- El reloj vive en `systems/gameClock.ts` y se basa en tiempo real de pared (`Date.now()`), no en la acumulación de `delta` de frames. Guarda el instante de inicio y calcula el transcurrido al consultarlo, por lo que sigue avanzando aunque la pestaña quede en segundo plano y el navegador pause el juego.
- No se reinicia al cambiar de escena y sigue corriendo durante los diálogos.
- Mientras `InspectionScene` está abierta, la escena jugable está pausada y la inspección consulta el mismo reloj desde su propio `update`.
- Al volver de segundo plano, el primer `update()` pone el reloj al día y dispara los eventos vencidos y/o el fin de partida.
- Al llegar a 0: se congela movimiento/interacciones/transiciones y se muestra un overlay; al tocar se reinicia la partida desde `Living-Cocina`.
- `systems/gameSession.ts` -> `iniciarPartida()` limpia `bucleState`, reinicia las reglas temporales y prepara el reloj en 5:00; el reloj arranca al crear la primera escena jugable.
- Reglas en `data/timedEvents.ts`:
  - `atSeconds`: tiempo absoluto desde el inicio de la partida.
  - `requirementsFlags` + `delaySeconds`: espera desde que se cumplen los requisitos.
  - `aplicarSoloSiOculto`: la regla espera a que ese objeto dinámico no esté en la cámara actual (o a que el jugador esté en otra escena) para aplicar la flag, de modo que el cambio no se vea. Se usa para que la chimenea se encienda “sin testigos” y para que el termómetro cambie de calor a frío fuera de cámara.
  - `sticky`: una vez aplicada, la flag no se quita aunque los requisitos dejen de cumplirse (se usa para el espejo empañado).
  - Si los requisitos dejan de cumplirse antes o después del delay, se cancela la cuenta y se quita la flag derivada (salvo reglas `sticky` ya aplicadas).
- Cuando una regla temporal cambia una flag, la escena actual reevalúa `Automaticos` y actualiza sus objetos dinámicos.

## Diálogos disparados
- Catálogo en `data/triggeredDialogues.ts`; se evalúan en `BaseScene` para todas las escenas jugables cuando no hay otro diálogo activo.
- Condiciones: `flags`, `absentFlags`, `interacciones` (IDs completados) y `escenas` opcional.
- Se muestran una sola vez por partida: se marca el ID con prefijo `dialogo_disparado:` en el set `interactions`.
- Reutilizan la `DialogueBox` y los estilos por hablante de `systems/ui.ts`; `HablanteDialogo`/`LineaDialogo` son compartidos con el catálogo de confrontaciones.

## Decisiones clave
- **Profundidad:** capas en orden de config; la object layer `Muebles` se ubica respecto de la tile layer más cercana; y-sort con `getSortY`; el jugador comparte layer con `Muebles`.
- **Requisitos:** se evalúan al presionar E, no al mostrar el prompt (permite alcanzar `dialogoLocked`).
- **Diálogo opcional:** sin líneas y con requisitos cumplidos, los efectos se ejecutan directo; sin requisitos, no se ejecutan.
- **`once`:** se registra en `bucleState`; el objeto permanece en escena y deja de ofrecerse.
- **Toggles:** `effects_toggle_flags` alterna una flag (la agrega si no existe, la quita si existe); se usa para estados reversibles como el capó del auto.
- **Prompt condicional:** si la interacción tiene `promptActive` y alguna de sus `effects_toggle_flags` está activa, se muestra `promptActive`; en caso contrario, `prompt`.
- **Diálogo condicional:** si `dialogoFlag` está activa y existe `dialogoActive`, se usan esas líneas; si no, `dialogo`. No bloquea los efectos (a diferencia de `dialogoLocked`).
- **Flags derivadas:** `Automaticos` permite expresar consecuencias instantáneas en datos, sin hardcodear lógica por objeto (por ejemplo, `abrir_puerta_lab` si hay presión). Las consecuencias con tiempo van en `data/timedEvents.ts`.
- **Detección de proximidad:** no filtra por requisitos, para no ocultar `dialogoLocked`.
- **Reloj:** global, no por escena; se inicia desde `MainMenu` y se reinicia junto con el estado de la partida.
- **Requisitos negativos:** `requirements_absent_flags` oculta la interacción si alguna de esas flags está presente.
- **Inspección de imágenes:** `InspectionScene` se renderiza por encima de la escena jugable, que queda pausada. El fondo oscuro y el documento aparecen con tweens; la imagen se centra, conserva proporción y se recalcula al redimensionar. Clic/tap sobre el documento no cierra; fuera del documento o ESC sí. La escena de origen se reanuda sin reiniciar, conservando jugador, cámara y estado. El reloj global avanza desde `InspectionScene` mientras la escena jugable está pausada.

## Limitaciones conocidas
- Sin tests automatizados ni persistencia.
- Física en modo debug y logs de depuración abundantes.
- `cueva` no conectada al flujo de escenas.
- MainMenu y GameOver son heredados de la plantilla.
