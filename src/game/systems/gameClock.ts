const DURACION_PARTIDA_MS = 5 * 60 * 1000;

// Evita que un frame muy largo (pestaña inactiva, lag) consuma
// varios segundos de partida de golpe.
const DELTA_MAXIMO_MS = 1000;

let tiempoRestanteMs = DURACION_PARTIDA_MS;
let iniciada = false;
let agotada = false;

export function reiniciarReloj(): void {
  tiempoRestanteMs = DURACION_PARTIDA_MS;
  iniciada = false;
  agotada = false;
}

export function iniciarReloj(): void {
  tiempoRestanteMs = DURACION_PARTIDA_MS;
  iniciada = true;
  agotada = false;
}

export function actualizarReloj(deltaMs: number): void {
  if (!iniciada || agotada) {
    return;
  }

  const delta = Math.min(Math.max(deltaMs, 0), DELTA_MAXIMO_MS);

  tiempoRestanteMs = Math.max(0, tiempoRestanteMs - delta);

  if (tiempoRestanteMs === 0) {
    agotada = true;
  }
}

export function getTiempoRestanteMs(): number {
  return tiempoRestanteMs;
}

export function getTiempoTranscurridoMs(): number {
  return DURACION_PARTIDA_MS - tiempoRestanteMs;
}

export function getTiempoAgotado(): boolean {
  return agotada;
}

export function isPartidaIniciada(): boolean {
  return iniciada;
}

export function formatearTiempo(tiempoMs: number): string {
  const totalSegundos = Math.max(0, Math.ceil(tiempoMs / 1000));
  const minutos = Math.floor(totalSegundos / 60);
  const segundos = totalSegundos % 60;

  return `${minutos.toString().padStart(2, "0")}:${segundos
    .toString()
    .padStart(2, "0")}`;
}
