# Retro · Sprint del proyecto integrador

Fecha: 14/12/2026 · Formato: Empezar · Dejar · Seguir

## Empezar
- Asignar explícitamente a una persona revisora apenas se abre un Pull Request.
- Dividir los PRs grandes (más de 300 líneas cambiadas) en entregas más chicas por funcionalidad o capa (API / Front).
- Anotar los bloqueos en el issue correspondiente antes de la reunión de seguimiento para no consumir la daily debatiendo un bug.

## Dejar
- Dejar PRs abiertos más de 48 horas sin aviso ni revisión asignada.
- Resolver decisiones técnicas o cambios de contrato de la API únicamente por chat privado sin dejarlos en el issue o en `docs/openapi.yaml`.
- Tomar varias tarjetas «En curso» en simultáneo en GitHub Projects antes de cerrar la anterior.

## Seguir
- Mantener el pipeline de GitHub Actions (`lint`, `test` y `build`) en verde antes de mergear a `main`.
- Usar el flujo de ramas `feature/<issue>-<nombre>` vinculadas al tablero de GitHub Projects.
- Probar las pantallas en resolución móvil (`375px`) antes de dar por cerrada una historia de usuario.

## Acuerdos de acción

| Acuerdo | Responsable | Se revisa |
| --- | --- | --- |
| Todo PR se asigna a una persona revisora al crearse y se revisa en menos de 24 h hábiles. | [Scrum Master / Rocio Cala] | Inicio del próximo sprint |
| Limitar los PRs a menos de 300 líneas cambiadas; si supera ese tamaño, se justifica en el issue antes de abrirlo. | [Developers / Joaquin Zerpa] | Próxima retrospectiva |
| Toda decisión técnica acordada en el chat se registra el mismo día en el issue o en `docs/` para que quede visible para todo el equipo. | [Developer / Luis Mamaní] | Próxima retrospectiva |