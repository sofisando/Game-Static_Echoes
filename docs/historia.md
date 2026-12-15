# Historia — Static Echoes

## Estado

Documento de trabajo. Resume la historia, las acciones del jugador que desbloquean el progreso y las decisiones narrativas acordadas. No implementa nada.

## Premisa

El laboratorio tiene un reactor averiado y una computadora que puede controlarlo. El compañero que ayuda al detective es, en realidad, el topo: la persona que sabotéo el reactor y que necesita acceso a la computadora para encubrir sus delitos.

El topo no sabe encender la computadora ni superar sus protecciones. El jugador resuelve esa parte, pero antes debe preparar una ventaja porque, apenas tenga acceso, el topo dejará de fingir.

## Personajes

- **Detective:** jugador. Necesita entender el reactor, entrar a la computadora y sobrevivir al topo.
- **Topo:** falso aliado. Pide ayuda para entrar a la computadora. Conserva el pendrive con las notas del técnico y no lo entrega.
- **Técnico:** ausente. Dejó las notas y los comandos del reactor en el pendrive del topo.

## Decisiones cerradas

- El reloj es **global**: 5 minutos para toda la partida.
- La caja fuerte con el arma del topo es la que ya existe en la oficina.
- Las pinzas se consiguen en la caja de herramientas del garaje.
- La computadora necesita **energía** y **contraseña**.
- La contraseña está en el espejo empañado del baño: **4729**.
- El topo **nunca entrega el pendrive**. Lo conserva hasta la confrontación.
- El jugador se queda con el pendrive **después de la confrontación**, cuando el arma del topo falla y él queda acorralado.
- No se copian comandos al escritorio. El pendrive se usa en ese momento, desde la computadora.
- La terminal es una **simulación**, no un shell real.
- Los comandos son scripts parecidos a Linux, aplicados al reactor.
- No existen comandos para desenmascarar al topo. Cuando el jugador vuelve a la computadora, el topo ya está acorralado y las evidencias están a la vista.
- Si el comando no existe, la terminal responde: **“comando no válido”**.
- El icono USB aparece solo cuando `pendrive_topo` está activo.
- La consola **no se abre sola**: la abre el jugador.
- El comando puede cargarse en el input para evitar tipeo, pero el jugador decide cuándo ejecutarlo.
- El objetivo final es **estabilizar el reactor** y cerrar el caso con el topo acorralado y las pruebas en mano.

## Flujo de la historia

1. **Inicio.** El detective empieza en la casa. El reloj global ya corre.
2. **Primeras pistas.** Explora la caldera, el baño y el resto de la casa. Con agua caliente y el espejo empañado descubre el código **4729**.
3. **Laboratorio.** El topo pide ayuda para entrar a la computadora. No entrega el pendrive: lo conserva. El jugador entiende que necesita energía, contraseña y, sobre todo, una ventaja antes de desbloquear la máquina. La pista del libro de la oficina y la caja fuerte le hacen sospechar que el topo esconde algo ahí.
4. **Preparación.** Antes de entrar a la computadora, el jugador:
   - consigue la batería del auto y los cables de puente en el garaje;
   - consigue las pinzas en la caja de herramientas del garaje;
   - corta la luz en el tablero de la cocina;
   - usa el pasadizo secreto para llegar a la oficina sin cruzarse con el topo;
   - alimenta la caja fuerte con 12V y la abre;
   - saca las balas del arma del topo y la deja como estaba.
5. **Computadora.** Con la luz restaurada, la computadora enciende. El jugador ingresa **4729** y desbloquea la máquina. Puede leer las carpetas, pero todavía no tiene el pendrive: el icono USB no aparece.
6. **Confrontación.** Al salir de la computadora, el topo lo espera apuntándole con el arma.
   - Si el arma fue descargada, el disparo falla. El topo queda acorralado y el jugador le quita el pendrive.
   - Si el arma sigue cargada, el topo mata al detective. Final de derrota.
7. **Vuelta a la computadora.** Con el topo acorralado y el pendrive en mano, el jugador vuelve a la computadora. Ahora aparece el USB con las notas del técnico.
8. **Final.** El jugador abre la terminal, copia/pega los scripts del reactor y estabiliza el reactor. El caso se cierra con el topo acorralado y las evidencias visibles.

## Acciones del jugador y desbloqueos

| Acción | Requisitos | Resultado |
|---|---|---|
| Abrir el capó del auto | `Llave_auto`, `abrir_capo` | Acceso a la batería |
| Sacar la batería | Capó abierto | `bateria_12v` |
| Tomar los cables de puente | Ninguno especial | `agarro_cables_perros` |
| Abrir la caja de herramientas | Ninguno especial | `pinzas` |
| Bajar el tablero de luz | Ninguno especial | `corte_luz` |
| Encontrar el pasadizo | `Llave_escondida_chimenea`, `Planos_confidenciales` | `pasadizoEncontrado` |
| Recorrer el pasadizo | `pasadizoEncontrado` | Acceso alternativo a la oficina |
| Abrir la caja fuerte | `corte_luz`, `bateria_12v`, `agarro_cables_perros`, `pinzas`, pista `libro_oficina` | `caja_fuerte_abierta` |
| Descargar el arma | `caja_fuerte_abierta` | `arma_descargada` |
| Restaurar la luz | Tablero de la cocina | Se quita `corte_luz` |
| Desbloquear la computadora | Energía y contraseña `4729` | `computadora_desbloqueada` |
| Salir de la computadora | `computadora_desbloqueada` | Se dispara la confrontación |
| Sobrevivir al topo | `arma_descargada` | `topo_acorralado`, `pendrive_topo` |
| Estabilizar el reactor | `pendrive_topo`, terminal abierta | `reactor_estabilizado` y final |

## Finales

- **Victoria:** el reactor queda estabilizado, el topo está acorralado y las evidencias están a la vista.
- **Derrota por traición:** el jugador no descargó el arma y el topo lo mata.
- **Derrota por tiempo:** se agotan los 5 minutos globales antes de cerrar el caso.

## Pendientes marcados con VER

- **Pasadizo secreto:** se habló en otra conversación. Recorrido, entradas y transiciones exactas: **VER**.
- **Escena Cueva:** se carga cuando esté terminada: **VER**.
- **Diálogos de las interacciones:** se definen después: **VER**.
- **Animaciones con el topo:** se definen después: **VER**.
- **Enter en mobile:** evaluar el comportamiento del teclado nativo: **VER**.
- **Duración global de 5 minutos:** puede necesitar ajuste después de jugarlo: **VER**.
