# Pendientes y decisiones — computadora y chimenea

Documento de trabajo para conservar el detalle de los cambios pedidos.
Cada punto indica si ya está implementado o si queda para más adelante.

## 1. Rol del jugador

- El protagonista **no es detective**. Es una persona que llega en el momento
  en que ocurre todo y no conoce la interna de la situación.
- El usuario de la computadora es **`admin`** en el login, la barra superior
  y el prompt de la terminal. **Implementado.**
- La historia y los textos narrativos se actualizaron para hablar de
  protagonista y no de detective.

## 2. Idea del juego: el conocimiento como progreso

- La partida dura 5 minutos y no conserva objetos ni flags entre intentos.
- Lo que se conserva es el **conocimiento del jugador**: códigos, rutinas,
  horarios, ubicaciones y relaciones entre los personajes.
- El progreso es acumulativo en la cabeza del jugador, no en una mochila.
- La chimenea es el ejemplo central: el código **1930** está en la computadora,
  pero después de usarla el topo aparece. En una partida posterior, el jugador
  que ya sabe el código puede ir directo a la chimenea antes del minuto 1 y
  abrir la caja. Si llega tarde, el diálogo bloqueado le confirma que necesitaba
  ir antes.
- Esta idea quedó agregada a `docs/historia.md`.

## 3. Computadora del laboratorio

### Implementado

- Usuario `admin` en el login, el escritorio y el prompt de la terminal.
- Bug de los iconos: al salir de una carpeta quedaban los marcos de la ventana
  anterior en la escena y los iconos parecían desalineados respecto del marco
  verde. Todas las ventanas (panel, barra y botones) viven dentro del
  contenedor de contenido y se destruyen al navegar.
- Los archivos pueden tener una imagen (`imagen`) y flags que se aplican al
  abrirlos (`effectsFlags`). Ver `src/game/types/computer.ts`.
- Visor de archivos con imagen: la imagen se muestra a la izquierda y el texto
  a la derecha; si el archivo no tiene texto, la imagen ocupa el panel.
- El nombre con espacios de los planos se codifica con `encodeURI` antes de
  asignarlo al `<img>`.

### Contenido de las carpetas

**CONFIDENCIAL**

- `planos_confidenciales.png`: los planos confidenciales del establecimiento
  (`public/assets/tiled/tiles/mapa/planos confidencial - TheOnlyOne.png`).
  El texto dice "PLANOS CONFIDENCIALES", "Acceso oculto" y "Conexión con la
  oficina". No menciona la cocina, las sillas ni el recorrido: eso lo descubre
  el jugador.
- `emergencia.txt`: protocolo de elementos de emergencia ocultos. Menciona la
  caja metálica con candado en la cara interna de la chimenea y su combinación
  (**1930**). No agrega ninguna flag de conocimiento.

**REACTOR**

- `estado.log` con el estado crítico del reactor.
- `protocolo.txt` con los pasos generales de estabilización, **sin comandos**.
  Los comandos exactos se aprenden al abrir el pendrive.

**PERSONAL**

- Un legajo por persona, cada uno con su retrato y un historial normal dentro
  de la organización.
- `legajo_benitez.txt`: **Benítez, Horacio Ernesto**, 64 años. Mantenimiento
  del reactor y de la casa en el turno diurno. Trabaja en la organización
  desde hace más de veinte años. Diagnóstico reservado: Alzheimer en etapa
  inicial, con deterioro cognitivo leve y compromiso de la memoria reciente.
  Mantiene su autonomía y sus rutinas con recordatorios escritos. Guarda sus
  notas y los comandos de la terminal en un pendrive.
  Retrato: `retrato_abuelo_benitez_Horacio_Ernesto.png`.
- `legajo_molina.txt`: Elías Molina, técnico de mantenimiento. Ocho años en la
  organización; tendido eléctrico y mantenimiento del reactor; turno diurno.
  Retrato: `retrato_tecnico.png`.
- `legajo_kessler.txt`: **Darío Kessler**, operador del reactor y cuidador
  nocturno. Ingresó hace tres años. Fue expulsado del área del reactor e
  incapacitado para las tareas correspondientes por malas prácticas e
  incidentes. Informes de agresividad y condición médica compleja. Registro de
  acceso no autorizado a las 02:47. Sin pruebas ni menciones de sabotaje.
  Retrato: `retrato_topo.png`.
- `legajo_quiroga.txt`: Dra. Mariana Quiroga, médica de la organización.
  Doce años; controles periódicos e informes médicos reservados.
  Retrato: `retrato_doctora.png`.
- `legajo_marta.txt`: Marta Benítez, ama de llaves. Quince años; orden, limpieza,
  compras y comidas del personal. Retrato: `retrato_abuela.png`.
- `legajo_lucia.txt`: Lucía Ferreyra, asistente administrativa. Dos años;
  registros, turnos y documentación interna. Retrato: `retrato_joven.png`.

**Pendrive**

- `notas_ernesto.txt`: las notas y los comandos son de Benítez, el abuelo de
  64 años. El jugador las recibe después de la confrontación.
- Incluye `cd reactor`, `cat estado.log`, `./estabilizar.sh` y
  `./monitorear.sh`.

### Pendiente de pulir

- Definir si los planos necesitan zoom o pantalla completa.
- Revisar el resto de los textos cuando se cierre la historia.
- Unificar el nombre del archivo de planos con el título visible si se cambia
  de nuevo.

### Verificación hecha

- `npx tsc --noEmit` sin errores.
- Prueba headless corta con capturas de login, escritorio, carpeta, planos,
  legajos y vuelta al escritorio.
- Las capturas de Chrome headless muestran un bloque transparente (alpha 0)
  sobre la barra de título de las carpetas. Es un artefacto de captura, no de
  la UI: en el juego la barra se dibuja normalmente. No volver a investigarlo.

## 4. Chimenea — implementada

Reemplaza la interacción vieja de "hay un brillo y encontrás una llave".

### Comportamiento

- **No hay condición de conocimiento.** La interacción existe siempre, salvo
  que la chimenea esté encendida.
- **Antes del minuto 1** (`chimenea_encendida` ausente): al revisar la chimenea
  aparece el diálogo "Hay una caja metálica con un candado en la cara interna
  de la chimenea." Al cerrarlo se abre `LockScene`, un candado de 4 dígitos.
  - La combinación es **1930** (pista en `CONFIDENCIAL/emergencia.txt`).
  - Combinación correcta: se abre la caja. Agrega `caja_metalica_chimenea` y
    `Planos_confidenciales`, y marca la interacción como completada. Dentro
    quedan la llave del pasadizo y la copia de los planos.
  - Combinación incorrecta: "CÓDIGO INCORRECTO" y se puede volver a intentar.
- **Desde el minuto 1** la chimenea está encendida. El evento ya existe en
  `src/game/data/timedEvents.ts` (`chimenea_encendida`, `atSeconds: 60`,
  `aplicarSoloSiOculto: "chimenea"`).
  - Al revisarla se muestra el diálogo bloqueado:
    `"Está muy caliente, no puedo acercarme..."`.
  - No se abre el candado. El jugador aprende que necesita ir antes en una
    próxima partida.

### Flags

- `caja_metalica_chimenea`: caja metálica encontrada y abierta; contiene la
  llave del pasadizo.
- `Planos_confidenciales`: copia de los planos confidenciales que estaba
  dentro de la caja.
- `chimenea_encendida`: evento temporal existente.

### Objeto de Tiled

`caja_metalica_chimenea` en `living-cocina.json` y `.tmx`:

- `interactionId`: `caja_metalica_chimenea`
- `tipo`: `inspeccionar`
- `prompt`: `Revisar chimenea`
- `dialogo`: caja metálica con candado
- `dialogoLocked`: está muy caliente
- `lockCode`: `1930`
- `requirements_absent_flags`: `chimenea_encendida`
- `effects_flags`: `caja_metalica_chimenea|Planos_confidenciales`
- `once`: `true`

El objeto `pasadizo_secreto` de la misma sala requiere
`requirements_flags: caja_metalica_chimenea`: el pasadizo se revela al
encontrar la caja, que contiene la llave y una copia de los planos.

### Implementación

- `src/game/scenes/LockScene.ts`: overlay procedural, input DOM numérico,
  validación del código y cierre con `ESC`/`CANCELAR`.
- `src/game/systems/lock.ts`: pausa la escena jugable y abre el candado.
- `src/game/systems/interaction.ts`: lee `lockCode` desde Tiled y expone
  `applyInteractionEffectsData` para aplicar los efectos recién al acertar.
- `src/game/scenes/BaseScene.ts`: si la interacción tiene `lockCode`, abre el
  candado en lugar de aplicar los efectos de inmediato.

## 5. Otros pendientes ya conocidos

- `ConfrontationScene` y finales de victoria/derrota.
- Cadena de preparación: caja fuerte, pinzas, arma descargada.
- Pasadizo secreto, escena `Cueva`, diálogos y animaciones del topo (**VER**).
- `Enter` en mobile.
- Ajuste final del reloj global.
