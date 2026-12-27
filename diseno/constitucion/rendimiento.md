# Rendimiento de exploración · Distrito 11

Chromium en Linux, WebGL 2 sobre ANGLE y SwiftShader por CPU. Mismo servidor local, 640 × 360, factor de píxel 1, modo liviano, sin panel de dirección y con el service worker bloqueado. Se descarta el primer fotograma de cada destino y se sincronizan ocho fotogramas con readPixels. Las tasas son 1000 dividido por el promedio de milisegundos de esas muestras. Incluyen espera de GPU emulada, animación, lógica y envío de dibujo. No equivalen a una sesión sostenida en hardware de juego.

Lugar | Versión | ms/cuadro | FPS | Llamadas | Triángulos | Materiales | Texturas | Geometrías | Heap JS (MB) | Luces
---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:
Pizza | e4ed167 | 733,42 | 1,36 | 237 | 423108 | 176 | 65 | 181 | 63,36 | 6
Pizza | Actual | 758,58 | 1,32 | 180 | 334487 | 140 | 65 | 168 | 84,61 | 6
Plaza | e4ed167 | 296,07 | 3,38 | 36 | 136586 | 179 | 66 | 195 | 65,09 | 6
Plaza | Actual | 344,29 | 2,90 | 41 | 176642 | 137 | 66 | 191 | 63,24 | 2

Carga local | Hasta preparar la escena (ms) | Recursos registrados (MB)
---|---:|---:
e4ed167 | 1.912,30 | 30,42
Actual | 2.454,50 | 27,56

Una navegación por versión. El tiempo llega hasta la inicialización del módulo, antes del primer dibujo. El volumen suma encodedBodySize de los recursos registrados por el navegador, incluido el módulo instrumentado. Los materiales son instancias en nodos visibles de la escena, antes de descartar objetos fuera del encuadre. Texturas y geometrías son las asignaciones acumuladas de renderer.info.memory. El heap es una muestra de Memoria JS, variable con el recolector. No se pudo medir VRAM. Las luces son una direccional, una hemisférica y hasta cuatro puntuales de la esquina.

En Solid Pizza bajaron las llamadas y la geometría enviada, pero el tiempo medio aumentó. En la plaza subieron tanto la geometría como el tiempo por cuadro, pese al recorte de arbolado y luces. La carga de recursos es menor en bytes y la preparación tarda más. La prueba no acredita 60 FPS.

Destino | Llamadas antes | Ahora | Triángulos antes | Ahora
---|---:|---:|---:|---:
pizza | 237 | 180 | 423108 | 334487
plaza | 36 | 41 | 136586 | 176642
cole | 51 | 51 | 164878 | 191357
silencio | 113 | 93 | 297778 | 300080
kiosco | 165 | 124 | 237854 | 297227
policia | 66 | 68 | 168402 | 244599
marta | 186 | 135 | 244974 | 279733
club | 186 | 130 | 290476 | 250529
azotea | 207 | 148 | 332321 | 284614
belmont | 17 | 26 | 120346 | 141052
farmacia | 44 | 48 | 168238 | 237438
bar | 31 | 39 | 155874 | 205620
estacion | 17 | 28 | 118178 | 173108
cancha | 51 | 50 | 180606 | 220722
galeria | 32 | 42 | 128586 | 207253
vr | 337 | 175 | 353970 | 290343
tv | 25 | 29 | 120392 | 147930
salon | 75 | 21 | 103200 | 102924
recepcion | 56 | 21 | 103216 | 103466
cuarto | 152 | 21 | 100540 | 99796

[Tiempos originales](antes/datos.json) · [Tiempos actuales](despues/datos.json) · [Pruebas de recorrido](despues/pruebas.json)
