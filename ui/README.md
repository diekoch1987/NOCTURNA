# INTERFERENCIA · UI de NOCTURNA

Sistema predeterminado para conversaciones sobre el escenario 3D. No controla estados narrativos.

- Identidad: rojo #D01832, negro #101012, blanco #E5E8EC, Display condensada inclinada, Inter para lectura.
- Paisaje horizontal prioritario, adaptación vertical y preferencia de movimiento reducido.
- Intervenciones habladas: retrato izquierdo del interlocutor activo, inclusive Nocturna. Sin retrato secundario de reposo. Narrador y avisos del sistema: sin retrato.
- Pensamientos: `modo:'pensamiento'` (o voz PENSAMIENTO), plano de ojos a derecha y globo oscuro. No convertir narración o decisiones en pensamientos automáticamente.
- Opciones sin marcos, barra roja para selección. Continuar único se presenta dentro de la intervención. No se modifican rutas, texto ni memoria.
- `crearInterferencia(root)` presenta una página `{voz,texto,opciones,nodo,expresion?,modo?}`. Expresiones disponibles por personaje: normal, alegre, seria, sorpresa (Nocturna: normal/seria). Narraciones con señas expresivas explícitas actualizan el retrato siguiente del NPC; se puede asignar expresión explícita en una futura página.
- `notificar(titulo,texto)` muestra un aviso transitorio superior derecho. Pruebas de habilidad conservan su lógica y bloqueo de respuestas original.
- Montaje actual: `index.html`, `constitucion/barrio.js` (Vicky y Noe). Mantener mismo controlador al agregar nuevos diálogos. Los retratos de Vicky y Noe reutilizan las fichas oficiales de la galería; el atlas de Nocturna proviene de la demo aprobada.
