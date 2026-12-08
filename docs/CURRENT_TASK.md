# Tarea actual

## Estado
- Desacople interacción/diálogo: **implementado**. El camino sin diálogo ya se probó con `Llave_auto` (Sótano, edición local sin `dialogo`): ejecuta efectos y no vuelve a ofrecer la interacción.
- Estado dinámico al reentrar a escenas: **corregido**, pendiente de confirmación manual. Los objetos con `desaparece` reaparecían porque su visibilidad solo se recalculaba al completar una interacción.
- `Bateria` (Garaje): requisito alineado a `Llave_auto`; pendiente de prueba final.

## Objetivo
Que una interacción ejecute sus efectos aunque no tenga diálogo, respetando requisitos, `once` y el flujo con diálogo; y que el estado visual de los objetos se mantenga al cambiar de escena.

## Cambios realizados
- `dialogue.start()` devuelve si abrió un diálogo o no.
- `BaseScene` centraliza efectos + actualización de objetos dinámicos.
- Sin diálogo y con requisitos cumplidos, los efectos se ejecutan directamente.
- Flag de la llave unificada con el nombre del objeto: `Llave_auto` en efectos, `stateFlag` y requisito de `Bateria`.
- `BaseScene` aplica `updateDynamicObjects` al crear la escena, no solo al completar interacciones.

## Archivos modificados
- `src/game/systems/dialogue.ts`
- `src/game/scenes/BaseScene.ts`
- `public/assets/tiled/maps/garaje/garaje.json` y `.tmx`
- `public/assets/tiled/maps/sotano/sotano.json` y `.tmx`
- Ediciones locales del usuario (no forman parte de este cambio): `Llave_auto` sin diálogo en Sótano y nuevo texto de `Cables_perros`.

## Verificación
- Tipos (`npx tsc --noEmit`): OK.
- Auditoría de datos: OK, sin requisitos huérfanos.
- Compilación/build (`npm run build`): no ejecutada.
- Prueba funcional manual:
  - Camino sin diálogo: OK según prueba del usuario.
  - Reentrada a escena: **pendiente** de confirmar que `Llave_auto`, `Cables_perros` y `silla4` no reaparezcan.
  - `Bateria` con y sin `Llave_auto`: pendiente.
- No marcar como verificado hasta completar las pruebas manuales.

## Decisiones
- Se usa el nombre del objeto como flag (`Llave_auto`), siguiendo el patrón de `libro_oficina`.
- Los efectos directos solo se ejecutan con requisitos cumplidos.
- No filtrar requisitos en `updateInteractions` (ocultaría `dialogoLocked`).
- `start()` devuelve boolean para no duplicar la selección `dialogo`/`dialogoLocked`.
- La visibilidad inicial de objetos dinámicos debe depender de las flags, por eso se actualiza al crear la escena.

## Pendiente
- Confirmar en runtime que los objetos recogidos no reaparecen al reentrar a su escena.
- Validar `Bateria` con y sin la llave.
- Definir si una interacción sin diálogo y sin requisitos debe mostrar feedback.
- No descartar los cambios locales existentes.

## Próxima actualización
Reemplazar este documento al cerrar la validación o al iniciar otra tarea significativa.
