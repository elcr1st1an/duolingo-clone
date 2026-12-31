# Rutas animadas E02 — exploración, 31/12/2026

Cristian dio por cerrado el diseño de la mascota V8 y pidió explorar cómo debería verse el recorrido de los cursos: círculos elevados animados, transiciones entre secciones y presencia de la mascota. Estas son cuatro propuestas **navegables y reversibles**, no cambios de producto ni una selección aprobada.

1. Sendero clásico: recorrido ondulado y liviano, conexiones punteadas.
2. Estaciones de aprendizaje (recomendación): franjas suaves para fundamentos, ciclos y reto; colores por tramo, conexiones iluminadas.
3. Circuito de código: trazas de circuito sobre cuadrícula sutil, para programación.
4. Islas de conocimiento: plataformas elevadas y conexiones como puentes, ambiente de aventura.

Se reutilizan las formas/animaciones V8 y los SVG del menú de Lingo sin duplicar su fuente. Para probar localmente, abrir index.html conservando la carpeta hermana prototipo-e02-v8. El arte, la lógica y los estilos permanecen separados. La maqueta tiene un control de cuatro rutas, simulación de una lección completada, progreso real de la simulación, robot que pasa a la siguiente lección, pulso de conexiones, respuesta interactiva de los círculos y anuncio de cambio de bloque. Respeta movimiento reducido. Datos de ejemplo exclusivamente; no se importarán a la aplicación.

**Verificación:** capturas de las cuatro opciones en Chromium; las cuatro alternativas mostraron ocho nodos y etiquetas dentro de la ruta en el marco móvil de 390 px (ancho disponible 375 px por scrollbar, sin desborde horizontal). Se probó FOR → WHILE por separado en las cuatro, avance 2/7 a 3/7. Reducción de movimiento desactivó disco, anillo y robot. En el HTML autónomo se comprobó FOR → WHILE → DO WHILE → Comparación y aviso de nuevo bloque «Reto y repaso», animación de nodo completado y desplazamiento del robot, sin repetir la entrada de los nodos completados anteriores. Los recursos visuales y las interacciones son CSS/SVG/JS ejecutables, no promesas de imágenes generadas. El diseño definitivo se escogerá antes de integrarlo con PathMap/PathNode y datos reales.

E02 está en curso; frontend, main, staging y BD no se modificaron. V8 queda aprobada como recurso de diseño; integración y pruebas reales siguen pendientes. No cerrar E02 ni avanzar a E03.
