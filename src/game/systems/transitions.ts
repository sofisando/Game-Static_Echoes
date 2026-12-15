import { Scene, Input } from "phaser";
import { hasFlag } from "../data/bucleState";
import { ObjetoTransicion, ZonaTransicion } from "../types/transition";
import { getProperty } from "./tiled";
import { updateTransitionPrompt } from "./ui";

function obtenerFlagsRequeridas(
  objeto: Phaser.Types.Tilemaps.TiledObject,
): string[] | undefined {
  const valor = getProperty(objeto, "requirements_flags");

  if (typeof valor !== "string") {
    return undefined;
  }

  const flags = valor
    .split("|")
    .map((texto) => texto.trim())
    .filter((texto) => texto.length > 0);

  return flags.length > 0 ? flags : undefined;
}

function cumpleRequisitos(transicion: ObjetoTransicion): boolean {
  const flags = transicion.transicion.requirementsFlags;

  if (!flags) {
    return true;
  }

  return flags.every((flag) => hasFlag(flag));
}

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
    const goTo = getProperty(obj, "goTo") as string | undefined;

    if (!goTo) {
      console.warn(`Transición "${obj.name}" sin goTo`);

      return;
    }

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
      goTo,
      spawn: getProperty(obj, "spawn") as string,
      prompt: getProperty(obj, "prompt") as string | undefined,
      requirementsFlags: obtenerFlagsRequeridas(obj),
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

  // Una transición con requisitos sin cumplir no se ofrece ni se activa.
  if (transicionActual && !cumpleRequisitos(transicionActual)) {
    transicionActual = null;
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