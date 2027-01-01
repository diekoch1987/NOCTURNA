# NOCTURNA · Laboratorio de combate 3D 19

La mirada (01) anuncia Tajo Carmesí antes del trazado. La ficha de los anteojos (02) anuncia el primer turno jugable. Ambas respetan la pausa y la preferencia de movimiento reducido. Se mantienen los submenús, Balacera y la devolución del tercer bloqueo de LAB 09.
Abrí la ruta /NOCTURNA/combate/ en horizontal. La apertura reproduce los 112 cuadros originales con el PNG original y la eliminación del fondo verde de 2.3.0. El dibujo vectorial queda como respaldo si falla la carga.

## El Eco · Andén de Constitución

El combate carga el andén 3D directamente. Los vagones, las vías invertidas, la bóveda y el reflejo se orientan según el encuadre de selección de acciones. El Pasajero ocupa la posición del primer rival. Los planos del director conservan sus índices y se pueden importar archivos anteriores de 16 o 20 planos. Se omite la inspección del segundo rival.

### El Pasajero

El laboratorio carga una instancia de `recursos/personajes/{hd,lite}/pasajero-v3.glb`. Ambas versiones comparten malla, esqueleto y reposo de 16 segundos. Liviana usa texturas de hasta 1024 píxeles. La cabeza y el agarre del maletín siguen el ciclo de reposo durante las acciones. El banco `recursos/movimientos/pasajero-v3.bin` contiene carrera, entrada en guardia, caída y cuatro reacciones de impacto adaptadas al esqueleto.

Se conservan los perfiles de dificultad, las acciones de ambos combatientes y las ilustraciones anteriores de Balacera y Shuriken. La ficha de turno usa el rostro del Pasajero.

Las texturas de `eco/` se cargan junto con los personajes. En Liviana el reflejo incluye el entorno. En Completa también incluye a los combatientes. La pausa detiene el tiempo del escenario y la preferencia de movimiento reducido fija el tren y los elementos flotantes.

## Sed Brasa

Cada calidad carga un único archivo `recursos/personajes/{hd,lite}/sed-brasa.glb`. La vaina queda sujeta a la pelvis. La hoja envainada y la que acompaña a la mano derecha comparten geometría y materiales. Solo se muestra una de las dos en cada momento.

En Modo director, usá **Inicio** para revisar la vaina, **Desenfundado** para comprobar el cambio a la mano y **Menú · Ataque** para ver el agarre. El fuego usa el reloj visual de la pelea y el tiempo del plano durante el ensayo. Con movimiento reducido conserva una forma fija.

## Modo director

Entrá desde el laboratorio para ensayar o desde Pausa para encuadrar el instante detenido. En este último caso, **Ver pausa** recupera la pose de la partida después de un ensayo. Al salir, tocá Continuar para retomar el combate.

1. Elegí un momento. Arrastrá para orbitar y pellizcá para acercarte. Desplazá el encuadre con dos dedos o con el botón derecho del mouse. La rueda controla la distancia.
2. Ajustá A y tocá **Copiar A → B**. Para dejar la cámara fija, guardá ahora. Para un movimiento, modificá B. Elegí la duración, la curva y el seguimiento. Corte salta de A a B al final del intervalo.
3. Reproducí el ensayo, mové la línea de tiempo o avanzá en pasos de 1/30 s. La duración controla el viaje de cámara. En combate cada acción conserva su tiempo y puede interrumpir el plano antes de llegar a B.
4. Plegá Ajustes u ocultá toda la interfaz. Un doble toque o Escape la recupera.
5. Guardar aplica ese momento en este navegador. Original elimina el ajuste de ese momento. Exportar reúne los planos guardados en un JSON. Importar reemplaza la colección local después de confirmar.

El ensayo usa los modelos y clips 3D sin ejecutar las reglas, carteles ni minijuegos. El plano de ataque rival usa el avance cuerpo a cuerpo. Para ver una pose exacta de la partida, usá la entrada desde Pausa.

## Interfaz de Absorber

La línea punteada anticipa el nivel del próximo toque. El amarillo marca la zona óptima. El naranja avisa que otro toque inmediato derramaría el vial. La reserva de sangre de Nocturna se muestra bajo el retrato.

## Ajuste de Absorber

El reloj da cinco segundos después de la entrada. Cada toque agrega de 9,5 a 13 puntos. El drenaje sube de 10 a 21 puntos por segundo según el nivel. El aviso de riesgo indica que otro toque inmediato provocaría un derrame. Cuenta el nivel al vencer el tiempo.

## Recorrido sugerido

1. Elegí ventaja enemiga y Práctica · Triple. La franja metálica va del 58 al 91 %. Tocá Bloquear una vez por pulso o usá espacio. Los tres aciertos activan la devolución. Los dos primeros pueden costar vida incluso al acertar. Defender es una acción de turno separada que también recupera 10 de postura.
2. Pausá y elegí Salir al laboratorio. Elegí sigilo e IA adaptativa. La apertura de sigilo da 15 de sangre además del ataque inicial. Seleccioná al Pasajero y usá Marca hemática. Si sigue activa en el próximo turno probá Tajo carmesí en ese rival. La marca también admite Absorber.
3. Katana propone dos trazos. Seguí cada línea desde cualquiera de sus extremos. En Shuriken tocá cada círculo al coincidir los aros. En Absorber pulsá repetidamente y terminá entre 75 y 100. Menos de 75 o un desborde penaliza con 14 de vida, sin bajar de 1.
4. La pausa explica la postura. Al llegar a cero se pierde el próximo turno. El modo de práctica fuerza patrones para comparar tiempos. Para evaluar dificultad usá IA adaptativa.

5. Para el dial elegí Ventaja enemiga y Práctica · Hackeo. Arrastrá desde el centro del círculo y buscá el sector que se ilumina. Mantené la dirección algo más de medio segundo. Soltá y repetí en el nuevo círculo hasta completar los tres.
6. Para probar ataques desde el primer turno elegí Bloqueo perfecto como iniciativa. En Tajo carmesí seguí los nodos de la runa empezando por el marcado.

## Qué proviene de 2.3.0

Se conservaron rules.js, la lógica de las acciones y defensa activa de 20, las aperturas y turnos de 19, la postura de 18 y la generación de curvas y runa de 09. El adaptador en legado.js conecta el estado a la pantalla 3D. El tiempo de defensa toma 60 cuadros por segundo de referencia. Se recuperaron el dibujo y la lógica del dial, trazos, precisión, vial y ráfaga, con los gestos originales adaptados a eventos de puntero. Se reutilizaron los estilos metálicos, con tamaño adaptable y zona alineada al intervalo válido, los efectos de relámpago, los anuncios con brillo y el movimiento de la ilustración de devolución. La simulación usa pasos de 60 Hz y limita los saltos grandes del reloj.

## Adaptaciones

El fondo 3D queda quieto durante las pruebas de precisión. La versión descargable usa los modelos livianos. El retrato del Pasajero se obtuvo del modelo 3D. Se usan efectos dibujados para el impacto del corte y los destellos. Las ilustraciones de Nocturna son temporales. El menú de acciones y las fichas siguen siendo del laboratorio. La prueba en Chromium con tiempo y entradas simulados no mide la latencia de un celular.

## Decisiones pendientes

- Queda por definir cómo se inicia el primer encuentro desde Constitución. Por ahora se prueba desde el laboratorio.
- ¿Se distingue bien el sector al arrastrar en el teléfono? ¿Cómo se siente la velocidad del tercer pulso en tu teléfono?
- ¿Qué acciones merecen una ilustración propia? Se usa temporalmente el perfil de Nocturna para la apertura, los poderes de sangre y la devolución. Faltan arte final, sonidos y animaciones específicas de cada acción. Las reacciones son provisionales.
- ¿Qué recursos deben persistir al volver a la calle y qué pasa en una derrota? Cada prueba reinicia los recursos.
