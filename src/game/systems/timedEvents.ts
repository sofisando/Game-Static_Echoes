import { addFlag, hasFlag, removeFlag } from "../data/bucleState";
import { eventosTemporales } from "../data/timedEvents";

interface EstadoRegla {
  /** Momento (ms) en el que empezaron a cumplirse los requisitos. */
  iniciadaEnMs?: number;

  /** Indica si esta regla fue la que agregó la flag. */
  aplicada: boolean;
}

const estados = new Map<string, EstadoRegla>();

function obtenerEstado(flag: string): EstadoRegla {
  let estado = estados.get(flag);

  if (!estado) {
    estado = { aplicada: false };
    estados.set(flag, estado);
  }

  return estado;
}

export function resetEventosTemporales(): void {
  estados.clear();
}

interface OpcionesEventosTemporales {
  /**
   * Indica si un objeto dinámico está visible en la cámara de la escena
   * actual. Si no se pasa, se asume que nada está visible.
   */
  estaObjetoVisible?: (dynamicId: string) => boolean;
}

/**
 * Evalúa las reglas temporales globales.
 *
 * Devuelve true si alguna flag cambió, para que la escena actual
 * pueda refrescar sus objetos automáticos y dinámicos.
 */
export function actualizarEventosTemporales(
  tiempoTranscurridoMs: number,
  opciones: OpcionesEventosTemporales = {},
): boolean {
  let cambiaronFlags = false;

  for (const regla of eventosTemporales) {
    if (regla.atSeconds !== undefined) {
      const umbralMs = regla.atSeconds * 1000;

      if (tiempoTranscurridoMs < umbralMs || hasFlag(regla.flag)) {
        continue;
      }

      // Las reglas "silenciosas" esperan a que el jugador no vea
      // el objeto, para que el cambio no ocurra en pantalla.
      if (
        regla.aplicarSoloSiOculto &&
        opciones.estaObjetoVisible?.(regla.aplicarSoloSiOculto)
      ) {
        continue;
      }

      addFlag(regla.flag);
      cambiaronFlags = true;

      continue;
    }

    const requisitos = regla.requirementsFlags ?? [];
    const cumple = requisitos.every((flag) => hasFlag(flag));

    const estado = obtenerEstado(regla.flag);

    // Las reglas sticky, una vez aplicadas, no se revierten ni se vuelven a evaluar.
    if (regla.sticky && (estado.aplicada || hasFlag(regla.flag))) {
      estado.aplicada = true;
      continue;
    }

    if (!cumple) {
      estado.iniciadaEnMs = undefined;

      if (estado.aplicada) {
        removeFlag(regla.flag);
        estado.aplicada = false;
        cambiaronFlags = true;
      }

      continue;
    }

    if (estado.iniciadaEnMs === undefined) {
      estado.iniciadaEnMs = tiempoTranscurridoMs;
    }

    const delayMs = (regla.delaySeconds ?? 0) * 1000;

    if (
      !estado.aplicada &&
      tiempoTranscurridoMs - estado.iniciadaEnMs >= delayMs
    ) {
      // Las reglas "silenciosas" esperan a que el jugador no vea
      // el objeto, para que el cambio no ocurra en pantalla.
      if (
        regla.aplicarSoloSiOculto &&
        opciones.estaObjetoVisible?.(regla.aplicarSoloSiOculto)
      ) {
        continue;
      }

      if (!hasFlag(regla.flag)) {
        addFlag(regla.flag);
        cambiaronFlags = true;
      }

      estado.aplicada = true;
    }
  }

  return cambiaronFlags;
}
