# Tarea actual

## Objetivo

Implementar diálogos automáticos de contexto disparados por flags o acontecimientos (interacciones completadas) y limpiar la lista de estado que quedó sin uso (`items`).

## Implementado

### Diálogos disparados

- Catálogo data-driven en `src/game/data/triggeredDialogues.ts`.
- Tipos en `src/game/types/dialogue.ts`: hablantes (`jugador`, `pensamiento`, `topo`) y líneas compartidas con la confrontación.
- Condiciones disponibles:
  - `flags` y `absentFlags` para el estado de la partida;
  - `interacciones` para acontecimientos (IDs de interacciones completadas);
  - `escenas` opcional para limitar en qué escenas jugables puede mostrarse.
- Cada diálogo se muestra una sola vez por partida; se registra con el prefijo `dialogo_disparado:` en el set `interactions`, que se limpia al iniciar una nueva partida.
- `src/game/systems/triggeredDialogues.ts` reproduce las líneas con la misma caja de diálogo de las interacciones y los estilos por hablante de `systems/ui.ts`.
- Integrado en `BaseScene` para todas las escenas jugables:
  - se evalúa en `update()` cuando no hay un diálogo de interacción activo;
  - congela al jugador y oculta el prompt mientras está abierto;
  - `E` o el botón táctil de interacción avanza las líneas.
- Entradas iniciales:
  - `corte_luz`: al activarse la flag `corte_luz`, pensamiento sobre volver a subir las térmicas.
  - `caja_chimenea`: al abrirse la caja de la chimenea (`caja_chimenea_abierta`), pensamiento sobre la llave y los planos del pasadizo.
- Confrontación `sin_preparacion`: se agregó una línea final de `pensamiento` antes del disparo y la muerte:
  - “No debí enfrentarlo si su arma está cargada. Tendría que haber encontrado la forma de descargarla.”
- Se unificaron los tipos de hablante/línea y los nombres/estilos de diálogo entre `triggeredDialogues`, interacciones y `ConfrontationScene`.

### Limpieza de listas

- Se eliminó `items` del estado (`bucleState.ts`), sus helpers `addItem`/`hasItem`, los campos de requisitos/efectos en interacciones y confrontaciones, y el parseo de `requirements_items`/`effects_items`.
- Se mantienen:
  - `flags`: estado y disparadores;
  - `clues`: pistas (usado por `requirements_clues` en Oficina);
  - `interactions`: interacciones completadas, `once` y marca de diálogos disparados.
- Para los disparadores nuevos se usan flags e interacciones; no se agregó otra lista.

## Archivos modificados

- `src/game/types/dialogue.ts` (nuevo)
- `src/game/data/triggeredDialogues.ts` (nuevo)
- `src/game/systems/triggeredDialogues.ts` (nuevo)
- `src/game/data/bucleState.ts`
- `src/game/data/confrontations/index.ts`
- `src/game/scenes/BaseScene.ts`
- `src/game/scenes/ConfrontationScene.ts`
- `src/game/systems/confrontation.ts`
- `src/game/systems/dialogue.ts`
- `src/game/systems/interaction.ts`
- `src/game/systems/ui.ts`
- `src/game/types/confrontation.ts`
- `src/game/types/interactive.ts`
- `docs/ARCHITECTURE.md`
- `docs/historia.md`
- `docs/CURRENT_TASK.md`

## Verificación

- No se ejecutaron `tsc`, build ni prueba en navegador (trabajo liviano por temperatura, ~55 °C).
- Revisión estática de imports, usos de `items` y flujo de `BaseScene`/diálogo.
- Pendiente: `npx tsc --noEmit` y prueba manual en navegador con recarga forzada (`Ctrl+Shift+R`) para validar:
  - el pensamiento al cortar la luz y al abrir la caja de la chimenea;
  - que el diálogo se muestre una sola vez por partida y no se repita al cambiar de escena;
  - que `E` avance el diálogo y el jugador quede congelado hasta cerrarlo;
  - la línea de pensamiento antes de morir en la confrontación;
  - que las interacciones normales sigan funcionando sin `items`.
