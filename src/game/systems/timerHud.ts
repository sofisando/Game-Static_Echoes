import { formatearTiempo } from "./gameClock";

type UIObject = Phaser.GameObjects.Text | Phaser.GameObjects.Container;

function posicionarUI(
  cam: Phaser.Cameras.Scene2D.Camera,
  objeto: UIObject,
  screenX: number,
  screenY: number,
): void {
  const zoom = cam.zoom || 1;

  objeto.setScale(1 / zoom);
  objeto.setScrollFactor(0, 0);
  objeto.setPosition(
    cam.centerX + (screenX - cam.centerX) / zoom,
    cam.centerY + (screenY - cam.centerY) / zoom,
  );
}

export interface TimerHud {
  actualizar(tiempoRestanteMs: number): void;
  destruir(): void;
}

export function createTimerHud(scene: Phaser.Scene): TimerHud {
  const cam = scene.cameras.main;
  const margen = 10;

  const texto = scene.add
    .text(0, 0, formatearTiempo(0), {
      fontFamily: "Courier",
      fontSize: "14px",
      fontStyle: "bold",
      color: "#00ffcc",
      backgroundColor: "#000000cc",
      padding: {
        x: 6,
        y: 3,
      },
    })
    .setResolution(3)
    .setOrigin(1, 0)
    .setDepth(5000);

  posicionarUI(cam, texto, cam.width - margen, margen);

  let ultimoSegundo = -1;

  const actualizar = (tiempoRestanteMs: number) => {
    const totalSegundos = Math.max(0, Math.ceil(tiempoRestanteMs / 1000));

    if (totalSegundos === ultimoSegundo) {
      return;
    }

    ultimoSegundo = totalSegundos;

    texto.setText(formatearTiempo(tiempoRestanteMs));
    texto.setColor(totalSegundos <= 30 ? "#ff5555" : "#00ffcc");
  };

  return {
    actualizar,
    destruir: () => texto.destroy(),
  };
}

export interface TimeUpOverlay {
  mostrar(): void;
  destruir(): void;
}

export function createTimeUpOverlay(
  scene: Phaser.Scene,
  onDismiss: () => void,
): TimeUpOverlay {
  const cam = scene.cameras.main;

  const container = scene.add
    .container(0, 0)
    .setDepth(6000)
    .setVisible(false);

  const fondo = scene.add.rectangle(
    0,
    0,
    cam.width,
    cam.height,
    0x05050a,
    0.82,
  );

  const titulo = scene.add
    .text(0, -50, "SE TERMINÓ EL TIEMPO", {
      fontFamily: "Courier",
      fontSize: "28px",
      fontStyle: "bold",
      color: "#ff5555",
      align: "center",
    })
    .setOrigin(0.5);

  const subtitulo = scene.add
    .text(0, 0, "El caso quedó sin resolver.", {
      fontFamily: "Courier",
      fontSize: "16px",
      color: "#ffffff",
      align: "center",
    })
    .setOrigin(0.5);

  const pista = scene.add
    .text(0, 42, "Hacé clic o tocá para volver a empezar", {
      fontFamily: "Courier",
      fontSize: "13px",
      color: "#00ffcc",
      align: "center",
    })
    .setOrigin(0.5);

  container.add([fondo, titulo, subtitulo, pista]);

  posicionarUI(cam, container, cam.width / 2, cam.height / 2);
  container.setScrollFactor(0, 0, true);

  let mostrado = false;

  const mostrar = () => {
    if (mostrado) {
      return;
    }

    mostrado = true;
    container.setVisible(true);
    scene.input.once("pointerdown", onDismiss);
  };

  const destruir = () => {
    scene.input.off("pointerdown", onDismiss);
    container.destroy();
  };

  return {
    mostrar,
    destruir,
  };
}
