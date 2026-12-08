# Tarea actual

## Estado
- Desacople entre interacciones y diálogos: **implementado**, pendiente de validación funcional manual.
- Bug de `Bateria` (Garaje): **corregido en datos**, pendiente de validación manual.
- Nota: hoy ninguna interacción de los mapas carece de `dialogo`, así que el camino "sin diálogo" todavía no tiene un caso real que lo ejercite.

## Objetivo
Que una interacción ejecute sus efectos aunque no tenga líneas de diálogo, respetando requisitos, `once` y el flujo con diálogo.

## Cambios realizados
- `dialogue.start()` devuelve si abrió un diálogo o no.
- `BaseScene` centraliza efectos + actualización de objetos dinámicos.
- Sin diálogo y con requisitos cumplidos, los efectos se ejecutan directamente.
- Se unificó la flag de la llave con el nombre del objeto: `Llave_auto` en `effects_flags` (Sótano), `stateFlag` del mueble dinámico y `requirements_flags` de `Bateria`.

## Archivos modificados
- `src/game/systems/dialogue.ts`
- `src/game/scenes/BaseScene.ts`
- `public/assets/tiled/maps/garaje/garaje.json` (requisito de `Bateria`)
- `public/assets/tiled/maps/garaje/garaje.tmx` (mismo cambio, fuente Tiled)
- `public/assets/tiled/maps/sotano/sotano.json` (flag de `Llave_auto` y `stateFlag` del mueble)
- `public/assets/tiled/maps/sotano/sotano.tmx` (mismos cambios, fuente Tiled)

## Verificación
- Tipos (`npx tsc --noEmit`): OK.
- Auditoría de datos: OK, no quedan requisitos que ninguna interacción pueda producir.
- Compilación/build (`npm run build`): no ejecutada.
- Prueba funcional manual: **pendiente**.
  - `Bateria` con `agarro_llave_auto`: debe mostrar diálogo y otorgar `bateria_12v`.
  - `Bateria` sin la flag: no debe ejecutar efectos.
  - Camino sin diálogo: falta un caso de prueba real.
- No marcar como verificado hasta completar las pruebas manuales.

## Decisiones
- Se usa el nombre del objeto como flag (`Llave_auto`), siguiendo el patrón de `libro_oficina`, para que efecto y requisito compartan identificador.
- Los efectos directos solo se ejecutan con requisitos cumplidos.
- No filtrar requisitos en `updateInteractions` (ocultaría `dialogoLocked`).
- `start()` devuelve boolean para no duplicar la selección `dialogo`/`dialogoLocked`.

## Pendiente
- Validar en runtime `Bateria` con y sin la llave.
- Probar el camino sin diálogo con una interacción de prueba.
- Definir si una interacción sin diálogo y sin requisitos debe mostrar feedback.
- Hay cambios locales sin commit en varios archivos; no descartarlos.

## Próxima actualización
Reemplazar este documento al cerrar la validación o al iniciar otra tarea significativa.
