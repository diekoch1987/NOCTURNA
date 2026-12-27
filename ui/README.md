# INTERFERENCIA · UI de NOCTURNA

Sistema predeterminado para conversaciones sobre el escenario 3D. No controla estados narrativos.

- Identidad: rojo #D01832, negro #101012, blanco #E5E8EC, Display condensada inclinada, Inter para lectura.
- Composición adaptativa de pantalla completa, sin barras ni relación de aspecto fija. La altura y el ancho útil (con márgenes de seguridad del dispositivo) limitan una unidad de escala común; 16:9 conserva las proporciones de la demo, mientras que el ancho adicional en pantallas 19.5:9, 20:9 y 21:9 se reparte entre el diálogo, las opciones y el aire entre ambos. La composición se apila en vertical o en pantallas estrechas y respeta la preferencia de movimiento reducido.
- Intervenciones habladas: retrato izquierdo del interlocutor activo, inclusive Nocturna. Sin retrato secundario de reposo. Narrador y avisos del sistema: sin retrato.
- Pensamientos: `modo:'pensamiento'` (o voz PENSAMIENTO), plano de ojos a derecha y globo oscuro. No convertir narración o decisiones en pensamientos automáticamente.
- Opciones sin marcos, barra roja para selección. Continuar único se presenta dentro de la intervención. No se modifican rutas, texto ni memoria.
- `crearInterferencia(root)` presenta una página `{voz,texto,opciones,nodo,expresion?,modo?}`. Expresiones disponibles por personaje: normal, alegre, seria, sorpresa (Nocturna: normal/seria). Narraciones con señas expresivas explícitas actualizan el retrato siguiente del NPC; se puede asignar expresión explícita en una futura página.
- `notificar(titulo,texto)` muestra un aviso transitorio superior derecho. Pruebas de habilidad conservan su lógica y bloqueo de respuestas original.
- Montaje actual: `index.html`, `constitucion/barrio.js` (Vicky y Noe). Mantener mismo controlador al agregar nuevos diálogos. Los retratos de Vicky y Noe son un atlas dedicado RGBA de seis bustos dibujados a partir de sus fichas oficiales; el atlas de Nocturna proviene de la demo aprobada. Una sola ranura izquierda de 29,5 unidades de escala (no del ancho total de pantallas ultrapanorámicas), misma línea de base. El nuevo atlas compensa el 9% de diferencia en altura del dibujo para igualar la escala. Sin clip-path en retratos hablados. El close-up de pensamiento mantiene su encuadre especial.

Tipografía: Barlow Condensed Bold Italic (tratamiento del display idéntico a la demo), Inter Regular para texto y opciones, Inter Bold únicamente para la opción activa. Las letras A/B/C son display; los avisos de ramas pendientes son secundarios y regulares.

El indicador de continuación se ancla a los límites del globo mediante las mismas variables de composición. La prueba visual comparte estilos y permite comparar las voces y expresiones sin iniciar WebGL.
