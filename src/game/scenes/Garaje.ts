import { garajeConfig } from "../data/maps/garaje";
import { BaseScene } from "./BaseScene";


export class Garaje extends BaseScene {
  constructor() {
    super(
      "Garaje",
      garajeConfig,
    );
  }
}