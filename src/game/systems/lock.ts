import { Scene } from "phaser";

import { EfectosInteraccion } from "../types/interactive";
import { DatosEscenaCandado, LOCK_SCENE_KEY } from "../types/lock";

/**
 * Abre la inspección de un candado por encima de la escena actual.
 *
 * La escena de origen queda pausada y se reanuda cuando el jugador
 * abre el candado o lo cierra sin resolverlo.
 */
export function abrirCandado(
  scene: Scene,
  codigo: string,
  interactionId: string,
  effects?: EfectosInteraccion,
): void {
  const datos: DatosEscenaCandado = {
    codigo,
    interactionId,
    effects,
    returnScene: scene.scene.key,
  };

  scene.scene.pause();
  scene.scene.run(LOCK_SCENE_KEY, datos);
}
