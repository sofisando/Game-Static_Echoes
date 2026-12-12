# Idea: animación del arma en la caja fuerte

## Estado
Idea para una implementación futura. No forma parte de la tarea actual.

## Objetivo
Convertir la inspección de una imagen en una pequeña escena interactiva:

1. El jugador abre una caja fuerte y ve la imagen del arma.
2. Toca la zona del cargador y el juego reproduce una animación de extracción.
3. Toca la zona de la bala de recámara y reproduce otra animación.
4. Cuando ambas acciones están completas, el juego muestra una animación final de "arma descargada".
5. El estado queda guardado en `bucleState`, por lo que al volver a abrir la caja fuerte el arma aparece en el estado correspondiente.

La idea es muy parecida al sistema de inspección actual. La diferencia es que la imagen deja de ser estática y pasa a tener zonas interactivas, estado y animaciones.

## Relación con el sistema actual
Hoy `InspectionScene` ya resuelve:

- superposición por encima de la escena jugable;
- pausa y reanudación sin reiniciar la escena;
- fondo oscuro y cierre con clic fuera o `ESC`;
- escalado proporcional de la imagen;
- reloj global activo durante la inspección;
- recálculo de layout al redimensionar.

La implementación futura puede extender esa escena en lugar de crear un sistema paralelo. Para no romper lo que ya funciona, la inspección estática se mantiene como caso especial: sin zonas interactivas, se comporta igual que hoy.

## Modelo de datos propuesto

### Imagen interactiva
```ts
export interface ImagenInteractiva {
  imagenBase: string;

  zonas: ZonaInteractiva[];

  estadoFinal?: EstadoFinalImagen;

  pista?: string;
}
```

### Zona interactiva
Las coordenadas se guardan **normalizadas** respecto de la imagen (`0..1`). Así no importa el tamaño de pantalla ni la escala aplicada.

```ts
export type FormaZona =
  | { tipo: "rect"; x: number; y: number; width: number; height: number }
  | { tipo: "circulo"; x: number; y: number; radio: number }
  | { tipo: "poligono"; puntos: Array<{ x: number; y: number }> };

export interface ZonaInteractiva {
  id: string;
  forma: FormaZona;

  // Acción que se ejecuta al tocar la zona.
  flags?: string[];
  items?: string[];
  pistas?: string[];

  // Clave de la animación/tween a reproducir.
  animacion?: string;

  // Si ya existe esta flag, la zona no vuelve a ejecutarse.
  flagCompletada?: string;

  // Permite exigir otras flags antes de habilitar la zona.
  requiereFlags?: string[];
}
```

### Estado final
```ts
export interface EstadoFinalImagen {
  requiereFlags: string[];

  flags?: string[];
  items?: string[];
  pistas?: string[];

  animacion?: string;
}
```

## Definición de ejemplo
```ts
export const CAJA_FUERTE_ARMA: ImagenInteractiva = {
  imagenBase: "assets/tiled/tiles/interior/caja_fuerte_arma.png",

  zonas: [
    {
      id: "cargador",
      forma: {
        tipo: "rect",
        x: 0.42,
        y: 0.55,
        width: 0.16,
        height: 0.28,
      },
      flags: ["arma_cargador_extraido"],
      items: ["cargador"],
      animacion: "quitar_cargador",
      flagCompletada: "arma_cargador_extraido",
    },
    {
      id: "bala_recamara",
      forma: {
        tipo: "rect",
        x: 0.58,
        y: 0.34,
        width: 0.12,
        height: 0.12,
      },
      flags: ["arma_bala_extraida"],
      items: ["bala_recamara"],
      animacion: "quitar_bala",
      flagCompletada: "arma_bala_extraida",
    },
  ],

  estadoFinal: {
    requiereFlags: [
      "arma_cargador_extraido",
      "arma_bala_extraida",
    ],
    flags: ["arma_descargada"],
    animacion: "arma_descargada",
  },
};
```

## Flujo de interacción

1. El jugador interactúa con la caja fuerte en el mapa.
2. `BaseScene` detecta la propiedad de Tiled y abre la inspección interactiva.
3. La escena jugable se pausa y se muestra la imagen base.
4. Si alguna flag de progreso ya existe, la escena oculta o muestra las partes correspondientes.
5. Al tocar una zona válida:
   - se marca la zona como completada para evitar dobles disparos;
   - se reproduce la animación;
   - se aplican flags/items/pistas;
   - se comprueba si ya se cumple el estado final.
6. Si se cumple el estado final, se reproduce la animación de feedback y se aplica `arma_descargada`.
7. El jugador cierra con clic fuera o `ESC`; la escena jugable se reanuda.
8. Si vuelve a abrir, el estado se reconstruye desde `bucleState`.

## Animación

### Opción recomendada: capas separadas
Separar el arma en capas:

- `arma_base` (arma sin cargador ni bala, o con las partes ocultas);
- `cargador`;
- `bala_recamara`.

Cada parte se anima con tweens de posición, rotación y alpha. Es más flexible que una animación pre-renderizada porque:

- se puede animar cada zona de forma independiente;
- es fácil reconstruir el estado al reabrir;
- no hay que alinear frames de un spritesheet;
- se pueden agregar sonidos o partículas más adelante.

### Alternativa: spritesheet/atlas
Si el arte ya viene como una secuencia de frames, se puede cargar como spritesheet y usar `this.anims.create` / `sprite.play`. Es más simple si la animación es una sola secuencia cerrada, pero menos flexible para estados parciales.

### Sobre los "tiles"
Los tiles de Tiled están pensados para el mapa, no para animar una interfaz superpuesta. Para esta interacción conviene usar imágenes/capas o un spritesheet, y dejar Tiled solamente para:

- ubicar la caja fuerte en el mapa;
- definir el objeto interactivo;
- guardar la clave de la imagen interactiva.

## Integración con Tiled

Agregar una propiedad opcional nueva, por ejemplo:

```text
interactiveImage = caja_fuerte_arma
```

- `inspectionImage` sigue siendo para imágenes estáticas.
- `interactiveImage` apunta a una definición de `data/interactiveImages.ts`.
- La propiedad se parsea en `systems/interaction.ts` y se agrega a `DatosInteractivo`.
- `BaseScene` abre la escena interactiva si existe `interactiveImage`; si no, mantiene el comportamiento actual con `inspectionImage`.

Las zonas no se definen en Tiled porque son relativas a la imagen y tienen que escalar con ella. Si más adelante hace falta editarlas visualmente, se puede agregar un modo debug que dibuje las formas sobre la imagen.

## Estado y persistencia

Usar los helpers existentes de `data/bucleState.ts`:

- `addFlag`, `hasFlag`;
- `addItem`, `hasItem`;
- `addClue`, `hasClue`.

Flags propuestas:

- `arma_cargador_extraido`;
- `arma_bala_extraida`;
- `arma_descargada`.

Items posibles:

- `cargador`;
- `bala_recamara`.

No hay persistencia en disco: el estado se pierde al recargar, igual que el resto del juego.

## Detección de zonas

Recomendación: una sola imagen interactiva y hit-testing manual.

1. Al hacer `pointerdown` sobre la imagen, convertir las coordenadas del puntero a coordenadas normalizadas de la imagen:
   ```text
   nx = (pointer.x - imagenBounds.left) / imagenBounds.width
   ny = (pointer.y - imagenBounds.top) / imagenBounds.height
   ```
2. Recorrer las zonas y comprobar si el punto cae dentro de la forma.
3. Si cae en una zona válida, ejecutar la acción y detener la propagación para que el clic no cierre la inspección.
4. Si no cae en ninguna zona, no hacer nada.

Ventajas:

- funciona igual con rectángulos, círculos y polígonos;
- no hay que crear un objeto interactivo por zona;
- el layout se recalcula una sola vez;
- el hit-testing sigue siendo correcto al redimensionar.

Alternativa: crear un `Phaser.GameObjects.Zone` por zona y agregarlo a un contenedor escalado. Es más directo para rectángulos, pero más rígido para formas irregulares.

## Reapertura y estados parciales

Al crear la escena:

- si `arma_cargador_extraido` existe, ocultar el cargador y deshabilitar su zona;
- si `arma_bala_extraida` existe, ocultar la bala y deshabilitar su zona;
- si `arma_descargada` existe, mostrar directamente el estado final.

Al completar una zona:

- aplicar la flag correspondiente;
- reproducir la animación;
- comprobar el estado final;
- si el jugador cierra antes de terminar, el estado parcial se conserva.

## Fases de implementación

1. **Generalizar la escena**
   - Mantener la inspección estática actual.
   - Agregar soporte opcional para una definición con zonas.
   - No cambiar el comportamiento de las imágenes sin zonas.

2. **Datos y tipos**
   - Crear `types/interactiveImage.ts`.
   - Crear `data/interactiveImages.ts`.
   - Agregar la propiedad `interactiveImage` a `DatosInteractivo` y a la lectura de Tiled.

3. **Zonas y acciones**
   - Implementar el hit-testing normalizado.
   - Implementar flags/items/pistas.
   - Agregar guardas contra dobles clics.

4. **Animaciones**
   - Implementar las capas del arma.
   - Reproducir la extracción del cargador y de la bala.
   - Implementar la animación final de arma descargada.

5. **Integración en el mapa**
   - Agregar la caja fuerte en Tiled con `interactiveImage = caja_fuerte_arma`.
   - Definir si la caja fuerte es de una sola interacción o reutilizable.

6. **Prueba manual**
   - Abrir y cerrar la inspección.
   - Tocar cada zona y comprobar animación, flags e items.
   - Cerrar antes de completar y reabrir.
   - Completar ambas zonas y comprobar el feedback final.
   - Redimensionar la ventana y repetir.
   - Comprobar que el reloj sigue corriendo y que no hay errores en consola.

## Riesgos y decisiones pendientes

- **Assets:** definir si el arma viene en capas separadas o como spritesheet.
- **Recompensa:** decidir si el cargador y la bala son items, pistas o solo flags.
- **Inventario:** decidir si el arma descargada se agrega al inventario.
- **Errores:** decidir si tocar una zona incorrecta tiene alguna consecuencia.
- **Cierre:** decidir si se puede cerrar antes de completar y si eso conserva el progreso parcial.
- **Caja fuerte:** decidir si requiere una llave/código antes de mostrar el arma.
- **Repetición:** decidir si la interacción es `once` o si se puede volver a abrir para revisar el estado.
- **Animación final:** decidir si se reproduce automáticamente o requiere un último clic.
- **Tiempo:** si el reloj llega a cero durante la animación, la inspección debe cerrarse y mostrar el fin de partida como hoy.

## Nota sobre las pruebas
No usar Chrome headless para las pruebas visuales. Verificar con `npx tsc --noEmit`, `npm run build` y prueba manual en el navegador.
