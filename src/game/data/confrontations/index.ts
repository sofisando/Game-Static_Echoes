import { VarianteConfrontacion } from "../../types/confrontation";

/**
 * Catálogo de confrontaciones con el topo.
 *
 * Cuando varias variantes cumplen sus requisitos gana la de mayor
 * prioridad. `sin_preparacion` queda como respaldo: no pide nada y
 * solo se elige si ninguna otra variante aplica.
 *
 * Regla narrativa: la confrontación ocurre una sola vez por partida.
 * Las variantes de derrota terminan en `GameOver`; la de
 * `topo_acorralado` devuelve al jugador al laboratorio.
 */
export const VARIANTES_CONFRONTACION: VarianteConfrontacion[] = [
  {
    id: "sin_preparacion",
    prioridad: 0,
    lineas: [
      {
        hablante: "topo",
        texto:
          "Gracias por desbloquearme la computadora, vuelvo a tener acceso.",
      },
      {
        hablante: "jugador",
        texto: "¿Qué está pasando?",
      },
      {
        hablante: "topo",
        texto:
          "Cinco años cuidando esta casa. ¿De verdad pensaste que no iba a notar que revolvías mis legajos?",
      },
      {
        hablante: "jugador",
        texto: "Vos... ¿sos Darío? Mi abuelo confiaba en vos.",
      },
      {
        hablante: "topo",
        texto:
          "Tu abuelo ya no recuerda ni su propio nombre. Y vos no vas a salir de acá.",
      },
      {
        hablante: "pensamiento",
        texto:
          "No debí enfrentarlo si su arma está cargada. Tendría que haber encontrado la forma de descargarla.",
      },
    ],
    resultado: {
      tipo: "derrota",
      gameOver: {
        titulo: "HAS MUERTO",
        subtitulo: "Darío Kessler no dejó cabos sueltos.",
        color: "#160000",
      },
    },
  },
];
