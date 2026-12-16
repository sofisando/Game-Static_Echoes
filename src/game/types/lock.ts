import { EfectosInteraccion } from "./interactive";

export const LOCK_SCENE_KEY = "LockScene";

export interface DatosEscenaCandado {
  codigo: string;
  interactionId: string;
  effects?: EfectosInteraccion;
  returnScene: string;
}
