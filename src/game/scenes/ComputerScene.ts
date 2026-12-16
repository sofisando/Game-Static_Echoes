import { Scene, Scenes, Textures } from "phaser";

import { getComputadoraConfig } from "../data/computers";
import { addFlag, hasFlag } from "../data/bucleState";
import { actualizarReloj, getTiempoAgotado } from "../systems/gameClock";
import { buscarComando, normalizarComando } from "../systems/terminal";
import {
  COMPUTER_SCENE_KEY,
  ArchivoComputadora,
  CarpetaComputadora,
  ComputadoraConfig,
  DatosEscenaComputadora,
} from "../types/computer";

const COLOR_TEXTO = "#b8ffb8";
const COLOR_VERDE = "#33ff66";
const COLOR_AMBAR = "#ffb000";

const HEX_FONDO = 0x050805;
const HEX_PANTALLA = 0x071007;
const HEX_BEZEL = 0xc8b89a;
const HEX_VERDE = 0x33ff66;

const PANTALLA_X = 80;
const PANTALLA_Y = 70;
const PANTALLA_ANCHO = 640;
const PANTALLA_ALTO = 460;

type EstadoComputadora =
  | "login"
  | "escritorio"
  | "carpeta"
  | "archivo"
  | "notas"
  | "terminal";

export class ComputerScene extends Scene {
  private datos!: DatosEscenaComputadora;
  private config!: ComputadoraConfig;

  private estado: EstadoComputadora = "login";
  private cerrando = false;

  private capaContenido!: Phaser.GameObjects.Container;

  private domLogin?: Phaser.GameObjects.DOMElement;
  private domTerminal?: Phaser.GameObjects.DOMElement;
  private domTerminalSalida?: Phaser.GameObjects.DOMElement;
  private domNotas?: Phaser.GameObjects.DOMElement;
  private domArchivo?: Phaser.GameObjects.DOMElement;
  private domImagen?: Phaser.GameObjects.DOMElement;

  private errorLogin?: Phaser.GameObjects.Text;
  private textoAviso?: Phaser.GameObjects.Text;

  private preTerminal?: HTMLPreElement;
  private textareaArchivo?: HTMLTextAreaElement;

  private estiloImagenOriginal = "";

  private comandoPendiente: string | null = null;
  private directorioActual = "/";
  private lineasTerminal: string[] = [];

  constructor() {
    super(COMPUTER_SCENE_KEY);
  }

  init(data: DatosEscenaComputadora) {
    this.datos = data;
    this.estado = "login";
    this.cerrando = false;
    this.comandoPendiente = null;
    this.directorioActual = "/";
    this.lineasTerminal = [
      "STATIC-OS 1.0",
      "Terminal del reactor.",
      "Escribí un comando o cargalo desde las notas.",
      "",
    ];

    this.domLogin = undefined;
    this.domTerminal = undefined;
    this.domTerminalSalida = undefined;
    this.domNotas = undefined;
    this.domArchivo = undefined;
    this.domImagen = undefined;
    this.errorLogin = undefined;
    this.textoAviso = undefined;
    this.preTerminal = undefined;
    this.textareaArchivo = undefined;

    const config = getComputadoraConfig(data.computerId);

    if (!config) {
      console.warn(
        `No hay una computadora configurada con el id "${data.computerId}"`,
      );

      this.config = {
        id: data.computerId,
        usuario: "admin",
        password: "",
        carpetas: [],
        comandos: [],
      };

      return;
    }

    this.config = config;
  }

  create() {
    this.input.topOnly = true;

    // Mientras la computadora está abierta se suaviza el escalado del canvas.
    // El resto del juego mantiene su estética pixel art.
    this.estiloImagenOriginal = this.game.canvas.style.imageRendering;
    this.game.canvas.style.imageRendering = "auto";

    this.capaContenido = this.add.container(0, 0).setDepth(10);

    this.crearMonitor();

    this.input.keyboard?.on("keydown-ESC", () => this.cerrar());

    this.events.once(Scenes.Events.SHUTDOWN, () => {
      this.destruirDom();
      this.game.canvas.style.imageRendering = this.estiloImagenOriginal;
    });

    // DEBUG temporal: en desarrollo, P activa el pendrive para probar
    // el icono USB y las notas sin completar la confrontación.
    if (import.meta.env.DEV) {
      this.input.keyboard?.on("keydown-P", () => {
        addFlag("pendrive_topo");

        if (this.estado === "escritorio") {
          this.mostrarEscritorio();
        }
      });
    }

    if (hasFlag("computadora_desbloqueada")) {
      this.mostrarEscritorio();
    } else {
      this.mostrarLogin();
    }
  }

  update() {
    if (this.cerrando) {
      return;
    }

    // La escena jugable está pausada, así que el reloj debe avanzar desde acá.
    actualizarReloj();

    if (getTiempoAgotado()) {
      this.cerrar(true);
    }
  }

  // ======================================================
  // MONITOR
  // ======================================================

  private crearMonitor(): void {
    const fondo = this.add
      .rectangle(400, 300, 800, 600, 0x000000, 0.9)
      .setInteractive();

    fondo.on("pointerdown", () => {
      this.cerrar();
    });

    const monitor = this.add
      .rectangle(400, 300, 720, 540, HEX_BEZEL)
      .setStrokeStyle(4, 0x5a5040)
      .setInteractive();

    monitor.on("pointerdown", () => {
      this.input.stopPropagation();
    });

    this.add.rectangle(400, 300, 684, 504, 0x1a1a1a);
    this.add
      .rectangle(400, 300, PANTALLA_ANCHO, PANTALLA_ALTO, HEX_PANTALLA)
      .setStrokeStyle(2, 0x0b1a0b);

    // Barra superior de la pantalla.
    this.add.rectangle(400, 82, PANTALLA_ANCHO, 24, 0x0b1a0b);

    this.suavizarTexto(
      this.add
        .text(PANTALLA_X + 10, 74, "STATIC-OS 1.0", {
          fontFamily: "Courier",
          fontSize: "14px",
          fontStyle: "bold",
          color: COLOR_VERDE,
        })
        .setResolution(2),
    );

    this.suavizarTexto(
      this.add
        .text(
          PANTALLA_X + PANTALLA_ANCHO - 10,
          74,
          `usuario: ${this.config.usuario}`,
          {
            fontFamily: "Courier",
            fontSize: "14px",
            color: COLOR_TEXTO,
          },
        )
        .setOrigin(1, 0)
        .setResolution(2),
    );

    // Líneas de scanline dibujadas con código, sin textura externa.
    const scanlines = this.add.graphics();
    scanlines.lineStyle(1, 0x000000, 0.18);

    for (let y = 96; y < PANTALLA_Y + PANTALLA_ALTO; y += 4) {
      scanlines.lineBetween(
        PANTALLA_X,
        y,
        PANTALLA_X + PANTALLA_ANCHO,
        y,
      );
    }

    this.add.circle(690, 560, 5, HEX_VERDE);
    this.suavizarTexto(
      this.add
        .text(680, 552, "POWER", {
          fontFamily: "Courier",
          fontSize: "10px",
          color: "#5a5040",
        })
        .setOrigin(1, 0)
        .setResolution(2),
    );
  }

  // ======================================================
  // LOGIN
  // ======================================================

  private mostrarLogin(): void {
    this.estado = "login";
    this.limpiarContenido();

    this.crearTexto(400, 158, "SISTEMA BLOQUEADO", {
      fontSize: 28,
      color: COLOR_VERDE,
    }).setOrigin(0.5);

    this.crearTexto(400, 200, "Ingrese la contraseña del técnico.", {
      fontSize: 15,
      color: COLOR_TEXTO,
    }).setOrigin(0.5);

    this.domLogin = this.crearInput(240, 266, 320, 38, "password");

    const input = this.domLogin.node as HTMLInputElement;

    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        this.validarPassword();
      }

      if (event.key === "Escape") {
        event.preventDefault();
        this.cerrar();
      }
    });

    this.crearBoton(400, 330, 160, 34, "INGRESAR", () => {
      this.validarPassword();
    }, 14);

    this.errorLogin = this.crearTexto(400, 382, "", {
      fontSize: 14,
      color: COLOR_AMBAR,
    }).setOrigin(0.5);

    input.focus();
  }

  private validarPassword(): void {
    const input = this.domLogin?.node as HTMLInputElement | undefined;

    if (!input) {
      return;
    }

    if (input.value === this.config.password) {
      addFlag("computadora_desbloqueada");
      this.mostrarEscritorio();
      return;
    }

    input.value = "";

    if (this.errorLogin) {
      this.errorLogin.setText("CONTRASEÑA INCORRECTA");
      this.suavizarTexto(this.errorLogin);
    }

    input.focus();
  }

  // ======================================================
  // ESCRITORIO
  // ======================================================

  private mostrarEscritorio(): void {
    this.estado = "escritorio";
    this.limpiarContenido();

    this.crearTexto(90, 108, `Bienvenido, ${this.config.usuario}.`, {
      fontSize: 15,
      color: COLOR_TEXTO,
    });

    const iconos: Array<{
      id: string;
      etiqueta: string;
      x: number;
      y: number;
    }> = [
      { id: "confidencial", etiqueta: "CONFIDENCIAL", x: 150, y: 180 },
      { id: "reactor", etiqueta: "REACTOR", x: 290, y: 180 },
      { id: "personal", etiqueta: "PERSONAL", x: 150, y: 280 },
    ];

    for (const icono of iconos) {
      this.crearIcono(icono.x, icono.y, icono.etiqueta, "carpeta", () => {
        this.mostrarCarpeta(icono.id);
      });
    }

    this.crearIcono(290, 280, "TERMINAL", "terminal", () => {
      this.mostrarTerminal();
    });

    if (hasFlag("pendrive_topo")) {
      this.crearIcono(150, 380, "USB", "usb", () => {
        this.mostrarNotas();
      });
    }

    this.crearTexto(90, 490, "SESIÓN ABIERTA", {
      fontSize: 12,
      color: "#5f8f5f",
    });

    this.crearBoton(650, 500, 96, 28, "CERRAR", () => {
      this.cerrar();
    }, 12);
  }

  // ======================================================
  // CARPETAS
  // ======================================================

  private mostrarCarpeta(id: string): void {
    const carpeta = this.config.carpetas.find((item) => item.id === id);

    if (!carpeta) {
      return;
    }

    this.estado = "carpeta";
    this.limpiarContenido();

    const panel = this.add
      .rectangle(400, 320, 540, 340, HEX_PANTALLA)
      .setStrokeStyle(2, HEX_VERDE);

    const barra = this.add.rectangle(400, 165, 540, 30, 0x0b1a0b);

    this.capaContenido.add([panel, barra]);

    this.crearTexto(400, 165, carpeta.nombre, {
      fontSize: 17,
      color: COLOR_VERDE,
    }).setOrigin(0.5);

    this.crearBoton(650, 165, 26, 26, "X", () => {
      this.mostrarEscritorio();
    }, 12);

    const separador = this.add.graphics();
    separador.lineStyle(1, 0x1a5c2a, 1);
    separador.lineBetween(310, 190, 310, 480);
    this.capaContenido.add(separador);

    this.crearTexto(140, 195, "ARCHIVOS", {
      fontSize: 12,
      color: "#5f8f5f",
    });

    carpeta.archivos.forEach((archivo, indice) => {
      const texto = this.crearTexto(
        140,
        220 + indice * 26,
        archivo.nombre,
        {
          fontSize: 14,
          color: COLOR_TEXTO,
        },
      );

      texto.setInteractive({ useHandCursor: true });

      texto.on("pointerdown", () => {
        this.input.stopPropagation();

        if (archivo.imagen) {
          this.mostrarArchivo(carpeta, archivo);
          return;
        }

        this.aplicarFlagsArchivo(archivo);
        this.actualizarArchivo(archivo.contenido);
      });
    });

    this.domArchivo = this.crearTextarea(
      330,
      195,
      300,
      278,
      "Seleccioná un archivo.",
    );

    this.textareaArchivo = this.domArchivo.node as HTMLTextAreaElement;

    this.crearBoton(170, 505, 88, 24, "VOLVER", () => {
      this.mostrarEscritorio();
    }, 13);
  }

  private actualizarArchivo(contenido: string): void {
    if (!this.textareaArchivo) {
      return;
    }

    this.textareaArchivo.value = contenido;
    this.textareaArchivo.scrollTop = 0;
  }

  private aplicarFlagsArchivo(archivo: ArchivoComputadora): void {
    for (const flag of archivo.effectsFlags ?? []) {
      addFlag(flag);
    }
  }

  // ======================================================
  // ARCHIVOS CON IMAGEN
  // ======================================================

  private mostrarArchivo(
    carpeta: CarpetaComputadora,
    archivo: ArchivoComputadora,
  ): void {
    if (!archivo.imagen) {
      return;
    }

    this.aplicarFlagsArchivo(archivo);

    this.estado = "archivo";
    this.limpiarContenido();

    const panel = this.add
      .rectangle(400, 315, 620, 420, HEX_FONDO)
      .setStrokeStyle(2, HEX_VERDE);

    const barra = this.add.rectangle(400, 120, 620, 30, 0x0b1a0b);

    this.capaContenido.add([panel, barra]);

    this.crearTexto(400, 120, archivo.nombre, {
      fontSize: 16,
      color: COLOR_VERDE,
    }).setOrigin(0.5);

    this.crearBoton(690, 120, 26, 26, "X", () => {
      this.mostrarCarpeta(carpeta.id);
    }, 12);

    const tieneTexto = archivo.contenido.trim().length > 0;

    this.domImagen = this.crearImagen(
      tieneTexto ? 110 : 130,
      145,
      tieneTexto ? 250 : 540,
      350,
      archivo.imagen,
    );

    if (tieneTexto) {
      this.domArchivo = this.crearTextarea(
        375,
        145,
        315,
        350,
        archivo.contenido,
      );

      this.textareaArchivo = this.domArchivo.node as HTMLTextAreaElement;
    }

    this.crearBoton(160, 505, 88, 22, "VOLVER", () => {
      this.mostrarCarpeta(carpeta.id);
    }, 13);
  }

  // ======================================================
  // NOTAS DEL PENDRIve
  // ======================================================

  private mostrarNotas(): void {
    const archivo = this.config.archivoPendrive;

    if (!archivo) {
      return;
    }

    this.estado = "notas";
    this.limpiarContenido();

    const panel = this.add
      .rectangle(400, 320, 560, 380, HEX_PANTALLA)
      .setStrokeStyle(2, HEX_VERDE);

    const barra = this.add.rectangle(400, 145, 560, 28, 0x0b1a0b);

    this.capaContenido.add([panel, barra]);

    this.crearTexto(400, 145, archivo.nombre, {
      fontSize: 16,
      color: COLOR_VERDE,
    }).setOrigin(0.5);

    this.crearBoton(650, 145, 26, 26, "X", () => {
      this.mostrarEscritorio();
    }, 12);

    this.domNotas = this.crearTextarea(
      150,
      170,
      500,
      165,
      archivo.contenido,
    );

    this.crearTexto(
      150,
      343,
      "Texto seleccionable. Copiá y pegá en la terminal.",
      {
        fontSize: 13,
        color: "#8fbf8f",
      },
    );

    const comandos = archivo.comandos ?? [];

    comandos.forEach((comando, indice) => {
      const y = 368 + indice * 24;

      this.crearTexto(150, y, comando, {
        fontSize: 13,
        color: COLOR_TEXTO,
      });

      this.crearBoton(622, y, 64, 18, "CARGAR", () => {
        this.cargarComando(comando);
      }, 11);
    });

    this.textoAviso = this.crearTexto(400, 460, "", {
      fontSize: 13,
      color: COLOR_AMBAR,
    }).setOrigin(0.5);

    this.crearBoton(160, 490, 88, 22, "VOLVER", () => {
      this.mostrarEscritorio();
    }, 13);
  }

  private cargarComando(comando: string): void {
    this.comandoPendiente = comando;

    if (this.textoAviso) {
      this.textoAviso.setText(
        "Comando cargado. Abrí la terminal para ejecutarlo.",
      );

      this.suavizarTexto(this.textoAviso);
    }
  }

  // ======================================================
  // TERMINAL
  // ======================================================

  private mostrarTerminal(): void {
    this.estado = "terminal";
    this.limpiarContenido();

    const panel = this.add
      .rectangle(400, 320, 560, 380, HEX_FONDO)
      .setStrokeStyle(2, HEX_VERDE);

    const barra = this.add.rectangle(400, 145, 560, 28, 0x0b1a0b);

    this.capaContenido.add([panel, barra]);

    this.crearTexto(400, 145, "TERMINAL / REACTOR", {
      fontSize: 16,
      color: COLOR_VERDE,
    }).setOrigin(0.5);

    this.crearBoton(650, 145, 26, 26, "X", () => {
      this.mostrarEscritorio();
    }, 12);

    this.domTerminalSalida = this.crearSalidaTerminal(130, 175, 530, 240);
    this.preTerminal = this.domTerminalSalida.node as HTMLPreElement;
    this.actualizarSalidaTerminal();

    this.domTerminal = this.crearInput(130, 436, 480, 34, "text");

    const input = this.domTerminal.node as HTMLInputElement;

    input.placeholder = "escribí un comando...";
    input.setAttribute("enterkeyhint", "send");

    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        this.enviarComando();
      }

      if (event.key === "Escape") {
        event.preventDefault();
        this.mostrarEscritorio();
      }
    });

    this.crearBoton(644, 436, 64, 34, "ENTER", () => {
      this.enviarComando();
    }, 12);

    this.crearBoton(160, 490, 88, 22, "VOLVER", () => {
      this.mostrarEscritorio();
    }, 13);

    if (this.comandoPendiente) {
      input.value = this.comandoPendiente;
      this.comandoPendiente = null;
    }

    input.focus();
  }

  private enviarComando(): void {
    const input = this.domTerminal?.node as HTMLInputElement | undefined;

    if (!input) {
      return;
    }

    const comando = input.value;

    input.value = "";

    if (comando.trim().length > 0) {
      this.ejecutarComando(comando);
    }

    input.focus();
  }

  private ejecutarComando(texto: string): void {
    const limpio = normalizarComando(texto);

    if (!limpio) {
      return;
    }

    this.lineasTerminal.push(
      `${this.config.usuario}@reactor:${this.directorioActual}$ ${texto.trim()}`,
    );

    const comando = buscarComando(this.config, texto);

    if (!comando) {
      this.lineasTerminal.push("comando no válido", "");
    } else if (
      comando.requiereFlags &&
      !comando.requiereFlags.every((flag) => hasFlag(flag))
    ) {
      this.lineasTerminal.push("Permiso denegado.", "");
    } else {
      const yaEstabilizado = hasFlag("reactor_estabilizado");

      comando.effectsFlags?.forEach((flag) => addFlag(flag));

      const nombre = normalizarComando(comando.comando);
      let salida = [...comando.salida];

      if (nombre === "ls") {
        salida = [this.listarDirectorio()];
      }

      if (nombre === "cat estado.log") {
        salida = this.estadoReactor();
      }

      if (nombre === "./estabilizar.sh" && yaEstabilizado) {
        salida = ["El reactor ya está estable."];
      }

      if (nombre === "./monitorear.sh") {
        salida = hasFlag("reactor_estabilizado")
          ? ["Reactor estable. Presión nominal."]
          : ["Reactor inestable. Ejecutá ./estabilizar.sh."];
      }

      if (nombre === "cd reactor") {
        this.directorioActual = "/reactor";
      }

      if (nombre === "cd ..") {
        this.directorioActual = "/";
      }

      this.lineasTerminal.push(...salida, "");
    }

    this.lineasTerminal = this.lineasTerminal.slice(-200);

    this.actualizarSalidaTerminal();
  }

  private actualizarSalidaTerminal(): void {
    if (!this.preTerminal) {
      return;
    }

    this.preTerminal.textContent = this.lineasTerminal.join("\n");
    this.preTerminal.scrollTop = this.preTerminal.scrollHeight;
  }

  private listarDirectorio(): string {
    return this.directorioActual === "/reactor"
      ? "estabilizar.sh  monitorear.sh  estado.log"
      : "confidencial/  reactor/  personal/";
  }

  private estadoReactor(): string[] {
    if (hasFlag("reactor_estabilizado")) {
      return [
        "[REACTOR] Presión: NOMINAL",
        "[REACTOR] Temperatura: NORMAL",
        "[REACTOR] Estado: ESTABLE",
      ];
    }

    return [
      "[REACTOR] Presión: CRÍTICA",
      "[REACTOR] Temperatura: ALTA",
      "[REACTOR] Estado: INESTABLE",
    ];
  }

  // ======================================================
  // ELEMENTOS DE UI
  // ======================================================

  private suavizarTexto(
    texto: Phaser.GameObjects.Text,
  ): Phaser.GameObjects.Text {
    texto.texture.setFilter(Textures.FilterMode.LINEAR);

    return texto;
  }

  private crearTexto(
    x: number,
    y: number,
    texto: string,
    opciones: {
      fontSize?: number;
      color?: string;
      wordWrap?: number;
      lineSpacing?: number;
    } = {},
  ): Phaser.GameObjects.Text {
    const estilo: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: "Courier",
      fontSize: `${opciones.fontSize ?? 14}px`,
      color: opciones.color ?? COLOR_TEXTO,
      lineSpacing: opciones.lineSpacing ?? 2,
    };

    if (opciones.wordWrap) {
      estilo.wordWrap = { width: opciones.wordWrap };
    }

    const objeto = this.suavizarTexto(
      this.add.text(x, y, texto, estilo).setResolution(2),
    );

    this.capaContenido.add(objeto);

    return objeto;
  }

  private crearBoton(
    x: number,
    y: number,
    ancho: number,
    alto: number,
    etiqueta: string,
    alHacerClic: () => void,
    fontSize = 12,
  ): Phaser.GameObjects.Rectangle {
    const fondo = this.add
      .rectangle(x, y, ancho, alto, 0x0b1a0b)
      .setStrokeStyle(2, HEX_VERDE)
      .setInteractive({ useHandCursor: true });

    const texto = this.suavizarTexto(
      this.add
        .text(x, y, etiqueta, {
          fontFamily: "Courier",
          fontSize: `${fontSize}px`,
          color: COLOR_VERDE,
        })
        .setOrigin(0.5)
        .setResolution(2),
    );

    fondo.on("pointerover", () => {
      fondo.setFillStyle(0x123012);
    });

    fondo.on("pointerout", () => {
      fondo.setFillStyle(0x0b1a0b);
    });

    fondo.on("pointerdown", () => {
      this.input.stopPropagation();
      alHacerClic();
    });

    this.capaContenido.add([fondo, texto]);

    return fondo;
  }

  private crearIcono(
    x: number,
    y: number,
    etiqueta: string,
    tipo: "carpeta" | "terminal" | "usb",
    alHacerClic: () => void,
  ): void {
    const grafico = this.add.graphics();

    grafico.setPosition(x, y);

    if (tipo === "carpeta") {
      grafico.fillStyle(0x1a5c2a, 1);
      grafico.fillRect(-24, -14, 22, 8);

      grafico.fillStyle(0x0b1a0b, 1);
      grafico.fillRect(-24, -8, 48, 30);

      grafico.lineStyle(2, HEX_VERDE, 1);
      grafico.strokeRect(-24, -14, 22, 6);
      grafico.strokeRect(-24, -8, 48, 30);
      grafico.lineBetween(-24, 0, 24, 0);
    }

    if (tipo === "terminal") {
      grafico.fillStyle(0x0b1a0b, 1);
      grafico.fillRect(-24, -18, 48, 36);

      grafico.lineStyle(2, HEX_VERDE, 1);
      grafico.strokeRect(-24, -18, 48, 36);

      grafico.fillStyle(HEX_PANTALLA, 1);
      grafico.fillRect(-18, -12, 36, 24);

      grafico.lineStyle(1, HEX_VERDE, 1);
      grafico.lineBetween(-14, -4, -6, -4);
      grafico.lineBetween(-14, 2, 6, 2);
    }

    if (tipo === "usb") {
      grafico.fillStyle(0x1a5c2a, 1);
      grafico.fillRect(-8, -10, 16, 24);

      grafico.fillStyle(0x8a7d66, 1);
      grafico.fillRect(-5, -18, 10, 8);

      grafico.lineStyle(2, HEX_VERDE, 1);
      grafico.strokeRect(-8, -10, 16, 24);
      grafico.strokeRect(-5, -18, 10, 8);

      grafico.lineBetween(-4, 0, 4, 0);
      grafico.lineBetween(-4, 6, 4, 6);
    }

    const hit = this.add
      .rectangle(x, y, 64, 64, 0x000000, 0)
      .setInteractive({ useHandCursor: true });

    hit.on("pointerdown", () => {
      this.input.stopPropagation();
      alHacerClic();
    });

    this.crearTexto(x, y + 42, etiqueta, {
      fontSize: 13,
      color: COLOR_TEXTO,
    }).setOrigin(0.5);

    this.capaContenido.add([grafico, hit]);
  }

  private crearSalidaTerminal(
    x: number,
    y: number,
    ancho: number,
    alto: number,
  ): Phaser.GameObjects.DOMElement {
    const salida = document.createElement("pre");

    salida.className = "computer-scroll";

    salida.style.width = `${ancho}px`;
    salida.style.height = `${alto}px`;
    salida.style.boxSizing = "border-box";
    salida.style.margin = "0";
    salida.style.padding = "4px 8px";
    salida.style.background = "transparent";
    salida.style.color = COLOR_TEXTO;
    salida.style.fontFamily = "Courier, monospace";
    salida.style.fontSize = "15px";
    salida.style.lineHeight = "19px";
    salida.style.whiteSpace = "pre-wrap";
    salida.style.wordBreak = "break-word";
    salida.style.overflowY = "auto";
    salida.style.outline = "none";

    return this.add
      .dom(x, y, salida)
      .setOrigin(0, 0)
      .setDepth(10000);
  }

  private crearInput(
    x: number,
    y: number,
    ancho: number,
    alto: number,
    tipo: "text" | "password",
  ): Phaser.GameObjects.DOMElement {
    const input = document.createElement("input");

    input.type = tipo;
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
    input.style.fontSize = "18px";
    input.style.padding = "4px 8px";
    input.style.outline = "none";
    input.style.caretColor = "#33ff66";

    return this.add
      .dom(x, y, input)
      .setOrigin(0, 0)
      .setDepth(10000);
  }

  private crearTextarea(
    x: number,
    y: number,
    ancho: number,
    alto: number,
    texto: string,
  ): Phaser.GameObjects.DOMElement {
    const textarea = document.createElement("textarea");

    textarea.className = "computer-scroll";
    textarea.readOnly = true;
    textarea.value = texto;
    textarea.spellcheck = false;

    textarea.style.width = `${ancho}px`;
    textarea.style.height = `${alto}px`;
    textarea.style.boxSizing = "border-box";
    textarea.style.background = "#050805";
    textarea.style.color = "#b8ffb8";
    textarea.style.border = "1px solid #33ff66";
    textarea.style.fontFamily = "Courier, monospace";
    textarea.style.fontSize = "15px";
    textarea.style.lineHeight = "20px";
    textarea.style.padding = "8px";
    textarea.style.outline = "none";
    textarea.style.resize = "none";
    textarea.style.overflowY = "auto";
    textarea.style.whiteSpace = "pre-wrap";

    return this.add
      .dom(x, y, textarea)
      .setOrigin(0, 0)
      .setDepth(10000);
  }

  private crearImagen(
    x: number,
    y: number,
    ancho: number,
    alto: number,
    ruta: string,
  ): Phaser.GameObjects.DOMElement {
    const contenedor = document.createElement("div");

    contenedor.style.width = `${ancho}px`;
    contenedor.style.height = `${alto}px`;
    contenedor.style.boxSizing = "border-box";
    contenedor.style.background = "#050805";
    contenedor.style.border = "1px solid #33ff66";
    contenedor.style.padding = "6px";
    contenedor.style.display = "flex";
    contenedor.style.alignItems = "center";
    contenedor.style.justifyContent = "center";
    contenedor.style.overflow = "hidden";

    const imagen = document.createElement("img");

    imagen.src = encodeURI(ruta);
    imagen.alt = "";
    imagen.style.maxWidth = "100%";
    imagen.style.maxHeight = "100%";
    imagen.style.objectFit = "contain";
    imagen.style.imageRendering = "pixelated";

    contenedor.appendChild(imagen);

    return this.add
      .dom(x, y, contenedor)
      .setOrigin(0, 0)
      .setDepth(10000);
  }

  private limpiarContenido(): void {
    this.capaContenido.removeAll(true);
    this.destruirDom();

    this.errorLogin = undefined;
    this.textoAviso = undefined;
    this.preTerminal = undefined;
    this.textareaArchivo = undefined;
  }

  private destruirDom(): void {
    this.domLogin?.destroy();
    this.domTerminal?.destroy();
    this.domTerminalSalida?.destroy();
    this.domNotas?.destroy();
    this.domArchivo?.destroy();
    this.domImagen?.destroy();

    this.domLogin = undefined;
    this.domTerminal = undefined;
    this.domTerminalSalida = undefined;
    this.domNotas = undefined;
    this.domArchivo = undefined;
    this.domImagen = undefined;
    this.preTerminal = undefined;
    this.textareaArchivo = undefined;
  }

  private cerrar(sinConfrontacion = false): void {
    if (this.cerrando) {
      return;
    }

    this.cerrando = true;

    this.destruirDom();

    const confrontacion =
      !sinConfrontacion &&
      hasFlag("computadora_desbloqueada") &&
      !hasFlag("topo_enfrentado");

    this.scene.resume(this.datos.returnScene, { confrontacion });
    this.scene.stop();
  }
}
