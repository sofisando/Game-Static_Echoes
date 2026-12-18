import { Boot } from "./scenes/Boot";
import { GameOver } from "./scenes/GameOver";
import { Oficina } from "./scenes/Oficina";
import { MainMenu } from "./scenes/MainMenu";
import { AUTO, Game, Scale } from "phaser";
import { Preloader } from "./scenes/Preloader";
import { Pasillo } from "./scenes/Pasillo";
import { Baño } from "./scenes/Baño";
import { LivingCocina } from "./scenes/Living-Cocina";
import { Garaje } from "./scenes/Garaje";
import { Sotano } from "./scenes/Sotano";
import { InspectionScene } from "./scenes/InspectionScene";
import { ComputerScene } from "./scenes/ComputerScene";
import { LockScene } from "./scenes/LockScene";
import { ConfrontationScene } from "./scenes/ConfrontationScene";
import { Laboratorio } from "./scenes/Laboratorio";

//  Find out more information about the Game Config at:
//  https://docs.phaser.io/api-documentation/typedef/types-core#gameconfig
const config: Phaser.Types.Core.GameConfig = {
  type: AUTO,
  width: 800,
  height: 600,
  pixelArt: true,
  scale: {
    mode: Scale.FIT,
    autoCenter: Scale.CENTER_BOTH,
  },
  input: {
    activePointers: 3,
  },
  dom: {
    createContainer: true,
  },
  physics: {
    default: "arcade",
    arcade: {
      debug: false,
    },
  },
  parent: "game-container",
  backgroundColor: "#474747ff",
  scene: [
    Boot,
    Preloader,
    MainMenu,
    Oficina,
    GameOver,
    Pasillo,
    Baño,
    LivingCocina,
    Garaje,
    Sotano,
    Laboratorio,
    // Debe quedar al final para renderizarse por encima de las escenas jugables.
    InspectionScene,
    ComputerScene,
    LockScene,
    ConfrontationScene,
  ],
};

const StartGame = (parent: string) => {
  return new Game({ ...config, parent });
};

export default StartGame;
