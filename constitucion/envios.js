export const numero='1348'
export const calle='Lima '+numero
export const domicilio=calle+', 2.º B'

// El frente de Hierba Verde mira a Lima (+X). El dispensador ocupa la columna izquierda.
export const columnaEnvios=-1.56
export function terminalEnvios(farmacia){
 const x=farmacia.x+farmacia.w/2+.68,z=farmacia.z-columnaEnvios
 return {x,z,w:1.3,d:1.02}
}
export function alAlcance(terminal,x,z){
 return x>terminal.x&&Math.hypot(x-terminal.x-.62,z-terminal.z)<2.15
}
