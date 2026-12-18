import { MapConfig } from "../../types/map";

export const laboratorioConfig: MapConfig = {
  key: "laboratorio",

  json: "assets/tiled/maps/laboratorio/Laboratorio.json",

  tilesets: [
    {
      tiledName: "Laboratorio",
      key: "Laboratorio",
      image: "assets/tiled/tiles/laboratorio/laboratorio.png",
    },
    {
      tiledName: "reactor",
      key: "Reactor",
      image: "assets/tiled/tiles/laboratorio/reactor_tileset.png",
    },
    {
      tiledName: "Camara_termica",
      key: "camara_termica",
      image: "assets/tiled/tiles/interior/camara_termica_tileset.png",
    }
  ],

  layers: [
    {
      name: "Piso",
      tilesets: ["Laboratorio"],
    },
    {
      name: "Pared",
      tilesets: ["Laboratorio"],
    },
    {
      name: "Mesa",
      tilesets: ["Laboratorio"],
    },
    {
      name: "deco",
      tilesets: ["Laboratorio"],
    },
  ],
};
