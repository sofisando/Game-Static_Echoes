# Pendientes y decisiones — computadora y chimenea

Documento de trabajo para conservar el detalle de los cambios pedidos.
Cada punto indica si ya está implementado o si queda para más adelante.

## 1. Rol del jugador

- El protagonista **no es detective**. Es una persona que llega en el momento
  en que ocurre todo y no conoce la interna de la situación.
- El usuario de la computadora es **`admin`** en el login, la barra superior
  y el prompt de la terminal. **Implementado.**
- Falta revisar el resto de la documentación de historia para sacar la palabra
  "detective" de los textos narrativos. **Pendiente.**

## 2. Computadora del laboratorio

### Implementado

- Usuario `admin` en el login, el escritorio y el prompt de la terminal.
- Bug de los iconos: al salir de una carpeta quedaban los marcos de la ventana
  anterior en la escena y los iconos parecían desalineados respecto del marco
  verde. Todas las ventanas (panel, barra y botones) ahora viven dentro del
  contenedor de contenido y se destruyen al navegar.
- Los archivos pueden tener una imagen (`imagen`) y flags que se aplican al
  abrirlos (`effectsFlags`). Ver `src/game/types/computer.ts`.
- Visor de archivos con imagen: la imagen se muestra a la izquierda y el texto
  a la derecha; si el archivo no tiene texto, la imagen ocupa el panel.
- El nombre con espacios de los planos se codifica con `encodeURI` antes de
  asignarlo al `<img>`.

### Contenido de las carpetas

**CONFIDENCIAL**

- `planos.png`: los planos confidenciales del establecimiento
  (`public/assets/tiled/tiles/mapa/planos confidencial - TheOnlyOne.png`).
- `emergencia.txt`: protocolo de elementos de emergencia ocultos. Menciona la
  caja metálica con candado en la cara interna de la chimenea y su combinación
  (**1930**). Al abrirlo agrega la flag `caja_chimenea_conocida`, que después
  habilitará la interacción de la chimenea cuando esté encendida.

**REACTOR**

- `estado.log` y `protocolo.txt` con la secuencia de comandos del reactor.

**PERSONAL**

- Un legajo por persona, cada uno con foto y resumen.
- `legajo_valls.txt`: Ernesto Valls, dueño del establecimiento. Usa el retrato
  de la oficina (`assets/tiled/tiles/interior/retrato_inspeccion.png`). Incluye
  su condición médica reservada y menciona a otras personas del personal.
- `legajo_tecnico.txt`: Elías Molina, técnico ausente. Sin foto disponible.

**PERSONAL INCAPACITADO** (nombre de alerta, sin símbolos)

- `legajo_dario.txt`: Darío Kessler, operador del reactor y cuidador nocturno,
  con baja médica declarada. La foto es el retrato del NPC (el topo), recortado
  del primer frame de `personajes/npc/Idle.png` a
  `public/assets/computer/dario.png`.
- `incidente_12-03.txt`: legajo del incidente donde se lo descubrió alterando
  la válvula y la secuencia de enfriamiento del reactor. Es la causa de su
  expulsión del área técnica y reúne las pruebas que lo inculpan.

### Pendiente de pulir

- Definir si los planos necesitan zoom o pantalla completa.
- Revisar el resto de los textos cuando se cierre la historia.
- La cara del topo se recortó del sprite; si aparece un retrato propio,
  reemplazar `public/assets/computer/dario.png`.

### Verificación hecha

- `npx tsc --noEmit` sin errores.
- Prueba headless corta con capturas de: login, escritorio, carpeta,
  planos, legajo de Valls, legajo de Darío y vuelta al escritorio.
- Las capturas de Chrome headless muestran un bloque transparente (alpha 0)
  sobre la barra de título de las carpetas. Es un artefacto de captura, no de
  la UI: en el juego la barra se dibuja normalmente. No volver a investigarlo.

## 3. Chimenea — nueva interacción (NO implementar todavía)

Reemplaza la interacción vieja de "hay un brillo y encontrás una llave"
(`Llave_escondida_chimenea` en `living-cocina.json`).

### Estados y reglas

1. **Antes del minuto 1** (`chimenea_encendida` ausente): al revisar la
   chimenea se descubre una **caja metálica con candado** en la cara interna.
   Se abre una inspección del candado con ingreso de números.
   - La combinación es **1930** (pista en `CONFIDENCIAL/emergencia.txt`).
   - Combinación correcta: se abre la caja. Agrega `caja_chimenea_abierta`,
     entrega la llave del pasadizo (`Llave_escondida_chimenea`) y, si se
     quiere, los planos de respaldo.
   - Combinación incorrecta: mensaje de error y se puede volver a intentar.
2. **Desde el minuto 1** la chimenea está encendida. El evento ya existe en
   `src/game/data/timedEvents.ts` (`chimenea_encendida`, `atSeconds: 60`,
   `aplicarSoloSiOculto: "chimenea"`).
   - Si el jugador leyó `emergencia.txt` (`caja_chimenea_conocida`), al
     revisar la chimenea se muestra el diálogo bloqueado:
     `"Está muy caliente, no puedo acercarme..."`.
   - Si **no** leyó el archivo, no hay interacción: no sabe que la caja existe.
3. Si la chimenea se apaga (no está previsto por ahora), vuelve a habilitarse
   la inspección.

### Flags/clues

- `caja_chimenea_conocida`: el jugador leyó el protocolo de emergencia.
- `caja_chimenea_abierta`: abrió el candado.
- `Llave_escondida_chimenea`: ya tiene la llave (flag existente del mapa).
- `chimenea_encendida`: evento temporal existente.

### Implementación sugerida

- El objeto de mapa actual `Llave_escondida_chimenea` tiene
  `requirements_absent_flags: "chimenea_encendida"`. Para el nuevo
  comportamiento conviene reemplazarlo por un objeto con dos interacciones o
  un `tipo` nuevo que consulte las flags.
- Ver si conviene una `InspectionScene` específica para el candado o
  reutilizar la inspección con un input numérico.
- Revisar el reloj global: "pasado el minuto" es el minuto 1 de los 5 minutos
  totales; usar `getTiempoTranscurridoMs()` de `src/game/systems/gameClock.ts`
  o la flag `chimenea_encendida` ya existente.
- La caja contiene la llave del pasadizo secreto (reemplaza la llave que se
  obtenía con el brillo) y, si se quiere, una copia de los planos.

## 4. Otros pendientes ya conocidos

- `ConfrontationScene` y finales de victoria/derrota.
- Cadena de preparación: caja fuerte, pinzas, arma descargada.
- Pasadizo secreto, escena `Cueva`, diálogos y animaciones del topo (**VER**).
- `Enter` en mobile.
- Ajuste final del reloj global.
