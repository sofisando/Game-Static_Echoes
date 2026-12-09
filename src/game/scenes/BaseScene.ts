import { Scene, Input, Scenes } from "phaser";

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

import { updateDynamicObjects } from "../systems/dynamicObjects";
import { updateAutomaticFlags } from "../systems/automaticFlags";
import { ObjetoDinamico } from "../types/dynamicObject";
import { getSortY } from "../systems/depthSort";
import { createMobileControls, MobileControls } from "../systems/mobileControls";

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

  protected interactivos!: Phaser.Physics.Arcade.StaticGroup;
  protected interactivoActual: ObjetoInteractivo | null = null;

  protected objetosDinamicos: ObjetoDinamico[] = [];

  protected teclaE!: Phaser.Input.Keyboard.Key;
  protected textoE!: Phaser.GameObjects.Text;

  protected controlesMoviles?: MobileControls;
  private manejarInteraccion!: () => void;

  private mapConfig: MapConfig;

  constructor(sceneKey: string, mapConfig: MapConfig) {
    super(sceneKey);

    this.mapConfig = mapConfig;
  }

  preload() {
    preloadMap(this, this.mapConfig);
    preloadPlayerAssets(this);
  }

  create() {
    // =========================
    // =========================
    // MAPA
    // =========================

    const map = createMap(this, this.mapConfig);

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

    // Resolver reglas automáticas (ej. caldera encendida si el living está frío).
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
      applyInteractionEffects(interactivo);

      updateAutomaticFlags(map);

      updateDynamicObjects(this, map, this.mapConfig, this.objetosDinamicos);
    };

    this.dialogue = createDialogueManager(this.dialogo, completarInteraccion);

    this.manejarInteraccion = () => {
      if (this.dialogue.isActive()) {
        this.dialogue.advance();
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

  update() {
    if (this.controlesMoviles?.consumeInteract()) {
      this.manejarInteraccion();
    }

    if (!this.dialogue.isActive()) {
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

    if (this.dialogue.isActive()) {
      this.textoE.setVisible(false);
    } else {
      this.interactivoActual = updateInteractions(
        this.jugador,
        this.interactivos,
      );

      updateInteractivePrompt(this.textoE, this.interactivoActual);
    }
  }
}
