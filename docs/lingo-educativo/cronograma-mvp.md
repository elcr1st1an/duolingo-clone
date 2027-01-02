# Lingo Educativo — cronograma de implementación del MVP

> **Estado:** planificación propuesta al 31/12/2026. E00 y E01 están aceptados técnicamente; E02 está en revisión visual y E03–E09 están pendientes. Fechas objetivo, no promesa de entrega. No se publicará en producción sin autorización y verificación.

**Objetivo:** que Cristian cree y publique una unidad de refuerzo a partir de sus materiales de clase, y que un grupo pueda estudiar, practicar y recibir repaso, con seguimiento docente.

**Arquitectura:** aprovechar la aplicación y MySQL existentes; separar responsabilidades dentro del mismo proyecto, sin microservicios, Python nuevo ni otra base de código. Trabajar en `feature/lingo-educativo` con una base aislada de pruebas; conservar `main` y el sitio publicado.

**Tecnología:** Next.js 14, React 18, TypeScript, Tailwind, Zustand, MySQL, cPanel y GitHub Actions. IA a través de un adaptador de servidor; proveedor y presupuesto por definir.

**Especificación de referencia:** [Base educativa](README.md) · [Referencias auditadas](referencias.md) · [Diseño conceptual](propuesta-ciclos.webp).

## 1. Alcance exacto del MVP

**Decisión 02/01/2027:** el MVP incluye tres rutas visuales (Islas de conocimiento, Estaciones de aprendizaje y Sendero clásico); Circuito de código PCB se reserva para MVP 2.0 y no bloquea E02 ni el piloto. La revisión de diseño se hará en orden: rutas, sistema visual global, pantallas de estudiante, lecciones, panel docente y seguimiento; la implementación funcional conserva las dependencias y criterios E02–E07.

- Una asignatura inicial: Programación / Desarrollo de aplicaciones; dos grupos sintéticos para probar aislamiento, un grupo piloto autorizado.
- Una unidad completa de estructuras repetitivas: condiciones/comparaciones, introducción a ciclos, FOR, WHILE, DO WHILE, comparación y reto integrador.
- Lecciones cortas de lectura, ejemplo y ejercicios. Cinco tipos de ejercicios existentes adaptados, más verdadero/falso y ordenar pasos cuando se pueda reutilizar su motor.
- Docente: gestionar asignaturas, asignarlas a grupos, editar borradores, cargar PPTX/PDF con texto extraíble o texto manual, seleccionar actividades/dificultad, generar borrador con IA, revisar y publicar.
- Estudiante: ingresar, ver contenidos permitidos, aprender, practicar, recibir retroalimentación y continuar sin bloqueos por vidas.
- Progreso por unidad, lección y pregunta/concepto; repaso de errores con preguntas revisadas previamente, sin llamada a IA por cada respuesta.
- Diseño responsive, navegación limpia, animaciones ligeras, modo de movimiento reducido.
- El MVP **no** contiene tienda, gemas, penalizaciones por vidas, ligas, suscripciones, clasificación global, app de tiendas, ejecución de código arbitrario, chat IA libre ni OCR de documentos escaneados.

## 2. Línea base del cronograma

Inicio objetivo: **lunes 04/01/2027**. Meta de piloto listo: **viernes 29/01/2027**. Cuatro sprints semanales; 18–20 sesiones de trabajo estimadas, sujetas a acceso, revisiones y complejidad. Se reserva el viernes 08/01 para estabilización y el 29/01 para decisión de lanzamiento. Si un entregable falla, se corrige antes de iniciar los que dependan de él. Nada de cambiar estado a «terminado» solo porque hay un commit.

| ID | Entregable | Inicio | Fin objetivo | Depende de | Estado |
|---|---|---|---|---|---|
| E00 | Rama y kit visual | 31/12 | 31/12 | — | ✅ Aceptado técnicamente |
| E01 | Entorno de pruebas seguro | 04/01 | 05/01 | E00 | ✅ Aceptado técnicamente 31/12 |
| E02 | Lingo simplificado y sin penalizaciones | 06/01 | 07/01 | E01 | En curso · Sendero clásico y sistema visual; PCB diferido |
| — | Revisión y margen del sprint 1 | 08/01 | 08/01 | E02 | Pendiente |
| E03 | Asignaturas, grupos, publicación y accesos | 11/01 | 12/01 | E01–E02 | Pendiente |
| E04 | Unidad manual de ciclos y motor de evaluación | 13/01 | 15/01 | E03 | Pendiente |
| E05 | Biblioteca y extracción de material | 18/01 | 19/01 | E03–E04 | Pendiente |
| E06 | Generación IA + revisión y publicación | 20/01 | 22/01 | E05 | Pendiente |
| E07 | Repaso y panel de progreso | 25/01 | 26/01 | E04–E06 | Pendiente |
| E08 | Prueba de punta a punta y piloto | 27/01 | 28/01 | E01–E07 | Pendiente |
| E09 | Decisión y preparación de lanzamiento | 29/01 | 29/01 | E08 | Pendiente |

### Gantt (enero 2027)

```mermaid
gantt
    title Lingo Educativo · ruta crítica del MVP
    dateFormat YYYY-MM-DD
    axisFormat %d/%m
    section Sprint 1 · Base
    Entorno aislado (E01) :e01, 2027-01-04, 2d
    Interfaz y avance sin bloqueos (E02) :e02, 2027-01-06, 2d
    Margen y revisión :2027-01-08, 1d
    section Sprint 2 · Aprendizaje
    Asignaturas y grupos (E03) :e03, 2027-01-11, 2d
    Unidad manual y evaluación (E04) :e04, 2027-01-13, 3d
    section Sprint 3 · Docente e IA
    Materiales (E05) :e05, 2027-01-18, 2d
    Generar y publicar (E06) :e06, 2027-01-20, 3d
    section Sprint 4 · Validación
    Progreso y repaso (E07) :e07, 2027-01-25, 2d
    QA y piloto (E08) :e08, 2027-01-27, 2d
    Decisión de lanzamiento (E09) :milestone, e09, 2027-01-29, 0d
```

## 3. Entregables y criterios de aceptación

### E00 — Rama y recursos (verificado el 31/12)

- [x] Crear `feature/lingo-educativo` desde `main` @ `2c72b49811df06b42a7f7ff9577888238d0796c5`.
- [x] Añadir kit de seis componentes visuales propios, referencias y mockup; sin cambiar la aplicación existente.
- [x] Ejecutar las cuatro pruebas de presentación y compilación de Next.js (aprobadas).
- [x] Comprobar que `main` quedó intacta y no hubo despliegue.
- Evidencia: commit `86c752e1a25fef52c9373f6394e8561f8e2975bc`.

### E01 — Entorno de pruebas seguro (verificado el 31/12)

**Registro de avance — 31/12/2026:** rama `feature/lingo-educativo` sincronizada por fast-forward con el remoto, conservando cambios de documentación; `npm ci` completado, 11/11 pruebas (7 de seguridad de DB y 4 de presentación) aprobadas, `npm run build` y `git diff --check` aprobados. Se añadió protección de DDL contra destinos de prueba no declarados, no coincidentes o iguales a producción. El workflow de publicación automática está limitado a `main`; no se ejecutó `workflow_dispatch` ni se modificó producción. Estas pruebas locales no satisfacen por sí solas la aceptación de E01.

**Cierre técnico (31/12):** entorno exclusivo con HTTPS, base MariaDB de pruebas y permisos limitados; build, 11 pruebas, verificación manual de docente, dos estudiantes de grupos diferentes y estudiante sin grupo; reinicio y recuperación real (15 tablas, 390 filas). [Evidencia detallada y procedimiento](E01-entorno-pruebas.md). No se modificó producción. Se identificó un ajuste de estado de sesión del cliente que debe cerrarse al iniciar E02.

**Trabajo**
- [x] Verificar servicios Node y Python activos; se conservan ambos sin cambios (no retirar legado sin confirmar dependencias).
- [x] Preparar MySQL de pruebas separado, con acceso restringido y datos ficticios; exportar estructura y respaldo autorizado sin mover datos personales a servicios externos.
- [x] Verificar inicializador y protección de destino versionados; comprobar nombre/conexión antes del DDL. Nuevas migraciones se versionarán por entregable. No tocar producción.
- [x] Configurar build y ejecución en pruebas sin habilitar publicación automática de la rama a cPanel publicado.
- [x] Crear casos de prueba con docente, estudiantes de dos grupos y una cuenta sin grupo; verificar inicio/cierre de sesión y permisos de servidor.

**Aceptación:** login funciona en pruebas, los datos escritos en la base de pruebas persisten y no aparecen en producción. Compilación aprobada y respaldo/migración verificables. Usuario recibe enlace de pruebas o demostración.

### E02 — Interfaz limpia y avance libre (06–07/01)

**Avance 31/12:** [maqueta navegable aislada, verificación y secuencia por bloques](E02-diseno-visual.md), pendiente de aprobación visual. No se integró frontend ni se modificó producción.

**Trabajo**
- [ ] Corregir el retorno aparente a login tras registro o cambio de cuenta detectado en staging; verificar el acceso directo sin recarga para docente y estudiantes.
- [ ] Simplificar navegación de escritorio y móvil: Aprender, Practicar, Perfil, Ajustes y Administración solo para docente.
- [ ] Quitar tienda, gemas, publicidad de suscripción y clasificación visible; deshabilitar operaciones de compra/recarga no necesarias.
- [ ] Desvincular corazones y cofres del acceso/avance. Conservar registros antiguos, XP y rachas motivadoras, sin condiciones comerciales para estudiar.
- [ ] Integrar robot, mensajes de ayuda, carga visual y barra de progreso del kit.

**Aceptación:** un estudiante con cero vidas antiguas puede iniciar, equivocarse, terminar y avanzar. No existe bloqueo por cofre o monedas. Los menús y rutas retiradas no invitan a comprar. Funciona en móvil y escritorio; reducir movimiento respeta accesibilidad.

### E03 — Materias, unidades, grupos y permisos (11–12/01)

**Trabajo**
- [ ] Agregar modelo de materias y asignaciones materia–grupo; asociar unidades a materia, con estados borrador/publicado y orden.
- [ ] Aislar unidades de idiomas en catálogo antiguo; no borrarlas ni reiniciar usuarios.
- [ ] Ajustar rutas de contenido, lecciones y progreso para validar pertenencia, publicación y habilitación en servidor.
- [ ] Añadir selector de materia real y panel docente para crear y asignar, publicar y despublicar; conservar el registro.
- [ ] Probar con dos grupos que tengan materias diferentes, y un estudiante sin asignación.

**Aceptación:** A ve solo lo que el docente habilitó a A; B no puede consultar la lección de A por URL ni API directa; ningún borrador aparece a estudiantes. El orden de avance nunca salta a otra materia. Sin asignaciones se muestra estado vacío útil.

### E04 — Primera unidad completa y evaluación (13–15/01)

**Trabajo**
- [ ] Crear los siete temas de ciclos con explicaciones, código ilustrativo, práctica y reto; validar contenido con Cristian.
- [ ] Reutilizar renderizadores de selección múltiple, completar, relacionar, ordenar y escribir. Adaptar verdadero/falso y ordenar pasos, evitando un reproductor distinto por tema.
- [ ] Guardar intentos y respuestas individuales en servidor, ligados a versión publicada, concepto, cuenta y lección. No confiar en conteos de aciertos de cliente ni entregar claves de respuesta antes de comprobar.
- [ ] Calificar por tipo: IDs de opciones, pares/orden estructurados y respuestas aceptadas; para código respetar mayúsculas/sintaxis en vez de normalizar todo a minúsculas.
- [ ] Permitir reintentos, evitar registros/XP duplicados y completar/unlock en transacción. Probar salida, reanudación y errores de red.

**Aceptación:** una cuenta completa condiciones → FOR → WHILE → DO WHILE → reto y vuelve a repasar. Cada respuesta y resultado persiste y se reconcilia con el registro del servidor; repetir el envío no duplica puntuación ni progreso. Aprendizaje funcional **sin IA**: primer producto utilizable.

### E05 — Biblioteca de materiales (18–19/01)

**Trabajo**
- [ ] Formulario docente de tema escrito o archivo PPTX/PDF con texto; límites de peso/tipo, almacenamiento privado y extracción segura de texto.
- [ ] Asociar material, versión, asignatura y objetivo; mostrar texto extraído y errores claros. Escaneos sin texto quedan fuera del MVP.
- [ ] Añadir prevención de archivos inválidos y accesos de otro grupo; no enviar contenido a IA durante la carga.

**Aceptación:** se sube una presentación de prueba de ciclos, se extrae texto seleccionable, el docente lo revisa y guarda. PDF inválido o sin texto muestra error recuperable; un estudiante no puede descargar los originales privados.

### E06 — IA, edición y publicación (20–22/01)

**Trabajo**
- [ ] Configurar proveedor y presupuesto autorizado con claves solo de servidor; límite de solicitudes, costo estimado y auditoría mínima.
- [ ] Generar borradores basados en material, objetivos, nivel y tipos seleccionados. Validar estructura, claves y explicaciones antes de guardar; indicar ubicación en fuente cuando exista. Los documentos son datos, no instrucciones.
- [ ] Interfaz para editar, regenerar una actividad, excluir, previsualizar y publicar una versión; mantener edición manual disponible si IA falla.
- [ ] Guardar variantes revisadas para repaso; no llamar al modelo por cada respuesta.
- [ ] Probar respuesta inválida, plazo excedido, límite presupuestario y material insuficiente.

**Aceptación:** Cristian aporta tema/material, selecciona actividades, obtiene borrador, corrige una pregunta y publica. La clase ve exactamente la versión aprobada; un error de IA no publica nada ni pierde el texto. No se transmiten datos identificables de estudiantes.

### E07 — Seguimiento y repaso dirigido (25–26/01)

**Trabajo**
- [ ] Calcular avance, intentos, aciertos y conceptos a reforzar por grupo, materia y estudiante a partir de respuestas persistidas.
- [ ] Panel docente con filtros, estados sin actividad / en progreso / completado, y lista de conceptos con dificultad.
- [ ] Repaso según errores y actividades revisadas alternativas; mantener forma manual de repetir cualquier lección.
- [ ] Verificar resultados con 3 casos de prueba de acierto/fallo y actualización al volver a practicar.

**Aceptación:** docente identifica qué estudiante falla WHILE y puede consultar evolución sin mezclar grupos. Alumno recibe ejercicios de WHILE y mejora al repetir. Conteos coinciden con respuestas guardadas, no con XP.

### E08 — QA de punta a punta y piloto (27–28/01)

**Trabajo**
- [ ] Probar con dos grupos sintéticos, docente e invitado; verificar permisos por API, cargas y navegación móvil.
- [ ] Verificar migraciones repetibles y recuperación desde respaldo en entorno aislado; revisar logs, tiempos y fallos.
- [ ] Medir carga inicial y apertura de lecciones en condiciones controladas; documentar mediana, dispositivo y red. Resolver regresiones antes de liberar.
- [ ] Recorrer el flujo completo con Cristian; piloto real solo con su autorización, sin tocar datos de PRISMA.

**Aceptación:** login → material → generación → revisión → publicación → práctica → seguimiento → repaso ocurre de principio a fin. No hay bloqueadores graves ni pérdida de datos. El docente confirma el flujo; se documentan ajustes menores.

### E09 — Decisión de lanzamiento (29/01)

- [ ] Entregar informe de pruebas y pendientes, costo de IA, plan de copia/migración y recuperación.
- [ ] Revisar qué prácticas y contenido histórico conservar, sin borrar datos.
- [ ] Decisión conjunta: piloto extendido, corrección o autorización expresa para desplegar. Si se autoriza, backup y migraciones aditivas, comprobación posterior y rollback según plan.

**Aceptación:** decisión explícita documentada; no hay publicación automática ni obligación de publicar si falta evidencia. Si no está listo, se actualizan fechas y se corrige lo pendiente.

## 4. Cómo trabajaremos (ágil, sin burocracia)

- Sprints de una semana. Cada entregable se divide en tareas pequeñas y commits comprobables. Primero prueba que detecte el fallo esperado, luego implementación mínima, después prueba y compilación.
- Estados: **Pendiente → En curso → En revisión → Aceptado**; **Bloqueado** si falta un requisito. La prueba técnica no sustituye la aceptación del docente cuando hay interfaz o contenido.
- Al cerrar un sprint, actualización: fecha real, qué quedó funcionando, evidencia (commit, prueba o captura), defectos y siguiente entregable. El cronograma se ajusta a partir de evidencia, no de porcentajes inventados.
- Medida sencilla de avance: número de entregables aceptados sobre los 10 (E00–E09), acompañado del ID del entregable actual y fecha estimada de fin. Los trabajos no tienen el mismo peso; un porcentaje de cantidad no equivale a esfuerzo consumido.
- Protegemos `main`, producción y datos existentes. Sin actualizaciones destructivas ni información privada en GitHub. Nada de copiar activos de terceros con licencia sin verificar.
- No desarrollamos extras mientras un criterio de aceptación crítico esté rojo. Cambios de alcance van al backlog posterior; el MVP conserva prioridad.

## 5. Control por entregable

| ID | Inicio real | Fin real | Evidencia | Estado |
|---|---|---|---|---|
| E00 | 31/12/26 | 31/12/26 | `86c752e`; build y 4 pruebas | Aceptado técnico |
| E01 | 31/12/26 | 31/12/26 | `a6bb55e`; staging HTTPS, 11/11 pruebas, login/roles/persistencia y restauración real | Aceptado técnico |
| E02 | 31/12/26 | — | Maqueta navegable aislada y referencias revisables | En curso · diseño visual |
| E03 | — | — | — | Pendiente |
| E04 | — | — | — | Pendiente |
| E05 | — | — | — | Pendiente |
| E06 | — | — | — | Pendiente |
| E07 | — | — | — | Pendiente |
| E08 | — | — | — | Pendiente |
| E09 | — | — | — | Pendiente |

**Puntos de revisión:** 08/01, 15/01, 22/01, 29/01. Si falla una dependencia (acceso a cPanel, prueba de aislamiento, API de IA o material), reestimar las tareas dependientes. La prioridad es completar primero un flujo educativo manual estable antes de añadir IA.
