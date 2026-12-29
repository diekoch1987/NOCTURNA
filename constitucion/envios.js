export const numero='1348'
export const calle='Lima '+numero
export const domicilio=calle+', 2.º B'

// El frente simplificado de combate conserva su antigua columna.
export const columnaEnvios=-1.56
export const turno=4.91
export function terminalEnvios(farmacia,combate=false){
 if(!combate)return {x:farmacia.x+farmacia.w/2+.18,z:farmacia.z-turno,w:.36,d:1.28,entrada:farmacia.z}
 const x=farmacia.x+farmacia.w/2+.68,z=farmacia.z-columnaEnvios
 return {x,z,w:1.3,d:1.02}
}
export function alAlcance(terminal,x,z){
 if(x<=terminal.x)return false
 if(terminal.entrada===undefined)return Math.hypot(x-terminal.x-.62,z-terminal.z)<2.15
 // La terminal y el lector de la puerta comparten el tramo de vereda.
 const frente=Math.max(terminal.z,Math.min(z,terminal.entrada))
 return Math.hypot(x-terminal.x-1.18,z-frente)<1.43
}
