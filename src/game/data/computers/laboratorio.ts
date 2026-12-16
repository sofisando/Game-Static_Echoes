import { ComputadoraConfig } from "../../types/computer";

export const computadoraLaboratorio: ComputadoraConfig = {
  id: "laboratorio",
  usuario: "admin",
  password: "4729",

  carpetas: [
    {
      id: "confidencial",
      nombre: "CONFIDENCIAL",
      archivos: [
        {
          id: "planos",
          nombre: "planos_confidenciales.png",
          imagen: "assets/tiled/tiles/mapa/planos confidencial - TheOnlyOne.png",
          contenido: `PLANOS CONFIDENCIALES
---------------------

Acceso oculto.
Conexión con la oficina.

Uso interno. Prohibida su copia.`,
        },
        {
          id: "emergencia",
          nombre: "emergencia.txt",
          contenido: `PROTOCOLO DE EMERGENCIA
-----------------------

Elementos de emergencia ocultos.

Caja metálica con candado en la cara interna
de la chimenea de la sala principal.

Combinación del candado: 1 9 3 0

Contiene la llave del pasadizo y una copia
de los planos.

Última revisión: técnico de mantenimiento.`,
        },
      ],
    },
    {
      id: "reactor",
      nombre: "REACTOR",
      archivos: [
        {
          id: "estado",
          nombre: "estado.log",
          contenido: `[REACTOR]
Presión: CRÍTICA
Temperatura: ALTA
Estado: INESTABLE

Se requiere intervención manual.`,
        },
        {
          id: "protocolo",
          nombre: "protocolo.txt",
          contenido: `PROTOCOLO DE ESTABILIZACIÓN
---------------------------

1. Entrar al directorio del reactor.
2. Revisar el estado actual.
3. Ejecutar el script de estabilización.
4. Monitorear el resultado.

Los comandos exactos están en el pendrive
de mantenimiento.`,
        },
      ],
    },
    {
      id: "personal",
      nombre: "PERSONAL",
      archivos: [
        {
          id: "legajo_benitez",
          nombre: "legajo_benitez.txt",
          imagen:
            "assets/tiled/tiles/interior/retrato_abuelo_benitez_Horacio_Ernesto.png",
          contenido: `EXPEDIENTE 01 — BENÍTEZ, HORACIO ERNESTO
64 años
Mantenimiento del reactor y de la casa — turno diurno

Resumen
Trabaja en la organización desde hace más de veinte años.
Se ocupa del mantenimiento del reactor y de la casa durante el día.
Diagnóstico reservado: Alzheimer en etapa inicial.
Deterioro cognitivo leve, con compromiso de la memoria reciente.
Mantiene su autonomía y sus rutinas con recordatorios escritos.
Guarda sus notas y los comandos de la terminal en un pendrive.`,
        },
        {
          id: "legajo_molina",
          nombre: "legajo_molina.txt",
          imagen: "assets/tiled/tiles/interior/retrato_tecnico.png",
          contenido: `EXPEDIENTE 02 — ELÍAS MOLINA
Técnico de mantenimiento

Resumen
Ingresó hace ocho años.
Responsable del tendido eléctrico y del mantenimiento del reactor.
Trabaja en el turno diurno junto a Benítez.
Realiza las revisiones periódicas de los sistemas.`,
        },
        {
          id: "legajo_kessler",
          nombre: "legajo_kessler.txt",
          imagen: "assets/tiled/tiles/interior/retrato_topo.png",
          contenido: `EXPEDIENTE 03 — DARÍO KESSLER
Operador del reactor / cuidador nocturno

Resumen
Ingresó hace tres años.
Fue expulsado del área del reactor e incapacitado para
las tareas correspondientes por malas prácticas e incidentes.
Informes de agresividad y condición médica compleja.
Registro de acceso no autorizado a las 02:47.`,
        },
        {
          id: "legajo_quiroga",
          nombre: "legajo_quiroga.txt",
          imagen: "assets/tiled/tiles/interior/retrato_doctora.png",
          contenido: `EXPEDIENTE 04 — DRA. MARIANA QUIROGA
Médica de la organización

Resumen
Ingresó hace doce años.
Responsable del seguimiento de la salud del personal.
Realiza los controles periódicos y los informes médicos reservados.`,
        },
        {
          id: "legajo_marta",
          nombre: "legajo_marta.txt",
          imagen: "assets/tiled/tiles/interior/retrato_abuela.png",
          contenido: `EXPEDIENTE 05 — MARTA BENÍTEZ
Ama de llaves

Resumen
Ingresó hace quince años.
Responsable del orden y la limpieza de la casa.
Organiza las compras y las comidas del personal.`,
        },
        {
          id: "legajo_lucia",
          nombre: "legajo_lucia.txt",
          imagen: "assets/tiled/tiles/interior/retrato_joven.png",
          contenido: `EXPEDIENTE 06 — LUCÍA FERREYRA
Asistente administrativa

Resumen
Ingresó hace dos años.
Se ocupa de los registros, los turnos y la documentación interna.`,
        },
      ],
    },
  ],

  archivoPendrive: {
    id: "notas_benitez",
    nombre: "notas_ernesto.txt",
    contenido: `NOTAS DE ERNESTO
----------------
Comandos para la terminal del reactor.

Si no me acuerdo, revisar acá.

cd reactor
cat estado.log
./estabilizar.sh
./monitorear.sh

El reactor se estabiliza desde la terminal.
No hay interfaz gráfica para eso.

No cerrar la terminal hasta ver
el resultado de ./monitorear.sh.`,
    comandos: [
      "cd reactor",
      "cat estado.log",
      "./estabilizar.sh",
      "./monitorear.sh",
    ],
  },

  comandos: [
    {
      comando: "ls",
      salida: ["confidencial/  reactor/  personal/"],
    },
    {
      comando: "cd reactor",
      salida: ["Directorio actual: /reactor"],
    },
    {
      comando: "cd ..",
      salida: ["Directorio actual: /"],
    },
    {
      comando: "cat estado.log",
      salida: [
        "[REACTOR] Presión: CRÍTICA",
        "[REACTOR] Temperatura: ALTA",
        "[REACTOR] Estado: INESTABLE",
      ],
    },
    {
      comando: "./estabilizar.sh",
      salida: [
        "Ejecutando estabilizar.sh...",
        "Ajustando presión...",
        "Reactor estabilizado.",
      ],
      effectsFlags: ["reactor_estabilizado"],
    },
    {
      comando: "./monitorear.sh",
      salida: ["Reactor inestable. Ejecutá ./estabilizar.sh."],
    },
  ],
};
