# Constitución · Distrito 11

[Comparador de capturas](index.html) · [Lotes y accesos](inventario.md) · [95 referencias de la galería](referencias.md) · [Mediciones](rendimiento.md)

## Auditoría de partida

Se revisó el árbol de `e4ed167`, incluida la actualización de galería y enciclopedia. No se encontró AGENTS.md. La app sirve módulos ES estáticos y Three.js local, sin proceso de compilación. La ruta raíz carga [barrio.js](../../constitucion/barrio.js) y el combate importa [mapa.js](../../constitucion/mapa.js) con el giro y desplazamiento de Lima y Garay. Antes había fachadas intercambiables para nueve hitos. Había mejor detalle en la pizzería y los hoteles, un escenario de billar, un kiosco y la playa de COLE. El entorno contaba con cuatro modelos y 18 autos estacionados. Faltaba circulación. Había interiores jugables en la pizzería y la pensión, sin recepción en la comisaría.

Se conservaron los 15 identificadores, dos destinos verticales, anclas de llegada y orientaciones, el rig Mixamo, las animaciones, los shaders de tinta, las cámaras, la memoria de Vicky y el director. La colisión usa coordenadas en planta, margen de 32 cm, obstáculos de muebles y altura continua entre peldaños. Los vehículos miden de 4,08 a 4,64 m de largo. La caja animada de Nocturna mide aproximadamente 1,94 m en reposo, incluido el pelo. Los accesos nuevos tienen unos 2,8 m de alto y el paso bajo la reja de la escalera deja 2,52 m. El reloj de la estación marca las ocho por el diálogo de Vicky. Esto no fija la hora narrativa.

## Qué proviene del canon

- [Enciclopedia](../../enciclopedia/README.md), [guion](../../guion/README.md) y plano 05 rigen la madrugada, el seguimiento COLE–Silencio, el ángulo hacia la tercera ventana superior desde la terraza de Solid Pizza, la sala de juegos debajo y el regreso al Hotel Sur. El Hotel Silencio y el Hotel Sur conservan sedes distintas.
- Las nueve láminas de escenarios guían proporciones, paleta y motivos. En Solid Pizza se mantienen los letreros GLB, ochava, toldo azul y luz ámbar. En El Fantasma quedan máscara, toldo rojo y despacho a Garay. En COLE se combinan marquesina azul, letra amarilla, soportes en V y mostrador. Los balcones y el rojo oscuro identifican Silencio.
- La plaza usa jacarandás, faroles y un puesto cerrado. Belmont toma la entrada en arco, las flores y el rosetón. Hierba Verde usa marcos verdes, plantas y góndolas. El Revachol tiene carpintería, luz cálida y toldo a rayas. La Comisaría 16 conserva las aberturas verticales, el garaje, la bandera y el emblema policial original. Los escudos se leen de las fichas originales por coordenadas de textura.

## Interpretaciones de esta versión

Los edificios secundarios, el interior de guardia, los títulos de fichines, productos, enseres de la 202, recorridos del tránsito y ubicación del afiche del PVN son decisiones de ambientación. No se agregaron hechos al guion. La disposición y escala son las de la maqueta. Las láminas no especifican planos constructivos. Se respetó el frente recto de Silencio sobre Lima para no perder la visual desde la terraza. Los NPC siguen siendo figuras provisorias. El juego todavía no implementa seguimiento, fotografía, calendario ni misiones del Día 1. La reja electrónica está abierta y se puede subir sin minijuego. Se conservan las opciones de diálogo existentes y el almacenamiento local. No se agregó una partida guardada global.

## Implementación

- [Módulos](../../constitucion/modulos.js) reúne piezas en metros, cambios de eje, trazos por cara y un atlas determinista de desgaste, follaje y letras. [Frentes](../../constitucion/frentes.js) resuelve vanos, arcos, balcones, laterales y edificios singulares. [Cuadra](../../constitucion/cuadra.js) combina medianeras, retranqueos, cuerpos alrededor de patios, depósitos, cornisas, ventanas y comercios. El [Hotel Sur](../../constitucion/marta.js) tiene marquesina, balcones curvos, vidrios, cortinas y persianas en relieve. El vestíbulo y la 202 comparten el [interior transitable](../../constitucion/pension.js) que se ve desde Lima. Las medidas de la abertura del segundo piso y la curva de la baranda se comparten con las colisiones en [sur-plano.js](../../constitucion/sur-plano.js). La geometría es procedural y vive en los módulos del motor.
- [Garay](../../constitucion/garay.js), [club](../../constitucion/club.js) y [Solid Pizza](../../constitucion/solid.js) contienen vitrinas con hornos, bandejas, alimentos, puerta de dos hojas, cocina, mesas, billar, recreativas, tablero de acceso, azotea y tanque. La cocina visible reutiliza mallas del salón. [Guardia](../../constitucion/guardia.js) tiene muros recortables, bancos, terminales y archivo. La transición con E conserva el método de los otros interiores.
- [Calle](../../constitucion/calle.js), [paseo](../../constitucion/paseo.js) y [noche](../../constitucion/noche.js) agrupan demarcación, pavimentos, mobiliario, vegetación, luces indirectas y cielo. Se reutilizan los mapas de material como variación de rugosidad. Brillos, sombras de contacto y rebotes son aproximaciones locales. Las luces de la esquina se apagan fuera de su área. No hay segunda cámara de reflejos.
- [Vehículos](../../motor/vehiculos.js) comparte LOD, sombras, luces y materiales con los estacionados. Un V4 recorre Garay hacia Hornos, cede el paso a Nocturna y se recicla fuera del área jugable. En combate se mantienen únicamente los estacionados cercanos. A los hitos se les asigna detalle A. Los frentes de relleno usan B con un segundo lote de detalles hasta 28 m de la cámara. La corona exterior C usa siluetas, remates y ventanas simplificadas. Los árboles comparten geometrías por instancias, con recorte de cámara en exploración. Los cinco carteles de la versión liviana tienen [mallas derivadas](../../recursos/carteles/lite/) y los originales siguen en HD.

## Cómo verificar

Desde la raíz, servir por HTTP. Abrir `/` para explorar, `/?calidad=hd` para calidad completa y `/combate/` para el encuentro. Abrir el plano para elegir destino. En 01, 02 y 15 usar E o el botón de entrar. Para subir a la terraza caminar por el pasaje norte de Solid Pizza desde el este. En el Hotel Sur subir por la escalera a la izquierda de recepción. En el segundo piso, entrar por la puerta 202 y caminar hacia el ventanal frente a la cama. Se puede ir y volver del balcón sin pulsar E. La tecla E lleva a la vereda.

Las pruebas requieren Python, Playwright y Chromium en /usr/bin/chromium. Ejecutar desde la raíz en un entorno de prueba aislado. El capturador instrumenta una respuesta HTTP local para controlar el fotograma sin exponer funciones de depuración en producción.

```sh
python3 diseno/constitucion/pruebas/capturas.py nueva_medicion
python3 diseno/constitucion/pruebas/camara.py
python3 diseno/constitucion/pruebas/interaccion.py battle
```

El capturador guarda JPG, tiempos y [pruebas de navegación](despues/pruebas.json). Para obtener la línea base se sirvió el código de e4ed167 con los mismos originales, en el mismo orden de visitas hasta recepción y se añadió la 202. La panorámica amplía el radio del director. Para la circulación se avanza el controlador real del V4 hasta dos puntos de Garay. El combate se captura con interfaz. El resto proviene directamente del lienzo WebGL. Los scripts de evaluación no forman parte del arranque. Para regenerar los carteles se usa [carteles.cjs](carteles.cjs) con meshoptimizer 0.24.0, sin dependencia en el navegador.

## Pendiente de verificación

- Medir fluidez, memoria de GPU, carga fría por red, control táctil físico y estabilidad prolongada en equipos objetivo. SwiftShader no permite certificar 60 FPS.
- Revisar todos los ángulos extremos del director y el encuadre definitivo con los NPC finales. La comprobación geométrica de la ventana no valida una cinemática sin implementar.
- Confirmar con dirección de arte los locales sin lámina propia, materiales y utilería nueva. Los interiores públicos modelados tienen sus límites detallados en el inventario. Los demás comercios se observan desde la calle. El tránsito es ambiental, sin sistema de rutas múltiples ni simulación de multitudes.

## Revisión de la entrega

Las 31 comprobaciones pasaron en [liviana](despues/pruebas.json) y [HD](hd/pruebas.json). Incluyen 17 llegadas, 5 trayectos por muestreo de altura, entradas y salidas en los tres edificios, apertura del diálogo, frenado del auto y rayo entre la azotea y la habitación de Silencio. La prueba de cámara verifica gestos y teclado sobre el controlador real, sin medir renderizado. La secuencia de combate comprueba inicio, comandos, ataque y pausa. Se verificó la apertura del menú de ataque, sin resolver el combate.

En el piloto los fichines ocultaban al personaje al mirar el billar desde la entrada. Se recortan detrás de la cámara al acercarse desde ese lado. En la revisión de fachadas se corrigieron las proporciones del 16, los toldos y la ubicación de árboles frente a los negocios. El recorrido de prueba cruza por la calzada libre junto al vehículo estacionado en Lima. El rayo de investigación excluye a la propia Nocturna para medir la geometría del entorno.

Se puede repetir la comprobación en alta con `RUTA='?calidad=hd' python3 diseno/constitucion/pruebas/capturas.py prueba_hd esquina marta policia ruta`. [Esquina en HD](hd/esquina.jpg).
