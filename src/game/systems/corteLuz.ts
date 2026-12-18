import { Scene } from "phaser";
import { hasFlag } from "../data/bucleState";

const FLAG_CORTE_LUZ = "corte_luz";

export interface CorteLuzOverlay {
  actualizar(): void;
}

/**
 * Oscurece toda la escena jugable cuando falta la luz.
 * Se ubica por encima del mundo (tiles, objetos y jugador) y por debajo
 * de los prompts, diálogos y HUD para que la interfaz siga legible.
 */
export function createCorteLuzOverlay(scene: Scene): CorteLuzOverlay {
  const cam = scene.cameras.main;
  const zoom = cam.zoom || 1;

  const overlay = scene.add
    .rectangle(0, 0, cam.width, cam.height, 0x161a20, 0.52)
    .setOrigin(0.5)
    .setScrollFactor(0)
    .setDepth(2000)
    .setVisible(false);

  // Misma compensación de zoom y centro de cámara que usa la UI fija.
  overlay.setScale(1 / zoom);
  overlay.setPosition(
    cam.centerX + (cam.width / 2 - cam.centerX) / zoom,
    cam.centerY + (cam.height / 2 - cam.centerY) / zoom,
  );

  const actualizar = () => {
    overlay.setVisible(hasFlag(FLAG_CORTE_LUZ));
  };

  return { actualizar };
}
