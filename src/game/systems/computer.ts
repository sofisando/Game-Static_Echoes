import { Scene } from "phaser";

import {
  COMPUTER_SCENE_KEY,
  DatosEscenaComputadora,
} from "../types/computer";

/**
 * Abre la computadora por encima de la escena actual.
 *
 * La escena de origen queda pausada y se reanuda cuando el jugador cierra
 * la computadora, igual que el patrón de InspectionScene.
 */
export function abrirComputadora(scene: Scene, computerId: string): void {
  const datos: DatosEscenaComputadora = {
    computerId,
    returnScene: scene.scene.key,
  };

  scene.scene.pause();
  scene.scene.run(COMPUTER_SCENE_KEY, datos);
}
