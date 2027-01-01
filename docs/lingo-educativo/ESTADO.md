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
- E01 aceptado técnicamente el 31/12/2026. Staging independiente en https://lingo-educativo-test.x.net.do, despliegue `a6bb55e64d7a925588f01629c4a146305a3a14ea`, [ejecución exitosa](https://github.com/elcr1st1an/duolingo-clone/actions/runs/53002460073), 11/11 pruebas, build aprobado. MySQL/MariaDB exclusivo de staging, cuenta limitada, certificado HTTPS y guardia contra destino de producción verificados.
- Pruebas manuales reales: docente, estudiantes de dos grupos y estudiante sin grupo; acceso administrativo denegado a estudiantes; persistencia de identidades y grupos tras reinicio, respaldo y restauración en una base independiente (15 tablas, 390 filas). El script automatizado de integración queda como herramienta repetible y no se afirma que se ejecutó completo.
- Node y Python publicados, dominio `lingo.x.net.do`, base de producción y `main` se conservan. No se instaló software en la Mac.
- **2/10 entregables aceptados técnicamente**: E00 y E01. Siguiente E02.

## E02 en curso — interfaz limpia y avance libre

Antes de integrar, revisar la [maqueta navegable y contrato visual](E02-diseno-visual.md): seis referencias gráficas y un prototipo HTML/CSS/SVG/JS aislado, renderizado y probado en navegador. Estilos, animaciones, recursos y pantallas independientes; las imágenes de IA son solo referencias. No se modificó frontend. Primero corregir y probar la sincronización de sesión del cliente: se observó un retorno aparente a login tras registro/cambio de cuenta aunque la API ya había autenticado; la navegación directa al panel confirmó la sesión. Luego simplificar navegación y desvincular penalizaciones como está definido en el cronograma. Mantener las pruebas y despliegues en staging; no avanzar a E03 hasta verificar E02.

El MVP se publicará eventualmente en el dominio actual solo con aprobación del lanzamiento, respaldo y plan de reversión. El dominio independiente es el entorno de pruebas, no un nuevo producto ni sustituto inmediato de producción.

## Reglas de colaboración

- Cada bloque tiene prueba, commit identificable, fecha real, resultado de verificación y criterio de aceptación. Actualizar el cronograma y este estado al cerrar un entregable o cambiar una decisión.
- No avanzar por entusiasmo: si algo no funciona, resolverlo o documentar el bloqueo y ajustar el cronograma.
- No desplegar a producción ni ejecutar el workflow de publicación manual desde la rama educativa. Las actualizaciones a `main` requieren decisión y autorización de lanzamiento, pruebas, respaldo y plan de rollback.
- Mantener las funciones útiles existentes y no borrar datos de demostración, usuarios o historial sin decisión expresa; retirar o esconder con cambios reversibles. Los sonidos existentes se mantienen en la base; cualquier recurso nuevo requiere procedencia autorizada.
- Mantener las mejoras modulares, sin duplicar plataformas, sin hardcode de materias, sin dependencias innecesarias y sin render pesado en el computador personal. No guardar contraseñas, tokens ni información de estudiantes en el repositorio.
- En cada nueva conversación de este proyecto, revisar este estado y el cronograma antes de proponer o implementar cambios; preguntar únicamente por decisiones que el estado y el código no resuelven.

**Última decisión de sesión (31/12/2026):** V8 de mascota aprobada visualmente. Cristian solicitó conservar las cuatro direcciones de la ruta, pero pulir primero los botones e iconos y luego la composición, con referencias de diseño reales. Se revisó su Duolingo en Chrome (ruta y etapas, sin cambiar progreso) y se preparó [catálogo de podios](prototipo-rutas-pulidas-e02/catalog.html), [cuatro mapas refinados con etapas](prototipo-rutas-pulidas-e02/index.html) y [criterios/procedencia/pruebas](prototipo-rutas-pulidas-e02/DESIGN.md). Sin encabezado adicional, guía NotebookText de Lucide, reutilización de la casita y trofeo de Lingo y mascota V8. Pruebas en escritorio y 390 px; avance, cambio de tramo, movimiento reducido y regresar de etapas. Pendiente revisión visual final de las cuatro direcciones, definición del alcance de etapas y posterior integración con datos reales. E02-A sesión y E02-B/C/D aún pendientes. E00/E01 únicos aceptados técnicamente.

**Actualización 18:22 AST — E02 visual:** [Ver replanteamiento artístico](E02-diseno-visual.md#replanteamiento-artístico-de-la-ruta-31122026-1822-ast). La v3 resuelve geometría (96 estados sin colisión), pero Cristian solicita elevar arte al nivel de sus tres referencias. Priorizar piezas independientes y composición móvil primero. No integrar v3; no se aprobó visualmente. E00/E01 siguen siendo los únicos entregables aceptados.

**Actualización 18:52 AST:** [Arte modular de ruta y nuevo robot](E02-diseno-visual.md#arte-modular-y-nuevo-acabado-de-mascota--31122026-1852-ast). E02 abierto: cuatro rutas ilustradas en maqueta independiente, fondo blanco y 96 estados sin colisiones detectadas. Paquete con fuentes y assets en Library, pendiente traslado del acabado al rig V8 y pulido/aprobación visual. No desplegar. E00/E01 siguen siendo los únicos aceptados técnicamente.

**Decisión 18:58 AST:** [Dirección artística Gemini, integración MorFeo](E02-diseno-visual.md#decisión-de-dirección-artística--31122026-1858-ast). La reconstrucción procedural v5 no está aprobada. Esperar las maquetas y piezas fieles que genere Gemini; MorFeo implementará y verificará, sin reinterpretar arte. Mantener E02 abierto y sin despliegue.

**Actualización 19:03 AST:** Cristian aprobó las cuatro maquetas móviles Gemini como dirección artística; [contrato de módulos y tamaños](E02-diseno-visual.md#aprobación-de-dirección-móvil-y-contrato-modular--31122026-1903-ast). E02 abierto: pendientes los recursos PNG limpios, conectores y dimensiones, diseño escritorio y verificación de rutas de 6/15/30 lecciones. No usar la imagen completa de fondo ni redibujar los recursos. No desplegar.

**Actualización 19:22 AST:** [Banco de arte de producción y montaje islas](E02-diseno-visual.md#banco-de-producción-y-primer-montaje-modular--31122026-1922-ast). 93 recursos limpios, prueba de 192 estados sin colisiones de islas en 6/15/30 paradas. Restan conectores S para sendero, tren y circuito; prompt enviado. No se aprobaron aún montaje ni E02 técnico, no desplegar.

**Actualización 20:30 AST:** [Revisión cuantificada Gemini y correcciones](E02-diseno-visual.md#ajustes-cuantificados-de-la-revisión-gemini--31122026-2030-ast); islas 160×144 desktop / 128×115 móvil, 236 estados de 6/12/15/30 verificados. Pendiente validación visual final y módulos de tres rutas restantes. Sin cambios de producción.

**Actualización 21:31 AST:** Pulido del prototipo de islas tras segunda revisión Gemini. Se sustituyeron las capas genéricas por configuración óptica según el PNG original, con conversión a su rectángulo real en el navegador; se reutilizan estados integrados check/candado, una sola capa de actividad en el nodo actual, indicador Empezar anclado al podio y fondo acuático tenue solo en la columna central. Precarga de imágenes; 236 estados de progresión y 236 comprobaciones geométricas verificados sin incidencias en 320/390/768/1440 px; HTML autónomo de 12 paradas probado, con transición a Abstracción. Entregados en Library `Lingo_Islas_Pulido_Visual.html`, `Lingo_Islas_Pulido_Fuentes.zip` y capturas PC/móvil. No hay nuevos PNG de Gemini: se usaron los recursos originales aprobados. E02 abierto, pendiente aprobación visual del montaje, tres rutas restantes y animación de mascota; no desplegar.

**Ajuste 21:33 AST:** Cristian rechazó el libro encima del pulsador azul; se conserva exclusivamente el arte original del botón y la etiqueta Empezar, sin superposición de símbolos en estado actual. Acepta la posición del faro y las etiquetas respecto a los puentes en esta vista; no modificarlas sin nueva solicitud. 236 estados verificados sin incidencias. HTML vigente en Library: `Lingo_Islas_Boton_Limpio.html`. No se necesita una nueva consulta visual de Gemini para este ajuste. E02 sigue abierto; sin despliegue.

**Aprobación visual 21:34 AST:** Cristian confirmó que Islas de conocimiento quedó bien. Se cierra la revisión visual de esta primera ruta, no E02 completo. Mantener el botón azul sin libro, fondo tenue, etiquetas y proporciones aprobadas; no rediseñar. Pendientes tres direcciones: Estaciones de aprendizaje (siguiente recomendada), Circuito de código y Sendero clásico; reutilizar el sistema probado de estados/progreso y longitud dinámica, cambiar únicamente el arte y conectores por tema. La animación del robot se abordará aparte. No desplegar.

**Criterio global 21:35 AST:** El icono de libro del botón Guía pertenece a la cabecera compartida de las cuatro rutas. Revisarlo una sola vez durante el bloque de iconografía global; no modificar ahora el montaje de Islas aprobado. Siguiente ruta propuesta: Estaciones de aprendizaje.

**Actualización 21:52 AST — Estaciones:** Gemini proporcionó una lámina nueva con dos vías S opuestas y recta, ilustradas y transparentes, que se extrajeron sin redibujar. Prototipo aislado de Estaciones de aprendizaje con andenes originales, etiquetas laterales, distancias variables, fondo tenue, señalización y montaje de vías mediante anclajes/escala uniforme sin espejo. 236 estados en 320/390/768/1440 px verificados: 0 incidencias de estado, capas, colisiones de controles/títulos/mascota u overflow. HTML autónomo `Lingo_Estaciones_Aprendizaje.html` y fuentes `Lingo_Estaciones_Fuentes.zip` en Library; capturas reales entregadas. Pendiente validación artística de continuidad y presentación por Cristian. Islas aprobada permanece intacta. E02 abierto; no desplegar.

**Revisión 21:53 AST:** Cristian considera correctas las curvas de Estaciones, pero no aprueba los andenes superpuestos a las vías. Recuperar de su antigua maqueta ferroviaria el concepto de podio-estación compacto con cubierta; conservar identidad ferroviaria (no duplicar islas), cuatro estados y piezas sin texto ni vía incrustada. Solicitud a Gemini: cuatro PNG independientes, coherentes con la vía existente. No considerar la ruta aprobada hasta probar el nuevo arte. Islas permanece aprobada.

**Revisión 22:05 AST:** Se recibieron y extrajeron cuatro podios consistentes (verde/azul/gris/dorado) y los dos codos ferroviarios; las nuevas maquetas de Gemini siguen ocultando vía bajo los andenes, por lo que Cristian no las aprueba. La composición debe resolverse construyendo primero una vía continua y situando andenes lateralmente, con corredor visible y puntos de parada. Cristian propone y se acepta como dirección artística un tren pequeño con el robot sentado en cabina, que avance por la vía solo al completar actividad. Solicitud a Gemini de vistas del tren y maqueta con anclajes y continuidad, no código. El robot de Islas se animará posteriormente. No integrar todavía ni alterar Islas aprobada.

**Actualización 22:27 AST — Tren y estaciones laterales:** Recibidos los tres sprites transparentes del metro con robot y montado un trazado ferroviario independiente, con piezas S, codos, rectas de parada y podios a un lado de la vía. Empalmes con trocha normalizada, solape controlado, transformaciones uniformes y sin espejo. Los podios y etiquetas se colocan fuera del corredor calculado sobre la misma línea que usa el tren. El metro avanza por esa línea al completar una lección (se verificó el desplazamiento FOR→WHILE y modo reducido). 236 estados de 6/12/15/30 paradas a 320/390/768/1440 px sin incidencias geométricas de controles, corredor, anclajes o parada del tren. HTML autónomo `Lingo_Estaciones_Tren_Interactivo.html` y fuentes `Lingo_Tren_Estaciones_Fuentes.zip` en Library; capturas PC/móvil/llegada entregadas. Aprobación visual de Cristian pendiente. Se conservó Islas y no se tocó producción ni código de la aplicación.
