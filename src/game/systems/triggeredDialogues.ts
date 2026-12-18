import { addInteraction, hasFlag, hasInteracted } from "../data/bucleState";
import { DIALOGOS_DISPARADOS } from "../data/triggeredDialogues";
import { DialogoDisparado, LineaDialogo } from "../types/dialogue";
import { DialogueBox, aplicarHablanteDialogo } from "./ui";

const PREFIJO_INTERACCION = "dialogo_disparado:";

function cumpleCondiciones(
  dialogo: DialogoDisparado,
  escena: string,
): boolean {
  if (hasInteracted(`${PREFIJO_INTERACCION}${dialogo.id}`)) {
    return false;
  }

  if (dialogo.escenas && !dialogo.escenas.includes(escena)) {
    return false;
  }

  if (dialogo.flags?.some((flag) => !hasFlag(flag))) {
    return false;
  }

  if (dialogo.absentFlags?.some((flag) => hasFlag(flag))) {
    return false;
  }

  if (dialogo.interacciones?.some((id) => !hasInteracted(id))) {
    return false;
  }

  return dialogo.lineas.length > 0;
}

export interface TriggeredDialogueManager {
  actualizar(escena: string): void;
  isActive(): boolean;
  avanzar(): void;
}

/**
 * Reproduce diálogos automáticos definidos en `data/triggeredDialogues.ts`.
 * Usa la misma caja de diálogo que las interacciones y registra cada
 * diálogo mostrado en el set de interacciones para no repetirlo.
 */
export function createTriggeredDialogueManager(
  box: DialogueBox,
): TriggeredDialogueManager {
  let lineas: LineaDialogo[] | null = null;
  let indice = 0;

  const mostrarLinea = (i: number) => {
    const linea = lineas?.[i];

    if (!linea) {
      return;
    }

    aplicarHablanteDialogo(box, linea.hablante);
    box.texto.setText(linea.texto);
    box.container.setVisible(true);
  };

  const actualizar = (escena: string) => {
    if (lineas) {
      return;
    }

    const dialogo = DIALOGOS_DISPARADOS.find((candidato) =>
      cumpleCondiciones(candidato, escena),
    );

    if (!dialogo) {
      return;
    }

    addInteraction(`${PREFIJO_INTERACCION}${dialogo.id}`);
    lineas = dialogo.lineas;
    indice = 0;
    mostrarLinea(0);
  };

  const avanzar = () => {
    if (!lineas) {
      return;
    }

    indice++;

    if (indice >= lineas.length) {
      lineas = null;
      indice = 0;
      box.container.setVisible(false);
      return;
    }

    mostrarLinea(indice);
  };

  return {
    actualizar,
    isActive: () => lineas !== null,
    avanzar,
  };
}
