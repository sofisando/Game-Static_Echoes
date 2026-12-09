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
- Cada escena jugable solo asocia una key con su `MapConfig`.
- `cueva` existe como mapa/assets pero no está registrada como escena.

## BaseScene
Responsable de: cargar mapa y tilesets, crear capas, colisiones, transiciones, interactivos, jugador, cámara, UI, input y loop de update.
- F: transición. E: interacción / avanzar diálogo. El jugador se congela mientras hay diálogo.
- Al completar una interacción: se aplican efectos y se actualizan los objetos dinámicos.

## Sistemas
| Archivo | Responsabilidad |
|---|---|
| `systems/tilemap.ts` | Carga de mapa/tilesets, capas, objetos de Tiled y colisiones. |
| `systems/interaction.ts` | Construye interactivos desde Tiled, detecta el más cercano, valida requisitos y aplica efectos. |
| `systems/dialogue.ts` | Máquina de estados del diálogo; opcional por interacción. |
| `systems/dynamicObjects.ts` | Actualiza frame, posición y visibilidad de objetos según flags. |
| `systems/transitions.ts` | Zonas de cambio de escena. |
| `systems/ui.ts` | Prompts de interacción/transición y caja de diálogo. |
| `systems/camera.ts` | Zoom y seguimiento de cámara. |
| `systems/depthSort.ts` | Cálculo de profundidad por Y (y-sort). |
| `systems/sceneData.ts` | Datos pasados entre escenas (spawn). |
| `systems/tiled.ts` | Lectura de propiedades de Tiled. |

## Estado y datos
- `data/bucleState.ts`: sets en memoria de clues, flags, items e interactions.
- No hay persistencia: el estado se pierde al recargar.
- Mapas en `data/maps/*.ts` (key, json, tilesets, layers).
- Jugador: assets en `data/personajes/player.ts`; animaciones en `animations/playerAnimations.ts`.

## Contrato de Tiled
- Capas de tiles: definidas en `MapConfig.layers`; su orden es el orden de dibujo.
- Object layers:
  - `Colisiones`: rectángulos de colisión.
  - `Transiciones`: propiedades `goTo`, `spawn`, `prompt`.
  - `Spawn`: cada objeto se referencia por nombre desde `sceneData.spawn`.
  - `Interactivos`: ver propiedades abajo.
  - `Muebles`: objetos gráficos; puede incluir propiedades dinámicas.
  - `Automaticos`: reglas de flags derivadas (ver abajo).
- Listas de propiedades: valores separados por `|`.

### Interactivos
- `interactionId`, `tipo` (`inspeccionar`, `recoger`, `usar`, `activar`), `prompt`, `promptActive`, `dialogo`, `dialogoActive`, `dialogoFlag`, `dialogoLocked`, `once`.
- Requisitos: `requirements_items`, `requirements_clues`, `requirements_flags`.
- Efectos: `effects_items`, `effects_clues`, `effects_flags`, `effects_toggle_flags`.

### Muebles dinámicos
- `dynamicId`, `stateFlag`, `falseGid`, `trueGid`, `falseX`, `trueX`, `desaparece`.

### Automáticos
- Object layer `Automaticos`; cada objeto usa `name` (flag a derivar) y `requirements_flags`.
- Si se cumplen todos los `requirements_flags`, la flag se agrega; si no, se quita. Se reevalúa al crear la escena y al completar una interacción.

## Decisiones clave
- **Profundidad:** capas en orden de config; la object layer `Muebles` se ubica respecto de la tile layer más cercana; y-sort con `getSortY`; el jugador comparte layer con `Muebles`.
- **Requisitos:** se evalúan al presionar E, no al mostrar el prompt (permite alcanzar `dialogoLocked`).
- **Diálogo opcional:** sin líneas y con requisitos cumplidos, los efectos se ejecutan directo; sin requisitos, no se ejecutan.
- **`once`:** se registra en `bucleState`; el objeto permanece en escena y deja de ofrecerse.
- **Toggles:** `effects_toggle_flags` alterna una flag (la agrega si no existe, la quita si existe); se usa para estados reversibles como el capó del auto.
- **Prompt condicional:** si la interacción tiene `promptActive` y alguna de sus `effects_toggle_flags` está activa, se muestra `promptActive`; en caso contrario, `prompt`.
- **Diálogo condicional:** si `dialogoFlag` está activa y existe `dialogoActive`, se usan esas líneas; si no, `dialogo`. No bloquea los efectos (a diferencia de `dialogoLocked`).
- **Flags derivadas:** `Automaticos` permite expresar consecuencias en datos, sin hardcodear lógica por objeto (por ejemplo, `caldera_encendida` si ambas ventanas del living están abiertas).
- **Detección de proximidad:** no filtra por requisitos, para no ocultar `dialogoLocked`.

## Limitaciones conocidas
- Sin tests automatizados ni persistencia.
- Física en modo debug y logs de depuración abundantes.
- `cueva` no conectada al flujo de escenas.
- MainMenu y GameOver son heredados de la plantilla.
