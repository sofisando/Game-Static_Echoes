import { Geom, Scene } from "phaser";

export interface MovementInput {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
}

export interface MobileControls {
  movement: MovementInput;
  /** Devuelve true una sola vez por toque (como JustDown). */
  consumeInteract(): boolean;
  /** Devuelve true una sola vez por toque (como JustDown). */
  consumeTransition(): boolean;
  destroy(): void;
}

interface ButtonState {
  pressed: boolean;
  pointers: Set<number>;
}

function createHoldButton(
  scene: Scene,
  x: number,
  y: number,
  width: number,
  height: number,
  label: string,
): { state: ButtonState; container: Phaser.GameObjects.Container } {
  const state: ButtonState = { pressed: false, pointers: new Set() };

  const bg = scene.add.rectangle(0, 0, width, height, 0x000000, 0.35);
  bg.setStrokeStyle(2, 0x00ffcc, 0.8);
  bg.setInteractive();

  const text = scene.add
    .text(0, 0, label, {
      fontFamily: "Courier",
      fontSize: "18px",
      color: "#00ffcc",
    })
    .setOrigin(0.5);

  const container = scene.add.container(x, y, [bg, text]);
  container.setDepth(5000);
  container.setScrollFactor(0);

  const press = (pointer: Phaser.Input.Pointer) => {
    state.pointers.add(pointer.id);
    state.pressed = true;
    bg.setFillStyle(0x00ffcc, 0.25);
  };

  const release = (pointer: Phaser.Input.Pointer) => {
    state.pointers.delete(pointer.id);
    if (state.pointers.size === 0) {
      state.pressed = false;
      bg.setFillStyle(0x000000, 0.35);
    }
  };

  bg.on("pointerdown", press);
  bg.on("pointerup", release);
  bg.on("pointerout", release);
  bg.on("pointerupoutside", release);
  bg.on("pointercancel", release);

  return { state, container };
}

function createActionButton(
  scene: Scene,
  x: number,
  y: number,
  radius: number,
  label: string,
  color: number,
  onPress: () => void,
): Phaser.GameObjects.Container {
  const bg = scene.add.circle(0, 0, radius, 0x000000, 0.35);
  bg.setStrokeStyle(2, color, 0.9);
  bg.setInteractive(new Geom.Circle(0, 0, radius), Geom.Circle.Contains);

  const text = scene.add
    .text(0, 0, label, {
      fontFamily: "Courier",
      fontSize: "20px",
      fontStyle: "bold",
      color: "#ffffff",
    })
    .setOrigin(0.5);

  const container = scene.add.container(x, y, [bg, text]);
  container.setDepth(5000);
  container.setScrollFactor(0);

  const press = () => {
    bg.setFillStyle(color, 0.35);
    onPress();
  };

  const release = () => {
    bg.setFillStyle(0x000000, 0.35);
  };

  bg.on("pointerdown", press);
  bg.on("pointerup", release);
  bg.on("pointerout", release);
  bg.on("pointerupoutside", release);
  bg.on("pointercancel", release);

  return container;
}

export function createMobileControls(scene: Scene): MobileControls {
  const movement: MovementInput = {
    left: false,
    right: false,
    up: false,
    down: false,
  };

  let interactQueued = false;
  let transitionQueued = false;

  const cam = scene.cameras.main;
  const zoom = cam.zoom || 1;
  const viewW = cam.width;
  const viewH = cam.height;

  // D-pad (lado izquierdo)
  const padX = 110;
  const padY = viewH - 120;
  const btnSize = 52;
  const gap = 54;

  const up = createHoldButton(scene, padX, padY - gap, btnSize, btnSize, "▲");
  const down = createHoldButton(scene, padX, padY + gap, btnSize, btnSize, "▼");
  const left = createHoldButton(scene, padX - gap, padY, btnSize, btnSize, "◀");
  const right = createHoldButton(scene, padX + gap, padY, btnSize, btnSize, "▶");

  // Botones de acción (lado derecho)
  const actionX = viewW - 90;
  const actionY = viewH - 130;

  const btnF = createActionButton(scene, actionX, actionY + 55, 32, "F", 0xffff00, () => {
    transitionQueued = true;
  });

  const btnE = createActionButton(scene, actionX, actionY - 10, 36, "E", 0x00ffcc, () => {
    interactQueued = true;
  });

  const containers = [up.container, down.container, left.container, right.container, btnE, btnF];

  // Compensar el zoom de la cámara (la UI se dibuja en espacio de pantalla).
  for (const c of containers) {
    c.setScale(1 / zoom);
    c.setScrollFactor(0, 0, true);

    const screenX = c.x;
    const screenY = c.y;
    c.setPosition(
      cam.centerX + (screenX - cam.centerX) / zoom,
      cam.centerY + (screenY - cam.centerY) / zoom,
    );
  }

  // Sincroniza el estado de movimiento antes de cada update de escena.
  const sync = () => {
    movement.up = up.state.pressed;
    movement.down = down.state.pressed;
    movement.left = left.state.pressed;
    movement.right = right.state.pressed;
  };

  scene.events.on("preupdate", sync);

  // Limpiar estado de punteros si la escena se pausa o pierde foco.
  const resetPointers = () => {
    for (const btn of [up, down, left, right]) {
      btn.state.pointers.clear();
      btn.state.pressed = false;
    }
    movement.up = movement.down = movement.left = movement.right = false;
  };
  scene.events.on("shutdown", resetPointers);

  const destroy = () => {
    scene.events.off("preupdate", sync);
    scene.events.off("shutdown", resetPointers);
    containers.forEach((c) => c.destroy());
  };

  return {
    movement,
    consumeInteract() {
      if (!interactQueued) return false;
      interactQueued = false;
      return true;
    },
    consumeTransition() {
      if (!transitionQueued) return false;
      transitionQueued = false;
      return true;
    },
    destroy,
  };
}
