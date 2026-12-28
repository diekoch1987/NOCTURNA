# INTERFERENCIA · UI de NOCTURNA

Una entrada ACOTACION tras un parlamento se agrupa con él mediante motor/intervencion.js. La propiedad acotacion se muestra sobre la frase tras 320 ms. El panel completo sale en 150 ms al avanzar. Con movimiento reducido se omiten las animaciones. Una acción inicial funciona sola, sin rótulo ni retrato. El editor convierte los borradores anteriores al importarlos.

Sistema predeterminado para conversaciones sobre el escenario 3D. No controla estados narrativos.

- Identidad: rojo #D01832, negro #101012, blanco #E5E8EC, Display condensada inclinada, Inter para lectura.
- Composición adaptativa de pantalla completa, sin barras ni relación de aspecto fija. La altura y el ancho útil (con márgenes de seguridad del dispositivo) limitan una unidad de escala común; 16:9 conserva las proporciones de la demo, mientras que el ancho adicional en pantallas 19.5:9, 20:9 y 21:9 se reparte entre el diálogo, las opciones y el aire entre ambos. La composición se apila en vertical o en pantallas estrechas y respeta la preferencia de movimiento reducido.
- Intervenciones habladas: retrato izquierdo del interlocutor activo, inclusive Nocturna. Sin retrato secundario de reposo. Las acotaciones de apertura y los avisos del sistema carecen de retrato.
- Pensamientos: `modo:'pensamiento'` (o voz PENSAMIENTO), plano de ojos a derecha y globo oscuro. El guion asigna cada pensamiento de forma explícita.
- Opciones sin marcos, barra roja para selección. Continuar único se presenta dentro de la intervención. No se modifican rutas, texto ni memoria.
- `crearInterferencia(root)` presenta una página `{voz,texto,opciones,nodo,expresion?,modo?,acotacion?}`. Expresiones disponibles por personaje: normal, alegre, seria, sorpresa (Nocturna: normal/seria). Los gestos expresivos actualizan el retrato del personaje. También se puede asignar expresión explícita en una futura página.
- `crearNotificaciones()` monta un controlador global de avisos transitorios superiores derechos. Pruebas de habilidad conservan su lógica y bloqueo de respuestas original.
- Montaje actual: `index.html`, `constitucion/barrio.js` (Vicky y Noe). Mantener mismo controlador al agregar nuevos diálogos. Los retratos de Vicky y Noe son un atlas dedicado RGBA de seis bustos dibujados a partir de sus fichas oficiales; el atlas de Nocturna proviene de la demo aprobada. Una sola ranura izquierda de 29,5 unidades de escala (no del ancho total de pantallas ultrapanorámicas), misma línea de base. El nuevo atlas compensa el 9% de diferencia en altura del dibujo para igualar la escala. Sin clip-path en retratos hablados. El close-up de pensamiento mantiene su encuadre especial.

Tipografía: Barlow Condensed Bold Italic (tratamiento del display idéntico a la demo), Inter Regular para texto y opciones, Inter Bold únicamente para la opción activa. Las letras A/B/C son display; los avisos de ramas pendientes son secundarios y regulares.

El indicador de continuación se ancla a los límites del globo mediante las mismas variables de composición. La prueba visual comparte estilos y permite comparar las voces y expresiones sin iniciar WebGL.


## Notificaciones universales

- `motor/memoria.js` publica sólo los eventos recién registrados de partidas reales, después de aplicar el filtro de eventos únicos. Restaurar, recargar y simular guiones no publican eventos históricos.
- `ui/notificaciones.js` transforma los eventos de confianza, pista/hallazgo, evidencia descubierta, contacto, objetivo y misión aceptada en avisos. La fuente de verdad sigue siendo la memoria narrativa. Cambios de confianza en un lote se suman; pistas y testimonios múltiples de un mismo lote se agrupan. El valor numérico se muestra por defecto (`mostrarValores:false` permite ocultarlo sin alterar la confianza).
- Una cola secuencial de 3,1 s + 0,26 s de salida impide cruces. El aviso puede continuar fuera de la conversación y sobre diálogos nativos de investigación mediante popover manual sin foco. Respeta áreas seguras, preferencia de movimiento reducido y evita la caja de tiradas. Sonido corto y suave por tipo de evento, habilitado únicamente tras interacción. Se puede desactivar con `crearNotificaciones({sonido:false})`.
- La aceptación de misiones se anuncia una sola vez desde la memoria; el guion y su pantalla de misión siguen intactos. No hay niveles de vínculo implementados por esta UI: se anunciarán cuando exista un evento narrativo específico.
- La prueba visual incluye un botón **Avisos** que reproduce una secuencia de ejemplo del mismo controlador, sin tocar la partida. Para pruebas automatizadas: `node --test guion/pruebas/notificaciones.test.mjs`.


## Transiciones de diálogo

- `ui/transiciones.js` mantiene un retrato activo y, como máximo, una capa saliente temporal. El modo (habla/pensamiento) y el encuadre de cada capa son propios: cambiar a una acotación de apertura o a otra voz no desplaza la capa anterior al lado incorrecto.
- Entrada/salida y cruce de retratos: 240 ms; cambio de expresión de un mismo hablante: fundido de 150 ms sin desplazamiento. Continuar hablando con la misma expresión no reinicia la animación del retrato ni del nombre/globo.
- El cierre conserva la composición del último turno hasta terminar la salida coordinada (250 ms). Mientras tanto se bloquea la interacción, pero se registra la interrupción de una partida real inmediatamente. El cierre desde el director y el movimiento reducido son instantáneos; reabrir en la prueba visual cancela cualquier temporizador de cierre anterior.
- La prueba visual permite cambiar de voz, expresión y pensamiento, probar una acotación y Cerrar/reabrir la conversación. Las notificaciones globales no se ocultan al finalizar el diálogo.
- Pruebas: `node --test guion/pruebas/transiciones.test.mjs`.
