# Tarea actual

## Estado

- Computadora del laboratorio implementada como `ComputerScene` separada: monitor CRT, login, escritorio, carpetas, visor de archivos (texto e imagen), notas del pendrive y terminal simulada.
- Login con contraseña `4729`; el estado queda en `computadora_desbloqueada`.
- El icono USB aparece solo si `pendrive_topo` está activo.
- La terminal acepta comandos desde un `<input>` DOM, muestra la salida en un `<pre>` DOM y responde `comando no válido` ante cualquier comando desconocido.
- Las notas y el visor de archivos usan `<textarea>` de solo lectura, con texto seleccionable y barra de desplazamiento nativa.
- El texto dibujado en el canvas se suaviza con filtro lineal y `image-rendering: auto` mientras la computadora está abierta. Los tamaños de letra se aumentaron para mejorar la legibilidad.
- `InteractivoComputadora` está definido en `Laboratorio.json` y `Laboratorio.tmx` con `computerId: laboratorio`, `interactionId: computadora_lab`, `requirements_absent_flags: corte_luz` y `dialogoLocked`. El rectángulo (150, 36, 82×60) cubre monitores, escritorio y silla; se alcanza caminando desde el piso frente al escritorio.
- `main.ts` registra `ComputerScene` y habilita `dom.createContainer`.
- La interacción `E` abre la computadora; al cerrarla se reanuda la escena jugable.
- El usuario de la computadora es `admin` (login, barra superior y prompt).
- `CONFIDENCIAL` contiene `planos.png` y `emergencia.txt`; el segundo agrega
  `caja_chimenea_conocida` al abrirse.
- `PERSONAL` tiene legajos individuales con foto y resumen; `PERSONAL
  INCAPACITADO` agrupa el legajo de Darío Kessler y el incidente del reactor.
- El visor de archivos admite imagen + texto; `public/assets/computer/dario.png`
  es el retrato recortado del NPC.
- Las ventanas de cada estado viven dentro de `capaContenido`, lo que corrige
  los marcos residuales y el descuadre de iconos al volver al escritorio.

## Objetivo

Cerrar el contenido de la computadora y continuar con la confrontación contra
el topo y el final del reactor.

## Referencias

- Plan y especificación futura de la chimenea: `docs/pendientes.md`.

## Archivos principales

- `src/game/scenes/ComputerScene.ts`
- `src/game/systems/computer.ts`
- `src/game/systems/terminal.ts`
- `src/game/data/computers/`
- `src/game/types/computer.ts`
- `src/game/types/interactive.ts`
- `src/game/systems/interaction.ts`
- `src/game/scenes/BaseScene.ts`
- `src/game/main.ts`
- `public/assets/tiled/maps/laboratorio/Laboratorio.json` y `.tmx`
- `public/style.css`
- `AGENTS.md` y `docs/cuidados_compu.md`

## Verificación

- `npx tsc --noEmit`: OK después de los cambios de contenido y del visor de
  imágenes.
- Prueba headless corta con capturas de login, escritorio, carpeta
  `CONFIDENCIAL`, planos, legajo de Valls, legajo de Darío y vuelta al
  escritorio. Las capturas confirman que los iconos vuelven alineados y que
  las imágenes cargan.
- Las capturas de Chrome headless muestran un bloque transparente (alpha 0)
  sobre la barra de título de las carpetas. Es un artefacto de captura, no de
  la UI; no volver a investigarlo.
- `npm run build`: pendiente de reejecutar (la última pasada fue anterior a
  estos ajustes).
- Pendiente de prueba manual real:
  - `Enter` en mobile;
  - comportamiento en un navegador con GPU;
  - zoom o pantalla completa de los planos (a definir).
- La cadena living/sótano/garaje sigue pendiente de prueba manual.

## Pendiente

- Implementar la caja/candado de la chimenea según `docs/pendientes.md`.
- `ConfrontationScene` y final victoria/derrota.
- Cadena de preparación: caja fuerte, pinzas, arma descargada.
- Diálogos, animaciones del topo, pasadizo secreto y escena `Cueva` (**VER**).
- Ajustes finales de Tiled y del reloj global.
