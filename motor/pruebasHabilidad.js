// Una resolución por prueba en la memoria de la partida. Una mejora o un
// contexto nuevo habilitan el reintento solo si el guion vuelve a pedirlo.
export function puedeTirar(memoria,{id,modificador,contexto=null}){
 const previa=memoria.ultimo('tirada',id)
 return !previa||(!previa.exito&&(modificador>previa.modificador||contexto!==previa.contexto))
}
export function resolverPrueba(memoria,prueba,azar=Math.random){
 const {id,habilidad,modificador,dificultad,caras=6,contexto=null}=prueba
 if(!id||!habilidad||!Number.isFinite(modificador)||!Number.isFinite(dificultad)||
    !Number.isInteger(caras)||caras<2)throw Error('Prueba de habilidad inválida')
 if(!puedeTirar(memoria,prueba))return memoria.ultimo('tirada',id)
 const dado=1+Math.floor(azar()*caras),total=modificador+dado
 const resultado={tipo:'tirada',id,habilidad,modificador,dificultad,caras,contexto,dado,total,
  exito:total>=dificultad,resuelta:true}
 // Persistir antes de animar. Una interrupción no vuelve a consumir azar.
 memoria.registrar(resultado)
 return resultado
}
