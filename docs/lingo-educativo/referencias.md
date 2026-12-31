# Catálogo de referencias auditadas — no mezclar repositorios

Este catálogo mantiene las referencias fijadas al commit revisado, y sus decisiones de incorporación. La base de Lingo se conserva: no se copia la carpeta completa de otra aplicación. Los componentes visuales nuevos son implementaciones propias, adaptadas a las clases y dependencias que ya usa Lingo.

## Sanidhyy — principal referencia de interfaz

- [Repositorio](https://github.com/elcr1st1an/duolingo-clone-sanidhyy/tree/954feb1f067d3920379898f6bdd90d0528a0cb54)
- [Licencia MIT del repositorio](https://github.com/elcr1st1an/duolingo-clone-sanidhyy/blob/954feb1f067d3920379898f6bdd90d0528a0cb54/LICENSE); conservar avisos correspondientes si se incorpora código cubierto por esa licencia. Los activos de terceros requieren verificación individual.

| Referencia original | Decisión en Lingo Educativo |
|---|---|
| [app/lesson/card.tsx](https://github.com/elcr1st1an/duolingo-clone-sanidhyy/blob/954feb1f067d3920379898f6bdd90d0528a0cb54/app/lesson/card.tsx) | VisualAnswerCard: alternativa propia sin servicios externos, ni teclas globales; imagen y audio opcionales. |
| [app/lesson/question-bubble.tsx](https://github.com/elcr1st1an/duolingo-clone-sanidhyy/blob/954feb1f067d3920379898f6bdd90d0528a0cb54/app/lesson/question-bubble.tsx) | LearningMessage y LearningRobot, sin copiar mascota ni imágenes originales. |
| [components/modals/exit-modal.tsx](https://github.com/elcr1st1an/duolingo-clone-sanidhyy/blob/954feb1f067d3920379898f6bdd90d0528a0cb54/components/modals/exit-modal.tsx) | Referencia para salida y reanudación: fase posterior, requiere intento persistido. |
| [db/schema.ts](https://github.com/elcr1st1an/duolingo-clone-sanidhyy/blob/954feb1f067d3920379898f6bdd90d0528a0cb54/db/schema.ts) | Referencia relación curso/unidad y medios en opciones; implementar cambios aditivos con MySQL propio. |
| [app/admin/challengeOption/create.tsx](https://github.com/elcr1st1an/duolingo-clone-sanidhyy/blob/954feb1f067d3920379898f6bdd90d0528a0cb54/app/admin/challengeOption/create.tsx) | Editor visual de preguntas, no portar React Admin ni Drizzle. |

## Next14/Pleopardi — referencia visual complementaria

- [Repositorio](https://github.com/elcr1st1an/next14-duolingo-clone-ref/tree/91f488c4d05535e49d47b709b15360f4168d6e07)
- No se identificó licencia explícita en la revisión. Consultar como referencia, no copiar código ni activos.
- Comparte 31 archivos públicos idénticos por hash Git con Sanidhyy.
- Revisar el concepto de [ruta y botones](https://github.com/elcr1st1an/next14-duolingo-clone-ref/blob/91f488c4d05535e49d47b709b15360f4168d6e07/app/%28main%29/learn/lesson-button.tsx), conservar los nodos del Lingo actual. No importar servicios, tienda ni suscripciones.

## NirajDN — referencia de fluidez

- [Repositorio](https://github.com/elcr1st1an/duolingo-clone-nirajdn/tree/f61ecc648c9543ca50cbe0d0da37d12051797aee)
- No se identificó licencia explícita; ideas de interacción, no copiar código.

| Referencia original | Decisión |
|---|---|
| [AnimatedCounter](https://github.com/elcr1st1an/duolingo-clone-nirajdn/blob/f61ecc648c9543ca50cbe0d0da37d12051797aee/frontend/src/components/AnimatedCounter.tsx) | Contador propio sin dependencia, movimiento reducido. |
| [PathSkeleton](https://github.com/elcr1st1an/duolingo-clone-nirajdn/blob/f61ecc648c9543ca50cbe0d0da37d12051797aee/frontend/src/components/PathSkeleton.tsx) | PathLoading propio. |
| [cache.ts](https://github.com/elcr1st1an/duolingo-clone-nirajdn/blob/f61ecc648c9543ca50cbe0d0da37d12051797aee/frontend/src/lib/cache.ts) | Referencia para caché por usuario y asignatura; en fase posterior, invalidar al publicar/cerrar sesión. Nunca guardar respuestas correctas privadas en caché cliente. |

## Inventario de audio y gráficos

- `frontend/public/sounds/correct.wav`, `incorrect.wav`: ya existen en Lingo y sus hashes coinciden con Sanidhyy y Next14. No volver a copiar. El [README de sonidos](../../frontend/public/sounds/README.md) describe su procedencia; confirmar licencias individuales o reemplazar por efectos propios antes de ampliar distribución.
- `finish.mp3`, voces de personajes, ilustraciones SVG de mascotas, logotipos y banderas: no se han incorporado. Utilizar identidad educativa original y material autorizado, no archivos de voz/sonido de procedencia no trazada.
- `frontend/src/components/features/art/` mantiene todas las ilustraciones originales de Lingo. El robot educativo provisional vive en el paquete nuevo, no sustituye todavía ninguna mascota.
- No se mezclan Clerk, Stripe, PostgreSQL/Neon, Django o FastAPI con la arquitectura MySQL existente.

## Clon NirajDN — verificación adicional 31/12/2026

https://duolingo-clone-liart.vercel.app/ redirige al login y coincide con homepage de la copia del usuario en GitHub. Revisados README, MascotOwl.tsx, AnimatedCounter, PathSkeleton, AppShell, AuthContext, CSS y página de lección del commit auditado. Usa SVG por expresión, animaciones CSS de entrada/desbloqueo, confeti y precarga; frontend Next.js 14, backend Django y SQLite. Reimplementar ideas con componentes propios, SVG y CSS accesibles; sin trasplantar backend, JWT en localStorage, corazones/monedas ni copiar código/activos sin licencia confirmada. No se inició sesión en el demo.
