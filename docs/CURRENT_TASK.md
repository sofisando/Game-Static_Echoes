# Tarea actual

## Estado
- Reloj global de 5 minutos, contador HUD y fin de partida: implementado y probado en smoke test headless.
- Eventos temporales globales: chimenea encendida al minuto 1 y caldera a los 30s de tener ambas ventanas abiertas: implementado y probado en smoke test headless.

## Objetivo
Cerrar la partida contra reloj:
- contador visible arriba a la derecha;
- al llegar a 0, congelar el juego y mostrar un cartel;
- eventos automáticos por tiempo absoluto y por tiempo relativo a un disparador.

## Cambios realizados
- `systems/gameClock.ts` (nuevo): reloj global de 300s en memoria, avance por `delta`, formato `MM:SS`.
- `systems/gameSession.ts` (nuevo): `iniciarPartida()` resetea `bucleState`, reglas temporales y prepara el reloj; el reloj arranca al crear la primera escena jugable.
- `systems/timedEvents.ts` (nuevo): motor de reglas temporales.
  - `atSeconds`: tiempo absoluto.
  - `requirementsFlags` + `delaySeconds`: cuenta relativa.
  - Si los requisitos se dejan de cumplir, se cancela y se quita la flag derivada.
- `data/timedEvents.ts` (nuevo):
  - `chimenea_encendida` a los 60s.
  - `caldera_encendida` con ambas ventanas abiertas + 30s.
- `systems/timerHud.ts` (nuevo): contador fijo arriba a la derecha y overlay de fin de tiempo.
- `data/bucleState.ts`: `resetBucleState()`.
- `systems/interaction.ts` + `types/interactive.ts`: nuevo `requirements_absent_flags`.
- `scenes/BaseScene.ts`:
  - `init()` resetea el estado por corrida (`tiempoAgotado`, transición e interacción actuales), porque Phaser reutiliza la instancia al reiniciar la escena;
  - avance del reloj y actualización del HUD;
  - evaluación de reglas temporales y refresco de `Automaticos`/dinámicos cuando cambia una flag;
  - overlay de fin de tiempo, bloqueo de movimiento/interacciones/transiciones;
  - reinicio de partida desde el overlay.
- `scenes/MainMenu.ts`: `iniciarPartida()` al entrar a `Living-Cocina`.
- `living-cocina.json` / `.tmx`:
  - `Chimenea _apagada` pasó a objeto dinámico (`chimenea_encendida`, `falseGid: 3966`, `trueGid: 3967`);
  - se eliminó el placeholder `chimenea_prendida_despues_borrar`;
  - `Llave_escondida_chimenea` usa `requirements_absent_flags: chimenea_encendida`;
  - se quitó la regla automática inmediata `caldera_encendida`.

## Archivos modificados
- `src/game/systems/gameClock.ts` (nuevo)
- `src/game/systems/gameSession.ts` (nuevo)
- `src/game/systems/timedEvents.ts` (nuevo)
- `src/game/systems/timerHud.ts` (nuevo)
- `src/game/data/timedEvents.ts` (nuevo)
- `src/game/data/bucleState.ts`
- `src/game/scenes/BaseScene.ts`
- `src/game/scenes/MainMenu.ts`
- `src/game/systems/interaction.ts`
- `src/game/types/interactive.ts`
- `public/assets/tiled/maps/living-cocina/living-cocina.json`
- `public/assets/tiled/maps/living-cocina/living-cocina.tmx`
- `docs/ARCHITECTURE.md` y este documento

## Verificación
- Tipos (`npx tsc --noEmit`): OK.
- Build (`npm run build`): OK.
- JSON del mapa: válido.
- TMX: XML válido.
- Smoke test headless con Chrome + CDP sobre `npm run dev`: OK.
  - El menú inicia la partida y el HUD muestra `05:00` arriba a la derecha.
  - Al avanzar el reloj a 61s: `chimenea_encendida` se activa, el log de dinámicos confirma el cambio de frame y `canInteract` con `absentFlags` pasa a `false` para la llave.
  - Con ambas ventanas abiertas: la caldera sigue apagada a los 5s y se enciende a los ~31s de juego.
  - Al cerrar una ventana: `caldera_encendida` se quita.
  - Al agotar el tiempo: aparece el overlay, el juego queda congelado y al hacer clic reinicia en `Living-Cocina` con `05:00` y flags limpias.
  - Reinicio repetible (dos ciclos): tras cada reinicio el reloj vuelve a avanzar y el personaje se mueve.
  - Sin excepciones ni errores de consola.

## Prueba manual pendiente
- Jugar el recorrido completo: cambiar de escena con el reloj corriendo y confirmar que el HUD conserva el tiempo.
- Confirmar que el reloj sigue avanzando durante un diálogo.
- Encadenar ventanas → caldera → presiómetro/puerta del Sótano.
- Revisar visualmente en Tiled la posición del frame encendido de la chimenea.
- Probar la cancelación de la caldera cerrando una ventana **antes** de los 30s (el caso posterior ya se probó).

## Decisiones
- Reloj global en módulo, no por escena.
- Reinicio de partida limpia flags, items, pistas e interacciones.
- Los diálogos no pausan el reloj.
- La cuenta de 30s de la caldera se cancela si se cierra una ventana.
- La llave de la chimenea se oculta después del minuto 1 (sin diálogo bloqueado).
- Las reglas temporales globales viven en `data/timedEvents.ts`; `Automaticos` queda para flags instantáneas.

## Pendiente
- Probar el recorrido completo en navegador (transiciones, diálogos y cadena de la caldera).
- Revisar en Tiled la posición visual del frame encendido de la chimenea.
