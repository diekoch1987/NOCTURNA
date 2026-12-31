# NOCTURNA

[Enciclopedia Nocturna · Lore oficial](enciclopedia/README.md) · [Plano de Constitución](diseno/Constitucion-05.png) · [PDF](diseno/Constitucion-05.pdf)

## Constitución

- [Explorar el barrio](https://diekoch1987.github.io/NOCTURNA/) · [Texturas HD](https://diekoch1987.github.io/NOCTURNA/?calidad=hd)
- [Combate en El Eco](https://diekoch1987.github.io/NOCTURNA/combate/)
- [Visor de anteojos de Nocturna](https://diekoch1987.github.io/NOCTURNA/anteojos/) · [Modelo GLB](recursos/personajes/anteojos.glb)
- [Director](https://diekoch1987.github.io/NOCTURNA/?director=vicky) · [Diálogos de Vicky](https://diekoch1987.github.io/NOCTURNA/?dialogos) · [Editor de color](https://diekoch1987.github.io/NOCTURNA/?editor=1)

La exploración empieza en la plaza. Usá la palanca táctil, las flechas o WASD para moverte. Para correr, usá **Correr** o mantené Shift. Con **E** o el botón contextual podés hablar con Vicky, entrar a Solid Pizza y visitar el HOTEL SUR.

Arrastrá para girar e inclinar la cámara. Usá la rueda o pellizcá con dos dedos para ajustar el zoom. Desplazá el encuadre con el botón derecho o moviendo dos dedos juntos. **Seguir** (F) centra la cámara en Nocturna y **V** alterna entre tercera persona y vista isométrica. **N ↑** restablece el zoom y orienta al norte.

En **Plano**, tocá un lugar para ir hasta allí. Desde el mismo panel podés visitar la terraza y la sala de juegos o abrir el director y el editor de diálogos. Los enlaces anteriores a `prototipo/` redirigen a la exploración conservando los parámetros.

El [laboratorio de combate](combate/NOTAS.md) se abre por separado. La pelea transcurre en El Eco, en un andén suspendido de la estación Constitución. Se puede enfrentar al Mafioso solo o junto al Cobrador.

## Estructura

El sitio se publica desde la raíz de la rama main. Para probarlo localmente, serví esta carpeta por HTTP y abrí la raíz en un navegador con WebGL 2. No requiere compilación.

- `constitucion/mapa.js` construye el barrio. `constitucion/barrio.js` controla la exploración, las colisiones, los interiores y las conversaciones.
- `combate/motor/escena.js` monta los rivales y el equipo de Nocturna. `combate/motor/eco.js` construye el andén con las texturas de `combate/eco/`. `combate/motor/juego.js` controla la pelea.
- `motor/` contiene las animaciones, el sombreado, el editor de color y la distribución de los vehículos en `vehiculos.js`.
- `motor/acabado-nocturna.js` usa la máscara `_ROSTRO` y la orientación de la cabeza para sombrear la cara y la transición al cuello. Los demás materiales siguen usando la posición en reposo y el color original antes del tinte.
- Los anteojos se montan sobre `mixamorigHead` con `motor/anteojos.js` en exploración, combate y el editor de color. El visor permite quitarlos, ver el accesorio por separado y probar la caminata.
- Exploración, combate y el editor de color usan `recursos/personajes/{hd,lite}/nocturna-rostro-v3.glb`. En HD, el archivo `nocturna-rostro-v3-color.png` debe quedar junto al GLB. El mapa de color usa el segundo canal UV y mide 3072 × 2048 en HD y 1536 × 1024 en Liviana. Se conservan los índices de los 59.102 vértices y los colores guardados en la versión 5 del editor.
- `vendor/` contiene Three.js y sus complementos bajo la licencia MIT incluida.
- `sw.js` conserva los recursos descargados en el navegador. Al cambiar un modelo o una dependencia, actualizá la URL correspondiente o la versión de caché.
