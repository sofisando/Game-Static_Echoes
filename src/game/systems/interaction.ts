import { Math as PhaserMath, Physics, Scene, Types } from "phaser";
import {
  DatosInteractivo,
  ObjetoInteractivo,
  RequisitosInteraccion,
  EfectosInteraccion,
} from "../types/interactive";

import {
  addClue,
  addFlag,
  addItem,
  addInteraction,
  hasClue,
  hasFlag,
  hasItem,
  hasInteracted,
  toggleFlag,
} from "../data/bucleState";

function obtenerPropiedad(
  propiedades: Types.Tilemaps.TiledObject["properties"],
  nombre: string,
): unknown {
  if (!propiedades) return undefined;

  const propiedad = propiedades.find(
    (prop: { name: string; type: string; value: unknown }) =>
      prop.name === nombre,
  );

  return propiedad?.value;
}

function obtenerArrayPropiedad(
  propiedades: Types.Tilemaps.TiledObject["properties"],
  nombre: string,
): string[] | undefined {
  const valor = obtenerPropiedad(propiedades, nombre);

  if (typeof valor !== "string") {
    return undefined;
  }

  return valor
    .split("|")
    .map((texto) => texto.trim())
    .filter(Boolean);
}

function obtenerRequisitos(
  propiedades: Types.Tilemaps.TiledObject["properties"],
): RequisitosInteraccion | undefined {
  const items = obtenerArrayPropiedad(propiedades, "requirements_items");

  const clues = obtenerArrayPropiedad(propiedades, "requirements_clues");

  const flags = obtenerArrayPropiedad(propiedades, "requirements_flags");

  const absentFlags = obtenerArrayPropiedad(
    propiedades,
    "requirements_absent_flags",
  );

  if (!items && !clues && !flags && !absentFlags) {
    return undefined;
  }

  return {
    items,
    clues,
    flags,
    absentFlags,
  };
}
function obtenerEfectos(
  propiedades: Types.Tilemaps.TiledObject["properties"],
): EfectosInteraccion | undefined {
  const items = obtenerArrayPropiedad(propiedades, "effects_items");

  const clues = obtenerArrayPropiedad(propiedades, "effects_clues");

  const flags = obtenerArrayPropiedad(propiedades, "effects_flags");

  const toggleFlags = obtenerArrayPropiedad(
    propiedades,
    "effects_toggle_flags",
  );

  if (!items && !clues && !flags && !toggleFlags) {
    return undefined;
  }

  return {
    items,
    clues,
    flags,
    toggleFlags,
  };
}

export function createInteractionGroup(
  scene: Scene,
  map: Phaser.Tilemaps.Tilemap,
): Phaser.Physics.Arcade.StaticGroup {
  const grupo = scene.physics.add.staticGroup();

  const capa = map.getObjectLayer("Interactivos");

  if (!capa) {
    console.warn("No se encontró la capa Interactivos");
    return grupo;
  }

  for (const objeto of capa.objects) {
    const interactionId = obtenerPropiedad(
      objeto.properties,
      "interactionId",
    ) as string | undefined;

    const tipo = obtenerPropiedad(objeto.properties, "tipo") as
      | DatosInteractivo["tipo"]
      | undefined;

    if (!interactionId || !tipo) {
      console.warn(
        `Objeto interactivo "${objeto.name}" sin interactionId o tipo`,
      );

      continue;
    }

    const datos: DatosInteractivo = {
      interactionId,
      tipo,

      prompt: obtenerPropiedad(objeto.properties, "prompt") as
        | string
        | undefined,

      promptActive: obtenerPropiedad(objeto.properties, "promptActive") as
        | string
        | undefined,

      dialogo: obtenerArrayPropiedad(objeto.properties, "dialogo"),

      dialogoActive: obtenerArrayPropiedad(objeto.properties, "dialogoActive"),

      dialogoLocked: obtenerArrayPropiedad(objeto.properties, "dialogoLocked"),

      dialogoFlag: obtenerPropiedad(objeto.properties, "dialogoFlag") as
        | string
        | undefined,

      inspectionImage: obtenerPropiedad(objeto.properties, "inspectionImage") as
        | string
        | undefined,

      computerId: obtenerPropiedad(objeto.properties, "computerId") as
        | string
        | undefined,

      lockCode: obtenerPropiedad(objeto.properties, "lockCode") as
        | string
        | undefined,

      requirements: obtenerRequisitos(objeto.properties),

      effects: obtenerEfectos(objeto.properties),

      once: obtenerPropiedad(objeto.properties, "once") as boolean | undefined,
    };

    const rect = scene.add.rectangle(
      objeto.x! + objeto.width! / 2,
      objeto.y! + objeto.height! / 2,
      objeto.width,
      objeto.height,
      0xff0000,
      0,
    ) as ObjetoInteractivo;

    rect.interactivo = datos;

    grupo.add(rect);
  }

  return grupo;
}

export function updateInteractions(
  jugador: Physics.Arcade.Sprite,
  interactivos: Physics.Arcade.StaticGroup,
): ObjetoInteractivo | null {
  let interactivoCercano: ObjetoInteractivo | null = null;

  let distanciaMinima = Infinity;

  for (const objeto of interactivos.getChildren()) {
    const interactivo = objeto as ObjetoInteractivo;
    const datos = interactivo.interactivo;

    // Ignorar interactivos que ya cumplieron su única interacción.
    if (datos.once && hasInteracted(datos.interactionId)) {
      continue;
    }

    // Si no cumple requisitos y no tiene diálogo de bloqueo, no mostrarlo.
    if (!canInteract(datos.requirements) && !datos.dialogoLocked?.length) {
      continue;
    }

    const distancia = PhaserMath.Distance.Between(
      jugador.x,
      jugador.y,
      interactivo.x,
      interactivo.y,
    );

    if (distancia < distanciaMinima) {
      distanciaMinima = distancia;
      interactivoCercano = interactivo;
    }
  }

  const DISTANCIA_INTERACCION = 25;

  if (distanciaMinima <= DISTANCIA_INTERACCION) {
    return interactivoCercano;
  }

  return null;
}

export function canInteract(requirements?: RequisitosInteraccion): boolean {
  if (!requirements) return true;

  if (requirements.items) {
    for (const item of requirements.items) {
      if (!hasItem(item)) return false;
    }
  }

  if (requirements.clues) {
    for (const clue of requirements.clues) {
      if (!hasClue(clue)) return false;
    }
  }

  if (requirements.flags) {
    for (const flag of requirements.flags) {
      if (!hasFlag(flag)) return false;
    }
  }

  if (requirements.absentFlags) {
    for (const flag of requirements.absentFlags) {
      if (hasFlag(flag)) return false;
    }
  }

  return true;
}

export function getInteractionDialogue(
  interactivo: ObjetoInteractivo,
  puedeInteractuar: boolean,
): string[] {
  const datos = interactivo.interactivo;

  if (!puedeInteractuar) {
    return datos.dialogoLocked ?? [];
  }

  const toggleFlags = datos.effects?.toggleFlags ?? [];

  // Al cerrar (la flag ya está activa) no se muestra diálogo.
  if (toggleFlags.some((flag) => hasFlag(flag))) {
    return [];
  }

  if (
    datos.dialogoFlag &&
    hasFlag(datos.dialogoFlag) &&
    datos.dialogoActive?.length
  ) {
    return datos.dialogoActive;
  }

  return datos.dialogo ?? [];
}

export function getInteractionPrompt(interactivo: ObjetoInteractivo): string {
  const datos = interactivo.interactivo;

  const toggleFlags = datos.effects?.toggleFlags ?? [];

  const activo = toggleFlags.some((flag) => hasFlag(flag));

  return (activo && datos.promptActive) || datos.prompt || "ACCION";
}

export function applyInteractionEffectsData(
  interactionId: string,
  effects?: EfectosInteraccion,
): void {
  if (effects) {
    const { items, clues, flags, toggleFlags } = effects;

    items?.forEach((item) => {
      addItem(item);
    });

    clues?.forEach((clue) => {
      addClue(clue);
    });

    flags?.forEach((flag) => {
      addFlag(flag);
    });

    toggleFlags?.forEach((flag) => {
      toggleFlag(flag);
    });
  }

  // Registrar que la interacción fue completada.
  addInteraction(interactionId);
}

export function applyInteractionEffects(interaction: ObjetoInteractivo): void {
  const datos = interaction.interactivo;

  applyInteractionEffectsData(datos.interactionId, datos.effects);
}
