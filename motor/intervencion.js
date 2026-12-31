// Cada línea tiene su propio turno y conserva su posición al reanudar.
// Las acotaciones se leen en orden, incluso cuando hay dos consecutivas.
export function intervencion(lineas,indice){
 const [voz,texto]=lineas[indice]
 return {inicio:indice,siguiente:indice+1,voz,texto}
}
