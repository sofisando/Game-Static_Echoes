import { Scene } from "phaser";

import {
  DatosEscenaInspeccion,
  INSPECTION_SCENE_KEY,
} from "../types/inspection";

/**
 * Abre la inspección de una imagen por encima de la escena actual.
 *
 * La escena de origen queda pausada (no se reinicia) y se reanuda
 * cuando el jugador cierra la inspección.
 */
export function abrirInspeccion(scene: Scene, imageKey: string): void {
  const datos: DatosEscenaInspeccion = {
    imageKey,
    returnScene: scene.scene.key,
  };

  scene.scene.pause();
  scene.scene.run(INSPECTION_SCENE_KEY, datos);
}
