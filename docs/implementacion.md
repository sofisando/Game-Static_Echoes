# Implementación — computadora, preparación y confrontación

## Estado

Documento de diseño. **No hay código implementado.** Guarda las decisiones para cuando se carguen los tiles, interacciones y transiciones desde Tiled.

## Decisión de arquitectura: `ComputerScene` separada

**Recomendación: sí, la computadora debe ser una escena aparte.**

La computadora no es una imagen con un par de zonas: tiene login, escritorio, carpetas, visor de notas, terminal, input DOM, estado de sesión y cierre con reloj corriendo. Meter todo eso dentro de `InspectionScene` o de `BaseScene` haría que el overlay crezca demasiado y mezcle responsabilidades.

`ComputerScene` comparte con `InspectionScene` solamente el patrón de overlay:

- pausar la escena jugable;
- abrirse por encima;
- cerrar con `ESC` o clic fuera;
- reanudar la escena de origen;
- mantener el reloj activo.

No conviene extender `InspectionScene` porque la inspección estática funciona bien y debe seguir siendo simple. Si más adelante la duplicación de lifecycle molesta, se puede extraer un helper o una clase base de overlay, pero no antes de tener la computadora funcionando.

## Flujo técnico

1. `BaseScene` detecta un interactivo con `computerId`.
2. Llama a `abrirComputadora(scene, computerId)`.
3. La escena jugable se pausa.
4. `ComputerScene` se ejecuta con `returnScene` y `computerId`.
5. Al cerrar, reanuda la escena de origen.
6. `BaseScene` escucha `RESUME` para:
   - actualizar flags automáticas;
   - actualizar objetos dinámicos;
   - refrescar interactivos;
   - abrir la confrontación si corresponde.
7. `ConfrontationScene` también es una escena superpuesta.
8. Si el jugador sobrevive, vuelve al laboratorio y puede reabrir la computadora.

## Archivos previstos

### Nuevos

- `src/game/types/computer.ts`
- `src/game/data/computers/laboratorio.ts`
- `src/game/systems/computer.ts`
- `src/game/systems/terminal.ts`
- `src/game/scenes/ComputerScene.ts`
- `src/game/scenes/LockScene.ts`
- `src/game/systems/lock.ts`
- `src/game/types/lock.ts`
- `src/game/scenes/ConfrontationScene.ts`
- `src/game/systems/confrontation.ts`
- `src/game/types/confrontation.ts` (si hace falta tipar datos)

### Modificados

- `src/game/types/interactive.ts`: agregar `computerId?: string` y `lockCode?: string`.
- `src/game/systems/interaction.ts`: parsear `computerId` y `lockCode`.
- `src/game/scenes/BaseScene.ts`: abrir la computadora, el candado y manejar `RESUME`.
- `src/game/main.ts`: registrar las escenas nuevas y `dom: { createContainer: true }`.
- `src/game/scenes/GameOver.ts`: aceptar datos de victoria/derrota.
- `docs/historia.md`, `docs/implementacion.md` y, al implementar, `docs/CURRENT_TASK.md`.

## Modelo de datos de la computadora

```ts
export const COMPUTER_SCENE_KEY = "ComputerScene";

export interface DatosEscenaComputadora {
  computerId: string;
  returnScene: string;
}

export interface ArchivoComputadora {
  id: string;
  nombre: string;
  contenido: string;
  imagen?: string;
  comandos?: string[];
  effectsFlags?: string[];
}

export interface CarpetaComputadora {
  id: string;
  nombre: string;
  archivos: ArchivoComputadora[];
}

export interface ComandoTerminal {
  comando: string;
  salida: string[];
  requiereFlags?: string[];
  effectsFlags?: string[];
}

export interface ComputadoraConfig {
  id: string;
  usuario: string;
  password: string;
  carpetas: CarpetaComputadora[];
  archivoPendrive?: ArchivoComputadora;
  comandos: ComandoTerminal[];
}
```

La configuración del laboratorio vive en `data/computers/laboratorio.ts`. La escena no contiene textos ni comandos hardcodeados. El usuario visible es `admin` y los archivos con `imagen` se abren en el visor con texto opcional.

## Terminal simulada

No se ejecuta una terminal real ni se usan procesos del sistema. Es una simulación con un vocabulario fijo.

- No hay `ESTABILIZAR REACTOR`, `EXPONER TOPO` ni `AYUDA`.
- Los comandos se parecen a scripts de Linux aplicados al reactor.
- Comando inválido: **“comando no válido”**.
- El jugador descubre los comandos en las notas del pendrive.

Vocabulario mínimo propuesto, ajustable:

| Comando | Resultado |
|---|---|
| `ls` | Lista carpetas y scripts disponibles. |
| `cd reactor` | Entra al directorio del reactor. |
| `cat estado.log` | Muestra el estado del reactor. |
| `./estabilizar.sh` | Ejecuta el script de estabilización. Activa `reactor_estabilizado`. |
| `./monitorear.sh` | Confirma el estado del reactor después de estabilizarlo. |

El estado interno de la terminal puede ser mínimo:

- directorio actual;
- reactor estabilizado o no;
- líneas de salida.

No hace falta implementar pipes, redirecciones, permisos ni un filesystem real. Si el vocabulario se reduce a `ls`, `cat` y `./estabilizar.sh`, también alcanza.

## Notas y pendrive

- El topo **no entrega el pendrive** antes de la confrontación.
- El jugador se lo quita cuando el arma del topo falla y él queda acorralado.
- El icono USB del escritorio aparece solo si `pendrive_topo` está activo.
- No hay botón para copiar archivos al escritorio.
- Las notas se abren desde el icono USB.
- El texto de las notas debe ser seleccionable para copiar y pegar de verdad.
- La terminal usa un `<input>` DOM real, así que acepta pegado nativo en desktop y mobile.
- La consola **no se abre automáticamente**.
- El jugador abre la terminal cuando quiere.
- Desde las notas se puede cargar un comando en el input de la terminal con un clic, pero eso no debe cambiar de pantalla ni abrir la terminal sola. Si la terminal no está abierta, el clic solo deja el comando listo para copiar o muestra una indicación.
- El jugador ejecuta con `Enter`.

### Enter en mobile — VER

Hay que evaluar:

- `enterkeyhint`;
- evento `keydown` con `Enter`;
- `beforeinput` / `input`;
- botón `ENTER` visible como respaldo;
- comportamiento del teclado nativo al abrir y cerrar el input.

No cerrar esta decisión hasta probarlo en un dispositivo real.

## Interfaz de `ComputerScene`

Estados internos:

- `login`: solo si no existe `computadora_desbloqueada`.
- `escritorio`: iconos de carpetas, terminal y USB.
- `carpeta`: lista de archivos y visor.
- `notas`: archivo del pendrive.
- `terminal`: salida e input.
- `cerrando`: bloquea input y hace el fundido de salida.

Elementos:

- fondo oscuro;
- marco de monitor;
- barra superior con usuario y estado;
- iconos de escritorio;
- ventanas de carpetas;
- visor de notas;
- terminal con salida y input;
- botón de cierre.

El login y la terminal usan inputs DOM. El resto puede dibujarse con Phaser.

## Banderas

| Flag | Uso |
|---|---|
| `corte_luz` | Tablero de la cocina. Apaga la computadora y habilita la caja fuerte. |
| `bateria_12v` | Batería del auto. |
| `agarro_cables_perros` | Cables de puente. |
| `pinzas` | Caja de herramientas del garaje. |
| `pasadizoEncontrado` | Pasadizo secreto descubierto. |
| `caja_fuerte_abierta` | Caja fuerte abierta con 12V. |
| `cargador_quitado` | El jugador sacó el cargador del arma del topo (estado parcial, propuesto). |
| `bala_recamara_quitada` | El jugador sacó la bala de la recámara (estado parcial, propuesto). |
| `arma_descargada` | El arma del topo no tiene cargador ni bala en la recámara. |
| `computadora_desbloqueada` | Contraseña aceptada. |
| `caja_metalica_chimenea` | El jugador encontró y abrió la caja metálica de la chimenea. |
| `topo_enfrentado` | Evita repetir la confrontación. |
| `topo_acorralado` | El arma falló y el topo quedó acorralado. |
| `pendrive_topo` | El jugador tiene el pendrive con las notas. |
| `reactor_estabilizado` | El reactor quedó estable. |

Se mantienen las existentes: `libro_oficina`, `espejo_empatado`, `caldera_encendida`, `lavatorio_abierto`, `banera_abierta`, `Llave_auto`, `abrir_capo`.

## Interacciones y transiciones para Tiled

La computadora del laboratorio ya está implementada en Tiled y en `ComputerScene`. El resto de las definiciones queda guardado para cuando se carguen los tiles desde Tiled.

### Laboratorio

**Computadora**

- Objeto: `InteractivoComputadora`
- `interactionId`: `computadora_lab`
- `tipo`: `usar`
- `prompt`: `USAR COMPUTADORA`
- `computerId`: `laboratorio`
- `requirements_absent_flags`: `corte_luz`
- `dialogoLocked`: `La computadora no enciende. No hay energía.`

### Living-Cocina — Chimenea

La caja metálica de la chimenea está implementada con `LockScene`.

**Objeto:** `caja_metalica_chimenea`

- `interactionId`: `caja_metalica_chimenea`
- `tipo`: `inspeccionar`
- `prompt`: `Revisar chimenea`
- `dialogo`: `Hay una caja metálica con un candado en la cara interna de la chimenea.`
- `dialogoLocked`: `Está muy caliente, no puedo acercarme...`
- `lockCode`: `1930`
- `requirements_absent_flags`: `chimenea_encendida`
- `effects_flags`: `caja_metalica_chimenea|Planos_confidenciales`
- `once`: `true`

El objeto `pasadizo_secreto` requiere `requirements_flags:
caja_metalica_chimenea`. Al abrir la caja, el jugador obtiene la llave del
pasadizo y una copia de los planos.

Sin condición de conocimiento: antes del minuto 1 abre el candado; desde el
minuto 1 solo muestra el diálogo bloqueado. La especificación narrativa y el
detalle de la idea de juego están en `docs/historia.md` y `docs/pendientes.md`.

**Topo en el laboratorio — VER**

- Objeto: `Topo_lab`
- `interactionId`: `topo_lab`
- `tipo`: `usar`
- `prompt`: `Hablar`
- Sin efectos sobre el pendrive.
- Los diálogos se definen después: **VER**.

**Transición al pasadizo — VER**

- Pendiente de la conversación del pasadizo secreto.
- `requirements_flags`: `pasadizoEncontrado`
- Destino y spawn: **VER**.

### Baño

**Espejo**

- Objeto: `Espejo_bano`
- `interactionId`: `espejo_bano`
- `tipo`: `inspeccionar`
- `prompt`: `Mirar espejo`
- `dialogo`: `El espejo está limpio.`
- `dialogoFlag`: `espejo_empatado`
- `dialogoActive`: `Con el vapor se lee un número: 4729.`
- `effects_clues`: `codigo_espejo` (opcional)

El objeto dinámico `Espejo` ya existe con `stateFlag: espejo_empatado`. Mantener el nombre con “t” para no romper el evento temporal existente.

### Living / cocina

**Tablero de luz**

- Objeto: `Tablero_luz`
- `interactionId`: `tablero_luz`
- `tipo`: `activar`
- `prompt`: `Bajar tablero`
- `promptActive`: `Subir tablero`
- `effects_toggle_flags`: `corte_luz`

**Transición al pasadizo — VER**

- Pendiente de la conversación del pasadizo secreto.
- Destino y spawn: **VER**.

### Garaje

**Caja de herramientas**

- Objeto: `Caja_herramientas`
- `interactionId`: `caja_herramientas`
- `tipo`: `recoger`
- `prompt`: `Abrir caja de herramientas`
- `dialogo`: `Hay pinzas entre las herramientas.`
- `effects_flags`: `pinzas`
- `once`: `true`

La batería y los cables ya existen como `bateria_12v` y `agarro_cables_perros`.

### Oficina

**Caja fuerte**

- Objeto: `Caja fuerte`
- `interactionId`: `caja_fuerte`
- `tipo`: `usar`
- `requirements_flags`: `corte_luz|bateria_12v|agarro_cables_perros|pinzas`
- `requirements_clues`: `libro_oficina`
- `dialogo`: `Cortás los cables, conectás la batería de 12V... la cerradura cede.`
- `dialogoLocked`: `No responde. Necesito cortar la luz y alimentarla con 12V.`
- `effects_flags`: `caja_fuerte_abierta`

**Arma del topo**

La descarga es de dos pasos y hoy sigue como una sola interacción. Propuesta pendiente de implementar en Tiled:

- Objeto `Arma_topo_cargador`
  - `interactionId`: `arma_topo_cargador`
  - `tipo`: `usar`
  - `prompt`: `Quitar cargador`
  - `requirements_flags`: `caja_fuerte_abierta`
  - `dialogo`: `Le saco el cargador y lo guardo.`
  - `effects_flags`: `cargador_quitado`
  - `once`: `true`
- Objeto `Arma_topo_recamara`
  - `interactionId`: `arma_topo_recamara`
  - `tipo`: `usar`
  - `prompt`: `Sacar bala de la recámara`
  - `requirements_flags`: `caja_fuerte_abierta`
  - `dialogo`: `Queda una bala en la recámara. También la saco.`
  - `effects_flags`: `bala_recamara_quitada`
  - `once`: `true`
- Regla automática: `cargador_quitado` + `bala_recamara_quitada` → `arma_descargada`.
- Solo `arma_descargada` habilita la victoria en la confrontación.

**Caja fuerte visual**

- `dynamicId`: `caja_fuerte`
- `stateFlag`: `caja_fuerte_abierta`
- `falseGid`: `3323`
- `trueGid`: `3324`
- Consolidar los dos objetos actuales en uno solo.
- Agregar el tileset `cajafuerte` a `oficinaConfig`.

**Transición al pasadizo — VER**

- Pendiente de la conversación del pasadizo secreto.
- Destino y spawn: **VER**.

### Cueva

- La escena se carga cuando esté terminada: **VER**.
- No definir todavía sus transiciones definitivas.

## Confrontación

`ConfrontationScene` es una escena superpuesta, no un NPC con IA. Lo que se dice y lo que ocurre vive en un catálogo de datos; la escena solo lo reproduce.

- Catálogo: `src/game/data/confrontations/`.
- Tipos: `src/game/types/confrontation.ts`.
- Selector y apertura: `src/game/systems/confrontation.ts`.
- Trigger actual: al cerrar `ComputerScene`, si `computadora_desbloqueada` está activa y el tiempo global no se agotó.
- El disparador puede ser una **transición** o una **interacción**. Al reanudar la escena se acepta `{ confrontacion: true }` (elige por estado) o `{ confrontacion: "<id>" }` (fuerza una variante). La conexión desde Tiled queda pendiente.
- La confrontación se dispara **una sola vez por partida** (`topo_enfrentado`).
- La escena jugable queda pausada y su jugador se oculta; la confrontación dibuja una copia animada en la misma posición. También se ocultan los prompts para que no queden flotando sobre la escena.
- La cámara y el zoom se copian de la escena jugable para que el escenario siga de fondo.
- El topo (Darío Kessler) aparece **instantáneamente**, sin fundido, siempre a la izquierda del jugador, como si ya estuviera esperando. El jugador queda de frente.
- Diálogo con estilos por hablante: topo rojo (`DARÍO`), jugador cian (`VOS`), pensamiento gris/itálico (`PENSAMIENTO`).
- Al terminar el diálogo, el `resultado.tipo` de la variante decide la secuencia:
  - `derrota`: el topo dispara (`topo_dispara`), el jugador recibe el impacto (`jugador_herido`) y cae hacia la izquierda (`jugador_muere`), sobre el espacio libre. Fundido a negro y `GameOver`.
  - `topo_escapado`: el topo huye y se muestra `GameOver` de derrota.
  - `topo_acorralado`: se aplican flags/items y se vuelve a la escena de origen con `restaurarJugador`.
- La animación de la secuencia es compartida; si una variante necesita una animación propia, se agrega un campo al tipo antes de improvisarla en la escena.

### Catálogo de variantes

Cada variante declara:

- `id` y `prioridad`;
- `requisitos`: `flags`, `absentFlags` e `items`;
- `lineas`: hablante (`topo`, `jugador`, `pensamiento`) y texto;
- `resultado`: `tipo`, flags/items que deja y datos de `GameOver`.

Reglas de selección:

- Sin `varianteId`, gana la variante de mayor prioridad que cumpla los requisitos del estado actual.
- `sin_preparacion` (prioridad 0, sin requisitos) es el respaldo.
- Con `varianteId`, se usa esa variante y se **ignoran sus requisitos**: el disparador ya decidió la situación.

Variantes:

| Variante | Requisitos | Resultado | Implementación |
|---|---|---|---|
| `sin_preparacion` | Ninguno (respaldo) | Derrota: el topo dispara | Implementada |
| `pistola_propia` | Pistola propia | Derrota: el topo es más rápido | Pendiente |
| `topo_sin_arma` | El arma del topo no está disponible | Derrota: el topo igual mata | Pendiente |
| `descarga_parcial` | `cargador_quitado` o `bala_recamara_quitada`, sin `arma_descargada` | Derrota: conserva un disparo | Pendiente |
| `fuga` | Condición de escape | `GameOver` de derrota: sin pendrive no se frena el reactor | Pendiente |
| `arma_descargada` | `arma_descargada` (cargador y recámara vacíos) | Clic, `topo_acorralado`, `pendrive_topo`, vuelta al laboratorio | Pendiente; flujo base listo |

Pendiente:

- Agregar las variantes de derrota y fuga al catálogo.
- Completar la victoria con `arma_descargada`: animación del clic y consecuencias en el laboratorio.
- Conectar el disparador desde Tiled (transición o interacción) cuando se defina el recorrido.
- Ajustar prioridades cuando convivan varias variantes.

## Final

- No hay comando para desenmascarar al topo.
- Cuando el jugador vuelve con el pendrive, el topo ya está acorralado y las evidencias están a la vista.
- El objetivo es estabilizar el reactor con los scripts de las notas.
- Al activar `reactor_estabilizado`, se muestra el cierre y se va al final de victoria.
- Si se agota el tiempo global, se pierde.

`GameOver` acepta `{ titulo, subtitulo, color }` para mostrar victoria o derrota sin crear otra escena. La derrota por traición ya lo usa; al hacer clic o `Enter` vuelve al `MainMenu`.

## Pendientes marcados con VER

- **Pasadizo secreto:** se habló en otra conversación. Recorrido, entradas, transiciones y flags: **VER**.
- **Escena Cueva:** se carga cuando esté terminada: **VER**.
- **Diálogos de las interacciones:** se definen después: **VER**.
- **Animaciones con el topo:** se definen después: **VER**.
- **Enter en mobile:** evaluar teclado nativo y botón de respaldo: **VER**.
- **Vocabulario exacto de la terminal:** los nombres de los scripts son ajustables: **VER**.
- **Duración global de 5 minutos:** ajustar después de probar: **VER**.

## Pruebas manuales previstas

1. `npx tsc --noEmit` y `npm run build`.
2. La computadora no abre con `corte_luz`.
3. El espejo revela `4729` con agua caliente.
4. La caja fuerte no abre sin batería, cables, pinzas, luz cortada y libro.
5. El arma se descarga en dos pasos: cargador y bala de la recámara. Con uno solo, la confrontación sigue siendo derrota.
6. Con la luz restaurada, la computadora abre y acepta `4729`.
7. Sin `pendrive_topo`, no aparece el USB.
8. Al salir de la computadora se dispara la confrontación.
9. Con `arma_descargada` (cargador y recámara vacíos), el topo queda acorralado y se obtiene `pendrive_topo`.
10. Sin `arma_descargada`, se pierde. Probar también las variantes de pistola propia, topo sin arma y fuga.
11. Con el pendrive, aparece el USB y las notas.
12. Los comandos se pueden copiar/pegar en la terminal.
13. `./estabilizar.sh` cierra la partida.
14. En mobile, el teclado nativo aparece y `Enter` funciona o hay botón de respaldo.

No hay suite automatizada; la verificación es manual en navegador.
