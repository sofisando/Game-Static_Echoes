import { ComandoTerminal, ComputadoraConfig } from "../types/computer";

/**
 * Normaliza lo escrito por el jugador para compararlo con el vocabulario
 * fijo de la terminal simulada. No se ejecuta ningún proceso real.
 */
export function normalizarComando(texto: string): string {
  return texto.trim().replace(/\s+/g, " ").toLowerCase();
}

export function buscarComando(
  config: ComputadoraConfig,
  texto: string,
): ComandoTerminal | undefined {
  const normalizado = normalizarComando(texto);

  return config.comandos.find(
    (comando) => normalizarComando(comando.comando) === normalizado,
  );
}
