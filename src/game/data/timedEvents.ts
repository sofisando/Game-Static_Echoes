export interface EventoTemporal {
  /** Flag que se agrega (o se quita) cuando se cumple la regla. */
  flag: string;

  /** Tiempo absoluto desde el inicio de la partida. */
  atSeconds?: number;

  /** Flags que deben estar presentes para iniciar la cuenta relativa. */
  requirementsFlags?: string[];

  /** Espera desde que se cumplen los requisitos. */
  delaySeconds?: number;
}

export const eventosTemporales: EventoTemporal[] = [
  {
    flag: "chimenea_encendida",
    atSeconds: 60,
  },
  {
    flag: "caldera_encendida",
    requirementsFlags: [
      "ventana_izquierda_abierta",
      "ventana_derecha_abierta",
    ],
    delaySeconds: 30,
  },
];
