# Tarea actual

## Estado

- `ConfrontationScene` implementada como escena superpuesta, registrada al final en `main.ts`.
- Se dispara al cerrar `ComputerScene` si `computadora_desbloqueada` está activa y `topo_enfrentado` no. `ComputerScene.cerrar()` pasa `{ confrontacion }` al reanudar la escena jugable; `BaseScene` escucha `RESUME` y abre la confrontación.
- La escena jugable queda pausada y su jugador se oculta. La confrontación copia cámara y zoom, oscurece el laboratorio y dibuja al topo y al jugador en la misma posición. También se ocultan los prompts de interacción.
- El topo (Darío Kessler) aparece fijo, sin fundido y siempre a la izquierda del jugador, apuntando con `npc/Shot.png` (frame 7). El jugador queda de frente.
- Diálogo con nombres `DARÍO` (borde y nombre rojos) y `VOS` (cian habitual).
- Líneas implementadas: la frase de acceso de Darío, `¿Qué está pasando?` del jugador y tres líneas más para dar contexto.
- Al terminar el diálogo se reproduce `topo_dispara` y el jugador pasa por `jugador_herido` y `jugador_muere`, cayendo hacia la izquierda sobre el espacio libre.
- La derrota hace fundido a negro y abre `GameOver` con título `HAS MUERTO` y subtítulo.
- `GameOver` acepta `{ titulo, subtitulo, color }`; clic o `Enter` vuelve al menú.
- La confrontación no se abre si el reloj global ya se agotó; en ese caso se mantiene la derrota por tiempo.
- `ComputerScene.update()` cierra sin confrontación cuando se agota el tiempo.

## Objetivo

Completar la rama de victoria de la confrontación (`arma_descargada`) y después el final del reactor.

## Pendiente

- Rama de victoria: clic del arma, `topo_acorralado`, `pendrive_topo` y vuelta al laboratorio mostrando de nuevo al jugador.
- Cadena de preparación: caja fuerte, pinzas y arma descargada.
- Diálogos, animaciones del topo, pasadizo secreto y escena `Cueva` (**VER**).
- Ajustes finales de Tiled y del reloj global.

## Referencias

- Historia: `docs/historia.md`.
- Diseño de la confrontación y del final: `docs/implementacion.md`.
- Arquitectura: `docs/ARCHITECTURE.md`.

## Archivos principales

- `src/game/scenes/ConfrontationScene.ts`
- `src/game/systems/confrontation.ts`
- `src/game/types/confrontation.ts`
- `src/game/scenes/BaseScene.ts`
- `src/game/scenes/ComputerScene.ts`
- `src/game/scenes/GameOver.ts`
- `src/game/systems/ui.ts`
- `src/game/main.ts`

## Verificación

- `npx tsc --noEmit`: OK.
- Prueba funcional headless con CDP: abrir la computadora en `Laboratorio`, ingresar `4729`, cerrarla y recorrer la confrontación completa.
  - La escena jugable queda pausada y `topo_enfrentado` se activa.
  - Con el jugador en la posición real frente al escritorio, el topo aparece fijo a su izquierda (x=127 contra x=191), sin fundido y con alpha 1 desde el primer frame.
  - Los prompts de interacción quedan ocultos durante la confrontación.
  - El diálogo alterna rojo/cian y el disparo reproduce `topo_dispara`; el jugador cae hacia la izquierda (`player_dead`, frame 4), sin superponerse con el topo ni con la silla.
  - La secuencia termina en `GameOver` (`HAS MUERTO`) y `Laboratorio` queda detenida.
- Capturas revisadas en `/tmp/opencode/conf/`.
- `npm run build`: pendiente de reejecutar.
