/**
 * Imágenes que se pueden abrir con el sistema de inspección.
 *
 * La clave es la que se declara en Tiled mediante la propiedad
 * `inspectionImage` de un objeto interactivo.
 */
const IMAGENES_INSPECCION: Record<string, string> = {
  documento_registro_tecnico:
    "assets/tiled/tiles/interior/documento_1_registro_tecnico.png",

  documento_cronograma_personal:
    "assets/tiled/tiles/interior/documento_2_cronograma_personal.png",

  documento_informe_medico:
    "assets/tiled/tiles/interior/documento_3_informe_medico.png",

  documento_notas_rutina:
    "assets/tiled/tiles/interior/documento_4_notas_rutina.png",

  retrato_inspeccion: "assets/tiled/tiles/interior/retrato_inspeccion.png",
};

export function getRutaImagenInspeccion(
  clave: string,
): string | undefined {
  return IMAGENES_INSPECCION[clave];
}
