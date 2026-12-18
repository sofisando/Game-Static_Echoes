export type HablanteDialogo = "jugador" | "pensamiento" | "topo";

export interface LineaDialogo {
  hablante: HablanteDialogo;
  texto: string;
}

/**
 * Diálogo de contexto que se dispara automáticamente al cumplirse sus
 * condiciones. Se muestra una sola vez por partida.
 */
export interface DialogoDisparado {
  id: string;
  /** Flags que deben estar todas presentes. */
  flags?: string[];
  /** Flags que no deben estar presentes. */
  absentFlags?: string[];
  /** Interacciones que deben haberse completado en la partida. */
  interacciones?: string[];
  /** Keys de escena donde puede mostrarse; si se omite, vale en todas. */
  escenas?: string[];
  lineas: LineaDialogo[];
}
