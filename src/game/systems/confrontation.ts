import { Scene } from "phaser";

import { addFlag, addItem, hasFlag, hasItem } from "../data/bucleState";
import { VARIANTES_CONFRONTACION } from "../data/confrontations";
import {
  CONFRONTATION_SCENE_KEY,
  DatosEscenaConfrontacion,
  RequisitosConfrontacion,
  ResultadoVarianteConfrontacion,
  VarianteConfrontacion,
} from "../types/confrontation";

export function cumpleRequisitosConfrontacion(
  requisitos?: RequisitosConfrontacion,
): boolean {
  if (!requisitos) {
    return true;
  }

  if (requisitos.flags?.some((flag) => !hasFlag(flag))) {
    return false;
  }

  if (requisitos.absentFlags?.some((flag) => hasFlag(flag))) {
    return false;
  }

  if (requisitos.items?.some((item) => !hasItem(item))) {
    return false;
  }

  return true;
}

/**
 * Elige la variante de confrontación.
 *
 * Con `varianteId` se usa esa variante y se ignoran sus requisitos:
 * el disparador (transición o interacción) ya decidió la situación.
 * Sin id, gana la variante de mayor prioridad cuyos requisitos se
 * cumplan en el estado actual.
 */
export function elegirVarianteConfrontacion(
  varianteId?: string,
): VarianteConfrontacion | undefined {
  if (varianteId) {
    const forzada = VARIANTES_CONFRONTACION.find(
      (variante) => variante.id === varianteId,
    );

    if (!forzada) {
      console.warn(`Confrontación "${varianteId}" no existe en el catálogo.`);
    }

    return forzada;
  }

  const candidatas = VARIANTES_CONFRONTACION.filter((variante) =>
    cumpleRequisitosConfrontacion(variante.requisitos),
  ).sort((a, b) => b.prioridad - a.prioridad);

  return candidatas[0];
}

/** Aplica flags e items que deja una variante al cerrarse. */
export function aplicarResultadoConfrontacion(
  resultado: ResultadoVarianteConfrontacion,
): void {
  resultado.flags?.forEach(addFlag);
  resultado.items?.forEach(addItem);
}

/**
 * Abre la confrontación con el topo por encima de la escena jugable.
 *
 * La escena de origen queda pausada (el jugador no puede moverse).
 * La derrota o la fuga terminan en `GameOver`; la variante de
 * acorralamiento devuelve el control a la escena de origen.
 *
 * La confrontación se dispara una sola vez por partida.
 */
export function abrirConfrontacion(
  scene: Scene,
  jugador: Phaser.Physics.Arcade.Sprite,
  varianteId?: string,
): void {
  if (hasFlag("topo_enfrentado")) {
    return;
  }

  const variante = elegirVarianteConfrontacion(varianteId);

  if (!variante) {
    console.warn("No hay una variante de confrontación disponible.");
    return;
  }

  const datos: DatosEscenaConfrontacion = {
    returnScene: scene.scene.key,
    jugadorX: jugador.x,
    jugadorY: jugador.y,
    varianteId: variante.id,
  };

  // El jugador de la escena pausada queda oculto: la confrontación dibuja
  // su propia copia para poder animar la muerte. La rama de victoria
  // tendrá que volver a mostrarlo.
  jugador.setVelocity(0, 0);
  jugador.play("detective_idle", true);
  jugador.setVisible(false);

  scene.scene.pause();
  scene.scene.run(CONFRONTATION_SCENE_KEY, datos);
}
