import { Scene, Scenes } from "phaser";

import { applyInteractionEffectsData } from "../systems/interaction";
import { actualizarReloj, getTiempoAgotado } from "../systems/gameClock";
import { DatosEscenaCandado, LOCK_SCENE_KEY } from "../types/lock";

const COLOR_TEXTO = "#b8ffb8";
const COLOR_VERDE = "#33ff66";
const COLOR_AMBAR = "#ffb000";

const HEX_FONDO = 0x050805;
const HEX_PANEL = 0x0b1a0b;
const HEX_VERDE = 0x33ff66;

export class LockScene extends Scene {
  private datos!: DatosEscenaCandado;

  private domInput?: Phaser.GameObjects.DOMElement;
  private estado?: Phaser.GameObjects.Text;

  private abierto = false;
  private cerrando = false;

  constructor() {
    super(LOCK_SCENE_KEY);
  }

  init(data: DatosEscenaCandado) {
    this.datos = data;
    this.domInput = undefined;
    this.estado = undefined;
    this.abierto = false;
    this.cerrando = false;
  }

  create() {
    this.input.topOnly = true;

    const fondo = this.add
      .rectangle(400, 300, 800, 600, 0x000000, 0.82)
      .setInteractive();

    fondo.on("pointerdown", () => {
      this.cerrar();
    });

    const panel = this.add
      .rectangle(400, 300, 420, 310, HEX_FONDO)
      .setStrokeStyle(2, HEX_VERDE)
      .setInteractive();

    panel.on("pointerdown", () => {
      this.input.stopPropagation();
    });

    this.add.rectangle(400, 165, 420, 30, HEX_PANEL);

    this.crearTexto(400, 165, "CAJA METÁLICA", {
      fontSize: 16,
      color: COLOR_VERDE,
    }).setOrigin(0.5);

    this.dibujarCandado();

    this.crearTexto(400, 275, "CANDADO DE 4 DÍGITOS", {
      fontSize: 14,
      color: COLOR_TEXTO,
    }).setOrigin(0.5);

    this.domInput = this.crearInput(400, 322, 180, 42);

    const input = this.domInput.node as HTMLInputElement;

    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        this.probar();
      }

      if (event.key === "Escape") {
        event.preventDefault();
        this.cerrar();
      }
    });

    input.addEventListener("input", () => {
      input.value = input.value.replace(/\D/g, "").slice(0, 4);
    });

    this.crearBoton(400, 382, 150, 34, "ABRIR", () => {
      this.probar();
    }, 14);

    this.crearBoton(400, 428, 150, 26, "CANCELAR", () => {
      this.cerrar();
    }, 12);

    this.estado = this.crearTexto(400, 465, "", {
      fontSize: 14,
      color: COLOR_AMBAR,
    }).setOrigin(0.5);

    this.input.keyboard?.on("keydown-ESC", () => this.cerrar());

    this.events.once(Scenes.Events.SHUTDOWN, () => {
      this.destruirDom();
    });

    input.focus();
  }

  update() {
    if (this.cerrando) {
      return;
    }

    // La escena jugable está pausada, así que el reloj avanza desde acá.
    actualizarReloj();

    if (getTiempoAgotado()) {
      this.cerrar();
    }
  }

  private dibujarCandado(): void {
    const grafico = this.add.graphics();

    grafico.lineStyle(4, HEX_VERDE, 1);

    grafico.beginPath();
    grafico.arc(400, 215, 16, Math.PI, 0, false);
    grafico.strokePath();

    grafico.fillStyle(HEX_PANEL, 1);
    grafico.fillRect(374, 215, 52, 34);
    grafico.strokeRect(374, 215, 52, 34);

    grafico.fillStyle(HEX_VERDE, 1);
    grafico.fillCircle(400, 229, 4);
    grafico.fillRect(398, 229, 4, 9);
  }

  private probar(): void {
    if (this.abierto || this.cerrando) {
      return;
    }

    const input = this.domInput?.node as HTMLInputElement | undefined;

    if (!input) {
      return;
    }

    if (input.value.trim() !== this.datos.codigo) {
      input.value = "";
      input.focus();

      if (this.estado) {
        this.estado.setText("CÓDIGO INCORRECTO");
        this.estado.setColor(COLOR_AMBAR);
      }

      this.cameras.main.shake(120, 0.004);

      return;
    }

    this.abierto = true;
    input.disabled = true;

    if (this.estado) {
      this.estado.setText("CANDADO ABIERTO");
      this.estado.setColor(COLOR_VERDE);
    }

    applyInteractionEffectsData(this.datos.interactionId, this.datos.effects);

    // Cierre por tiempo real: el reloj de Phaser avanza por frames y en
    // equipos lentos estiraría la espera más de lo deseado.
    window.setTimeout(() => {
      if (!this.scene.isActive()) {
        return;
      }

      this.cerrar();
    }, 1100);
  }

  private crearInput(
    x: number,
    y: number,
    ancho: number,
    alto: number,
  ): Phaser.GameObjects.DOMElement {
    const input = document.createElement("input");

    input.type = "text";
    input.inputMode = "numeric";
    input.maxLength = 4;
    input.autocomplete = "off";
    input.spellcheck = false;
    input.setAttribute("autocapitalize", "off");
    input.setAttribute("autocorrect", "off");

    input.style.width = `${ancho}px`;
    input.style.height = `${alto}px`;
    input.style.boxSizing = "border-box";
    input.style.background = "#050805";
    input.style.color = "#33ff66";
    input.style.border = "2px solid #33ff66";
    input.style.fontFamily = "Courier, monospace";
    input.style.fontSize = "24px";
    input.style.letterSpacing = "10px";
    input.style.textAlign = "center";
    input.style.paddingLeft = "10px";
    input.style.outline = "none";
    input.style.caretColor = "#33ff66";

    return this.add
      .dom(x, y, input)
      .setOrigin(0.5)
      .setDepth(10000);
  }

  private crearTexto(
    x: number,
    y: number,
    texto: string,
    opciones: { fontSize: number; color: string },
  ): Phaser.GameObjects.Text {
    return this.add
      .text(x, y, texto, {
        fontFamily: "Courier",
        fontSize: `${opciones.fontSize}px`,
        color: opciones.color,
      })
      .setResolution(2);
  }

  private crearBoton(
    x: number,
    y: number,
    ancho: number,
    alto: number,
    etiqueta: string,
    alHacerClic: () => void,
    fontSize = 12,
  ): void {
    const fondo = this.add
      .rectangle(x, y, ancho, alto, HEX_PANEL)
      .setStrokeStyle(2, HEX_VERDE)
      .setInteractive({ useHandCursor: true });

    const texto = this.crearTexto(x, y, etiqueta, {
      fontSize,
      color: COLOR_VERDE,
    }).setOrigin(0.5);

    fondo.on("pointerover", () => {
      fondo.setFillStyle(0x123012);
    });

    fondo.on("pointerout", () => {
      fondo.setFillStyle(HEX_PANEL);
    });

    fondo.on("pointerdown", () => {
      this.input.stopPropagation();
      alHacerClic();
    });

    texto.setInteractive({ useHandCursor: true });

    texto.on("pointerdown", () => {
      this.input.stopPropagation();
      alHacerClic();
    });
  }

  private cerrar(): void {
    if (this.cerrando) {
      return;
    }

    this.cerrando = true;

    this.destruirDom();

    this.scene.resume(this.datos.returnScene);
    this.scene.stop();
  }

  private destruirDom(): void {
    this.domInput?.destroy();
    this.domInput = undefined;
  }
}
