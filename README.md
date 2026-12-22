# NOCTURNA
GAME

[Enciclopedia Nocturna · Lore oficial](enciclopedia/README.md) · [Plano de Constitución](diseno/Constitucion-02.png) · [PDF](diseno/Constitucion-02.pdf)

## Distrito 11 · Constitución

[Jugar en el navegador](https://diekoch1987.github.io/NOCTURNA/)

Prototipo de exploración isométrica de Nocturna. Requiere WebGL 2 y un navegador reciente. Elegí Liviana en el celular o Completa para ver los autos con texturas 2K. Para cambiar de calidad, recargá la página. El progreso de la partida se reinicia.

- Usá la palanca táctil, las flechas o WASD para moverte. Arrastrá para girar la cámara y pellizcá para acercarte.
- C activa sigilo, Shift permite correr y Q activa la cobertura junto a fachadas y autos. Tocá fuera de la cobertura o pulsá Escape para salir.
- E permite interactuar y R permite entrar si también hay una pista. En el celular usá los botones contextuales.
- En Plano, buscá los rombos de Radio Sur, el mercado y el cine. Volvé a la plaza con las tres pistas.
- En Autos, girá la cámara y probá pinturas y faros. Volver te devuelve a la calle.
- BAD1 y BAD2 patrullan las dos veredas de la pizzería. El signo de pregunta amarillo indica sospecha. Tras 0,7 segundos a la vista aparece «El enemigo te vio» y un signo de exclamación rojo. Cada alerta dura 10 segundos. Si seguís a la vista, la sospecha empieza de nuevo. No hay persecución ni combate.
- Ajustes → Cel shading controla el sombreado de personajes, calles, vehículos e interiores. Al llevarlo a cero se apagan los contornos y las bandas de sombra.

## Estructura

El sitio se publica desde la raíz de la rama main. Para probar una copia local, serví la raíz por HTTP. No requiere compilación.

- motor/ contiene el inicio, los controles, el juego, el sombreado y la carga de vehículos.
- escenarios/ contiene los interiores y sus conexiones.
- recursos/ contiene los modelos GLB y los niveles de detalle. Nocturna usa la malla de NEWNEWNOCT de 97.434 triángulos con 65 huesos Mixamo. Los mapas de color, normales y rugosidad/metal se conservan a 2048 × 2048 en HD y a 1024 × 1024 en Liviana. Los colores del editor se guardan por vértice en la versión 4.
- vendor/ contiene Three.js y sus complementos bajo la licencia MIT incluida.
- sw.js conserva los recursos descargados en el navegador. Al cambiar un modelo o una dependencia, actualizá la URL correspondiente o la versión de caché. El navegador puede liberar el almacenamiento local.

## Cámara y cobertura · Distrito 11

La vista inicial es isométrica. Usá **3ª persona** o V para alternar. Arrastrá para girar la cámara y pulsá Seguir o F para centrarla detrás de Nocturna. El visor de autos y el retrato conservan sus cámaras propias.

En cobertura la cámara se acerca automáticamente. Nocturna se agacha junto a los autos bajos y se mantiene de pie junto a las fachadas y el furgón. Para espiar mantené el movimiento lateral hacia afuera en un extremo libre. Soltá para volver a esconderte. Q, Salir o un toque fuera del tramo permiten abandonar la cobertura y retomar la vista elegida. Las coberturas y el sigilo influyen en la detección.

## Distrito 11 · Prueba local

Desde La Última subí por las escaleras del fondo al club. Cruzá hasta la puerta junto al ventanal para acceder a la terraza. El paso por detrás conecta con la pasarela de Radio Sur. Los billares y fichines son parte del escenario.

Por Hornos, cruzá en la senda frente al kiosco para recorrer la vereda de la galería. Los locales se ven desde afuera. Plaza Sur tiene un paseo perimetral y conserva su consola central. En Autos, el V2 tiene cristales ahumados.

SED acompaña a Nocturna en exploración. En Retrato, el botón de SED alterna entre las dos variantes visuales. Al volver se muestra la versión enfundada. Esta prueba no modifica el combate.

### Escenario compartido

Exploración y combate construyen Constitución desde `motor/juego.js`. Las vidrieras se definen en `escenarios/locales.js` y los accesos de ida y vuelta en `escenarios/accesos.js`. El cine, Santa Lucía y el hotel están al sur de Brasil. El minimapa y la cobertura usan los límites de las manzanas de la escena.

El laboratorio carga `combate/motor/juego.js` para dirigir la cámara y los personajes sobre esa misma escena. Durante la pelea se ocultan el tránsito, el holograma y algunos objetos que tapan los encuadres.
