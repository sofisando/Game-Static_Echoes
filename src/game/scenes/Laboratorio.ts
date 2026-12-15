import { laboratorioConfig } from "../data/maps/laboratorio";
import { BaseScene } from "./BaseScene";


export class Laboratorio extends BaseScene {
  constructor() {
    super(
      "Laboratorio",
      laboratorioConfig,
    );
  }
}