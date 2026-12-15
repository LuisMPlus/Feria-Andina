# Acuerdos de trabajo remoto · Equipo Feria Andina

## 1. Horario de superposición y reuniones
- **Reuniones:** no realizamos reuniones periódicas extra (como dailies); aprovechamos los espacios en vivo de las clases para alinear avances y decisiones generales.
- **Ventana de superposición:** En la tarde 18-20 para coordinar llamadas puntuales si surge un bloqueo.
- **Trabajo asíncrono:** fuera de esa franja trabajamos de forma asíncrona y no se espera respuesta inmediata a mensajes escritos.

## 2. Qué va por cada canal
- **Grupo de WhatsApp:** coordinación del día a día, avisos rápidos, consultas ágiles y aviso al equipo cuando se abre un Pull Request o aparece un bloqueo. Si en WhatsApp se acuerda una decisión técnica importante, se registra ese mismo día en el issue correspondiente o en `docs/` para que no se pierda en el chat.
- **Servidor de Discord:** llamadas rápidas (síncronas) únicamente para destrabar bloqueos que no se resolvieron en pocos mensajes, resolver conflictos de merge o atender urgencias (por ejemplo, `main` roto cerca de una entrega).
- **GitHub (Organización · repositorio grupal):** fuente de verdad del código y las tareas.
  - **Issues:** registro de tareas, bugs, criterios de aceptación y preguntas técnicas con contexto.
  - **Pull Requests:** entrega de cambios, revisión de código y comentarios técnicos sobre el diff.
- **Documentación (`README.md` y carpeta `docs/`):** memoria compartida del proyecto (cómo levantar el entorno, acuerdos de trabajo, retrospectivas, especificación OpenAPI y decisiones).

## 3. Tiempos de respuesta y flujo de Pull Requests
- **Ramas:** trabajamos en ramas por tarea dentro del repositorio grupal de la organización (`feature/<issue>-<nombre>` o `fix/<issue>-<nombre>`).
- **Apertura de PR:** quien abre el PR vincula el issue (`Closes #N`), describe qué cambia, por qué y cómo probarlo, asigna a una persona revisora y avisa por el grupo de WhatsApp.
- **Tiempo máximo de review:** menos de 24 horas hábiles desde la apertura del PR.
- **Respuestas en WhatsApp e Issues:** dentro de las 24 horas hábiles.

## 4. Definición de terminado (Definition of Done)
Una tarea o historia de usuario se considera **terminada** solo cuando cumple todos estos puntos:
- [ ] Cumple los criterios de aceptación definidos en el issue.
- [ ] Incluye tests en verde y respeta TypeScript estricto (sin `any`).
- [ ] El pipeline de CI en GitHub Actions pasa en verde (`lint`, `test` y `build`).
- [ ] Cuenta con al menos un review aprobado por otra persona del equipo en el PR.
- [ ] La documentación afectada (`README.md` o archivos en `docs/`) quedó actualizada.

## 5. Revisión de acuerdos
- Revisamos este documento en cada retrospectiva para verificar si se cumplió y ajustarlo según lo que necesite el equipo.