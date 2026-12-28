// Sólo abreviamos las frases conocidas. Las opciones del editor conservan
// su texto si todavía no tienen una intención asignada.
const intenciones=new Map([
 ['Sí, claro.','Escucharla'],
 ['Depende de la pregunta.','Responder con cautela'],
 ['Estoy apurada, disculpame.','Disculparse por el apuro'],
 ['Sí, tomá. (Darle dinero).','Darle dinero'],
 ['No, no tengo nada.','Decir que no tenés plata'],
 ['¿Pasó algo?','Preguntar qué pasó'],
 ['¿Probaste con trabajar?','Sugerirle que trabaje'],
 ['Espero que las cosas mejoren.','Darle ánimo'],
 ['¿Sabés dónde vive?','Preguntar dónde vive'],
 ['Viste cómo son los viejos, pueden morirse.','Insinuar que pudo morir'],
 ['Espero que esté bien.','Desearle lo mejor'],
 ['Disculpame, no quise ser insensible. ¿Sabés dónde vive?','Disculparse y pedir la dirección'],
 ['Bueno, ojalá esté bien.','Despedirse'],
 ['Si un viejo necesita ayuda, me anoto. ¿Cómo puedo ayudar?','Ofrecer ayuda'],
 ['¿Te preocupa Roberto o la plata que te daba?','Cuestionar sus motivos'],
 ['Tenés razón. ¿Cómo puedo ayudarte?','Darle la razón y ayudar'],
 ['Espero que tengas noticias de él pronto.','Despedirse'],
 ['Me gusta que me llamen Nocturna.','Presentarse'],
 ['Digamos que soy una vecina solidaria.','Ocultar el nombre'],
 ['Voy a pasar por la farmacia. Si averiguo algo, te aviso.','Prometer ir a la farmacia'],
 ['Antes de irme, ¿hay algo más que deba saber sobre Roberto?','Pedir más datos de Roberto'],
 ['¿Qué tipo de música tocás?','Preguntar por su música'],
 ['Lo único que faltaba, que cobren los milagros.','Bromear sobre los milagros'],
 ['¿Qué están organizando acá?','Preguntar por la jornada'],
 ['¿Tarot? ¿En una iglesia?','Sorprenderse por el tarot'],
 ['Nada, estoy de paso.','Seguir de largo'],
 ['Soy detective privada.','Contarle tu profesión'],
 ['¿Necesitan ayuda con algo?','Ofrecer ayuda'],
 ['¿Cuánto cobrás una lectura de tarot?','Consultar el precio del tarot'],
 ['Nada, solo paseaba. Un gusto, Noe. Nos vemos.','Despedirse de Noe'],
 ['¿Qué pasó? ¡Te cambió la cara!','Preguntar qué le pasa'],
 ['Soy detective privada. Quizás pueda averiguar algo.','Ofrecerse a investigar'],
 ['Me refería a colaborar con alguna donación.','Aclarar que querés donar'],
 ['Espero que puedan solucionarlo.','Desearle suerte'],
 ['¡Genial! Voy a mirar qué puedo encontrar y vuelvo.','Volver con donaciones'],
 ['¿No será un error administrativo?','Sugerir un error administrativo'],
 ['¿Sospechás de alguien?','Preguntar por sospechosos'],
 ['¿Tenés los datos de las personas afectadas?','Pedir datos de los afectados'],
 ['¿Hiciste alguna denuncia?','Consultar si hubo denuncia'],
 ['Voy a ver qué puedo hacer.','Aceptar el caso'],
 ['Quería preguntarte algo sobre el caso.','Retomar el caso'],
 ['Quiero colaborar con la parroquia.','Hacer una donación'],
 ['Nada, pasaba a saludarte.','Saludar y despedirse']
])

export function opcionesBreves(rutas){
 return rutas.map(op=>({...op,texto:intenciones.get(op.texto)??op.texto}))
}

// La elección se registra una sola vez. El turno de voz es de presentación
// y sólo guarda la página que sigue, incluso si es el fin de la charla.
export function responder(pagina,i,guion){
 if(pagina.esRespuesta)return pagina.siguiente
 const op=pagina.opciones[i]
 if(!op)return pagina
 const siguiente=guion.avanzar(i)
 if(!intenciones.has(op.texto)||siguiente===pagina)return siguiente
 const texto=op.texto.replace(' (Darle dinero).','')
 // Si el nuevo nodo abre con una reacción, conservar la respuesta elegida
 // como base del gesto. El próximo toque avanza el guion una sola vez.
 if(siguiente?.voz==='ACOTACION')return {...siguiente,voz:'NOCTURNA',texto,acotacion:siguiente.texto}
 if(siguiente?.voz==='NOCTURNA'&&siguiente.texto===texto)return siguiente
 return {esRespuesta:true,nodo:pagina.nodo,voz:'NOCTURNA',texto,
  opciones:[{texto:'Continuar'}],siguiente}
}
