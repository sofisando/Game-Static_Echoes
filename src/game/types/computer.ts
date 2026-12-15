export const COMPUTER_SCENE_KEY = "ComputerScene";

export interface DatosEscenaComputadora {
  computerId: string;
  returnScene: string;
}

export interface ArchivoComputadora {
  id: string;
  nombre: string;
  contenido: string;
  imagen?: string;
  comandos?: string[];
  effectsFlags?: string[];
}

export interface CarpetaComputadora {
  id: string;
  nombre: string;
  archivos: ArchivoComputadora[];
}

export interface ComandoTerminal {
  comando: string;
  salida: string[];
  requiereFlags?: string[];
  effectsFlags?: string[];
}

export interface ComputadoraConfig {
  id: string;
  usuario: string;
  password: string;
  carpetas: CarpetaComputadora[];
  archivoPendrive?: ArchivoComputadora;
  comandos: ComandoTerminal[];
}
