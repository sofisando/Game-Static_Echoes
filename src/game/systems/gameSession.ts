import { resetBucleState } from "../data/bucleState";
import { reiniciarReloj } from "./gameClock";
import { resetEventosTemporales } from "./timedEvents";

/**
 * Inicio (o reinicio) de una partida:
 * limpia el estado y reinicia las reglas temporales.
 *
 * El reloj queda preparado en 5:00 y arranca cuando
 * se crea la primera escena jugable.
 */
export function iniciarPartida(): void {
  resetBucleState();
  resetEventosTemporales();
  reiniciarReloj();
}
