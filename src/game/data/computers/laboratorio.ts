import { ComputadoraConfig } from "../../types/computer";

export const computadoraLaboratorio: ComputadoraConfig = {
  id: "laboratorio",
  usuario: "detective",
  password: "4729",

  carpetas: [
    {
      id: "confidencial",
      nombre: "CONFIDENCIAL",
      archivos: [
        {
          id: "registro_reactor",
          nombre: "registro_reactor.txt",
          contenido: `REGISTRO DEL REACTOR
-------------------

Última revisión: 03:12
Responsable: turno nocturno

La presión subió por encima del límite seguro.
El sistema de enfriamiento no responde.

No es una falla normal.
Alguien manipuló la válvula principal.`,
        },
        {
          id: "informe_sabotaje",
          nombre: "informe_sabotaje.txt",
          contenido: `INFORME INTERNO
---------------

El acceso a la sala del reactor fue registrado
fuera del horario permitido.

No hay cámaras en el pasillo inferior.
La puerta no fue forzada.

El responsable conocía el mantenimiento
y sabía qué cables cortar.`,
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
          id: "correo",
          nombre: "correo.txt",
          contenido: `DE: jefe.seguridad
PARA: turno.noche

Necesito que nadie entre al laboratorio
hasta que termine la revisión.

El técnico dejó sus notas en un pendrive.
No las pierdas.`,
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
