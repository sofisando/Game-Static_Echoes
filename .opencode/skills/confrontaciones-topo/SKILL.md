---
name: Confrontaciones con el topo
description: Agregar o modificar escenas de confrontación con Darío Kessler: variantes, diálogos, animaciones, flags, resultados y pruebas.
---

# Confrontaciones con el topo

## Cuándo usar esta skill

- Agregar una nueva situación de confrontación con el topo.
- Cambiar diálogos, animaciones o resultados de una confrontación existente.
- Implementar la rama de victoria (`arma_descargada`).
- Revisar por qué una confrontación termina en muerte, fuga o acorralamiento.

## Lectura obligatoria

1. `docs/historia.md`, sección **Confrontaciones con el topo**.
2. `docs/implementacion.md`, sección **Confrontación**.
3. `docs/CURRENT_TASK.md`.
4. `src/game/scenes/ConfrontationScene.ts`, `src/game/systems/confrontation.ts` y `src/game/data/confrontations/index.ts`.

## Contrato narrativo

- El topo es más rápido que el protagonista en un enfrentamiento directo.
- El único camino viable es dejar el arma del topo **sin cargador y sin bala en la recámara**.
- Si falta una de las dos partes, el topo conserva un disparo (o puede recargar) y gana.
- Otras variantes son derrotas: pistola propia, topo sin su arma, fuga, confrontación sin preparación.
- La victoria permite `topo_acorralado`, `pendrive_topo` y volver a la computadora.

## Estado actual

`ConfrontationScene` ya es data-driven:

- catálogo: `src/game/data/confrontations/index.ts`;
- tipos: `src/game/types/confrontation.ts`;
- selector y apertura: `src/game/systems/confrontation.ts`;
- la escena reproduce la variante y no hardcodea líneas ni final.

También resuelve:

- superposición sobre la escena jugable pausada;
- copia de cámara y zoom;
- topo fijo a la izquierda, apuntando, sin fundido de entrada;
- jugador de frente y caída hacia la izquierda;
- diálogo con estilos por hablante;
- derrota y fuga → `GameOver`;
- acorralado → flags/items, vuelta a la escena base y `restaurarJugador`;
- una sola confrontación por partida (`topo_enfrentado`).

La secuencia de animación es compartida y la elige `resultado.tipo`. Si una variante necesita una animación propia, primero se agrega un campo al tipo; no improvisar dentro de la escena.

## Contrato de una variante

Cada entrada del catálogo declara:

- `id` y `prioridad`;
- `requisitos`: `flags`, `absentFlags`, `items`;
- `lineas`: `hablante` (`topo`, `jugador`, `pensamiento`) y `texto`; el nombre se deriva del hablante;
- `resultado`: `tipo` (`derrota`, `topo_acorralado`, `topo_escapado`), `flags`, `items` y `gameOver` (`titulo`, `subtitulo`, `color`).

Selección:

- sin id: gana la mayor prioridad que cumpla requisitos;
- `sin_preparacion` (prioridad 0, sin requisitos) es el respaldo;
- con id forzado: se usa esa variante y se ignoran sus requisitos.

Disparador:

- `{ confrontacion: true }` elige por estado;
- `{ confrontacion: "<id>" }` fuerza la variante;
- el disparador puede ser una transición o una interacción. Hoy solo lo emite `ComputerScene`; la conexión desde Tiled queda pendiente.

## Proceso para agregar una variante

1. Definir la situación narrativa y el estado exacto que la habilita.
2. Definir qué aprende el jugador con esa derrota o con la victoria.
3. Escribir las líneas con hablante y texto (sin nombre; se deriva del hablante).
4. Reutilizar animaciones existentes o crear las que falten:
   - `npc/Shot.png`, `npc/Idle.png`, `npc/Run.png`;
   - `jugador/Hurt.png`, `jugador/Dead.png`.
5. Definir el resultado y sus consecuencias:
   - derrota: `GameOver`;
   - fuga: `GameOver` de derrota, sin `pendrive_topo`;
   - acorralado: flags/items (`topo_acorralado`, `pendrive_topo`) y vuelta a la escena base.
6. Agregar la variante con una prioridad coherente; `sin_preparacion` queda siempre como respaldo.
7. Conectar el disparador con `true` o con el id de la variante.
8. Asegurar que las variantes existentes sigan funcionando.
9. Actualizar `docs/historia.md`, `docs/implementacion.md` y `docs/CURRENT_TASK.md` si cambia el contrato.
10. Probar con el flujo headless y revisar una captura.

## Reglas de presentación

- El topo aparece siempre a la izquierda del jugador.
- El jugador mira hacia la izquierda.
- Sin fundido de entrada: el topo ya está esperando.
- La caída va hacia la izquierda, al espacio libre de la escena. Si la escena no tiene espacio libre a la izquierda, revisar la composición antes de cambiar la orientación.
- Ocultar prompts de interacción antes de pausar la escena base.
- Colores: topo rojo, jugador cian, pensamiento gris.
- No cambiar cámara, zoom ni separación sin revisar la composición.

## Estilos de diálogo

- `ESTILO_DIALOGO_TOPO`: nombre y borde rojos (`DARÍO`).
- `ESTILO_DIALOGO_JUGADOR`: nombre y borde cian (`VOS`).
- `ESTILO_DIALOGO_PENSAMIENTO`: gris e itálico (`PENSAMIENTO`).

## Pruebas

1. `npx tsc --noEmit`.
2. Prueba headless con CDP:
   - verificar que el selector devuelva la variante esperada;
   - preparar flags/items de la variante;
   - abrir la confrontación;
   - verificar escena base pausada y prompts ocultos;
   - recorrer el diálogo;
   - verificar animaciones;
   - verificar flags/items/final;
   - revisar captura de la composición.
3. Medir temperatura antes y después; cerrar Chrome al terminar.

## Criterio de aceptación

- La variante se elige por estado, no por hardcode.
- No se rompen las variantes anteriores.
- El resultado deja flags/items coherentes con `docs/historia.md`.
- La documentación queda actualizada.
