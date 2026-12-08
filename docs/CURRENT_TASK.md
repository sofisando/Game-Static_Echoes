# Tarea actual

## Estado
- Capó del auto: apertura/cierre alternado **implementado**, pendiente de prueba manual.
- Prompt dinámico del capó ("Abrir capo"/"Cerrar capo"): **implementado**, pendiente de prueba manual.
- Base previa estable: efectos sin diálogo, `once` y estado dinámico conservado al reentrar a escenas.

## Objetivo
Que `Capo_auto` (Garaje) alterne entre capó abierto y cerrado con E, reutilizando la flag `abrir_capo` y el objeto dinámico `Auto`, mostrando el prompt correspondiente a cada estado.

## Cambios realizados
- `bucleState.ts`: nuevo helper `toggleFlag`.
- `EfectosInteraccion`: nuevas propiedades `toggleFlags` y `promptActive`.
- `interaction.ts`: lee `effects_toggle_flags`, alterna cada flag y resuelve el prompt según el estado.
- `ui.ts`: el prompt usa `getInteractionPrompt` en vez de mostrar siempre `prompt`.
- `Capo_auto` en Garaje: `effects_toggle_flags: abrir_capo`, `prompt: Abrir capo`, `promptActive: Cerrar capo`.
- `Auto` conserva `stateFlag: abrir_capo` y sus `falseGid`/`trueGid` (cerrado/abierto).

## Archivos modificados
- `src/game/data/bucleState.ts`
- `src/game/types/interactive.ts`
- `src/game/systems/interaction.ts`
- `src/game/systems/ui.ts`
- `public/assets/tiled/maps/garaje/garaje.json` y `.tmx`
- `docs/ARCHITECTURE.md` y este documento

## Verificación
- Tipos (`npx tsc --noEmit`): OK.
- Datos: JSON válido; `Capo_auto` usa `effects_toggle_flags`, `prompt` y `promptActive`; `Auto` mantiene `stateFlag`.
- Compilación/build (`npm run build`): no ejecutada.
- Prueba funcional manual: **pendiente**.
  - Capó cerrado → prompt "Abrir capo".
  - E → diálogo → capó abierto → prompt "Cerrar capo".
  - E de nuevo → diálogo → capó cerrado → prompt "Abrir capo".
  - Salir y volver a la escena: debe conservar estado y prompt.
- No marcar como verificado hasta completar la prueba manual.

## Decisiones
- El toggle es un efecto de datos (`effects_toggle_flags`), no lógica hardcodeada por `interactionId`.
- Se reutiliza la flag `abrir_capo` y el sistema de objetos dinámicos existente.
- `promptActive` se elige si alguna `effects_toggle_flags` está activa; si no, se usa `prompt`.

## Pendiente
- Probar apertura/cierre, prompt dinámico y persistencia al cambiar de escena.
- Evaluar si el diálogo debe mostrarse en cada toggle.
- No descartar los cambios locales existentes.

## Próxima actualización
Reemplazar este documento al cerrar la validación o al iniciar otra tarea significativa.
