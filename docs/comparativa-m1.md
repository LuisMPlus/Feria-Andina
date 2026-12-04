# Comparativa M1 · calcularTotal

## Herramientas usadas
- Herramienta A: Antigravity - Gemini 4 Hydrogen High
- Herramienta B: Github Copilot - Copilot Fusion

## Comparación
| Criterio | Herramienta A | Herramienta B |
|---|---|---|
| Tiempo hasta una versión aceptable | 2 minutos | 3 minutos |
| Correcciones necesarias | Corrección de documentación con JSDoc ![JSDoc](imagenes/correccion-JSDoc.png)| Implementación de JSDoc y que el parámetro de lista sea readonly ![JSDoc y readonly](imagenes/JSDoc-readonly.png)|
| Tests (¿pasan? ¿cubren casos borde?) | Creó los 3 tests en Vitest (carrito vacío, producto con descuento y redondeo, cantidad negativa). No cubren casos bordes ![antigravity tests](imagenes/antigravity-tests.png)| Se crearon y pasaron los 3 tests. Tampoco cubre casos borde ![github copilot tests](imagenes/github-copilot-tests.png)|
| Fidelidad a AGENTS.md | Alta - usó typescript esctricto sin any y el commit sigue Conventional Commits | Cumple las mismas convenciones  |

## Qué acepté, qué corregí y por qué
Acepté la lógica de ambas soluciones que suma los items, aplicando el descuento y el redondeo total usando la constante epsilon. Corregí la opción de github copilot porque no agregó lo que si fue contemplado en antigravity como la breve documentación y la lista readonly

## Un caso borde que el prompt no contemplaba
- Descuento fuera del rango 0 a 1. Por ejemplo un descuento de 1.5 daría un total negativo, o un descuento de -0.2 aumentaría el precio
- Precio negativo o valores no finitos (NaN, Infinity). Esto rompería el total del carrito

## Para qué tarea usaría cada herramienta
- Antigravity: para tareas de planeamiento, respetar reglas del repo (AGENTS.md) e implementación
- Github Copilot: autocompletado rápido, cambios menores o puntuales en el código