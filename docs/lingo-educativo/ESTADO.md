# Estado y continuidad — Lingo Educativo

**Corte:** 31 de diciembre de 2026.  
**Decisión del proyecto:** el responsable docente y su asistente acuerdan construir un MVP por pequeños entregables verificados. Meta tentativa: 29/01/2027; ritmo flexible, sin apresurar cambios. Se prefiere cerrar y probar un bloque antes de pasar al siguiente.

## Qué estamos construyendo

Lingo Educativo adapta el Lingo actual para el repaso académico de estudiantes de informática. Se conserva la interfaz limpia y móvil, la experiencia gamificada y el motor de ejercicios; se elimina la dependencia de mecánicas de idiomas, corazones y moneda como requisito para estudiar. El docente podrá crear lecciones y ejercicios a partir de materiales propios, revisar resultados de IA antes de publicar, asignar contenido por materia/curso/sección y consultar progreso real.

La unidad piloto será estructuras repetitivas: comparaciones y condiciones, introducción a ciclos, FOR, WHILE, DO WHILE, diferencias y reto integrador. No se escribe una aplicación distinta para cada asignatura: se reutilizan los motores y se cambia el contenido.

## Fuente de verdad

1. [Cronograma del MVP, entregables, dependencias y aceptación](cronograma-mvp.md): actualizar el seguimiento y las fechas reales en cada cierre.
2. [Base técnica y alcance](README.md): arquitectura y componentes.
3. [Catálogo de los otros clones](referencias.md): referencias verificadas; no mezclar stacks ni redistribuir activos con licencia incierta.
4. [Boceto visual de la unidad](propuesta-ciclos.webp): referencia, no pantalla ya implementada.

## Estado verificado

- Rama de trabajo: `feature/lingo-educativo`, creada desde `main` en `2c72b49811df06b42a7f7ff9577888238d0796c5`.
- E00 aceptado técnicamente: commit `86c752e1a25fef52c9373f6394e8561f8e2975bc`. Se agregaron seis componentes visuales reutilizables, funciones auxiliares, cuatro pruebas, catálogo y maqueta. La compilación pasó; las cuatro pruebas pasaron; el kit aún no está conectado a la navegación ni a las lecciones.
- Cronograma inicial registrado en `5f0fe290a1185cd9f9cbccb4441bb12de3149b1e`: 4 sprints, 10 entregables E00–E09, 1/10 técnicamente aceptado. El 15/01 es la meta de primera unidad funcional sin IA y el 29/01 la meta de decisión de piloto/lanzamiento.
- No se modificó `main`, no se desplegó la rama, no se realizaron migraciones ni se modificaron las cuentas o datos del servidor.
- La arquitectura montada es Next.js/Node.js + MySQL en cPanel. El backend Python sigue en GitHub como legado; aún se debe verificar si hay servicios activos que puedan desactivarse. No se agrega ni se retira infraestructura sin verificar.
- E01 en curso: el remoto se actualizó por `fetch` y fast-forward preservando los cambios locales. Añadida una protección que detiene el DDL en desarrollo si el destino de pruebas no está declarado y no coincide con los identificadores explícitos; 11/11 pruebas y build aprobados tras recuperar y reforzar los cambios de Codex en la nube. Se verificó el rechazo HTTP 500 frente a un destino de prueba sintético incorrecto en el build optimizado.
- Aún no existe evidencia de base MySQL de pruebas, permisos restringidos, sesión autenticada de cPanel ni persistencia/recuperación. No se instaló motor en la Mac. MariaDB 11.8.9 fue inicializado en un datadir temporal de nube, pero no pudo arrancar por restricción del socket Unix. Se preparó el smoke test de integración; falta ejecutarlo con una base independiente, y verificar respaldo y recuperación en hosting. Nunca se conectó a producción.

## Próximo paso: completar E01 — entorno seguro de pruebas

Continuar E01 desde el [protocolo operativo](E01-entorno-pruebas.md):

1. Comprobar estado actual de la rama, producción y servicios de hosting sin cambiar nada.
2. Confirmar separación de MySQL de producción y entorno de pruebas; crear estructura aislada y datos sintéticos, sin copiar datos personales innecesarios.
3. Asegurar que las pruebas y migraciones nunca apuntan a producción; documentar respaldo, configuración y procedimiento de recuperación.
4. Comprobar inicio/cierre de sesión con docente y estudiantes de dos grupos, persistencia, compilación y ausencia de cambios en producción.
5. Informar evidencia técnica y mostrar el resultado. Solo entonces comenzar E02.

La estimación 04–05/01 no es una restricción; puede adelantarse con acceso seguro y tiempo disponible. No hay trabajo automático iniciado ni fecha de despliegue comprometida. Mientras falten sesión autenticada de cPanel y una base de pruebas inequívoca, mantener E01 bloqueado y no intentar conexiones ni cambios con accesos inciertos.

## Reglas de colaboración

- Cada bloque tiene prueba, commit identificable, fecha real, resultado de verificación y criterio de aceptación. Actualizar el cronograma y este estado al cerrar un entregable o cambiar una decisión.
- No avanzar por entusiasmo: si algo no funciona, resolverlo o documentar el bloqueo y ajustar el cronograma.
- No desplegar a producción ni ejecutar el workflow de publicación manual desde la rama educativa. Las actualizaciones a `main` requieren decisión y autorización de lanzamiento, pruebas, respaldo y plan de rollback.
- Mantener las funciones útiles existentes y no borrar datos de demostración, usuarios o historial sin decisión expresa; retirar o esconder con cambios reversibles. Los sonidos existentes se mantienen en la base; cualquier recurso nuevo requiere procedencia autorizada.
- Mantener las mejoras modulares, sin duplicar plataformas, sin hardcode de materias, sin dependencias innecesarias y sin render pesado en el computador personal. No guardar contraseñas, tokens ni información de estudiantes en el repositorio.
- En cada nueva conversación de este proyecto, revisar este estado y el cronograma antes de proponer o implementar cambios; preguntar únicamente por decisiones que el estado y el código no resuelven.

**Última decisión de sesión:** E01 está en curso. El asistente coordina directamente las verificaciones para no pedir al responsable reenviar respuestas entre chats. Pendiente disponer de cPanel o un MySQL aislado utilizable.
