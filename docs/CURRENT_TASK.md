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

## Estado de la refactorización

`ConfrontationScene` ya no hardcodea las líneas ni el final:

- Las variantes viven en `src/game/data/confrontations/`.
- Los tipos están en `src/game/types/confrontation.ts`.
- El selector por prioridad y la apertura están en `src/game/systems/confrontation.ts`.
- La variante declara requisitos (`flags`, `absentFlags`, `items`), prioridad, líneas y resultado (`flags`, `items`, `gameOver`).
- `sin_preparacion` (prioridad 0, sin requisitos) es el respaldo y reproduce la secuencia anterior.
- `BaseScene` acepta `{ confrontacion: true }` (elige por estado) o `{ confrontacion: "<id>" }` (fuerza variante) y `{ restaurarJugador: true }` para la vuelta desde la victoria.
- Resultados soportados: `derrota`, `topo_escapado` (ambos a `GameOver`) y `topo_acorralado` (flags/items y vuelta al laboratorio).
- Estilo de pensamiento gris/itálico en `systems/ui.ts`.

## Objetivo

Implementar las variantes de confrontación y el único camino de victoria: el arma sin cargador y sin bala en la recámara.

## Variantes

| Variante | Requisitos | Resultado | Estado |
|---|---|---|---|
| `sin_preparacion` | Ninguno (respaldo) | Derrota: el topo dispara | Implementada |
| `pistola_propia` | Pistola propia | Derrota: el topo es más rápido | Pendiente |
| `topo_sin_arma` | El arma del topo no está disponible | Derrota: el topo igual mata | Pendiente |
| `descarga_parcial` | `cargador_quitado` o `bala_recamara_quitada`, sin `arma_descargada` | Derrota: conserva un disparo | Pendiente |
| `fuga` | Condición de escape | `GameOver` de derrota | Pendiente |
| `arma_descargada` | `arma_descargada` | Clic, `topo_acorralado`, `pendrive_topo`, vuelta | Pendiente; flujo base listo |

Solo `arma_descargada` (cargador fuera y recámara vacía) habilita `topo_acorralado`, `pendrive_topo` y la vuelta a la computadora.

## Pendiente

- Agregar las variantes de derrota y fuga al catálogo.
- Rama de victoria: animación del clic y consecuencias en el laboratorio.
- Cadena de preparación: caja fuerte, cargador y bala de la recámara.
- Conectar el disparador desde Tiled (transición o interacción) cuando se defina el recorrido.
- Diálogos, animaciones del topo, pasadizo secreto y escena `Cueva` (**VER**).
- Ajustes finales de Tiled y del reloj global.

## Referencias

- Historia y catálogo narrativo: `docs/historia.md` (sección **Confrontaciones con el topo**).
- Diseño de la confrontación y del final: `docs/implementacion.md`.
- Arquitectura: `docs/ARCHITECTURE.md`.
- Skill: `.opencode/skills/confrontaciones-topo/SKILL.md`.

## Archivos principales

- `src/game/scenes/ConfrontationScene.ts`
- `src/game/systems/confrontation.ts`
- `src/game/types/confrontation.ts`
- `src/game/data/confrontations/index.ts`
- `src/game/scenes/BaseScene.ts`
- `src/game/scenes/ComputerScene.ts`
- `src/game/scenes/GameOver.ts`
- `src/game/systems/ui.ts`
- `src/game/main.ts`

## Verificación

- `npx tsc --noEmit`: OK.
- Prueba funcional headless con CDP (tras la refactorización): abrir la computadora en `Laboratorio`, ingresar `4729`, cerrarla y recorrer la confrontación completa.
  - El selector devuelve `sin_preparacion` con prioridad 0, 5 líneas y resultado `derrota`.
  - La escena abre con `varianteId: sin_preparacion`; el topo queda a la izquierda y el jugador de frente.
  - La escena jugable queda pausada, `topo_enfrentado` se activa y los prompts quedan ocultos.
  - Tras las 5 líneas el estado pasa a `disparo` y la secuencia termina en `GameOver` (`HAS MUERTO`); `Laboratorio` queda detenida.
- Revisión visual previa: el topo aparece fijo a la izquierda (x=127 contra x=191), sin fundido, y la caída va hacia la izquierda (`player_dead`, frame 4) sin superponerse con el topo ni con la silla.
- Capturas en `/tmp/opencode/conf/`.
- Temperatura máxima durante la prueba: 56 °C; después 48 °C. Chrome y Vite cerrados.
- `npm run build`: pendiente de reejecutar.
