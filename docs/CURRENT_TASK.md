# Tarea actual

## Estado
- Canillas del baño: al **cerrar** no muestran diálogo (Bañera y Lavatorio); al abrir muestran frío/caliente según `caldera_encendida`. Implementado, pendiente de prueba manual.
- Pista de la chimenea (`Llave_escondida_chimenea`) y requisitos de `silla2` (`Llave_escondida_chimenea|Planos_confidenciales`): implementado, pendiente de prueba manual.
- Batería del garaje: requiere `Llave_auto|abrir_capo`; oculta si no se cumplen. Implementado, pendiente de prueba manual.
- Cadena ventanas → caldera → puerta del laboratorio (abierta solo con presión) → agua caliente: implementada, pendiente de prueba manual.
- Termómetro del living: pasa de caliente a frío cuando la caldera se enciende, pero el cambio visual se aplica solo fuera de cámara. Implementado, pendiente de prueba manual.
- Transición Sótano → Laboratorio: solo muestra el prompt y se activa con la puerta abierta (`abrir_puerta_lab`). Implementado, pendiente de prueba manual.
- Reloj de partida: pasó a tiempo real de pared (`Date.now()`), así sigue contando con la pestaña en segundo plano. Implementado, pendiente de prueba manual.

## Objetivo
Mantener la lógica data-driven en Tiled y cerrar la cadena de pistas del living, sótano, garaje y baño.

## Cambios recientes
- `getInteractionDialogue` (`interaction.ts`): si la interacción toggle va a cerrar (su flag ya está activa), devuelve `[]`; los efectos se ejecutan directo, sin diálogo.
- `Llave_escondida_chimenea` (`living-cocina`): sin requisitos, `dialogo: Veo algo brillar dentro de la chimenea...|¡Una llave!`, `effects_flags: Llave_escondida_chimenea`, `once`.
- `silla2`: `requirements_flags: Llave_escondida_chimenea|Planos_confidenciales`, `dialogoLocked: Una silla común y corriente.`, `tipo: activar`, `once`.
- `Bateria` (`garaje`): `requirements_flags: Llave_auto|abrir_capo`.
- `updateInteractions`: oculta interactivos que no cumplen requisitos y no tienen `dialogoLocked`.
- Puerta del laboratorio: `puerta_desbloqueada` (permanente) + `abrir_puerta_lab` derivada de `puerta_desbloqueada|caldera_encendida`.
- Ventanas del living con flags propias; `caldera_encendida` se activa 30 s después de que ambas están abiertas (regla en `data/timedEvents.ts`).
- `termometro` (`living-cocina`): un solo objeto dinámico con `stateFlag: termometro_frio` (`falseGid` caliente, `trueGid` frío); el tileset se agregó a `livingCocinaConfig`.
- `data/timedEvents.ts`: regla `termometro_frio` derivada de `caldera_encendida`, con `aplicarSoloSiOculto: "termometro"`.
- Transiciones (`systems/transitions.ts`): soporte para `requirements_flags`; si no se cumplen, la zona no se ofrece ni se activa. Se valida que la transición tenga `goTo`.
- `PuertaAlLaboratorio` (`sotano`): `goTo: Laboratorio`, `spawn: desdeSotano`, `requirements_flags: abrir_puerta_lab`.

## Archivos tocados en esta etapa
- `src/game/scenes/Laboratorio.ts`
- `src/game/data/maps/laboratorio.ts`
- `src/game/main.ts`
- `src/game/types/transition.ts`
- `src/game/systems/interaction.ts`
- `src/game/systems/transitions.ts`
- `src/game/systems/timedEvents.ts`
- `src/game/data/timedEvents.ts`
- `src/game/data/maps/living-cocina.ts`
- `public/assets/tiled/maps/living-cocina/living-cocina.json` y `.tmx`
- `public/assets/tiled/maps/laboratorio/Laboratorio.json` y `.tmx`
- `public/assets/tiled/tiles/laboratorio/reactor_tileset.png`
- `public/assets/tiled/tiles/interior/termometros.png`
- `public/assets/tiled/maps/garaje/garaje.json` y `.tmx`
- `public/assets/tiled/maps/sotano/sotano.json` y `.tmx`
- `docs/CURRENT_TASK.md`

## Verificación
- `npx tsc --noEmit`: OK.
- `npm run build`: OK.
- Reloj por tiempo real (headless): con la página congelada 5 s, el tiempo transcurrido avanzó ~6 s; al simular +61 s y +301 s respondieron los eventos temporales, apareció el overlay y el reinicio volvió a `05:00`.
- JSON y TMX de living/garaje/sótano: válidos y sincronizados.
- Prueba funcional manual: **pendiente**.
  - Abrir/cerrar canillas: abrir muestra diálogo; cerrar no muestra nada.
  - Chimenea: aparece `Revisar chimenea`, otorga la llave una sola vez.
  - `silla2`: sin ambos requisitos muestra "Una silla común y corriente."; con ambos se mueve.
  - Batería: no aparece sin llave o con capó cerrado.
  - Termómetro: no cambia mientras se lo mira; a los 30 s de abrir ambas ventanas, al dejar de mirarlo muestra frío y la caldera queda encendida.
  - Transición al laboratorio: con la puerta cerrada no aparece `[ F ]`; al abrirla con E y la caldera encendida, aparece y lleva al `Laboratorio` en `desdeSotano`.

## Pendiente
- Definir dónde se obtiene `Planos_confidenciales`.
- Probar en navegador los flujos anteriores.
- Confirmar en navegador que el contador sigue avanzando al cambiar de pestaña o dejar la ventana en segundo plano.
- Ajustar zonas de interacción en Tiled si hace falta.
- No descartar cambios locales existentes.
