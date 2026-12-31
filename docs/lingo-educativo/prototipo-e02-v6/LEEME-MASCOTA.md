# E02 V6 — personaje articulado y menú lateral

V5 (forma y paleta) fue aprobada por Cristian el 31/12/2026. V6 conserva sus formas y colores, separa las piezas del SVG en grupos animables (cuerpo, sombra, brazos, cabeza, ojos, boca, antena, efectos). El icono de Ajustes se renueva con engranaje violeta, borde luminoso y relieve; Aprender, Practicar y Perfil conservan sus SVG originales.

- `movimiento.html`: laboratorio interactivo de los doce estados, repetición, secuencia y reducción de movimiento.
- `index.html`: maqueta navegable V6. La animación sucede en los mismos componentes del prototipo.
- `assets/mascot/`: trece SVG (incluye marca estática); `assets/settings.svg`: engranaje.
- `js/mascot.js` y `css/mascot.css`: recursos reutilizables. Transformación y opacidad CSS; sin imágenes nuevas por evento, dependencias de animación ni video. Celebraciones y apoyo son breves y finitos; saludo, concentración y carga usan ciclos suaves. Logo no se anima. Se respetan las preferencias del sistema y de la app.
- `rig_mascot.py`: generador de los grupos aplicable una vez sobre una copia limpia de V5. Las formas de V5 no se redibujan.
- Prueba Chromium del laboratorio: nombre de animación y matrices de transformación para brazos/cuerpo, gesto de explicación y reducción de movimiento (ninguna animación en ojos, brazo y cabeza). Prueba de maqueta: Aprender y nuevo Ajustes, explicación, pregunta, error con apoyo, reintento, acierto, celebración. Datos ficticios; no hay cambios en frontend real ni despliegue.
