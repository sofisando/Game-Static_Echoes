const DURACION_PARTIDA_MS = 5 * 60 * 1000;

/*
 * El reloj se basa en tiempo real de pared (`Date.now()`), no en la
 * acumulación de deltas de frame.
 *
 * El navegador deja de ejecutar `update()` cuando la pestaña queda en
 * segundo plano, así que un reloj por frames se detendría. Guardando el
 * instante de inicio, el tiempo transcurrido se calcula al consultarlo y
 * sigue avanzando aunque el juego esté pausado o fuera de pantalla.
 */
let iniciadaEnMs: number | null = null;
let agotada = false;

export function reiniciarReloj(): void {
  iniciadaEnMs = null;
  agotada = false;
}

export function iniciarReloj(): void {
  iniciadaEnMs = Date.now();
  agotada = false;
}

/**
 * Marca la partida como agotada si ya pasó la duración.
 * No acumula tiempo: solo consulta el reloj real.
 */
export function actualizarReloj(): void {
  if (iniciadaEnMs === null || agotada) {
    return;
  }

  if (getTiempoRestanteMs() === 0) {
    agotada = true;
  }
}

export function getTiempoRestanteMs(): number {
  if (iniciadaEnMs === null) {
    return DURACION_PARTIDA_MS;
  }

  return Math.max(0, DURACION_PARTIDA_MS - (Date.now() - iniciadaEnMs));
}

export function getTiempoTranscurridoMs(): number {
  if (iniciadaEnMs === null) {
    return 0;
  }

  return Math.min(
    DURACION_PARTIDA_MS,
    Math.max(0, Date.now() - iniciadaEnMs),
  );
}

export function getTiempoAgotado(): boolean {
  return agotada;
}

export function isPartidaIniciada(): boolean {
  return iniciadaEnMs !== null;
}

export function formatearTiempo(tiempoMs: number): string {
  const totalSegundos = Math.max(0, Math.ceil(tiempoMs / 1000));
  const minutos = Math.floor(totalSegundos / 60);
  const segundos = totalSegundos % 60;

  return `${minutos.toString().padStart(2, "0")}:${segundos
    .toString()
    .padStart(2, "0")}`;
}
