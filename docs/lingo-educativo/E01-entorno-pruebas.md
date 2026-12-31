# E01 — decisión operativa sobre el entorno de pruebas

**Aclaración del 31/12/2026:** la falta de una base de pruebas ya creada es el trabajo de E01, no un motivo para detener todos sus pasos. No reinstalar la aplicación publicada ni su infraestructura.

## Lo que ya existe

- Lingo actual usa Next.js/Node.js, MySQL y cPanel; la base de producción existente está documentada en el README original. No conectarle el nuevo código, porque inicializa y puede modificar el esquema.
- Python es una implementación anterior de referencia. No modificarla, reinstalarla ni retirarla sin confirmar qué servicios usa el hosting.
- E00 completo: rama educativa, recursos y pruebas. Un nuevo worktree local confirmó npm ci, las cuatro pruebas, build y diff check; esto es evidencia del código, no prueba de integración con MySQL.

## Secuencia del E01 sin bloquear trabajo reversible

1. Verificar rama y preservar cualquier cambio local. Leer `ESTADO.md` y cronograma; si existen cambios locales, no resetear ni sobrescribirlos. Consultar esta aclaración desde el remoto si es necesario.
2. Revisar configuración existente y el inicializador de MySQL. Preparar configuración y migraciones versionadas; establecer y probar una protección que rechace explícitamente el nombre/host de producción y cualquier conexión no identificada antes de cambios.
3. Preparar datos sintéticos y guion de pruebas de integración: docente, dos grupos, inicio/cierre de sesión, persistencia, aislamiento y respaldo/restauración en entorno aislado.
4. Si hay un MySQL/MariaDB de pruebas compatible ya disponible, verificar que es independiente y usarlo. Si no, levantar un entorno temporal de pruebas en una computadora de desarrollo adecuada **sin usar producción ni instalar software en la Mac personal sin autorización**. Usar nube o un servicio aislado ya autorizado cuando sea viable. No adoptar otro motor de base de datos para simular MySQL.
5. Cuando haya acceso autenticado y autorización al cPanel, revisar la aplicación Node existente y preparar una base MySQL separada de pruebas dentro del hosting, sin modificar la base publicada. Verificar su nombre, usuario limitado y conexión; no crear ni ejecutar migraciones en una base desconocida. No pedir contraseñas en el chat; usar opciones de acceso autorizadas.
6. Ejecutar las pruebas contra la base independiente y documentar evidencia; verificar que la configuración de despliegue de la rama no puede publicar por error en producción. La producción y su base siguen intactas.
7. E01 se mantiene en curso mientras falte evidencia de integración y recuperación. Si cPanel no está accesible, avanzar con los pasos 1–4 y reportar únicamente lo que realmente falta; no inventar una verificación ni avanzar a E02 sin que se acepte E01.

**Prioridad:** reutilizar lo existente, no duplicar servidores, no detener el trabajo de código por ausencia momentánea del panel. El cierre técnico del entorno aislado y la futura publicación en cPanel son verificaciones distintas: antes de anunciar que el entorno de hosting está listo, confirmar el acceso y la conexión reales. Ninguna publicación a producción se autoriza por este documento.
