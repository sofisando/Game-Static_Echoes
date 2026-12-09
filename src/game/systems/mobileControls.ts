import { Scene, Scenes } from "phaser";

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

function placeFixedUI(
  cam: Phaser.Cameras.Scene2D.Camera,
  obj: Phaser.GameObjects.Shape | Phaser.GameObjects.Text,
  screenX: number,
  screenY: number,
) {
  const zoom = cam.zoom || 1;
  obj.setScale(1 / zoom);
  obj.setScrollFactor(0, 0);
  // Misma convención usada en ui.ts (createDialogueBox): compensar zoom y centro de cámara.
  obj.setPosition(
    cam.centerX + (screenX - cam.centerX) / zoom,
    cam.centerY + (screenY - cam.centerY) / zoom,
  );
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

  // En desktop no mostrar controles táctiles (se usa teclado).
  const isDesktop = !!scene.sys?.game?.device?.os?.desktop;
  if (isDesktop) {
    return {
      movement,
      consumeInteract() {
        return false;
      },
      consumeTransition() {
        return false;
      },
      destroy() {},
    };
  }

  // Asegura punteros extra para multitouch (mover + acción simultánea).
  if (scene.input.addPointer) {
    scene.input.addPointer(2);
  }

  const cam = scene.cameras.main;
  const viewW = cam.width;
  const viewH = cam.height;

  // =========================
  // JOYSTICK VIRTUAL (izquierda)
  // =========================
  const joyScreenX = 130;
  const joyScreenY = viewH - 135;
  const baseRadius = 62;
  const thumbRadius = 26;
  const deadZone = 10;
  const maxDistance = baseRadius - thumbRadius + 4;
  // Zona táctil amplia (más grande que lo visual) para facilitar el toque.
  const joyHitRadius = baseRadius + 35;

  const base = scene.add.circle(0, 0, baseRadius, 0x000000, 0.28);
  base.setStrokeStyle(2, 0x00ffcc, 0.75);
  base.setDepth(5000);
  placeFixedUI(cam, base, joyScreenX, joyScreenY);

  const thumb = scene.add.circle(0, 0, thumbRadius, 0x00ffcc, 0.25);
  thumb.setStrokeStyle(2, 0x00ffcc, 0.95);
  thumb.setDepth(5001);
  placeFixedUI(cam, thumb, joyScreenX, joyScreenY);

  let activePointerId: number | null = null;

  const resetMovement = () => {
    movement.left = false;
    movement.right = false;
    movement.up = false;
    movement.down = false;
  };

  const resetJoystick = () => {
    activePointerId = null;
    placeFixedUI(cam, thumb, joyScreenX, joyScreenY);
    base.setFillStyle(0x000000, 0.28);
    resetMovement();
  };

  const updateJoystick = (pointer: Phaser.Input.Pointer) => {
    // Delta en coordenadas de pantalla (pointer.x/y están en coords de juego/canvas).
    const dx = pointer.x - joyScreenX;
    const dy = pointer.y - joyScreenY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    let clampedX = dx;
    let clampedY = dy;

    if (distance > maxDistance && distance > 0) {
      const ratio = maxDistance / distance;
      clampedX = dx * ratio;
      clampedY = dy * ratio;
    }

    placeFixedUI(cam, thumb, joyScreenX + clampedX, joyScreenY + clampedY);

    resetMovement();
    if (clampedX < -deadZone) movement.left = true;
    if (clampedX > deadZone) movement.right = true;
    if (clampedY < -deadZone) movement.up = true;
    if (clampedY > deadZone) movement.down = true;
  };

  // =========================
  // BOTONES DE ACCIÓN (derecha)
  // =========================
  const actionX = viewW - 100;
  const actionY = viewH - 150;

  const makeActionButton = (
    screenX: number,
    screenY: number,
    radius: number,
    label: string,
    color: number,
    onPress: () => void,
  ) => {
    // Hit area más grande que lo visual para facilitar el toque.
    const hitRadius = radius + 20;

    const bg = scene.add.circle(0, 0, radius, 0x000000, 0.35);
    bg.setStrokeStyle(2, color, 0.9);
    bg.setDepth(5000);
    placeFixedUI(cam, bg, screenX, screenY);

    const text = scene.add
      .text(0, 0, label, {
        fontFamily: "Courier",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#ffffff",
      })
      .setOrigin(0.5);
    text.setDepth(5001);
    placeFixedUI(cam, text, screenX, screenY);

    const reset = () => {
      bg.setFillStyle(0x000000, 0.35);
    };

    const press = () => {
      bg.setFillStyle(color, 0.35);
      onPress();
    };

    return { bg, text, screenX, screenY, hitRadius, press, reset };
  };

  const btnE = makeActionButton(actionX, actionY - 10, 46, "E", 0x00ffcc, () => {
    interactQueued = true;
  });

  const btnF = makeActionButton(actionX, actionY + 72, 42, "F", 0xffff00, () => {
    transitionQueued = true;
  });

  const isInside = (pointer: Phaser.Input.Pointer, x: number, y: number, radius: number) => {
    const dx = pointer.x - x;
    const dy = pointer.y - y;
    return dx * dx + dy * dy <= radius * radius;
  };

  const onPointerDown = (pointer: Phaser.Input.Pointer) => {
    // Usar coords de pantalla del puntero para evitar desfasajes por zoom/cámara.
    if (isInside(pointer, btnE.screenX, btnE.screenY, btnE.hitRadius)) {
      btnE.press();
      return;
    }

    if (isInside(pointer, btnF.screenX, btnF.screenY, btnF.hitRadius)) {
      btnF.press();
      return;
    }

    // Joystick (solo si no hay un puntero activo ya).
    if (activePointerId === null && isInside(pointer, joyScreenX, joyScreenY, joyHitRadius)) {
      activePointerId = pointer.id;
      base.setFillStyle(0x00ffcc, 0.12);
      updateJoystick(pointer);
    }
  };

  const onPointerMove = (pointer: Phaser.Input.Pointer) => {
    if (activePointerId !== pointer.id) return;
    if (!pointer.isDown) {
      resetJoystick();
      return;
    }
    updateJoystick(pointer);
  };

  const onPointerUp = (pointer: Phaser.Input.Pointer) => {
    // Reset visual de botones al soltar cualquier puntero.
    btnE.reset();
    btnF.reset();

    if (activePointerId !== pointer.id) return;
    resetJoystick();
  };

  scene.input.on("pointerdown", onPointerDown);
  scene.input.on("pointermove", onPointerMove);
  scene.input.on("pointerup", onPointerUp);
  scene.input.on("pointerupoutside", onPointerUp);
  scene.input.on("pointercancel", onPointerUp);

  let destroyed = false;
  const destroy = () => {
    if (destroyed) return;
    destroyed = true;
    scene.input.off("pointerdown", onPointerDown);
    scene.input.off("pointermove", onPointerMove);
    scene.input.off("pointerup", onPointerUp);
    scene.input.off("pointerupoutside", onPointerUp);
    scene.input.off("pointercancel", onPointerUp);
    scene.events.off(Scenes.Events.SHUTDOWN, destroy);
    base.destroy();
    thumb.destroy();
    btnE.bg.destroy();
    btnE.text.destroy();
    btnF.bg.destroy();
    btnF.text.destroy();
  };

  // Limpieza de seguridad si se apaga la escena.
  scene.events.once(Scenes.Events.SHUTDOWN, destroy);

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
