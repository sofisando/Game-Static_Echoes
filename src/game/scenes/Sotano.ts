import { sotanoConfig } from "../data/maps/sotano";
import { BaseScene } from "./BaseScene";


export class Sotano extends BaseScene {
  constructor() {
    super(
      "Sotano",
      sotanoConfig,
    );
  }
}