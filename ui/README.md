# INTERFERENCIA · UI de NOCTURNA

Sistema predeterminado para conversaciones sobre el escenario 3D. No controla estados narrativos.

- Identidad: rojo #D01832, negro #101012, blanco #E5E8EC, Display condensada inclinada, Inter para lectura.
- Composición canónica 16:9 (escala basada en ancho de la zona 16:9), adaptación vertical y preferencia de movimiento reducido. Misma escala de paneles y tipografías que la demo aprobada.
- Intervenciones habladas: retrato izquierdo del interlocutor activo, inclusive Nocturna. Sin retrato secundario de reposo. Narrador y avisos del sistema: sin retrato.
- Pensamientos: `modo:'pensamiento'` (o voz PENSAMIENTO), plano de ojos a derecha y globo oscuro. No convertir narración o decisiones en pensamientos automáticamente.
- Opciones sin marcos, barra roja para selección. Continuar único se presenta dentro de la intervención. No se modifican rutas, texto ni memoria.
- `crearInterferencia(root)` presenta una página `{voz,texto,opciones,nodo,expresion?,modo?}`. Expresiones disponibles por personaje: normal, alegre, seria, sorpresa (Nocturna: normal/seria). Narraciones con señas expresivas explícitas actualizan el retrato siguiente del NPC; se puede asignar expresión explícita en una futura página.
- `notificar(titulo,texto)` muestra un aviso transitorio superior derecho. Pruebas de habilidad conservan su lógica y bloqueo de respuestas original.
- Montaje actual: `index.html`, `constitucion/barrio.js` (Vicky y Noe). Mantener mismo controlador al agregar nuevos diálogos. Los retratos de Vicky y Noe son un atlas dedicado RGBA de seis bustos dibujados a partir de sus fichas oficiales; el atlas de Nocturna proviene de la demo aprobada. Una sola ranura izquierda de 29,5% del ancho, misma línea de base. El nuevo atlas compensa el 9% de diferencia en altura del dibujo para igualar la escala. Sin clip-path en retratos hablados. El close-up de pensamiento mantiene su encuadre especial.

Tipografía: Barlow Condensed Bold Italic (tratamiento del display idéntico a la demo), Inter Regular para texto y opciones, Inter Bold únicamente para la opción activa. Las letras A/B/C son display; los avisos de ramas pendientes son secundarios y regulares.
