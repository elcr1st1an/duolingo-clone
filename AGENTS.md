# Instrucciones del repositorio — Lingo Educativo

Antes de trabajar en la rama `feature/lingo-educativo`, lee:

- [Estado y continuidad del proyecto](docs/lingo-educativo/ESTADO.md).
- [Cronograma del MVP y criterios de aceptación](docs/lingo-educativo/cronograma-mvp.md).
- [Alcance y arquitectura](docs/lingo-educativo/README.md).
- Para E01, [decisión operativa sobre el entorno de pruebas](docs/lingo-educativo/E01-entorno-pruebas.md): no detener todo por falta de acceso a cPanel; avanzar las verificaciones aisladas y mantener el criterio de aceptación.

Trabaja exclusivamente sobre la rama educativa o una rama derivada de ella para cambios del MVP. No empujes a `main`, no ejecutes el despliegue manual de cPanel desde la rama educativa y no toques bases de datos reales durante desarrollo. Usa datos sintéticos y una base de pruebas separada. Solo publica cuando se autorice expresamente el lanzamiento tras verificar pruebas y respaldo.

Sigue el próximo entregable pendiente; conserva la aplicación actual y adopta cambios incrementales que se puedan probar. No añadas dependencias innecesarias ni copies activos de terceros sin procedencia autorizada. Al finalizar un entregable, actualiza los documentos de estado y cronograma con pruebas, commit, fecha y próximo paso. Si hay bloqueos, informa cuáles son y qué evidencia falta. No avances de fase sin comprobar sus criterios de aceptación.

Estas son instrucciones del proyecto educativo en esta rama, no una autorización para desplegar, modificar servicios ajenos ni cambiar la aplicación de producción.
