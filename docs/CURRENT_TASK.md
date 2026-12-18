# Tarea actual

## Objetivo

Agregar interacciones para los muebles nuevos colocados en Tiled: recoger la cámara térmica en el Laboratorio, recoger la caja de herramientas en el Garaje y operar el tablero eléctrico de la cocina/living.

## Implementado

- **Cámara térmica (Laboratorio)**
  - Objeto dinámico `camara_termica` (GID 931) con `stateFlag: agarro_camara_termica` y `desaparece: true`.
  - Interactivo `camara_termica` con `tipo: recoger`, `effects_flags: agarro_camara_termica`, `once: true` y sin diálogo.
  - Prompt: `Tomar cámara térmica`.
- **Caja de herramientas (Garaje)**
  - Objeto dinámico `caja_herramientas` (GID 231) con `stateFlag: agarro_caja_herramientas` y `desaparece: true`.
  - Interactivo `caja_herramientas` con `tipo: recoger`, `effects_flags: agarro_caja_herramientas`, `once: true` y sin diálogo.
  - Prompt: `Tomar caja de herramientas`.
- **Tablero eléctrico (Living / Cocina)**
  - Objeto dinámico `tablero_electrico` con `stateFlag: corte_luz`, `falseGid: 3992` (prendido) y `trueGid: 3995` (apagado).
  - Se eliminó el objeto estático `189` (`Tablero_apagado_borrar_sacar_GID`); su GID quedó como estado apagado del dinámico.
  - Interactivo `tablero_electrico` con `tipo: activar` y `effects_toggle_flags: corte_luz`.
  - Prompts: `Bajar térmicas` / `Subir térmicas`.
  - La computadora del Laboratorio ya usa `requirements_absent_flags: corte_luz`, por lo que queda bloqueada al cortar la luz.
- **Configuración de mapas**
  - Se registraron los tilesets `caja_herramientas`, `Camara_termica` y `Tablero_electrico` en `garaje.ts`, `laboratorio.ts` y `living-cocina.ts`, con sus imágenes correspondientes.

## Oscurecimiento por corte de luz

- `src/game/systems/corteLuz.ts` crea un overlay semitransparente gris/oscuro sobre el mundo cuando la flag `corte_luz` está activa.
- Se integra en `BaseScene`, por lo que aplica a todas las escenas jugables (Living-Cocina, Pasillo, Baño, Oficina, Garaje, Sótano y Laboratorio).
- Queda por encima de tiles, objetos y jugador, pero por debajo de prompts, diálogos, HUD y controles táctiles para mantener la interfaz legible.
- Se actualiza al crear la escena, al completar interacciones y en cada `update()`, por lo que también responde a cambios de flag por eventos temporales.
- Al togglear el tablero eléctrico se muestra u oculta inmediatamente.

## Archivos modificados

- `public/assets/tiled/maps/laboratorio/Laboratorio.json` y `.tmx`
- `public/assets/tiled/maps/garaje/garaje.json` y `.tmx`
- `public/assets/tiled/maps/living-cocina/living-cocina.json` y `.tmx`
- `src/game/data/maps/laboratorio.ts`
- `src/game/data/maps/garaje.ts`
- `src/game/data/maps/living-cocina.ts`
- `src/game/systems/corteLuz.ts`
- `src/game/scenes/BaseScene.ts`
- `public/assets/tiled/tiles/interior/camara_termica_tileset.png`
- `public/assets/tiled/tiles/interior/caja_herramientas_tileset.png`
- `public/assets/tiled/tiles/interior/tablero_electrico_tileset.png`

## Verificación

- JSON y TMX parseados correctamente; propiedades de objetos equivalentes entre `.json` y `.tmx`.
- Tilesets nuevos presentes en los `MapConfig` y sus imágenes existen.
- Objeto `189` eliminado de ambos formatos.
- No se ejecutaron `tsc`, build ni prueba en navegador (trabajo liviano por temperatura, ~52 °C).
- Pendiente: prueba funcional manual en navegador con recarga forzada (Ctrl+Shift+R) para validar recogidas, desaparición de objetos, cambio visual del tablero y oscurecimiento/restauración de todas las escenas jugables.
