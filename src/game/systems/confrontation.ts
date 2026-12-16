import { Scene } from "phaser";

import { hasFlag } from "../data/bucleState";
import {
  CONFRONTATION_SCENE_KEY,
  DatosEscenaConfrontacion,
} from "../types/confrontation";

/**
 * Abre la confrontación con el topo por encima de la escena jugable.
 *
 * La escena de origen queda pausada (el jugador no puede moverse) y no se
 * reanuda: la confrontación termina en derrota o, más adelante, en la rama
 * de victoria.
 */
export function abrirConfrontacion(
  scene: Scene,
  jugador: Phaser.Physics.Arcade.Sprite,
): void {
  if (hasFlag("topo_enfrentado")) {
    return;
  }

  const datos: DatosEscenaConfrontacion = {
    returnScene: scene.scene.key,
    jugadorX: jugador.x,
    jugadorY: jugador.y,
    jugadorFlipX: jugador.flipX,
  };

  // El jugador de la escena pausada queda oculto: la confrontación dibuja
  // su propia copia para poder animar la muerte. La rama de victoria
  // (pendiente) tendrá que volver a mostrarlo.
  jugador.setVelocity(0, 0);
  jugador.play("detective_idle", true);
  jugador.setVisible(false);

  scene.scene.pause();
  scene.scene.run(CONFRONTATION_SCENE_KEY, datos);
}
