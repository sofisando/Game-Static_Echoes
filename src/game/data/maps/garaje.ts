import { MapConfig } from "../../types/map";

export const garajeConfig: MapConfig = {
  key: "garaje",

  json: "assets/tiled/maps/garaje/garaje.json",

  tilesets: [
    {
      tiledName: "PisosYParedes",
      key: "PisosYParedes",
      image: "assets/tiled/tiles/interior/floorswalls.png",
    },
    {
      tiledName: "auto",
      key: "auto",
      image: "assets/tiled/tiles/car/auto.png",
    },
    {
      tiledName: "cables_perros",
      key: "cables_perros",
      image: "assets/tiled/tiles/car/cables_perros.png",
    },
    {
      tiledName: "caja_herramientas",
      key: "caja_herramientas",
      image: "assets/tiled/tiles/interior/caja_herramientas_tileset.png",
    },
  ],

  layers: [
    {
      name: "Piso",
      tilesets: ["PisosYParedes"],
    },

    {
      name: "Pared",
      tilesets: ["PisosYParedes"],
    },
  ],
};
