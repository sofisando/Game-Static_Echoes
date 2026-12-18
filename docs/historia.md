# Historia — Static Echoes

## Estado

Documento de trabajo. Resume la historia, las acciones del jugador que desbloquean el progreso y las decisiones narrativas acordadas. No implementa nada.

## Premisa

El laboratorio tiene un reactor averiado y una computadora que puede controlarlo. El compañero que ayuda al protagonista es, en realidad, el topo: la persona que necesita acceso a la computadora para encubrir sus delitos.

El topo no sabe encender la computadora ni superar sus protecciones. El jugador resuelve esa parte, pero antes debe preparar una ventaja porque, apenas tenga acceso, el topo dejará de fingir.

El protagonista es el nieto de Benítez, el trabajador de mantenimiento de la casa. Llega en medio de los hechos y no conoce la interna de la organización.

## Idea del juego

Static Echoes se juega en partidas cortas de 5 minutos. El jugador no conserva objetos, flags ni progreso material entre partidas: lo que conserva es **su conocimiento**.

Cada intento es una oportunidad para aprender la casa, los códigos, las rutinas, los horarios y las relaciones entre los personajes. El avance no está en una mochila: está en la cabeza del jugador.

La chimenea es el ejemplo central. El código **1930** está en la computadora, pero después de usarla el topo aparece y no deja continuar. En una partida posterior, el jugador que ya leyó el código puede ir directo a la chimenea antes del minuto 1, cuando todavía está apagada, y abrir la caja metálica. Si llega después, el diálogo bloqueado le confirma que necesitaba ir antes. Así, el juego se gana repitiendo y aprendiendo, no acumulando inventario.

## Personajes

- **Protagonista:** jugador. Nieto de Benítez. Llega a la casa en medio de los hechos y no conoce la interna.
- **Benítez, Horacio Ernesto:** 64 años. Abuelo del protagonista. Mantenimiento del reactor y de la casa en el turno diurno. Alzheimer en etapa inicial; mantiene su autonomía con rutinas y recordatorios escritos. Guarda sus notas y los comandos de la terminal en un pendrive.
- **Topo (Darío Kessler):** falso aliado. Operador del reactor y cuidador nocturno. Fue expulsado del área del reactor e incapacitado para esas tareas por malas prácticas e incidentes, con informes de agresividad y una condición médica compleja. Pide ayuda para entrar a la computadora. Conserva el pendrive de Benítez y no lo entrega.
- **Elías Molina:** técnico de mantenimiento. Responsable del tendido eléctrico y de las revisiones del reactor.
- **Dra. Mariana Quiroga:** médica de la organización. Controles periódicos e informes médicos reservados.
- **Marta Benítez:** ama de llaves. Orden, limpieza, compras y comidas del personal.
- **Lucía Ferreyra:** asistente administrativa. Registros, turnos y documentación interna.

## Decisiones cerradas

- El reloj es **global**: 5 minutos para toda la partida.
- La caja fuerte con el arma del topo es la que ya existe en la oficina.
- Las pinzas se consiguen en la caja de herramientas del garaje.
- La computadora necesita **energía** y **contraseña**.
- La contraseña está en el espejo empañado del baño: **4729**.
- El topo **nunca entrega el pendrive**. Lo conserva hasta la confrontación.
- El jugador se queda con el pendrive **después de la confrontación**, cuando el arma del topo falla y él queda acorralado. Esto solo ocurre si el arma está completamente descargada.
- El arma del topo se descarga en dos pasos: quitar el cargador y sacar la bala de la recámara. Si falta uno de los dos, el topo conserva un disparo (o puede recargar) y la confrontación termina en derrota.
- La confrontación tiene varias variantes de derrota y un solo camino de victoria. El topo es más rápido que el protagonista en un enfrentamiento directo.
- El jugador no conserva objetos entre partidas: lo que aprende es qué combinación de medidas tomar antes de la confrontación.
- El pendrive es de Benítez y contiene los comandos del reactor.
- No se copian comandos al escritorio. El pendrive se usa en ese momento, desde la computadora.
- La terminal es una **simulación**, no un shell real.
- Los comandos son scripts parecidos a Linux, aplicados al reactor.
- No existen comandos para desenmascarar al topo. Cuando el jugador vuelve a la computadora, el topo ya está acorralado y las evidencias están a la vista.
- Si el comando no existe, la terminal responde: **“comando no válido”**.
- El icono USB aparece solo cuando `pendrive_topo` está activo.
- La consola **no se abre sola**: la abre el jugador.
- El comando puede cargarse en el input para evitar tipeo, pero el jugador decide cuándo ejecutarlo.
- El objetivo final es **estabilizar el reactor** y cerrar el caso con el topo acorralado y las pruebas en mano.
- La chimenea tiene una caja metálica con candado. La combinación es **1930**.
- La chimenea se enciende al minuto 1. Antes de eso se puede abrir la caja; después, el jugador solo recibe el diálogo de que está muy caliente.
- No hay una flag de “leyó el archivo”: la ventaja es el conocimiento del jugador en la próxima partida.

## Flujo de la historia

1. **Inicio.** El protagonista empieza en la casa. El reloj global ya corre.
2. **Primeras pistas.** Explora la caldera, el baño y el resto de la casa. Con agua caliente y el espejo empañado descubre el código **4729**.
3. **Laboratorio.** El topo pide ayuda para entrar a la computadora. Conserva el pendrive de Benítez, que tomó de la oficina, y no lo entrega. El jugador entiende que necesita energía, contraseña y, sobre todo, una ventaja antes de desbloquear la máquina. La pista del libro de la oficina y la caja fuerte le hacen sospechar que el topo esconde algo ahí.
4. **Preparación.** Antes de entrar a la computadora, el jugador:
   - consigue la batería del auto y los cables de puente en el garaje;
   - consigue las pinzas en la caja de herramientas del garaje;
   - corta la luz en el tablero de la cocina;
   - usa el pasadizo secreto para llegar a la oficina sin cruzarse con el topo;
   - alimenta la caja fuerte con 12V y la abre;
   - saca el cargador y la bala de la recámara del arma del topo, y la deja como estaba.
5. **Computadora.** Con la luz restaurada, la computadora enciende. El jugador ingresa **4729** y desbloquea la máquina. Puede leer las carpetas, pero todavía no tiene el pendrive: el icono USB no aparece. En `CONFIDENCIAL` encuentra los planos con el acceso oculto y el protocolo de emergencia con el código **1930** de la caja de la chimenea.
6. **Confrontación.** Al salir de la computadora, el topo lo espera apuntándole con el arma. El resultado depende de lo que el jugador haya preparado:
   - Si el arma conserva el cargador o la bala de la recámara, el topo dispara y mata al protagonista.
   - Si el arma está completamente descargada, el disparo falla. El topo queda acorralado y el jugador le quita el pendrive.
   - Las demás variantes de confrontación se detallan en **Confrontaciones con el topo**.
7. **Vuelta a la computadora.** Con el topo acorralado y el pendrive en mano, el jugador vuelve a la computadora. Ahora aparece el USB con las notas de Benítez.
8. **Final.** El jugador abre la terminal, copia/pega los scripts del reactor y estabiliza el reactor. El caso se cierra con el topo acorralado y las evidencias visibles.

### La chimenea en el flujo

La caja de la chimenea no se puede abrir después de leer la computadora en la misma partida: el topo aparece apenas el jugador sale. La única forma de abrirla es **saber el código de una partida anterior** y ir directo a la chimenea antes del minuto 1.

- Antes del minuto 1: revisar la chimenea descubre la caja y abre el candado de 4 dígitos.
- Código correcto: llave del pasadizo y copia de los planos.
- Desde el minuto 1: la chimenea está encendida y solo muestra “Está muy caliente, no puedo acercarme...”.

## Confrontaciones con el topo

La confrontación no es una sola escena: es un conjunto de situaciones que dependen de la preparación del jugador. La mayoría termina en muerte o en fuga; solo una permite acorralar al topo y continuar.

La confrontación ocurre **una sola vez por partida**. Puede llegar desde una transición o desde una interacción; el recorrido exacto se define en cada escena.

### Variantes de derrota

- **Enfrentamiento directo con un arma propia.** El jugador consigue una pistola y decide confrontar al topo. El topo es más rápido y lo mata. Pensamiento del jugador: “Él es más rápido. No debí confrontarlo sin antes tomar otras medidas.”
- **El topo sin su arma.** Aunque el topo no tenga el arma a mano, conoce la casa y el laboratorio; igual logra matar al protagonista. No alcanza con esconder o retirar el arma.
- **Descarga parcial.** Si el jugador quitó solo el cargador o solo la bala de la recámara, el topo conserva un disparo (o puede recargar) y mata al protagonista.
- **Fuga del topo.** El topo escapa; el juego termina en pantalla de derrota. Sin el pendrive ni los comandos, el jugador no puede frenar la explosión del reactor.
- **Confrontación sin preparación.** El topo espera con el arma cargada y dispara. Antes de morir, el jugador piensa: “No debí enfrentarlo si su arma está cargada. Tendría que haber encontrado la forma de descargarla.”

### Único camino viable

1. Abrir la caja fuerte de la oficina.
2. Quitarle el cargador al arma del topo.
3. Sacar la bala de la recámara.
4. Dejar el arma como estaba.
5. Desbloquear la computadora y salir.

Con el arma completamente descargada, el topo intenta disparar y solo hace clic. Queda acorralado, el jugador le quita el pendrive y puede volver a la computadora para estabilizar el reactor.

El detalle importante es que **las dos partes del arma cuentan**: cargador y recámara. Una sola de las dos no alcanza. El juego espera que el jugador aprenda esto repitiendo la confrontación.

## Acciones del jugador y desbloqueos

| Acción | Requisitos | Resultado |
|---|---|---|
| Abrir el capó del auto | `Llave_auto`, `abrir_capo` | Acceso a la batería |
| Sacar la batería | Capó abierto | `bateria_12v` |
| Tomar los cables de puente | Ninguno especial | `agarro_cables_perros` |
| Abrir la caja de herramientas | Ninguno especial | `pinzas` |
| Bajar el tablero de luz | Ninguno especial | `corte_luz` |
| Abrir la caja de la chimenea | Código `1930`, chimenea apagada | `caja_metalica_chimenea`, `Planos_confidenciales` |
| Encontrar el pasadizo | `caja_metalica_chimenea` | `pasadizoEncontrado` |
| Recorrer el pasadizo | `pasadizoEncontrado` | Acceso alternativo a la oficina |
| Abrir la caja fuerte | `corte_luz`, `bateria_12v`, `agarro_cables_perros`, `pinzas`, pista `libro_oficina` | `caja_fuerte_abierta` |
| Quitar el cargador del arma | `caja_fuerte_abierta` | Estado parcial: cargador fuera |
| Sacar la bala de la recámara | `caja_fuerte_abierta` | Estado parcial: recámara vacía |
| Dejar el arma descargada | Cargador fuera y recámara vacía | `arma_descargada` |
| Restaurar la luz | Tablero de la cocina | Se quita `corte_luz` |
| Desbloquear la computadora | Energía y contraseña `4729` | `computadora_desbloqueada` |
| Salir de la computadora | `computadora_desbloqueada` | Se dispara la confrontación |
| Confrontar al topo con un arma propia | Pistola propia | Derrota: el topo es más rápido |
| Sobrevivir al topo | `arma_descargada` (sin cargador y sin bala en la recámara) | `topo_acorralado`, `pendrive_topo` |
| Estabilizar el reactor | `pendrive_topo`, terminal abierta | `reactor_estabilizado` y final |

## Finales

- **Victoria:** el arma del topo está sin cargador y sin bala en la recámara. El disparo falla, el topo queda acorralado, el jugador consigue el pendrive y estabiliza el reactor con las evidencias a la vista.
- **Derrota por traición:** el jugador no descargó el arma por completo (cargador y recámara) o intentó confrontar al topo de frente. El topo lo mata.
- **Derrota por fuga:** el topo escapa; el juego termina en pantalla de derrota porque sin el pendrive el reactor no se puede estabilizar.
- **Derrota por tiempo:** se agotan los 5 minutos globales antes de cerrar el caso.

## Pendientes marcados con VER

- **Pasadizo secreto:** se habló en otra conversación. Recorrido, entradas y transiciones exactas: **VER**.
- **Confrontaciones múltiples:** implementar la selección de variantes y la rama de victoria con el arma completamente descargada: **VER**.
- **Escena Cueva:** se carga cuando esté terminada: **VER**.
- **Diálogos de las interacciones:** se definen después: **VER**.
- **Animaciones con el topo:** se definen después: **VER**.
- **Enter en mobile:** evaluar el comportamiento del teclado nativo: **VER**.
- **Duración global de 5 minutos:** puede necesitar ajuste después de jugarlo: **VER**.
