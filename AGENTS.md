# AGENTS.md

## Proyecto
Static Echoes — juego de detective 2D. Phaser 4 + TypeScript + Vite. Código de dominio en español.

## Inicio de sesión (contexto mínimo)
1. Leer este archivo.
2. Leer `docs/cuidados_compu.md`.
3. Leer `docs/CURRENT_TASK.md`.
4. Leer `docs/ARCHITECTURE.md` solo si la tarea toca arquitectura, Tiled o sistemas.
5. Cargar Skills solo si existen y son pertinentes.

No leer documentación de forma indiscriminada.

## Comandos
- `npm install`
- `npm run dev` — servidor en http://localhost:8080
- `npm run build`
- `npx tsc --noEmit`
- CI/deploy usa pnpm (existen `package-lock.json` y `pnpm-lock.yaml`).

## Cuidados de la máquina
- Leer y aplicar `docs/cuidados_compu.md` en cada sesión.
- Por defecto, no ejecutar builds, servidores, navegadores ni pruebas pesadas; son la excepción y requieren pedido explícito o necesidad justificada.
- Mantener el CPU por debajo de 60 °C: ideal 48 °C, aceptable hasta 55 °C. A 60 °C, detener procesos y avisar.
- No dejar procesos en segundo plano; cerrar servidores y navegadores al terminar.

## Verificación (no confundir)
- **Compilación/build:** `npm run build`.
- **Tipos:** `npx tsc --noEmit`.
- **Pruebas funcionales:** manuales en el navegador; no hay suite automatizada.
- Antes de ejecutar una verificación, revisar `docs/cuidados_compu.md`.
- Una tarea no está "verificada" solo por pasar tipos o build. Indicar siempre qué se comprobó y qué quedó pendiente.

## Protección de cambios locales
- Antes de modificar archivos, revisar `git status`.
- Nunca descartar, sobrescribir ni revertir cambios locales preexistentes sin autorización explícita del usuario.
- Preservar modificaciones no relacionadas con la tarea actual.
- No tocar mapas, assets ni configuraciones salvo que la tarea lo requiera.

## Reglas de trabajo
- Investigar antes de modificar. No reescribir sistemas que funcionan ni introducir abstracciones innecesarias.
- Respetar la separación: escenas jugables = subclases de `BaseScene`; lógica en `systems/`; datos en `data/`; tipos en `types/`.
- El contenido del juego (objetos, interacciones, transiciones, spawns) se define en Tiled + `MapConfig`, no hardcodeado en escenas.
- El estado del juego se modifica solo mediante helpers de `data/bucleState.ts`; no mutar los `Set` directamente.
- No agregar dependencias sin consultar.
- Mantener el idioma y estilo del archivo editado (dominio en español; archivos de plantilla en inglés).
- No eliminar logs de depuración existentes salvo pedido explícito.

## Mantenimiento de la memoria
- `AGENTS.md`: solo si cambian reglas o convenciones permanentes.
- `docs/ARCHITECTURE.md`: solo ante cambios arquitectónicos reales.
- `docs/CURRENT_TASK.md`: al finalizar o cambiar una tarea significativa; reemplazar el estado anterior, sin acumular historial.
- `docs/cuidados_compu.md`: solo si cambian las preferencias de temperatura o el protocolo de trabajo.
- Skills: solo procedimientos especializados y reutilizables; no repetir reglas de este archivo.

## Referencias
- Cuidados de la computadora: `docs/cuidados_compu.md`.
- Arquitectura y contrato de Tiled: `docs/ARCHITECTURE.md`.
- Estado actual del desarrollo: `docs/CURRENT_TASK.md`.
