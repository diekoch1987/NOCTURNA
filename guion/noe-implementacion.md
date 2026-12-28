# Noe · Capilla Belmont

[Conversación y misión](../constitucion/noe.js) · [Arte oficial](../galeria/arte/personajes/NOE.png) · [Pruebas](pruebas/noe.test.mjs)

Noe es humana, tiene 38 años y es tarotista. Organiza la asistencia social y las jornadas solidarias de la parroquia. El primer encuentro conserva los parlamentos aprobados y deja fuera las revelaciones reservadas.

[Guion aprobado](noe.md) · [Demo independiente](https://diekoch1987.github.io/NOCTURNA/guion/noe.html) · [Capturas del juego](capturas-noe/)

La demo usa un fondo fijo y una partida separada. Para probar la escena en 3D, abrí [Constitución](https://diekoch1987.github.io/NOCTURNA/).

## Cómo probar la escena

En **Plano → 12 Belmont**, acercate a la mesa a la izquierda de la puerta. Tocá **Hablar con Noe** o pulsá **E**. Usá las flechas y Enter, Espacio o los botones en pantalla. Escape y la cruz permiten interrumpir la charla.

Para recorrer la ruta completa, elegí el chiste sobre los milagros y preguntá si necesitan ayuda. Con Intuición +6 y dificultad 8, un D6 de 2 a 6 habilita la opción sobre el cambio de expresión. Ofrecer ayuda profesional abre el menú de investigación. La pregunta sobre el error administrativo es opcional. **Voy a ver qué puedo hacer** acepta la misión.

El **Cuaderno** aparece dentro del plano cuando hay testimonios u objetivos. Los testimonios de Noe quedan separados de los hechos comprobados. Una vez aceptada la misión, el cuaderno incluye el contacto de Teresa y el objetivo **Hablar con Teresa**. El plano de Roberto y su marcador siguen siendo independientes.

## Archivos y componentes

| Archivo | Cambio |
|---|---|
| index.html | Agrega el control de interrupción, el resultado de habilidad y el cuaderno dentro del plano. |
| constitucion/barrio.js | Selecciona el interlocutor, encuadra la charla, aplica el enfoque y actualiza el cuaderno. |
| constitucion/vecinos.js | Agrega una figura provisional con movimiento de brazo, mesa, rótulo y colisiones junto a la entrada. El Padre Julio conserva su ubicación. |
| guion/README.md | Enlaza esta ficha. |
| constitucion/noe.js | Nuevo guion, condiciones, efectos, diario y reencuentros. |
| constitucion/interaccion.js | Nueva presentación de tiradas, contactos y evidencias. |
| constitucion/noe.css | Nuevos estilos para el retrato, la tirada y el cuaderno. |
| motor/pruebasHabilidad.js | Nuevo módulo de tiradas persistentes configurable por habilidad, modificador, dificultad y caras. |
| motor/donaciones.js | Nuevo adaptador de inventario con propuesta, cancelación, comprobación de existencias y confirmación única. |
| guion/pruebas/noe.test.mjs y guion/pruebas/noe.py | Nuevas pruebas de estados y de la escena en Chromium. |
| guion/noe-implementacion.md | Nueva ficha técnica y de prueba. |

Se reutilizaron la memoria por NPC de motor/memoria.js, el formato de páginas y controles de Vicky, el mapa, las figuras del barrio, los materiales, el enfoque y los módulos de geometría. El retrato usa directamente NOE.png mediante CSS. La cámara de la capilla mira hacia la puerta. Los gestos de Noe y Vicky aparecen sobre sus frases. Las impresiones de Nocturna tienen un turno propio de pensamiento.

## Guardado y reglas

El historial de Noe se guarda por navegador, origen y partida, separado de Vicky. Se puede exportar y restaurar con la API existente de memoria. Si el navegador impide guardar, la escena avisa y los cambios quedan en la sesión.

| Estado | Comportamiento |
|---|---|
| encuentro, nodo, respuesta, posicion, interrupcion, servicio | Conservan visitas, presentación, ramas, línea y origen de los servicios. El menú de investigación se puede retomar desde el saludo. |
| confianza | Arranca en 0. Humor y oferta profesional suman un punto cada uno, con claves únicas. Las tiradas, preguntas, donaciones y aceptación no suman. |
| NOE_INTUITION_001 | Guarda habilidad, modificador, dificultad, caras, dado, total, éxito, contexto y resolución antes de la animación. El resultado se recupera al recargar. |
| QUEST_NOE_001 | HIDDEN hasta oír la explicación de Noe, AVAILABLE al descubrir el problema y ACCEPTED al elegir la respuesta de aceptación. |
| pregunta_resuelta, evidencia | Al llegar a la última línea de A se registran la respuesta y tres testimonios únicos con misión, fuente, texto, descubrimiento y verificación. |
| contacto, objetivo | La aceptación registra una sola vez a Teresa y el primer objetivo. La notificación se muestra al terminar la escena. |

**Decisiones técnicas.** Se reutilizaron frases aprobadas para los reencuentros previos a la aceptación. El menú de investigación usa un rótulo de interfaz. Los nodos sin respuesta se indican como pendientes. Fallar deja disponibles las visitas sociales. El motor admite reconsiderar un fallo si aumenta el atributo o cambia el contexto. No se agregó ningún evento para provocar ese cambio.

No hay atributo global de Intuición ni inventario compartido con exploración. El combate calcula iniciativa y maneja sus propios viales. La tirada de diálogo toma la estética de sus avisos y usa valores provisionales configurables. El catálogo de donaciones queda vacío hasta que se aprueben recursos y cantidades. El adaptador solo permite retirar existencias después de confirmar y la prueba de integración usa un inventario simulado.

## Alcance pendiente

- La rama profesional de la presentación, la lectura de tarot y las respuestas B, C y D siguen pendientes. Las preguntas sin respuesta permanecen disponibles y no producen pistas.
- Quedan por definir inventario, importes, efectos y límites. No hay transferencias ni recompensas en la partida actual.
- El contacto no activa una llamada, viaje o escena. No se agregó una ubicación para Teresa, una resolución ni etapas posteriores.
- El editor de Vicky y sus previsualizaciones siguen dedicados a Vicky. El guion de Noe se edita en su módulo. La figura 3D es provisional.

## Verificación

Desde la raíz del proyecto, con Node 24, Python, Playwright y Chromium en Linux, se pueden ejecutar estas pruebas.

```sh
node guion/pruebas/noe.test.mjs
node guion/pruebas/vicky.test.mjs
python3 guion/pruebas/noe.py
python3 diseno/constitucion/pruebas/capturas.py /tmp/noe-regresion belmont ruta
```

- **11 de 11** pruebas de Noe. Cubren los siete recorridos solicitados, las otras aperturas, el D6 completo, la confirmación con inventario simulado y el fallo tras consultar por tarot.
- **24 de 24** pruebas existentes de Vicky y Resonancia.
- **31 de 31** comprobaciones del mapa, incluidos accesos, escaleras y recorridos.
- **Chromium con WebGL** verificó conversación, éxito y fallo, recarga, aceptación, cuaderno, regreso a la capilla y vuelta a Vicky. Los valores forzados de dado solo se usan en pruebas.

Se corrigió la repetición visual del dado al recargar y se ajustó el recorte del retrato. También se corrigió la comprobación que esperaba a Vicky antes de la acotación inicial. No quedaron fallos en las pruebas ejecutadas.
