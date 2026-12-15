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
          nombre: "planos.png",
          imagen: "assets/tiled/tiles/mapa/planos confidencial - TheOnlyOne.png",
          contenido: `PLANOS DEL ESTABLECIMIENTO
--------------------------

Planta baja, primer piso y subsuelo.
Incluye el tendido del reactor y la chimenea.

Uso interno. Prohibida su copia.`,
        },
        {
          id: "emergencia",
          nombre: "emergencia.txt",
          effectsFlags: ["caja_chimenea_conocida"],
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

Comandos:

cd reactor
cat estado.log
./estabilizar.sh
./monitorear.sh`,
          comandos: [
            "cd reactor",
            "cat estado.log",
            "./estabilizar.sh",
            "./monitorear.sh",
          ],
        },
      ],
    },
    {
      id: "personal",
      nombre: "PERSONAL",
      archivos: [
        {
          id: "legajo_valls",
          nombre: "legajo_valls.txt",
          imagen: "assets/tiled/tiles/interior/retrato_inspeccion.png",
          contenido: `EXPEDIENTE 01 — ERNESTO VALLS
Propietario del establecimiento

Foto: retrato del despacho.

Resumen
Fundó la casa en 1930. Vive en el ala este.
Diagnóstico reservado: deterioro cognitivo leve.
Requiere supervisión durante la noche.

Otras personas
El técnico Elías Molina controla su medicación.
Darío Kessler figura como su cuidador nocturno.`,
        },
        {
          id: "legajo_tecnico",
          nombre: "legajo_tecnico.txt",
          contenido: `EXPEDIENTE 02 — ELÍAS MOLINA
Técnico de mantenimiento

Foto: no disponible.

Resumen
Responsable del reactor y del tendido eléctrico.
Se ausentó sin aviso hace dos semanas.
Dejó sus notas y scripts en un pendrive.

Observaciones
La computadora conserva su cuenta y su contraseña.
Nadie firmó su salida.`,
        },
      ],
    },
    {
      id: "incapacitados",
      nombre: "PERSONAL INCAPACITADO",
      archivos: [
        {
          id: "legajo_dario",
          nombre: "legajo_dario.txt",
          imagen: "assets/computer/dario.png",
          contenido: `EXPEDIENTE 03 — DARÍO KESSLER
Operador del reactor / cuidador nocturno

Foto: archivo interno.

Resumen
Ingresó hace tres años. Sin antecedentes.
Baja médica declarada: estrés y agotamiento.
Fue apartado del área técnica tras el incidente del 12/03.
Conserva el acceso al laboratorio por su rol de cuidador.

Otras personas
Ernesto Valls depende de él en el turno noche.
El técnico Elías Molina nunca firmó la baja.`,
        },
        {
          id: "incidente_reactor",
          nombre: "incidente_12-03.txt",
          contenido: `INCIDENTE DEL 12/03
-------------------

Acceso registrado: 02:47 — Darío Kessler.
Sin autorización para operar el reactor.

Se encontraron manipuladas la válvula principal
y la secuencia de enfriamiento.
El registro del panel fue borrado en parte.

Pruebas
- Firma de acceso en la puerta del reactor.
- Herramienta con su identificación junto a la válvula.
- Mensaje en el panel: "no dejes rastro".

Conclusión: responsable del sabotaje.
Expulsado del área técnica.`,
        },
      ],
    },
  ],

  archivoPendrive: {
    id: "notas_topo",
    nombre: "notas_topo.txt",
    contenido: `NOTAS DEL TÉCNICO
-----------------

El reactor se estabiliza desde la terminal.
No hay interfaz gráfica para eso.

Secuencia:

cd reactor
cat estado.log
./estabilizar.sh
./monitorear.sh

Si el reactor ya está estable,
el script de estabilización no hace nada.

No cierres la terminal hasta ver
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
      salida: ["confidencial/  reactor/  personal/  incapacitados/"],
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
