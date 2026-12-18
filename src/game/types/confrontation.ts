import { LineaDialogo } from "./dialogue";

export const CONFRONTATION_SCENE_KEY = "ConfrontationScene";

export type ResultadoConfrontacion =
  | "derrota"
  | "topo_acorralado"
  | "topo_escapado";

export interface RequisitosConfrontacion {
  flags?: string[];
  absentFlags?: string[];
}

export interface DatosFinalConfrontacion {
  titulo?: string;
  subtitulo?: string;
  color?: string;
}

export interface ResultadoVarianteConfrontacion {
  tipo: ResultadoConfrontacion;
  /** Flags que se agregan al cerrar la confrontación. */
  flags?: string[];
  /** Pantalla final para derrota o fuga. */
  gameOver?: DatosFinalConfrontacion;
}

export interface VarianteConfrontacion {
  id: string;
  /** Mayor prioridad gana cuando varias variantes cumplen requisitos. */
  prioridad: number;
  requisitos?: RequisitosConfrontacion;
  lineas: LineaDialogo[];
  resultado: ResultadoVarianteConfrontacion;
}

export interface DatosEscenaConfrontacion {
  returnScene: string;
  jugadorX: number;
  jugadorY: number;
  /** Variante elegida por el sistema o forzada por el disparador. */
  varianteId?: string;
}
