# Mascota Lingo Educativo · V8 — anatomía mecánica coherente

Fecha: 31/12/2026. Prototipo, no publicación de la aplicación.
La observación del docente de V7 era correcta: se dibujaban brazos por estado con diferentes coordenadas, y algunas pistas incluían escala para retraer brazos. Eso alteraba proporciones visibles y los puntos decorativos del torso no coincidían exactamente con los hombros.

## Diseño y contrato
- Una sola geometría de brazo, duplicada por reflexión horizontal, con hombro unido mediante soporte y bisagra coincidentes (45,109 y 115,109), codos idénticos, brazo superior de 21 unidades y antebrazo de 19 unidades. Puños de igual tamaño.
- Carcasas, bisagras, sombreado y contorno comunes; todos los movimientos de brazo se hacen con rotaciones de la cadena, nunca alargando, escalando o dibujando de nuevo la extremidad. El cuerpo salta/rota rígidamente, sin squash/stretch de las piezas mecánicas.
- El corazón se presenta centrado con dos manos; el ejemplo de código y la tarjeta se leen como apoyos visuales junto a la mano. La despedida tiene una expresión alegre y saludo más pausado. El logro usa la insignia separada del brazo, y el logo siempre es estático.
- Se mantienen identidad y paleta V5, navegación existente y engranaje V6. SVG/CSS vectoriales editables; sin activos de terceros añadidos ni nuevas dependencias.
- Referencia técnica para articulaciones y límites: [estructura jerárquica de huesos de Blender](https://docs.blender.org/manual/en/3.1/animation/armatures/posing/bone_constraints/inverse_kinematics/introduction.html), [rotación SVG de MDN](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/transform). No se copiaron ilustraciones.

## Revisión y pruebas
- Abre `movimiento.html` para ver los 12 estados, reproducción, pausa, velocidades y fotograma individual; `control-calidad.html` para comparar simultáneamente las poses y ejecutar la medición real en el navegador; `index.html` para la maqueta de la aplicación.
- `python verify_rig.py`: 24 brazos, geometría superior/antebrazo/codo/puño idéntica y límites de rotación; falló sobre V7 al no existir la geometría común y pasó sobre V8.
- Chromium: 1,212 muestras (12 estados × 101 posiciones 0–100%), 2,424 brazos medidos mediante getCTM; desviación máxima 0.0000 unidades redondeada, cero desajustes de hombro, codo o muñeca y cero elementos fuera del encuadre. Revisión visual en fases 20/35/50/70/90/100% durante el refinamiento; detalle de bienvenida, concentración, explicación, apoyo y despedida al 45%. Recorrido explicación, error, reintento, acierto, celebración en escritorio y móvil 390 px; sin scroll horizontal. Preferencia de movimiento reducido: animaciones desactivadas y pose neutra de brazos mantenida.
- El control anatómico verifica geometría mecánica y encuadre, no sustituye el juicio estético del docente; revisión visual final pendiente.
- `build_v8.py` genera los SVG y pistas CSS/JSON desde V7, con piezas de brazo nuevas y compartidas. `js/mascot.js`, `css/mascot.css`, `assets/mascot/motion.json` son los recursos de integración; no importar datos ficticios.
- No se tocó frontend, staging, producción o base de datos. E02 sigue en curso; no avanzar antes de revisar V8.
