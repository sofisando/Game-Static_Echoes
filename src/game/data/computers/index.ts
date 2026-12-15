import { ComputadoraConfig } from "../../types/computer";
import { computadoraLaboratorio } from "./laboratorio";

const COMPUTADORAS: Record<string, ComputadoraConfig> = {
  laboratorio: computadoraLaboratorio,
};

export function getComputadoraConfig(
  id: string,
): ComputadoraConfig | undefined {
  return COMPUTADORAS[id];
}
