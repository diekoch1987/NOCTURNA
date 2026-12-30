// Metros. X aumenta hacia Hornos, Z hacia la estación.
export const estero=-69, oeste=estero-65, este=65, limiteZ=65
export const columnas=[estero-34.5,-34.5,34.5]
export const clubGaray={x:-34.5,z:13.75,w:15,d:9.5}
export const pasajes=[-44,-25]
export const enCalzada=(x,z)=>Math.abs(x)<5||Math.abs(x-estero)<5||Math.abs(z)<5
