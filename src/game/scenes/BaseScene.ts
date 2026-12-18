import { Scene, Input, Scenes, Geom } from "phaser";

import {
  addTilesets,
  createCollisionGroup,
  createLayers,
  createMap,
  createMapObjects,
  preloadMap,
} from "../systems/tilemap";

import {
  createTransitionGroup,
  updateTransitions,
} from "../systems/transitions";

import { createPlayerAnimations } from "../animations/playerAnimations";
import { preloadPlayerAssets } from "../data/personajes/player";
import { cameraConfig } from "../systems/camera";
import { createPlayer, updatePlayer } from "../entities/Player";
import { getSceneData } from "../systems/sceneData";

import { MapConfig } from "../types/map";
import { ObjetoTransicion } from "../types/transition";

import {
  DialogueBox,
  createInteractionPrompt,
  createDialogueBox,
  updateInteractivePrompt,
} from "../systems/ui";

import { ObjetoInteractivo } from "../types/interactive";

import {
  applyInteractionEffects,
  canInteract,
  createInteractionGroup,
  updateInteractions,
} from "../systems/interaction";
import { DialogueManager, createDialogueManager } from "../systems/dialogue";
import {
  TriggeredDialogueManager,
  createTriggeredDialogueManager,
} from "../systems/triggeredDialogues";
import { abrirInspeccion } from "../systems/inspection";
import { abrirComputadora } from "../systems/computer";
import { abrirCandado } from "../systems/lock";
import { abrirConfrontacion } from "../systems/confrontation";

import { updateDynamicObjects } from "../systems/dynamicObjects";
import { updateAutomaticFlags } from "../systems/automaticFlags";
import { ObjetoDinamico } from "../types/dynamicObject";
import { getSortY } from "../systems/depthSort";
import { createMobileControls, MobileControls } from "../systems/mobileControls";
import {
  actualizarReloj,
  getTiempoAgotado,
  getTiempoRestanteMs,
  getTiempoTranscurridoMs,
  iniciarReloj,
  isPartidaIniciada,
} from "../systems/gameClock";
import { actualizarEventosTemporales } from "../systems/timedEvents";
import { iniciarPartida } from "../systems/gameSession";
import {
  createTimerHud,
  createTimeUpOverlay,
  TimerHud,
  TimeUpOverlay,
} from "../systems/timerHud";
import { createCorteLuzOverlay, CorteLuzOverlay } from "../systems/corteLuz";

export abstract class BaseScene extends Scene {
  protected jugador!: Phaser.Physics.Arcade.Sprite;
  protected cursores!: Phaser.Types.Input.Keyboard.CursorKeys;

  protected colisiones!: Phaser.Physics.Arcade.StaticGroup;
  protected transiciones!: Phaser.Physics.Arcade.StaticGroup;

  protected transicionActual: ObjetoTransicion | null = null;

  protected teclaF!: Phaser.Input.Keyboard.Key;
  protected textoF!: Phaser.GameObjects.Text;

  protected dialogo!: DialogueBox;
  protected dialogue!: DialogueManager;
  protected dialogoDisparado!: TriggeredDialogueManager;

  protected interactivos!: Phaser.Physics.Arcade.StaticGroup;
  protected interactivoActual: ObjetoInteractivo | null = null;

  protected objetosDinamicos: ObjetoDinamico[] = [];

  protected teclaE!: Phaser.Input.Keyboard.Key;
  protected textoE!: Phaser.GameObjects.Text;

  protected controlesMoviles?: MobileControls;
  private manejarInteraccion!: () => void;

  private mapConfig: MapConfig;

  private mapa!: Phaser.Tilemaps.Tilemap;
  private hudTiempo!: TimerHud;
  private overlayTiempo!: TimeUpOverlay;
  private overlayCorteLuz!: CorteLuzOverlay;
  private tiempoAgotado = false;

  constructor(sceneKey: string, mapConfig: MapConfig) {
    super(sceneKey);

    this.mapConfig = mapConfig;
  }

  // Phaser reutiliza la instancia de la escena al reiniciarla, así que el
  // estado por corrida debe volver a cero en cada arranque.
  init() {
    this.tiempoAgotado = false;
    this.transicionActual = null;
    this.interactivoActual = null;
  }

  preload() {
    preloadMap(this, this.mapConfig);
    preloadPlayerAssets(this);
  }

  create() {
    if (!isPartidaIniciada()) {
      iniciarReloj();
    }

    // =========================
    // =========================
    // MAPA
    // =========================

    const map = createMap(this, this.mapConfig);

    this.mapa = map;

    const tilesets = addTilesets(map, this.mapConfig);

    const tileLayers = createLayers(map, tilesets, this.mapConfig);

    const objetosMapa = createMapObjects(
      this,
      map,
      this.mapConfig,
      "Muebles",
      tileLayers,
    );

    this.objetosDinamicos = objetosMapa.dinamicos;

    // Resolver reglas automáticas instantáneas definidas en Tiled.
    updateAutomaticFlags(map);

    // Aplicar el estado persistente (flags) al entrar a la escena,
    // no solo al completar una interacción.
    updateDynamicObjects(this, map, this.mapConfig, this.objetosDinamicos);

    console.log("DINÁMICOS AL CREAR ESCENA:", this.objetosDinamicos);

    console.log("OBJETOS DE MUEBLES:", objetosMapa.sprites);

    console.log("OBJETOS DINÁMICOS:", this.objetosDinamicos);

    // =========================
    // COLISIONES
    // =========================

    this.colisiones = createCollisionGroup(this, map);

    // =========================
    // TRANSICIONES
    // =========================

    this.transiciones = createTransitionGroup(this, map);
    this.interactivos = createInteractionGroup(this, map);

    console.log("INTERACTIVOS CREADOS:", this.interactivos.getChildren());

    // =========================
    // UI
    // =========================

    this.textoF = createInteractionPrompt(this);
    this.textoE = createInteractionPrompt(this);

    // =========================
    // ANIMACIONES
    // =========================

    createPlayerAnimations(this);

    // =========================
    // JUGADOR
    // =========================

    const { spawn = "Spawn" } = getSceneData(this);

    this.jugador = createPlayer(this, map, this.colisiones, spawn);

    /*
     * El jugador pasa al mismo Layer que
     * los objetos de Muebles.
     * y el depth/Y se resuelve solamente
     * entre ellos.
     */
    if (objetosMapa.displayLayer) {
      objetosMapa.displayLayer.add(this.jugador);
    }

    // =========================
    // MUNDO
    // =========================

    this.physics.world.setBounds(0, 0, map.widthInPixels, map.heightInPixels);

    this.jugador.setCollideWorldBounds(true);

    // =========================
    // CÁMARA
    // =========================

    cameraConfig(this, this.jugador, map);

    this.overlayCorteLuz = createCorteLuzOverlay(this);
    this.overlayCorteLuz.actualizar();

    this.hudTiempo = createTimerHud(this);
    this.hudTiempo.actualizar(getTiempoRestanteMs());

    this.overlayTiempo = createTimeUpOverlay(this, () =>
      this.reiniciarPartida(),
    );

    this.events.once(Scenes.Events.SHUTDOWN, () => {
      this.hudTiempo.destruir();
      this.overlayTiempo.destruir();
    });

    // Controles táctiles (móvil). Se crean después de configurar la cámara
    // (zoom) para calcular bien tamaño/posición en pantalla.
    this.controlesMoviles = createMobileControls(this);
    this.events.once(Scenes.Events.SHUTDOWN, () => {
      this.controlesMoviles?.destroy();
      this.controlesMoviles = undefined;
    });

    // =========================
    // INPUT
    // =========================

    this.cursores = this.input.keyboard
      ? this.input.keyboard.createCursorKeys()
      : ({
          left: { isDown: false },
          right: { isDown: false },
          up: { isDown: false },
          down: { isDown: false },
        } as Phaser.Types.Input.Keyboard.CursorKeys);

    // La computadora avisa al cerrarse si corresponde disparar la
    // confrontación con el topo. La escena queda pausada y bloqueada.
    const alReanudar = (
      _sistema: Scenes.Systems,
      data?: {
        confrontacion?: boolean | string;
        restaurarJugador?: boolean;
      },
    ) => {
      if (data?.restaurarJugador) {
        this.jugador.setVisible(true);
        this.jugador.play("detective_idle", true);
      }

      if (data?.confrontacion && !getTiempoAgotado()) {
        // La escena se pausa: ocultamos prompts para que no queden
        // flotando sobre la confrontación.
        this.textoE.setVisible(false);
        this.textoF.setVisible(false);
        this.dialogo.container.setVisible(false);

        abrirConfrontacion(
          this,
          this.jugador,
          typeof data.confrontacion === "string"
            ? data.confrontacion
            : undefined,
        );
      }
    };

    this.events.on(Scenes.Events.RESUME, alReanudar);

    this.events.once(Scenes.Events.SHUTDOWN, () => {
      this.events.off(Scenes.Events.RESUME, alReanudar);
    });

    // =========================
    // TRANSICIONES
    // =========================

    this.physics.add.overlap(this.jugador, this.transiciones, (_, zona) => {
      this.transicionActual = zona as ObjetoTransicion;
    });

    //==========================
    // DIÁLOGO
    // =========================

    this.dialogo = createDialogueBox(this);

    const completarInteraccion = (interactivo: ObjetoInteractivo) => {
      const { inspectionImage, computerId, lockCode } = interactivo.interactivo;

      if (lockCode) {
        abrirCandado(
          this,
          lockCode,
          interactivo.interactivo.interactionId,
          interactivo.interactivo.effects,
        );

        return;
      }

      applyInteractionEffects(interactivo);

      updateAutomaticFlags(map);

      updateDynamicObjects(this, map, this.mapConfig, this.objetosDinamicos);

      this.overlayCorteLuz.actualizar();

      if (computerId) {
        abrirComputadora(this, computerId);
        return;
      }

      if (inspectionImage) {
        abrirInspeccion(this, inspectionImage);
      }
    };

    this.dialogue = createDialogueManager(this.dialogo, completarInteraccion);
    this.dialogoDisparado = createTriggeredDialogueManager(this.dialogo);

    this.manejarInteraccion = () => {
      if (this.tiempoAgotado) {
        return;
      }

      if (this.dialogue.isActive()) {
        this.dialogue.advance();
        return;
      }

      if (this.dialogoDisparado.isActive()) {
        this.dialogoDisparado.avanzar();
        return;
      }

      if (!this.interactivoActual) {
        return;
      }

      const interactivo = this.interactivoActual;

      const puedeInteractuar = canInteract(
        interactivo.interactivo.requirements,
      );

      const abrioDialogo = this.dialogue.start(
        interactivo,
        puedeInteractuar,
      );

      // Sin líneas de diálogo se completan directamente los efectos,
      // pero solo si la interacción cumple sus requisitos.
      if (!abrioDialogo && puedeInteractuar) {
        completarInteraccion(interactivo);
      }
    };

    if (this.input.keyboard) {
      this.teclaF = this.input.keyboard.addKey(Input.Keyboard.KeyCodes.F);
      this.teclaE = this.input.keyboard.addKey(Input.Keyboard.KeyCodes.E);
      this.teclaE.on("down", this.manejarInteraccion);
    }
  }

  /**
   * Indica si hay cualquier diálogo en curso: el de una interacción o uno
   * disparado automáticamente por flags/eventos.
   */
  private hayDialogoActivo(): boolean {
    return this.dialogue.isActive() || this.dialogoDisparado.isActive();
  }

  /**
   * Indica si un objeto dinámico está dentro de la vista de la cámara.
   * Un objeto que no pertenece a esta escena nunca está visible.
   */
  private esDinamicoVisible(dynamicId: string): boolean {
    const objeto = this.objetosDinamicos.find(
      (dinamico) => dinamico.dynamicId === dynamicId,
    );

    if (!objeto || !objeto.sprite.visible) {
      return false;
    }

    return Geom.Intersects.RectangleToRectangle(
      this.cameras.main.worldView,
      objeto.sprite.getBounds(),
    );
  }

  private detenerPorTiempo(): void {
    if (this.tiempoAgotado) {
      return;
    }

    this.tiempoAgotado = true;

    this.jugador.setVelocity(0, 0);
    this.jugador.play("detective_idle", true);
    this.textoE.setVisible(false);
    this.textoF.setVisible(false);
    this.dialogo.container.setVisible(false);

    this.controlesMoviles?.destroy();
    this.controlesMoviles = undefined;

    this.overlayTiempo.mostrar();
  }

  private reiniciarPartida(): void {
    iniciarPartida();
    this.scene.start("Living-Cocina", { spawn: "Spawn" });
  }

  update() {
    if (this.tiempoAgotado) {
      return;
    }

    actualizarReloj();
    this.hudTiempo.actualizar(getTiempoRestanteMs());

    if (getTiempoAgotado()) {
      this.detenerPorTiempo();
      return;
    }

    const cambiaronFlags = actualizarEventosTemporales(
      getTiempoTranscurridoMs(),
      { estaObjetoVisible: (id) => this.esDinamicoVisible(id) },
    );

    if (cambiaronFlags) {
      updateAutomaticFlags(this.mapa);
      updateDynamicObjects(
        this,
        this.mapa,
        this.mapConfig,
        this.objetosDinamicos,
      );
    }

    if (this.controlesMoviles?.consumeInteract()) {
      this.manejarInteraccion();
    }

    if (!this.dialogue.isActive()) {
      this.dialogoDisparado.actualizar(this.scene.key);
    }

    if (!this.hayDialogoActivo()) {
      updatePlayer(this.jugador, this.cursores, this.controlesMoviles?.movement);
    }

    this.jugador.setDepth(getSortY(this.jugador));

    this.transicionActual = updateTransitions(
      this,
      this.jugador,
      this.transicionActual,
      this.textoF,
      this.teclaF,
      this.controlesMoviles?.consumeTransition() ?? false,
    );

    if (this.hayDialogoActivo()) {
      this.textoE.setVisible(false);
    } else {
      this.interactivoActual = updateInteractions(
        this.jugador,
        this.interactivos,
      );

      updateInteractivePrompt(this.textoE, this.interactivoActual);
    }

    this.overlayCorteLuz.actualizar();
  }
}
