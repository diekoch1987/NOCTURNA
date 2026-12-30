// Ejes del frente mirando desde Lima. U positivo hacia Garay, V hacia la calle.
export const puertaSur=2.25, frente=7.1, origen=frente-5.5
export const planta=3.45, entrepiso=2.8, alto=planta+entrepiso, alturaSur=alto+2*entrepiso+.38
export const ventana=5.12, paso=1.72, izquierda=-.78, derecha=7.28
export const inicio=2.5, descanso=-6.34, fondo=-8.6
export function borde(u){
 const dx=Math.max(0,izquierda+1.36-u,u-derecha+1.36)
 return 7.8+Math.sqrt(Math.max(0,1.36**2-dx**2))
}
export function enBalcon(u,v){
 const radio=.32, r=1.36-radio
 const dx=Math.max(0,izquierda+1.36-u,u-derecha+1.36)
 return dx<=r&&v<=7.8+Math.sqrt(r*r-dx*dx)
}
export function enUmbral(u,v){
 if(!enBalcon(u,v))return false
 if(Math.abs(u-ventana)<paso/2-.31)return true
 // Vidrios laterales de la ventana curva, muro y columnas de la logia.
 return v>frente+(u>3.08?.74:.49)
}
