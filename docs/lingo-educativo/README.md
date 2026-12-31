# Lingo Educativo — base de trabajo

**Rama:** `feature/lingo-educativo`  
**Base íntegra:** `main` @ `2c72b49811df06b42a7f7ff9577888238d0796c5` (30 de diciembre de 2026).

Este es el punto de partida del proyecto educativo, no un despliegue ni un segundo servidor. La copia conserva íntegros los componentes existentes, tablas, autenticación, contenido histórico, flujo actual y sonidos. Los nuevos componentes están preparados pero todavía no conectados con la aplicación. No se ejecutan migraciones, no se cambian cuentas ni se borra contenido. No ejecutar el despliegue manual desde esta rama: el workflow existente publica a cPanel. Antes de desplegar se requiere una base de pruebas distinta y validación explícita.

## Núcleo existente que conservamos

- Next.js 14 + React 18 + Tailwind + Zustand + MySQL (`frontend/`).
- Autenticación, grupos y sesiones (`frontend/src/lib/server/auth.ts`, rutas API).
- Recorrido y nodos (`PathMap.tsx`, `PathNode.tsx`), motor de ejercicios y barra de feedback.
- Cinco renderizadores: selección múltiple, completar, emparejar, ordenar palabras, escribir.
- Sonidos existentes, precarga y confeti. No duplicar ni importar audios nuevos con procedencia sin confirmar.
- Historial de progreso y panel docente; archivo de datos de ejemplo preservado, futuro contenido escolar separado por asignatura.

## Componentes nuevos, listos para integración posterior

`frontend/src/components/features/educativo/`

| Componente | Uso |
|---|---|
| LearningRobot | Mascota SVG original provisional con tres expresiones (neutral, feliz, pensando). |
| LearningMessage | Explicaciones y pistas junto a la mascota. |
| VisualAnswerCard | Tarjeta de respuesta con texto, imagen local y audio opcional, seleccionable con teclado. |
| PathLoading | Esqueleto del recorrido para evitar pantallas vacías. |
| AnimatedCounter | Contador de resultados con movimiento reducido respetado. |
| LearningProgress | Barra accesible de avance. |
| presentation | Funciones pequeñas de apoyo para porcentaje, animación y rutas multimedia. |

Sin dependencias nuevas; usa React y clases del tema actual. Las tarjetas aceptan archivos locales aprobados en `public/educativo/`; no descargan contenido de sitios de terceros. La librería respeta `prefers-reduced-motion`; los sonidos nuevos no se incluyen hasta revisar su licencia. Ningún componente depende de las rutas del clon, monedas o vidas.

## Integración por etapas

1. **Navegación:** dejar Aprender, Practicar, Perfil, Ajustes y acceso docente; desactivar tienda, gemas, corazones, cofres como requisito, suscripciones y clasificación en interfaz y servidor. Conservar logros y rachas no punitivas.
2. **Contenido:** asignatura -> unidad -> tema/skill -> lección -> actividad. Publicar para cursos y secciones autorizados, separando contenido de demostración. Conservar identificadores y registros históricos.
3. **Unidad de prueba:** condiciones, introducción a ciclos, FOR, WHILE, DO WHILE, comparación y reto. Cada bloque tiene explicación, ejemplo y práctica. Integrar componentes con una sola unidad.
4. **Docente:** subir diapositivas/PDF/texto; seleccionar tipos de actividad, dificultad y cantidades; IA genera borrador validado; docente revisa y publica. No introducir claves de API en cliente ni enviar datos personales de estudiantes a modelos.
5. **Repaso:** registrar intentos por actividad, cálculo de puntuación y permisos en servidor; preparar repaso por conceptos débiles y variantes. Guardar borrador e historial sin confiar en puntuaciones enviadas por navegador.
6. **Validación:** prueba con cuentas de dos grupos, pruebas de lectura y teclado en móvil, errores y reintentos, persistencia, temas habilitados y rendimiento. Copia de seguridad y entorno de pruebas independiente antes de migrar o publicar.

## Comprobación de esta preparación

```bash
cd frontend
npm ci
node --test tests/educativo-presentation.test.mjs
npm run build
```

Las pruebas unitarias se ejecutan con Node 24 (soporta TypeScript sin paso adicional). Ver también [catálogo de referencias](referencias.md). El manejo de salida y reanudación de lección, audio de finalización, caché por cuenta, actividades nuevas e IA están en el plan, aún no conectados.

## Referencia de diseño

![Propuesta de recorrido, explicación y ejercicio de ciclos](propuesta-ciclos.webp)

Boceto conceptual compartido con Cristian. No representa una pantalla ya implementada.

## Cronograma y entregables del MVP

Consultar [cronograma de ejecución, criterios de aceptación y control por entregable](cronograma-mvp.md). Este archivo es la fuente de seguimiento del trabajo; actualizar cada hito con evidencia y fecha real.

## Continuidad entre sesiones

Consultar primero [Estado y continuidad](ESTADO.md), que recoge las decisiones vigentes, lo verificado y el próximo entregable. Actualizarlo junto al cronograma al cerrar cada bloque.
