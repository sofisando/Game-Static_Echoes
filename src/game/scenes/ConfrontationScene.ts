import { Scene } from "phaser";

import { addFlag } from "../data/bucleState";
import {
  CONFRONTATION_SCENE_KEY,
  DatosEscenaConfrontacion,
} from "../types/confrontation";
import {
  DialogueBox,
  ESTILO_DIALOGO_JUGADOR,
  ESTILO_DIALOGO_TOPO,
  EstiloDialogo,
  aplicarEstiloDialogo,
  createDialogueBox,
} from "../systems/ui";

type Hablante = "topo" | "jugador";

interface LineaConfrontacion {
  hablante: Hablante;
  nombre: string;
  texto: string;
}

type EstadoConfrontacion =
  | "entrada"
  | "dialogo"
  | "disparo"
  | "muerte"
  | "cerrando";

const LINEAS: LineaConfrontacion[] = [
  {
    hablante: "topo",
    nombre: "DARÍO",
    texto:
      "Gracias por desbloquearme la computadora, vuelvo a tener acceso.",
  },
  {
    hablante: "jugador",
    nombre: "VOS",
    texto: "¿Qué está pasando?",
  },
  {
    hablante: "topo",
    nombre: "DARÍO",
    texto:
      "Cinco años cuidando esta casa. ¿De verdad pensaste que no iba a notar que revolvías mis legajos?",
  },
  {
    hablante: "jugador",
    nombre: "VOS",
    texto: "Vos... ¿sos Darío? Mi abuelo confiaba en vos.",
  },
  {
    hablante: "topo",
    nombre: "DARÍO",
    texto:
      "Tu abuelo ya no recuerda ni su propio nombre. Y vos no vas a salir de acá.",
  },
];

const SEPARACION_TOPO = 56;
const RETARDO_ENTRADA = 280;

export class ConfrontationScene extends Scene {
  private datos!: DatosEscenaConfrontacion;

  private estado: EstadoConfrontacion = "entrada";
  private indice = 0;

  private dialogo!: DialogueBox;
  private jugador!: Phaser.GameObjects.Sprite;
  private topo!: Phaser.GameObjects.Sprite;

  constructor() {
    super(CONFRONTATION_SCENE_KEY);
  }

  init(data: DatosEscenaConfrontacion) {
    this.datos = data;
    this.estado = "entrada";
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
    // La confrontación se dispara una sola vez por partida.
    addFlag("topo_enfrentado");

    this.sincronizarCamara();
    this.crearAnimaciones();
    this.crearEscena();

    this.dialogo = createDialogueBox(this);

    this.estado = "entrada";

    this.tweens.add({
      targets: this.topo,
      alpha: 1,
      duration: RETARDO_ENTRADA,
      onComplete: () => {
        this.estado = "dialogo";
        this.mostrarLinea(0);
      },
    });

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

    // El jugador mira hacia donde estaba caminando. El topo aparece de ese
    // lado para quedar de frente, apuntándole con el arma.
    const topoALaIzquierda = this.datos.jugadorFlipX;

    const topoX = topoALaIzquierda
      ? x - SEPARACION_TOPO
      : x + SEPARACION_TOPO;

    this.jugador = this.add
      .sprite(x, y, "player_idle", 0)
      .setScale(0.7)
      .setOrigin(0.5, 0.82)
      .setFlipX(topoALaIzquierda)
      .setDepth(y);

    this.topo = this.add
      .sprite(topoX, y, "topo_shot", 7)
      .setScale(0.7)
      .setOrigin(0.5, 0.82)
      .setFlipX(!topoALaIzquierda)
      .setAlpha(0)
      .setDepth(y + 1);
  }

  private mostrarLinea(indice: number) {
    const linea = LINEAS[indice];

    if (!linea) {
      return;
    }

    const estilo: EstiloDialogo =
      linea.hablante === "topo"
        ? ESTILO_DIALOGO_TOPO
        : ESTILO_DIALOGO_JUGADOR;

    aplicarEstiloDialogo(this.dialogo, estilo);

    this.dialogo.nombre.setText(linea.nombre);
    this.dialogo.texto.setText(linea.texto);
    this.dialogo.container.setVisible(true);
  }

  private avanzar() {
    if (this.estado !== "dialogo") {
      return;
    }

    this.indice++;

    if (this.indice >= LINEAS.length) {
      this.iniciarDisparo();
      return;
    }

    this.mostrarLinea(this.indice);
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

    this.time.delayedCall(2000, () => this.terminarDerrota());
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

  private terminarDerrota() {
    if (this.estado === "cerrando") {
      return;
    }

    this.estado = "cerrando";

    this.cameras.main.fadeOut(500, 0, 0, 0);

    this.time.delayedCall(560, () => {
      this.scene.stop(this.datos.returnScene);

      this.scene.start("GameOver", {
        titulo: "HAS MUERTO",
        subtitulo: "Darío Kessler no dejó cabos sueltos.",
        color: "#160000",
      });
    });
  }
}
