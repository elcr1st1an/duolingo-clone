# E02 V7 — acabado de los 12 gestos

Cristian solicitó pulir el movimiento antes de cambiar de bloque. Se mantienen la paleta V5 aprobada y el engranaje de V6. V7 separa brazos, hombros, codos, manos, pies, cabeza, pantalla, ojos, boca, antena, sombra, accesorios y efectos. Cada gesto tiene duración propia, anticipación, movimiento principal y amortiguación/retorno. Brazos con dos articulaciones y manos de tamaño estable al retraerse; se corrigieron accesorios/gestos ocultos detrás de la cabeza. Los movimientos de respuesta y celebración terminan, sin reproducirse en bucle; los estados tranquilos pueden parpadear suavemente. No hay video, librerías extra ni temporizadores en la animación del producto. El laboratorio utiliza controles de reproducción y scrubbing solo para revisión. El modo reducido invalida las animaciones de todas las piezas; el logo es siempre estático.

## Recursos
- movimiento.html: taller con los 12 estados, secuencia, pausa, velocidad 1×/0.5×/0.25× y fotograma 0–100%.
- index.html: maqueta navegable; la misma mascota aparece durante el flujo de una lección.
- assets/mascot/: trece SVG (12 estados + logo), motion.json con las pistas y duraciones.
- css/mascot.css y js/mascot.js: geometría y animaciones CSS reutilizables.
- js/motion-spec.js: metadatos para laboratorio; rig_mascot.py y motion_spec.py: generadores (sobre copia V5 limpia).
- Se conserva el icono de Ajustes y las rutas/estilos V6.

## Comprobaciones
1. Validación JS mediante node --check en los archivos del prototipo.
2. Chromium: 12/12 estados con cambio real de matrices de transformaciones; revisión a 1%, 25%, 50%, 75%, 100% = 60 fotogramas; 60/60 dentro del recuadro visible (comprobación de cajas DOM). Se inspeccionaron visualmente las 12 poses y se refinaron manos/props, apoyo y reposo. Las pruebas de límites se repitieron al final.
3. Velocidad 0.5× seleccionada; movimiento reducido confirmó animation-name none para todos los grupos; logo sin animación.
4. Navegación/curso de prueba en escritorio y marco móvil de 390 px: explicación → selección → respuesta incorrecta → reintento → acierto → celebración. Sin desbordamiento horizontal medido en marco móvil.
5. La mascota no se vuelve a crear al seleccionar otra opción si el estado emocional sigue igual. En integración React mantener clave estable por estado.

Maqueta aislada, con datos ficticios. No se ha modificado la app, la base de datos ni el despliegue; E02 sigue pendiente de integración y pruebas del producto. Revisar la V7 con Cristian antes de avanzar al siguiente bloque.
