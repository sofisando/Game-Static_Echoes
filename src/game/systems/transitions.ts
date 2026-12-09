import { Scene, Input } from "phaser";
import { ObjetoTransicion, ZonaTransicion } from "../types/transition";
import { getProperty } from "./tiled";
import { updateTransitionPrompt } from "./ui";

export function createTransitionGroup(
  scene: Scene,
  map: Phaser.Tilemaps.Tilemap,
) {
  const grupo = scene.physics.add.staticGroup();

  const capa = map.getObjectLayer("Transiciones");

  if (!capa) {
    return grupo;
  }

  capa.objects.forEach((obj) => {
    const zona = scene.add.rectangle(
      obj.x! + obj.width! / 2,
      obj.y! + obj.height! / 2,
      obj.width!,
      obj.height!,
      0x00ff00,
      0,
    );

    scene.physics.add.existing(zona, true);

    const datos: ZonaTransicion = {
      goTo: getProperty(obj, "goTo") as string,
      spawn: getProperty(obj, "spawn") as string,
      prompt: getProperty(obj, "prompt") as string | undefined,
    };

    (
      zona as Phaser.GameObjects.Rectangle & {
        transicion: ZonaTransicion;
      }
    ).transicion = datos;

    grupo.add(zona);
  });

  return grupo;
}

export function updateTransitions(
  scene: Scene,
  jugador: Phaser.Physics.Arcade.Sprite,
  transicionActual: ObjetoTransicion | null,
  textoF: Phaser.GameObjects.Text,
  teclaF: Phaser.Input.Keyboard.Key | undefined,
  mobilePressed = false,
) {
  // Si ya tenemos una transición activa,
  // comprobamos si el jugador sigue dentro.
  if (transicionActual) {
    const sigueDentro = scene.physics.overlap(
      jugador,
      transicionActual,
    );

    if (!sigueDentro) {
      transicionActual = null;
    }
  }

  updateTransitionPrompt(
    textoF,
    transicionActual,
  );

  const teclaFDown = teclaF ? Input.Keyboard.JustDown(teclaF) : false;

  if (
    transicionActual &&
    (teclaFDown || mobilePressed)
  ) {
    scene.scene.start(
      transicionActual.transicion.goTo,
      {
        spawn: transicionActual.transicion.spawn,
      },
    );
  }

  return transicionActual;
}