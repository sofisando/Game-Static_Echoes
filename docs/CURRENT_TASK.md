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
