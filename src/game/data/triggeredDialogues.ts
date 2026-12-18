import { DialogoDisparado } from "../types/dialogue";

/**
 * Diálogos de contexto disparados por flags o acontecimientos.
 *
 * Cada entrada se muestra una sola vez por partida, cuando se cumplen
 * todas sus condiciones. Las condiciones se evalúan en cualquier escena
 * jugable salvo que se indique `escenas`.
 */
export const DIALOGOS_DISPARADOS: DialogoDisparado[] = [
  {
    id: "corte_luz",
    flags: ["corte_luz"],
    lineas: [
      {
        hablante: "pensamiento",
        texto:
          "Se cortó la luz. La computadora no va a encender así; tengo que volver a subir las térmicas.",
      },
    ],
  },
  {
    id: "caja_chimenea",
    flags: ["caja_chimenea_abierta"],
    lineas: [
      {
        hablante: "pensamiento",
        texto:
          "Adentro hay una llave y una copia de los planos. La llave debe abrir el pasadizo.",
      },
    ],
  },
];
