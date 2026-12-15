export interface ZonaTransicion {
  goTo: string;
  spawn: string;
  prompt?: string;

  /**
   * Flags que deben estar todas presentes para que la transición esté
   * disponible. Si falta alguna, no se muestra el prompt ni se activa.
   */
  requirementsFlags?: string[];
}

export type ObjetoTransicion = Phaser.GameObjects.Rectangle & {
  transicion: ZonaTransicion;
};