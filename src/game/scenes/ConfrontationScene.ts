import { Scene } from "phaser";

import { addFlag } from "../data/bucleState";
import {
  CONFRONTATION_SCENE_KEY,
  DatosEscenaConfrontacion,
  HablanteConfrontacion,
  VarianteConfrontacion,
} from "../types/confrontation";
import {
  aplicarResultadoConfrontacion,
  elegirVarianteConfrontacion,
} from "../systems/confrontation";
import {
  DialogueBox,
  ESTILO_DIALOGO_JUGADOR,
  ESTILO_DIALOGO_PENSAMIENTO,
  ESTILO_DIALOGO_TOPO,
  EstiloDialogo,
  aplicarEstiloDialogo,
  createDialogueBox,
} from "../systems/ui";

type EstadoConfrontacion =
  | "dialogo"
  | "disparo"
  | "muerte"
  | "fuga"
  | "cerrando";

const NOMBRES: Record<HablanteConfrontacion, string> = {
  topo: "DARÍO",
  jugador: "VOS",
  pensamiento: "PENSAMIENTO",
};

const ESTILOS: Record<HablanteConfrontacion, EstiloDialogo> = {
  topo: ESTILO_DIALOGO_TOPO,
  jugador: ESTILO_DIALOGO_JUGADOR,
  pensamiento: ESTILO_DIALOGO_PENSAMIENTO,
};

const SEPARACION_TOPO = 64;

export class ConfrontationScene extends Scene {
  private datos!: DatosEscenaConfrontacion;
  private variante?: VarianteConfrontacion;

  private estado: EstadoConfrontacion = "dialogo";
  private indice = 0;

  private dialogo!: DialogueBox;
  private jugador!: Phaser.GameObjects.Sprite;
  private topo!: Phaser.GameObjects.Sprite;

  constructor() {
    super(CONFRONTATION_SCENE_KEY);
  }

  init(data: DatosEscenaConfrontacion) {
    this.datos = data;
    this.variante = elegirVarianteConfrontacion(data.varianteId);
    this.estado = "dialogo";
    this.indice = 0;
  }

  preload() {
    if (!this.textures.exists("topo_shot")) {
      this.load.spritesheet(
        "topo_shot",
        "assets/tiled/tiles/personajes/npc/Shot.png",
        {
          frameWidth: 128,
          frameHeight: 128,
        },
      );
    }

    if (!this.textures.exists("player_hurt")) {
      this.load.spritesheet(
        "player_hurt",
        "assets/tiled/tiles/personajes/jugador/Hurt.png",
        {
          frameWidth: 128,
          frameHeight: 128,
        },
      );
    }

    if (!this.textures.exists("player_dead")) {
      this.load.spritesheet(
        "player_dead",
        "assets/tiled/tiles/personajes/jugador/Dead.png",
        {
          frameWidth: 128,
          frameHeight: 128,
        },
      );
    }
  }

  create() {
    if (!this.variante) {
      console.warn("ConfrontationScene abrió sin una variante válida.");

      this.scene.resume(this.datos.returnScene, { restaurarJugador: true });
      this.scene.stop();

      return;
    }

    // La confrontación se dispara una sola vez por partida.
    addFlag("topo_enfrentado");

    this.sincronizarCamara();
    this.crearAnimaciones();
    this.crearEscena();

    this.dialogo = createDialogueBox(this);

    // El topo ya estaba esperando: no hay fundido de entrada.
    this.estado = "dialogo";
    this.mostrarLinea(0);

    if (this.input.keyboard) {
      this.input.keyboard.on("keydown-E", () => this.avanzar());
    }

    this.input.on("pointerdown", () => this.avanzar());
  }

  private sincronizarCamara() {
    const escenaBase = this.scene.get(this.datos.returnScene);
    const camaraBase = escenaBase.cameras.main;
    const camara = this.cameras.main;

    const zoom = camaraBase.zoom || 1;

    camara.setZoom(zoom);
    camara.setScroll(camaraBase.scrollX, camaraBase.scrollY);
  }

  private crearAnimaciones() {
    if (!this.anims.exists("topo_dispara")) {
      this.anims.create({
        key: "topo_dispara",
        frames: this.anims.generateFrameNumbers("topo_shot", {
          start: 7,
          end: 11,
        }),
        frameRate: 10,
        repeat: 0,
      });
    }

    if (!this.anims.exists("jugador_herido")) {
      this.anims.create({
        key: "jugador_herido",
        frames: this.anims.generateFrameNumbers("player_hurt", {
          start: 0,
          end: 3,
        }),
        frameRate: 10,
        repeat: 0,
      });
    }

    if (!this.anims.exists("jugador_muere")) {
      this.anims.create({
        key: "jugador_muere",
        frames: this.anims.generateFrameNumbers("player_dead", {
          start: 0,
          end: 4,
        }),
        frameRate: 8,
        repeat: 0,
      });
    }
  }

  private crearEscena() {
    const camara = this.cameras.main;
    const zoom = camara.zoom || 1;

    const vistaAncho = camara.width / zoom;
    const vistaAlto = camara.height / zoom;

    const vistaX = camara.scrollX + vistaAncho / 2;
    const vistaY = camara.scrollY + vistaAlto / 2;

    // Oscurece la escena pausada para que la confrontación se lea como
    // una escena aparte, sin perder de fondo el laboratorio.
    this.add
      .rectangle(vistaX, vistaY, vistaAncho + 4, vistaAlto + 4, 0x000000, 0.55)
      .setDepth(0);

    const x = this.datos.jugadorX;
    const y = this.datos.jugadorY;

    // El topo aparece siempre a la izquierda, como si acabara de entrar por
    // la puerta. El jugador queda de frente y la caída también va hacia la
    // izquierda, al espacio libre del laboratorio.
    const topoX = x - SEPARACION_TOPO;

    this.jugador = this.add
      .sprite(x, y, "player_idle", 0)
      .setScale(0.7)
      .setOrigin(0.5, 0.82)
      .setFlipX(true)
      .setDepth(y);

    this.topo = this.add
      .sprite(topoX, y, "topo_shot", 7)
      .setScale(0.7)
      .setOrigin(0.5, 0.82)
      .setFlipX(false)
      .setDepth(y + 1);
  }

  private mostrarLinea(indice: number) {
    const linea = this.variante?.lineas[indice];

    if (!linea) {
      return;
    }

    aplicarEstiloDialogo(this.dialogo, ESTILOS[linea.hablante]);

    this.dialogo.nombre.setText(NOMBRES[linea.hablante]);
    this.dialogo.texto.setText(linea.texto);
    this.dialogo.container.setVisible(true);
  }

  private avanzar() {
    if (this.estado !== "dialogo" || !this.variante) {
      return;
    }

    this.indice++;

    if (this.indice >= this.variante.lineas.length) {
      this.terminarDialogo();
      return;
    }

    this.mostrarLinea(this.indice);
  }

  private terminarDialogo() {
    if (!this.variante) {
      return;
    }

    switch (this.variante.resultado.tipo) {
      case "derrota":
        this.iniciarDisparo();
        break;

      case "topo_escapado":
        this.iniciarFuga();
        break;

      case "topo_acorralado":
        this.iniciarAcorralado();
        break;
    }
  }

  private iniciarDisparo() {
    this.estado = "disparo";
    this.dialogo.container.setVisible(false);

    this.topo.play("topo_dispara");

    this.destelloDisparo();

    this.time.delayedCall(260, () => {
      if (this.estado !== "disparo") {
        return;
      }

      this.estado = "muerte";
      this.jugador.play("jugador_herido");
    });

    this.time.delayedCall(700, () => {
      if (this.estado !== "muerte") {
        return;
      }

      this.jugador.play("jugador_muere");
    });

    this.time.delayedCall(2000, () => this.terminarGameOver());
  }

  /**
   * Fuga: el topo se va sin disparar. La partida termina en derrota
   * porque sin el pendrive no se puede estabilizar el reactor.
   */
  private iniciarFuga() {
    this.estado = "fuga";
    this.dialogo.container.setVisible(false);

    this.tweens.add({
      targets: this.topo,
      x: this.topo.x - 220,
      alpha: 0,
      duration: 600,
      ease: "Quad.easeIn",
      onComplete: () => this.terminarGameOver(),
    });
  }

  /**
   * Victoria: el arma se trabó, el topo queda acorralado y el jugador
   * recupera el control en la escena de origen.
   *
   * La animación del clic todavía no está implementada; la variante la
   * resuelve por diálogo hasta que exista el recurso.
   */
  private iniciarAcorralado() {
    if (!this.variante || this.estado === "cerrando") {
      return;
    }

    this.estado = "cerrando";
    this.dialogo.container.setVisible(false);

    aplicarResultadoConfrontacion(this.variante.resultado);

    this.cameras.main.fadeOut(400, 0, 0, 0);

    this.time.delayedCall(460, () => {
      this.scene.resume(this.datos.returnScene, { restaurarJugador: true });
      this.scene.stop();
    });
  }

  private destelloDisparo() {
    const camara = this.cameras.main;
    const zoom = camara.zoom || 1;

    const destello = this.add
      .rectangle(
        camara.scrollX + camara.width / (2 * zoom),
        camara.scrollY + camara.height / (2 * zoom),
        camara.width / zoom + 4,
        camara.height / zoom + 4,
        0xffffff,
        0,
      )
      .setDepth(5000);

    this.tweens.add({
      targets: destello,
      alpha: { from: 0.45, to: 0 },
      duration: 180,
      onComplete: () => destello.destroy(),
    });
  }

  private terminarGameOver() {
    if (this.estado === "cerrando") {
      return;
    }

    this.estado = "cerrando";

    const final = this.variante?.resultado.gameOver;

    this.cameras.main.fadeOut(500, 0, 0, 0);

    this.time.delayedCall(560, () => {
      this.scene.stop(this.datos.returnScene);

      this.scene.start("GameOver", {
        titulo: final?.titulo ?? "HAS MUERTO",
        subtitulo: final?.subtitulo ?? "Darío Kessler no dejó cabos sueltos.",
        color: final?.color ?? "#160000",
      });
    });
  }
}
