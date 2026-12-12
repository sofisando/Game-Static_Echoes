import { Display, Geom, Scene, Scenes, Textures } from "phaser";

import { getRutaImagenInspeccion } from "../data/inspections";
import { actualizarReloj, getTiempoAgotado } from "../systems/gameClock";
import {
  DatosEscenaInspeccion,
  INSPECTION_SCENE_KEY,
} from "../types/inspection";

const ALPHA_FONDO = 0.78;

const DURACION_FUNDIDO_FONDO = 180;
const DURACION_FUNDIDO_IMAGEN = 220;
const RETARDO_FUNDIDO_IMAGEN = 160;

const DURACION_CIERRE = 160;
const RETARDO_CIERRE_FONDO = 60;

const MARGEN_RELATIVO = 0.05;
const MARGEN_MINIMO = 16;

export class InspectionScene extends Scene {
  private datos!: DatosEscenaInspeccion;

  private fondo!: Phaser.GameObjects.Rectangle;
  private imagen?: Phaser.GameObjects.Image;
  private pista?: Phaser.GameObjects.Text;

  private cerrando = false;

  constructor() {
    super(INSPECTION_SCENE_KEY);
  }

  init(data: DatosEscenaInspeccion) {
    this.datos = data;
    this.cerrando = false;
    this.imagen = undefined;
    this.pista = undefined;
  }

  preload() {
    const clave = this.datos.imageKey;

    if (this.textures.exists(clave)) {
      return;
    }

    const ruta = getRutaImagenInspeccion(clave);

    if (!ruta) {
      console.warn(
        `No hay una imagen de inspección registrada con la clave "${clave}"`,
      );

      return;
    }

    this.load.image(clave, ruta);
  }

  create() {
    const cam = this.cameras.main;
    const clave = this.datos.imageKey;

    this.input.topOnly = true;

    this.fondo = this.add
      .rectangle(0, 0, cam.width, cam.height, 0x000000, 1)
      .setOrigin(0)
      .setAlpha(0)
      .setInteractive();

    this.fondo.on("pointerdown", () => {
      this.input.stopPropagation();
      this.cerrar();
    });

    if (!this.textures.exists(clave)) {
      console.warn(`No se pudo cargar la imagen de inspección "${clave}"`);
      this.finalizar();
      return;
    }

    // Las imágenes de documentos son de alta resolución: el filtro lineal
    // evita que se vean pixeladas al reducirlas para que entren en pantalla.
    this.textures.get(clave).setFilter(Textures.FilterMode.LINEAR);

    this.imagen = this.add
      .image(cam.centerX, cam.centerY, clave)
      .setAlpha(0)
      .setInteractive();

    this.imagen.on("pointerdown", () => {
      // El documento tiene prioridad sobre el fondo: tocarlo no cierra.
      this.input.stopPropagation();
    });

    this.pista = this.add
      .text(0, 0, "ESC o tocá fuera del documento para cerrar", {
        fontFamily: "Courier",
        fontSize: "12px",
        color: "#c8c8d8",
        backgroundColor: "#000000aa",
        padding: {
          x: 6,
          y: 3,
        },
      })
      .setOrigin(0.5, 1)
      .setAlpha(0);

    this.ajustarLayout();

    this.input.keyboard?.on("keydown-ESC", this.cerrar, this);

    this.scale.on("resize", this.ajustarLayout, this);

    this.events.once(Scenes.Events.SHUTDOWN, () => {
      this.scale.off("resize", this.ajustarLayout, this);

      // El juego vuelve a su modo pixel art al cerrar la inspección.
      Display.Canvas.CanvasInterpolation.setCrisp(this.game.canvas);
    });

    // Las imágenes de documentos son de alta resolución, pero el canvas del
    // juego es de 800x600 y se amplía a la ventana. Mientras la inspección
    // está abierta usamos interpolación suave para que el texto no se vea
    // con bordes de bloque. Al cerrar se restaura el modo pixel art.
    Display.Canvas.CanvasInterpolation.setBicubic(this.game.canvas);

    // Primero se oscurece el escenario y después aparece el documento.
    this.tweens.add({
      targets: this.fondo,
      alpha: ALPHA_FONDO,
      duration: DURACION_FUNDIDO_FONDO,
      ease: "Sine.easeOut",
    });

    this.tweens.add({
      targets: this.imagen,
      alpha: 1,
      delay: RETARDO_FUNDIDO_IMAGEN,
      duration: DURACION_FUNDIDO_IMAGEN,
      ease: "Sine.easeOut",
    });

    this.tweens.add({
      targets: this.pista,
      alpha: 1,
      delay: RETARDO_FUNDIDO_IMAGEN,
      duration: DURACION_FUNDIDO_IMAGEN,
      ease: "Sine.easeOut",
    });
  }

  update(_time: number, delta: number) {
    if (this.cerrando) {
      return;
    }

    // La escena jugable está pausada, así que el reloj debe avanzar desde acá
    // para que el tiempo siga corriendo durante la inspección.
    actualizarReloj(delta);

    if (getTiempoAgotado()) {
      this.cerrar();
    }
  }

  /**
   * Mantiene el fondo, el documento y la pista dentro del área visible,
   * respetando la proporción original de la imagen.
   */
  private ajustarLayout(): void {
    const cam = this.cameras.main;
    const ancho = cam.width;
    const alto = cam.height;

    this.fondo.setSize(ancho, alto);
    this.fondo.setPosition(0, 0);

    const hitArea = this.fondo.input?.hitArea as Geom.Rectangle | undefined;

    hitArea?.setSize(ancho, alto);

    if (this.pista) {
      this.pista.setPosition(ancho / 2, alto - 6);
    }

    if (!this.imagen) {
      return;
    }

    const margen = Math.max(
      MARGEN_MINIMO,
      Math.min(ancho, alto) * MARGEN_RELATIVO,
    );

    const anchoMaximo = Math.max(1, ancho - margen * 2);
    const altoMaximo = Math.max(1, alto - margen * 2);

    const frame = this.imagen.frame;

    const escala = Math.min(
      anchoMaximo / frame.width,
      altoMaximo / frame.height,
    );

    this.imagen.setPosition(ancho / 2, alto / 2);
    this.imagen.setScale(escala);
  }

  private cerrar(): void {
    if (this.cerrando) {
      return;
    }

    this.cerrando = true;

    this.fondo.disableInteractive();
    this.imagen?.disableInteractive();

    if (this.imagen) {
      this.tweens.add({
        targets: this.imagen,
        alpha: 0,
        duration: DURACION_CIERRE,
        ease: "Sine.easeIn",
      });
    }

    if (this.pista) {
      this.tweens.add({
        targets: this.pista,
        alpha: 0,
        duration: DURACION_CIERRE,
        ease: "Sine.easeIn",
      });
    }

    this.tweens.add({
      targets: this.fondo,
      alpha: 0,
      delay: this.imagen ? RETARDO_CIERRE_FONDO : 0,
      duration: DURACION_CIERRE,
      ease: "Sine.easeIn",
      onComplete: () => this.finalizar(),
    });
  }

  private finalizar(): void {
    this.scene.resume(this.datos.returnScene);
    this.scene.stop();
  }
}
