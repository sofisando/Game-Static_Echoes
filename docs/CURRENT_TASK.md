# Tarea actual

## Estado

- Computadora del laboratorio implementada como `ComputerScene` separada, sin imágenes externas: monitor CRT, login, escritorio, carpetas, visor de archivos, notas del pendrive y terminal simulada.
- Login con contraseña `4729`; el estado queda en `computadora_desbloqueada`.
- El icono USB aparece solo si `pendrive_topo` está activo.
- La terminal acepta comandos desde un `<input>` DOM, muestra la salida en un `<pre>` DOM y responde `comando no válido` ante cualquier comando desconocido.
- Las notas y el visor de archivos usan `<textarea>` de solo lectura, con texto seleccionable y barra de desplazamiento nativa.
- El texto dibujado en el canvas se suaviza con filtro lineal y `image-rendering: auto` mientras la computadora está abierta. Los tamaños de letra se aumentaron para mejorar la legibilidad.
- `InteractivoComputadora` está definido en `Laboratorio.json` y `Laboratorio.tmx` con `computerId: laboratorio`, `interactionId: computadora_lab`, `requirements_absent_flags: corte_luz` y `dialogoLocked`. El rectángulo (150, 36, 82×60) cubre monitores, escritorio y silla; se alcanza caminando desde el piso frente al escritorio.
- `main.ts` registra `ComputerScene` y habilita `dom.createContainer`.
- La interacción `E` abre la computadora; al cerrarla se reanuda la escena jugable.

## Objetivo

Cerrar la interfaz de la computadora y continuar con la confrontación contra el topo y el final del reactor.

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

- `npx tsc --noEmit`: OK después de los cambios de legibilidad.
- Smoke test automatizado en Chrome headless (CDP), con clics reales en coordenadas del juego:
  - login con contraseña correcta e incorrecta;
  - escritorio, icono USB visible solo con `pendrive_topo`;
  - carpeta, selección de archivo con contenido en el visor y `X`/`VOLVER`;
  - notas: scroll vertical, `CARGAR` deja el comando pendiente y muestra el aviso;
  - terminal: precarga del comando, `ENTER` y secuencia `cd reactor` → `cat estado.log` → `./estabilizar.sh` → `./monitorear.sh` con `reactor_estabilizado` activo;
  - comando inválido responde exactamente `comando no válido`;
  - cierre devuelve el control a `Laboratorio`, sin DOM residual y con `image-rendering: pixelated` restaurado;
  - `corte_luz` bloquea el encendido con `La computadora no enciende. No hay energía.`
- `npm run build`: pendiente de reejecutar (la última pasada fue anterior a estos ajustes).
- Pendiente de prueba manual real:
  - `Enter` en mobile;
  - comportamiento en un navegador con GPU (los screenshots headless muestran una zona transparente de captura bajo la textarea de notas; no es un fallo de la UI: la capa DOM no se compone en la captura).
- La cadena living/sótano/garaje sigue pendiente de prueba manual.

## Pendiente

- `ConfrontationScene` y final victoria/derrota.
- Cadena de preparación: caja fuerte, pinzas, arma descargada.
- Diálogos, animaciones del topo, pasadizo secreto y escena `Cueva` (**VER**).
- Ajustes finales de Tiled y del reloj global.
