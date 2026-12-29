# Vicky · Plaza Constitución · V2.0

[Guion interactivo y decisiones](../constitucion/vickyV2.js) · [Memoria](../motor/memoria.js) · [Editor](../constitucion/vicky.js)

En la plaza, usá **Hablar** o **E**. Las flechas cambian la selección y Enter o Espacio confirman. También podés tocar cada botón. El rótulo identifica a quien habla y distingue los pensamientos de Nocturna. Escape interrumpe la charla y conserva la última intervención. El plano muestra la misión y, una vez comunicada la pista, el objetivo de visitar Hierba Verde.

## Plaza · Pasajes de la conversación

*Vicky está sentada en un banco de la plaza con su guitarra. Al ver pasar a Nocturna, levanta la mano.*

**Vicky** — Disculpame, ¿te puedo hacer una pregunta?

En la rama de preocupación, mantener la frase sobre Ana mientras aparece el gesto.

**Vicky** — Años, eh. Venía con su mujer, Ana.

*Vicky baja la mirada y acomoda la guitarra entre las piernas.*

**Vicky** — Ana falleció hace dos años ya. ¡Pero él siguió viniendo, eh! Todos los jueves estaba acá.

Al preguntar por el domicilio, el plano de ojos introduce la deducción.

**Vicky** — No exactamente. Sé que vive por acá cerca. Siempre volvía caminando.

**Nocturna · Pensamiento** — Años viéndose todos los jueves y ni una dirección. ¿Qué más sabrá de él?

## Recorridos

| Nodo | Identificadores del editor | Decisiones y resultado |
|---|---|---|
| 01 | inicio, apurada, ignorar | A y B llevan al pedido por dos caminos. C y D cierran. |
| 02 | pedido, depende, negativa, regreso | B cierra sin penalizar. En el reencuentro se puede dar dinero. A registra una entrega única y suma un punto. |
| 03 | dias, trabajar, ojala | A continúa. B guarda la respuesta desagradable sobre el trabajo. C se despide. |
| 04 y 04-B | preocupacion, insensibilidad, disculpa | La insinuación de que Roberto murió se recuerda por separado. Ambas respuestas desagradables juntas descuentan un solo punto, en cualquier orden. Disculparse conserva el puntaje. |
| 05 y 05-B | roberto, intenciones | Cuestionar a Vicky es neutral. Ofrecer ayuda por cualquiera de las dos ramas suma un punto y activa una sola vez *La desaparición de Roberto*. |
| 06 | encargo, encargo_alternativo, pista | Las reacciones convergen en la pista de la farmacia. Presentarse registra que Vicky conoce el nombre de Nocturna. La opción de la vecina solidaria queda pendiente. |
| 07 | presentacion | Nocturna conoce el nombre de Vicky cuando ella se presenta. Se registran las tres respuestas pendientes. La primera deja constancia de la promesa de avisarle. |

Las opciones pendientes cierran la charla tras registrarse. No se simulan su continuación ni la resolución de la misión. Los reencuentros reutilizan intervenciones escritas. Tras una entrega y antes del encargo se vuelve al último parlamento del 03, sin repetir la entrega. Tras ofrecer ayuda se vuelve a la pregunta del nombre o al final del 07 según corresponda. Una interrupción a mitad del diálogo tiene prioridad sobre estos retornos.

La entrega se registra como acontecimiento. La exploración todavía no tiene billetera ni importe definido. Los gestos aparecen en cursiva sobre el parlamento. La figura provisional está sentada con la guitarra.

## Memoria y edición

**Plano → Diálogos** permite ver el historial, la confianza, las intervenciones y las condiciones. **Probar nodo** y **Director** usan copias descartables. **Borrar recuerdos** reinicia solamente los datos de Vicky en la partida activa. La exportación JSON del editor contiene el guion.

La partida principal usa el almacenamiento local del navegador por origen, partida y NPC. Cada interacción registra en orden sus eventos y su posición. Las claves antiguas del guion del reloj se conservan por separado. No otorgan puntos ni afectan el primer encuentro. Se puede importar un guion antiguo de forma explícita.

Para otro personaje se crea una memoria con su identificador estable y la clave de la partida. `exportar()` y `restaurar(lista)` permiten integrarla con un guardado externo. Los eventos de misión y promesa admiten cambios de estado con el mismo identificador. Los cambios de confianza son eventos independientes, con una clave única por recompensa o penalización. El editor admite condiciones por visita a un nodo. En código se pueden combinar condiciones mediante predicados sobre `recuerda`, `ultimo` y `confianza`.

## Pruebas

Desde la raíz del proyecto, con Node 24, y para la interfaz con Python, Playwright y Chromium en Linux.

```sh
node guion/pruebas/vicky.test.mjs
python3 guion/pruebas/interfaz.py
```

## Resonancia · Hierba Verde

La pista sobre los jueves habilita la terminal de envíos señalizada con «TURNO», a la derecha de la farmacia (05). Resonancia tiene alcance desde la puerta hasta la terminal. Se puede llegar caminando o desde el plano. Usá E o tocá **Resonancia**. Ajustá frecuencia, amplitud y fase con los deslizadores o los botones. Con el teclado, arriba y abajo eligen el mando e izquierda y derecha lo ajustan. La onda verde discontinua representa la terminal y la roja el implante. Mantené la coincidencia al 100 % durante 650 ms. Escape o la cruz permiten abandonar sin consecuencias.

La dirección guardada es un hallazgo de Nocturna asociado a la misión. No cambia la confianza, el estado de la promesa ni la ubicación actual de Roberto. Al volver a la terminal se consulta el registro recuperado. La dirección provisional está en `constitucion/envios.js`.

El plano destaca el lote de Lima frente al Hotel Sur. Tanto la marca como **Ir al edificio** llevan a la vereda. El edificio tiene planta baja y tres pisos de viviendas. Por ahora se puede explorar su exterior. Los quince lugares anteriores conservan su numeración.

La prueba de integración se ejecuta con `python3 guion/pruebas/resonancia.py` desde la raíz del proyecto.
