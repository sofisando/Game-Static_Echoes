# Tarea actual

## Estado
- Ventanas del living (izquierda/derecha): apertura/cierre alternado **implementado**, pendiente de prueba manual.
- Caldera automática por frío: **implementado** con reglas de flags derivadas; pendiente de prueba manual.
- Base estable: toggles, prompt/diálogo condicional, efectos sin diálogo y estado dinámico conservado entre escenas.

## Objetivo
Que abrir ambas ventanas del living enfríe el ambiente y encienda automáticamente la caldera del Sótano, que a su vez habilita el agua caliente en las canillas del baño.

## Cambios realizados
- Ventanas (`living-cocina`): pasaron a muebles dinámicos con `falseGid: 3988` (cerrada), `trueGid: 3989` (abierta) y posición fija.
  - `Ventana_izquierda` → `stateFlag: ventana_izquierda_abierta`.
  - `Ventana_derecha` → `stateFlag: ventana_derecha_abierta`.
  - Se eliminó el objeto temporal `ventana abiertaAAAA` (solo servía para conocer el GID).
- Interacciones nuevas para cada ventana: `effects_toggle_flags`, `prompt`/`promptActive` ("Abrir"/"Cerrar ventana").
- Sistema nuevo `automaticFlags.ts`: lee la object layer `Automaticos` y deriva flags.
  - Regla: `caldera_encendida` se activa si `ventana_izquierda_abierta|ventana_derecha_abierta`.
- `bucleState.ts`: helper `removeFlag`.
- `BaseScene`: evalúa reglas automáticas al crear la escena y al completar interacciones.
- `living-cocina.ts`: se agregó el tileset `Ventanas` al `MapConfig` (faltaba y el sprite no se cargaba).

## Archivos modificados
- `src/game/data/bucleState.ts`
- `src/game/systems/automaticFlags.ts` (nuevo)
- `src/game/scenes/BaseScene.ts`
- `src/game/data/maps/living-cocina.ts`
- `public/assets/tiled/maps/living-cocina/living-cocina.json` y `.tmx`
- `docs/ARCHITECTURE.md` y este documento

## Verificación
- Tipos (`npx tsc --noEmit`): OK.
- Compilación/build (`npm run build`): OK.
- Datos: JSON válido; TMX XML válido; ids de mapa actualizados a `nextlayerid: 13`, `nextobjectid: 178`.
- Auditoría: flags de ventanas coinciden entre interacción y mueble; `caldera_encendida` conecta ventanas con el `Presiometro` y las canillas.
- Prueba funcional manual: **pendiente**.
  - Abrir una sola ventana: no debe encender la caldera.
  - Abrir la segunda: `caldera_encendida` se activa; el `Presiometro` cambia de tile.
  - Cerrar una ventana: la caldera se apaga.
  - Con caldera encendida, las canillas deben mostrar "El agua sale caliente. | Sale vapor.".
  - Reentrar escenas: conserva ventanas, caldera y diálogos.
- No marcar como verificado hasta completar la prueba manual.

## Decisiones
- Cada ventana tiene su propia flag; `stateFlag` controla el tile de esa ventana, no la caldera.
- `caldera_encendida` es una flag derivada (consecuencia del frío), no el `stateFlag` de las ventanas.
- Las reglas viven en Tiled (`Automaticos`), sin lógica hardcodeada por `interactionId`.
- Se requieren **ambas** ventanas abiertas para considerar el living frío.

## Pendiente
- Probar en runtime la cadena ventanas → caldera → agua caliente.
- Ajustar en Tiled las zonas de interacción (x=140/196, y=66, 28x48 y 32x48) si el prompt no aparece a distancia cómoda.
- Definir la interacción que otorga la pista del vapor (`requirements_flags: caldera_encendida|banera_abierta`).
- No descartar los cambios locales existentes.

## Próxima actualización
Reemplazar este documento al cerrar la validación o al iniciar otra tarea significativa.
