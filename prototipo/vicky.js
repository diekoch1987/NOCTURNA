// Guion de prueba. Un destino vacío cierra el diálogo.
const salir=['Me tengo que ir.',null]
export const charla={
 inicio:['¿Ves el reloj de la estación? Hace tres noches que marca las ocho.',
  ['¿Y cuándo se paró?','hora'],['¿Hace tres noches que lo mirás?','plaza'],salir],
 hora:['Eso es lo raro. A las siete y cincuenta y nueve anda bárbaro.',
  ['¿Y después?','despues'],salir],
 plaza:['Hace quince años que me siento acá. Al reloj lo empecé a mirar el lunes.',
  ['¿Y cuándo se paró?','hora'],salir],
 despues:['Después llega el Roca. Cuando se va, son las ocho otra vez.', [ 'Volvamos al reloj.','inicio'],salir]
}
