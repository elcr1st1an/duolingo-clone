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

## Avance local — 31/12/2026

- Rama `feature/lingo-educativo` sincronizada por fast-forward con el commit remoto `b4e98fa`; cambios locales de documentación preservados.
- `frontend/src/lib/server/database-safety.ts` y la llamada previa al DDL en `db.ts` rechazan un modo distinto de `test`, variables incompletas, diferencias entre el destino real y el destino de pruebas declarado, y coincidencia con el host/base de producción declarados. En producción (`NODE_ENV=production`) el control no cambia el flujo actual.
- `.env.example` enumera las variables de identificación, vacías y sin credenciales. No existe `.env.local` en este worktree.
- `frontend/tests/database-safety.test.mjs`: cuatro casos cubren destino de prueba válido y rechazos de configuración ausente, destino no coincidente y destino de producción.
- Verificación local: 8 pruebas (4 de seguridad + 4 de presentación), todas aprobadas; `npm run build` aprobado; `git diff --check` aprobado.
- No se encontró Docker, MySQL, MariaDB ni `mysqld` instalado en la Mac; no se instaló software. No se observó una sesión autenticada de cPanel. No se inició la app ni se abrió conexión MySQL.

## Protocolo de integración pendiente

Al disponer de una instancia MySQL/MariaDB de pruebas autorizada, establecer en su entorno privado, nunca en Git, `LINGO_DB_MODE=test`, `MYSQL_HOST`, `MYSQL_DATABASE`, `MYSQL_USER` y `MYSQL_PASSWORD`; duplicar la identidad del destino en `LINGO_TEST_DB_HOST`/`LINGO_TEST_DB_NAME` y declarar los identificadores verificados de producción en `LINGO_PRODUCTION_DB_HOST`/`LINGO_PRODUCTION_DB_NAME`. Usar una base y una cuenta limitadas a pruebas. No copiar credenciales ni datos personales de producción.

Antes de iniciar la aplicación, comprobar que el nombre del host y de la base de pruebas coinciden con los valores declarados, que ambos difieren del destino de producción y que la cuenta no tiene permisos sobre la base publicada. Entonces inicializar únicamente esa base y ejecutar pruebas sintéticas: registro/inicio/cierre del docente, dos grupos con estudiantes de prueba, persistencia tras reinicio y separación de acceso entre grupos; exportar y restaurar el respaldo dentro del entorno de pruebas. Guardar evidencia de consultas de identidad del servidor y conteos de prueba sin volcar contraseñas ni información de usuarios.

**Pendiente para aceptar E01:** crear/verificar efectivamente la base independiente, confirmar privilegios restringidos, revisar servicios y recuperación de cPanel y ejecutar los casos de integración. La Mac no tiene motor local instalado y el navegador no muestra sesión de cPanel, así que estos pasos esperan infraestructura disponible o acceso autenticado; no se simularán como completados.


## Validación adicional en nube — 31/12/2026

- Recuperados los siete archivos modificados en el worktree local, conservando los originales. Se mantienen los cambios de Codex y se reforzó la protección: el modo de pruebas se valida también con el build optimizado (`NODE_ENV=production`), se rechaza el nombre de la base publicada aunque cambie el alias del host, y el modo de producción exige entorno y destino explícitos. En un futuro despliegue autorizado, configurar `LINGO_DB_MODE=production` y los identificadores correspondientes antes de iniciar la versión; **no modificar ahora el entorno actual**.
- 11/11 pruebas unitarias aprobadas, `npm run build` y `git diff --check` aprobados. Prueba de aplicación compilada: configuración sintética incorrecta devolvió HTTP 500 y registro explícito de rechazo antes del DDL. No se usaron credenciales reales.
- Se descargaron paquetes oficiales de MariaDB 11.8.9 en la nube y se inicializó un datadir aislado. El arranque quedó bloqueado por la restricción del socket Unix del entorno (Operation not permitted); no hay conexión SQL aprobada ni prueba de permisos/persistencia/recuperación. No se instaló software en la Mac.
- Preparado `frontend/scripts/e01-smoke.mjs` (sintaxis verificada, ejecución pendiente contra una instancia real). El script verifica dos grupos sintéticos, autenticación, roles, asignación persistida y que las sesiones no se puedan sustituir por la de otro usuario. **No prueba todavía la autorización de contenido por materia, que pertenece a E03.**
- Para continuar, abrir cPanel y usar una base independiente de Lingo disponible solo para el entorno de pruebas; verificar usuario restringido y recuperación desde respaldo. Configurar una aplicación de staging con la rama educativa (sin publicar sobre el dominio actual). No abrir MySQL de producción a Internet.

### Ejecutar el smoke test cuando exista el staging

Usar variables privadas del proceso (no subir un archivo de credenciales a Git): `LINGO_E01_TEST_ORIGIN` y `LINGO_E01_EXPECTED_TEST_ORIGIN` iguales a la URL verificada de staging; `LINGO_E01_PRODUCTION_ORIGIN` correspondiente al dominio publicado; `LINGO_E01_CONFIRM=isolated-test`; correo docente sintético terminado en `@example.invalid`, contraseña y token de activación exclusivos del staging (`LINGO_E01_TEACHER_EMAIL`, `LINGO_E01_TEACHER_PASSWORD`, `LINGO_E01_TEACHER_SETUP_TOKEN`). El correo debe estar autorizado en el entorno de staging. Ejecutar desde frontend:

```sh
node --test tests/*.test.mjs
npm run build
node scripts/e01-smoke.mjs
```

Completar aparte el reinicio, respaldo y restauración de la base sintética. Guardar resultados sin contraseñas ni datos personales.

## Infraestructura cPanel verificada — 31/12/2026

- Producción: Node.js 20.20.2 iniciado en `lingo.x.net.do` y base `xnetdo_lingo_app` con usuario propio. Python 3.11.18 legado en `api.lingo.x.net.do` permanece iniciado; no se modificó.
- Creada base `xnetdo_lingo_edu_test` inicialmente vacía y usuario homónimo, con SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX y REFERENCES exclusivamente en esa base. No se concedieron permisos a producción ni acceso remoto MySQL.
- Creado subdominio `lingo-educativo-test.x.net.do` con document root separado y aplicación Node 20 en modo Development, raíz `lingo-edu-test-app/frontend`, inicio `server.js` y `LINGO_DB_MODE=test`. Credenciales privadas únicamente en cPanel. El certificado HTTPS y el funcionamiento aún deben verificarse.
- Workflow nuevo `.github/workflows/deploy-staging.yml`: compila, ejecuta las pruebas y sube solo a la raíz de staging desde `feature/lingo-educativo`. El workflow de producción queda separado y protegido a `main`.
- Falta confirmar despliegue de staging, conexión a MySQL, smoke test real y recuperación de respaldo. E01 sigue en curso.
