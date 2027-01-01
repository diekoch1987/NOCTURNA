# Minijuego de truco

[Inicio de la enciclopedia](README.md) · [Registro editorial](historial.md) · [Galería oficial](https://diekoch1987.github.io/NOCTURNA/galeria/)

## Minijuego de truco

**Estado: diseño aprobado el 26/12/2026. Laboratorio web V0.5 en desarrollo; integración al motor principal pendiente.**

El truco argentino forma parte de los sistemas secundarios de NOCTURNA. Refuerza la identidad cultural argentina y permite conocer la personalidad de los habitantes a través de una actividad social recurrente, independiente de las misiones principales.

### Concepto confirmado

- Partidas tradicionales de truco argentino con baraja española de 40 cartas, inicialmente uno contra uno y exclusivamente por puntos, sin apuestas ni premios monetarios.
- Posibilidad de desafiar a prácticamente cualquier NPC con el que Nocturna pueda conversar.
- Diferentes personalidades, estrategias y niveles de habilidad.
- Bromas, diálogos, gestos y reacciones dinámicas propios de cada adversario.
- Misiones secundarias y progresión independiente asociadas al minijuego.

### Reglamento base aprobado

- El jugador podrá elegir partidas a 15 o a 30 puntos.
- Se juega sin flor.
- Habrá un tutorial opcional guiado por un NPC. La identidad del NPC tutorial queda por definir.
- Se reparten tres cartas por jugador; las manos comprenden hasta tres bazas. La posición de mano se alterna entre los jugadores.
- Se mantiene la jerarquía tradicional de los naipes, así como las reglas tradicionales de truco, retruco, vale cuatro y envido.

### Motor de reglas aprobado

- El truco vale 1 punto sin canto, 2 si se acepta el truco, 3 si se acepta el retruco y 4 si se acepta el vale cuatro. Al rechazar un canto se asigna el valor anterior.
- El envido vale 2 puntos y el real envido 3; sus combinaciones suman los valores correspondientes. El primer canto rechazado otorga 1 punto y un recanto rechazado otorga el valor previamente aceptado. Dos cartas de igual palo suman sus valores más 20; las figuras cuentan como cero. En caso de igualdad gana la mano.
- Falta envido: a 15 puntos vale lo que le falta al jugador en ventaja para alcanzar 15. A 30, si ambos están en malas decide la partida; si alguno está en buenas vale lo que le falta al jugador en ventaja para alcanzar 30.
- El motor controla el reparto sin duplicados, alternancia de mano, pardas, legalidad de las jugadas, cantos, puntuación y final inmediato al alcanzar el objetivo.
- La inteligencia artificial recibe únicamente sus cartas, información pública y observaciones. Ningún NPC tiene acceso a la mano oculta de Nocturna. Las personalidades se implementan independientemente del reglamento.

### Comportamiento de los NPC

Cada contrincante tendrá ocho atributos internos de 1 a 100: agresividad, engaño, prudencia, inteligencia táctica, intuición, adaptabilidad, expresividad y humor. Los valores individuales son provisionales y se balancearán mediante pruebas; no serán visibles en la interfaz final. La memoria de partidas anteriores será un componente independiente del perfil.

El comportamiento puede variar según el marcador, resultados anteriores, engaños observados, confianza y contexto (partida amistosa o campeonato). Cada NPC podrá recordar partidas, victorias, derrotas, tendencias observadas y encuentros memorables. El sistema de confianza narrativo permanece independiente: ganar o perder no modifica automáticamente la confianza, aunque diálogos y acontecimientos especiales sí podrán hacerlo. Los NPC respetan las mismas reglas, pueden equivocarse y desconocen las cartas ocultas de Nocturna.

| Personaje | Perfil de juego aprobado |
|---|---|
| Doña Marta | Experimentada, paciente e impredecible. Disimula sus buenas cartas y puede resultar una de las contrincantes más difíciles del barrio. |
| Vicky | Impulsiva, bromista y arriesgada; canta truco incluso con malas cartas y hace comentarios sarcásticos. |
| Noe | Intuitiva, simpática y engañosa. Usa el humor para distraer a su rival y bromea con que el tarot le reveló quién ganará. |
| Chen Wei (nombre provisional) | Metódico, calculador, prudente y reservado. Habla poco y resulta difícil de interpretar. |

Los valores concretos de los atributos se consideran parámetros de prueba, no canon definitivo.

Los diálogos podrán depender de la situación de la partida, de la confianza entre los personajes y de sus encuentros anteriores. Ejemplos de tono aprobados:

> **Noe:** Las cartas me dijeron que hoy no era tu noche.  
> **Nocturna:** ¿Las del tarot o las que tenés en la mano?  
> **Noe:** Las dos.

> **Doña Marta:** Truco, nena.  
> **Nocturna:** No te creo nada, Marta.  
> **Doña Marta:** Y bueno, querida. Ese es el problema de tu generación.

### Diálogos dinámicos: alcance del laboratorio

Se aprueba probar diálogos situacionales únicamente con Doña Marta, Vicky, Noe y Chen Wei. Las conversaciones reaccionan al inicio, reencuentros, cantos, respuestas, pardas, envido y resultados de manos y partidas; respetan la personalidad y posición de cada personaje. Las frases concretas incorporadas al prototipo son provisionales y no constituyen canon narrativo. La frecuencia se ajusta al perfil y se procura evitar repeticiones consecutivas. El historial de intercambios debe conservarse por personaje; el laboratorio lo guarda localmente y no modifica la confianza narrativa.

### Progresión y coleccionismo

Se aprueba como visión de desarrollo la reputación de Nocturna como jugadora de truco, estadísticas contra cada NPC, un álbum de cartas coleccionables, rivales secretos, campeonatos barriales, desbloqueo de contrincantes según la reputación y conversaciones o misiones exclusivas.

Para la futura colección se aprueban vías de obtención mediante logros en partidas, misiones secundarias, exploración, regalos por confianza, torneos y descubrimiento de secretos. Podrán existir cartas únicas con una historia propia. No se arriesgarán cartas, dinero ni bienes para jugar.

### Barajas coleccionables — identidad visual

Las barajas completas serán coleccionables cosméticos, independientes de las futuras cartas especiales. El jugador podrá elegir la baraja activa, marcar y editar favoritas, y eventualmente combinar diseños de diferentes colecciones en una baraja personalizada. Cualquier variante cosmética conserva los valores y reglas de la baraja española de 40 naipes.

La primera colección aprobada es **Constitución**. La baraja presenta cuatro sectores simbólicos de la sociedad de NOCTURNA: espadas, resistencia; bastos, autoridad; oros, poder económico; copas, pueblo.

| Palo | As | Sota (10) | Caballo (11) | Rey (12) |
|---|---|---|---|---|
| Espadas | Sed | Rebelde encapuchado | Bandido en motocicleta con espada | Líder revolucionario |
| Bastos | Cachiporra policial futurista | Policía de la Ciudad | Policía motorizado con cachiporra | Dictador militar |
| Oros | Moneda con simbología del régimen | Ejecutivo corporativo | Aristócrata en vehículo futurista | Presidente vampiro |
| Copas | Cáliz gótico vampírico | Comerciante barrial | Mensajero en motocicleta | Referente popular |

Los naipes 2 a 7 conservarán la composición tradicional y el número correspondiente de símbolos reinterpretados. La dirección artística aprobada combina anime, cyberpunk, neo-noir, estética gótica, detalles tecnológicos, marcos inspirados en la baraja española, numeración legible, paletas diferenciadas por palo y un reverso simétrico. El diseño visual específico y las ilustraciones quedan pendientes de producción.

Como futuras colecciones se aprueban los conceptos PVN, Resistencia, Sangre Antigua, Buenos Aires 1990 y Final Rat, sin desarrollar todavía sus artes ni mecánicas. Se producirá únicamente Constitución inicialmente.

**Dirección de arte de la primera lámina:** se aprueba conservar el papel marfil, las paletas diferenciadas y los fondos de arquitectura porteña. Los marcos y proporciones se uniformarán; la insignia policial deberá coincidir con la Policía de la Ciudad del universo y Sed con su diseño oficial. Las ilustraciones de prueba no son definitivas. El reverso común aprobado es la opción B, «Buenos Aires eterna»: composición porteña de arquitectura histórica y futurista, Obelisco, marfil, tinta negra y bordó, sol geométrico central sin rostro, ornamentos art déco y componentes tecnológicos, con simetría rotacional de 180° y sin marcas identificativas. Será idéntico para los 40 naipes. El arte generado sirve de referencia y requiere verificación de simetría exacta antes de la producción final.

**Estado de producción:** la primera baraja Constitución tiene 40 anversos y un reverso común en PNG de 512 × 768 px, en [recursos/truco/constitucion](../recursos/truco/constitucion/). El laboratorio de truco V0.4 utiliza estos recursos sin alterar el reglamento. El reverso es idéntico píxel a píxel al rotarlo 180°. Los personajes representados en las figuras son alegorías visuales, salvo elementos previamente establecidos como Sed y la simbología institucional; no se aprueba por el hecho de aparecer en el naipe una identidad narrativa adicional.

### Interfaz narrativa — opción C (V0.5)

El 27/12/2026 se aprueba la opción C como dirección de interfaz: retratos enfrentados, mesa central de bordó, marcos dorados, marcador superior, cartas Constitución, cantos contextuales y franja inferior de diálogos. El [laboratorio jugable](https://diekoch1987.github.io/NOCTURNA/prototipo/truco/) mantiene el motor de reglas, los cuatro perfiles de prueba y la memoria local de las versiones anteriores.

El escenario del hotel y los retratos de Nocturna, Doña Marta, Vicky y Noe son recursos de interfaz de prueba, no nuevas definiciones de canon visual. Chen Wei usa un marcador de retrato pendiente hasta definir su apariencia. Los demás rivales comparten el escenario de laboratorio sin fijar su ubicación narrativa. Se contempla una composición adaptada al móvil. El tutorial, las animaciones de reparto y las cartas especiales siguen pendientes.

### Cartas especiales — desarrollo aplazado

Se conserva la intención de retomar el concepto de cartas especiales coleccionables una vez implementado y funcionando el truco tradicional. No se aprueban aún nombres, efectos, reglas de activación, poderes, restricciones ni diseños concretos. La primera versión utilizará solamente la baraja y las reglas tradicionales.

### Hoja de ruta

1. Definir el reglamento del truco tradicional.
2. Desarrollar y probar el minijuego base, incluidos el comportamiento de los NPC, los diálogos y su interfaz.
3. Integrarlo en NOCTURNA ENGINE.
4. Retomar el diseño de las cartas especiales únicamente después de verificar que el truco tradicional funciona.
5. Desarrollar la progresión, el coleccionismo y los torneos y misiones previstos conforme avance el sistema.

---

[Inicio de la enciclopedia](README.md) · [Registro editorial](historial.md) · [Galería oficial](https://diekoch1987.github.io/NOCTURNA/galeria/)
