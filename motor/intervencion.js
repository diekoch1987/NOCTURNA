// Conserva los índices del guion y permite retomar un guardado sobre un gesto.
// Sólo las acciones consecutivas de una misma intervención comparten globo.
export function intervencion(lineas,indice){
 let inicio=indice
 while(inicio>0&&lineas[inicio][0]==='ACOTACION')inicio--
 const [voz,texto]=lineas[inicio]
 let siguiente=inicio+1
 const notas=[]
 while(lineas[siguiente]?.[0]==='ACOTACION'){
  notas.push(lineas[siguiente][1])
  siguiente++
 }
 if(voz==='ACOTACION')return {inicio,siguiente,voz,acotacion:'',texto:[texto,...notas].join(' ')}
 return {inicio,siguiente,voz,texto,acotacion:notas.join(' ')}
}
