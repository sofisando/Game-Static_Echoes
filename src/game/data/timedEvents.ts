export interface EventoTemporal {
  /** Flag que se agrega (o se quita) cuando se cumple la regla. */
  flag: string;

  /** Tiempo absoluto desde el inicio de la partida. */
  atSeconds?: number;

  /** Flags que deben estar presentes para iniciar la cuenta relativa. */
  requirementsFlags?: string[];

  /** Espera desde que se cumplen los requisitos. */
  delaySeconds?: number;

  /**
   * Si se indica, la flag se aplica recién cuando ese objeto dinámico
   * no está visible en la cámara (o el jugador está en otra escena).
   */
  aplicarSoloSiOculto?: string;

  /**
   * Si es true, una vez aplicada la flag no se quita aunque los requisitos
   * dejen de cumplirse.
   */
  sticky?: boolean;
}

export const eventosTemporales: EventoTemporal[] = [
  {
    flag: "chimenea_encendida",
    atSeconds: 60,
    // Alguien enciende la chimenea sin que el jugador lo vea.
    aplicarSoloSiOculto: "chimenea",
  },
  {
    flag: "caldera_encendida",
    requirementsFlags: [
      "ventana_izquierda_abierta",
      "ventana_derecha_abierta",
    ],
    delaySeconds: 30,
  },
  {
    flag: "termometro_frio",
    requirementsFlags: ["caldera_encendida"],
    delaySeconds: 0,
    // El termómetro cambia recién cuando el jugador no lo está viendo.
    aplicarSoloSiOculto: "termometro",
  },
  {
    flag: "espejo_empatado",
    requirementsFlags: [
      "banera_abierta",
      "lavatorio_abierto",
      "caldera_encendida",
    ],
    delaySeconds: 30,
    // Una vez empañado queda así, aunque se cierren canillas o se apague la caldera.
    sticky: true,
  },
];
