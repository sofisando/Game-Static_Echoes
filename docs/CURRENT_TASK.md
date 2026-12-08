# Tarea actual

## Estado
- Capó del auto: apertura/cierre alternado **implementado**, pendiente de prueba manual.
- Base previa estable: efectos sin diálogo, `once` y estado dinámico conservado al reentrar a escenas.

## Objetivo
Que `Capo_auto` (Garaje) alterne entre capó abierto y cerrado con E, reutilizando la flag `abrir_capo` y el objeto dinámico `Auto`.

## Cambios realizados
- `bucleState.ts`: nuevo helper `toggleFlag`.
- `EfectosInteraccion`: nueva propiedad `toggleFlags`.
- `interaction.ts`: lee `effects_toggle_flags` y alterna cada flag.
- `Capo_auto` en Garaje: pasó de `effects_flags` a `effects_toggle_flags` con `abrir_capo`.
- `Auto` conserva `stateFlag: abrir_capo` y sus `falseGid`/`trueGid` (cerrado/abierto).

## Archivos modificados
- `src/game/data/bucleState.ts`
- `src/game/types/interactive.ts`
- `src/game/systems/interaction.ts`
- `public/assets/tiled/maps/garaje/garaje.json` y `.tmx`
- `docs/ARCHITECTURE.md` y este documento

## Verificación
- Tipos (`npx tsc --noEmit`): OK.
- Datos: JSON válido; `Capo_auto` usa `effects_toggle_flags`; `Auto` mantiene `stateFlag`.
- Compilación/build (`npm run build`): no ejecutada.
- Prueba funcional manual: **pendiente**.
  - E con capó cerrado → diálogo → capó abierto.
  - E de nuevo → diálogo → capó cerrado.
  - Salir y volver a la escena: debe conservar el estado.
- No marcar como verificado hasta completar la prueba manual.

## Decisiones
- El toggle es un efecto de datos (`effects_toggle_flags`), no lógica hardcodeada por `interactionId`.
- Se reutiliza la flag `abrir_capo` y el sistema de objetos dinámicos existente.
- El `prompt` es estático ("Abrir capo") en ambos estados; un prompt condicional requeriría soporte adicional.

## Pendiente
- Probar apertura/cierre y persistencia al cambiar de escena.
- Evaluar si el prompt debe cambiar a "Cerrar capo" y si el diálogo debe mostrarse en cada toggle.
- No descartar los cambios locales existentes.

## Próxima actualización
Reemplazar este documento al cerrar la validación o al iniciar otra tarea significativa.
