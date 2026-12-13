import { MapConfig } from "../../types/map";

export const sotanoConfig: MapConfig = {
  key: "sotano",

  json: "assets/tiled/maps/sotano/sotano.json",

  tilesets: [
    {
      tiledName: "laboratorio",
      key: "laboratorio",
      image: "assets/tiled/tiles/laboratorio/laboratorio.png",
    },
    {
      tiledName: "llave_auto",
      key: "llave_auto",
      image: "assets/tiled/tiles/car/llave_auto.png",
    },
    {
      tiledName: "caldera",
      key: "caldera",
      image: "assets/tiled/tiles/laboratorio/caldera.png",
    },
    {
      tiledName: "puertas_lab",
      key: "puertas_lab",
      image: "assets/tiled/tiles/laboratorio/puertas_lab.png",
    },
    {
      tiledName: "presiometro",
      key: "presiometro",
      image: "assets/tiled/tiles/laboratorio/presiometro.png",
    },
    {
      tiledName: "Papeles",
      key: "Papeles",
      image: "assets/tiled/tiles/interior/papeles_tileset_16.png",
    },
  ],

  layers: [
    {
      name: "Piso",
      tilesets: ["laboratorio"],
    },
    {
      name: "Pared",
      tilesets: ["laboratorio"],
    },
    {
      name: "Mesa",
      tilesets: ["laboratorio"],
    },
  ],
};
