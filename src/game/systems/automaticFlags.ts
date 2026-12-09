import { Types } from "phaser";

import { addFlag, hasFlag, removeFlag } from "../data/bucleState";

function obtenerArrayPropiedad(
  propiedades: Types.Tilemaps.TiledObject["properties"],
  nombre: string,
): string[] | undefined {
  if (!propiedades) return undefined;

  const propiedad = propiedades.find(
    (prop: { name: string; value: unknown }) => prop.name === nombre,
  );

  const valor = propiedad?.value;

  if (typeof valor !== "string") {
    return undefined;
  }

  return valor
    .split("|")
    .map((texto) => texto.trim())
    .filter((texto) => texto.length > 0);
}

/*
 * Reglas automáticas definidas en Tiled (object layer "Automaticos").
 *
 * Cada objeto usa:
 * - name: flag que se activa/desactiva.
 * - requirements_flags: flags que deben estar todas presentes.
 *
 * Si se cumplen los requisitos, la flag se agrega; si no, se quita.
 */
export function updateAutomaticFlags(map: Phaser.Tilemaps.Tilemap): void {
  const layer = map.getObjectLayer("Automaticos");

  if (!layer) return;

  for (const objeto of layer.objects) {
    const flag = objeto.name;

    if (!flag) continue;

    const requirements =
      obtenerArrayPropiedad(objeto.properties, "requirements_flags") ?? [];

    if (requirements.length === 0) continue;

    const cumple = requirements.every((requisito) => hasFlag(requisito));

    if (cumple) {
      addFlag(flag);
    } else {
      removeFlag(flag);
    }
  }
}
