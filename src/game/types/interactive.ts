export type TipoInteractivo =
  | "inspeccionar"
  | "recoger"
  | "usar"
  | "activar";

export interface RequisitosInteraccion {
  items?: string[];
  clues?: string[];
  flags?: string[];
  absentFlags?: string[];
}

export interface EfectosInteraccion {
  items?: string[];
  clues?: string[];
  flags?: string[];
  toggleFlags?: string[];
}

export interface DatosInteractivo {
  interactionId: string;

  tipo: TipoInteractivo;

  prompt?: string;
  promptActive?: string;

  dialogo?: string[];
  dialogoActive?: string[];
  dialogoLocked?: string[];
  dialogoFlag?: string;

  inspectionImage?: string;

  computerId?: string;

  lockCode?: string;

  requirements?: RequisitosInteraccion;

  effects?: EfectosInteraccion;

  once?: boolean;
}

export type ObjetoInteractivo =
  Phaser.GameObjects.Rectangle & {
    interactivo: DatosInteractivo;
  };