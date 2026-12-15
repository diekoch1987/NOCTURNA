# NOCTURNA
GAME

## Distrito 07 · Constitución

[Jugar en el navegador](https://diekoch1987.github.io/NOCTURNA/)

Prototipo de exploración isométrica de Nocturna. Requiere WebGL 2 y un navegador reciente. Elegí Liviana en el celular o Completa para ver los autos con texturas 2K. Para cambiar de calidad, recargá la página. El progreso de la partida se reinicia.

- Usá la palanca táctil, las flechas o WASD para moverte. Arrastrá para girar la cámara y pellizcá para acercarte.
- C activa sigilo, Shift permite correr y Q activa la cobertura junto a fachadas y autos. Tocá fuera de la cobertura o pulsá Escape para salir.
- E permite interactuar y R permite entrar si también hay una pista. En el celular usá los botones contextuales.
- En Plano, buscá los rombos de Radio Sur, el mercado y el cine. Volvé a la plaza con las tres pistas.
- En Autos, girá la cámara y probá pinturas y faros. Volver te devuelve a la calle.
- Las patrullas y el combate quedan para otra etapa.

## Estructura

El sitio se publica desde la raíz de la rama main. Para probar una copia local, serví la raíz por HTTP. No requiere compilación.

- motor/ contiene el inicio, los controles, el juego, el sombreado y la carga de vehículos.
- escenarios/ contiene los interiores y sus conexiones.
- recursos/ contiene los modelos GLB y los niveles de detalle. El personaje se comparte entre calidades.
- vendor/ contiene Three.js y sus complementos bajo la licencia MIT incluida.
- sw.js conserva los recursos descargados en el navegador. Al cambiar un modelo o una dependencia, actualizá la URL correspondiente o la versión de caché. El navegador puede liberar el almacenamiento local.

## Cámara y cobertura · Distrito 07

La vista inicial es isométrica. Usá **3ª persona** o V para alternar. Arrastrá para girar la cámara y pulsá Seguir o F para centrarla detrás de Nocturna. El visor de autos y el retrato conservan sus cámaras propias.

En cobertura la cámara se acerca automáticamente. Nocturna se agacha junto a los autos bajos y se mantiene de pie junto a las fachadas y el furgón. Para espiar mantené el movimiento lateral hacia afuera en un extremo libre. Soltá para volver a esconderte. Q, Salir o un toque fuera del tramo permiten abandonar la cobertura y retomar la vista elegida. La mecánica es visual y todavía no hay detección por enemigos.
