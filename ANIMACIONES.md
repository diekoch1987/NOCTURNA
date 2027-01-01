# Nocturna · Movimientos y carteles · LAB 18

Los 59 FBX contienen 57 animaciones y dos modelos de referencia llamados `X Bot.fbx`, uno en cada pack de Mixamo. Los modelos de referencia no sustituyen a los personajes del juego.

## Cómo probarlos

En [Exploración](https://diekoch1987.github.io/NOCTURNA/) podés probar el reposo, la caminata, la carrera y la subida de escaleras. Las tablas también documentan animaciones del banco que no están activas en Constitución.

En [Combate](https://diekoch1987.github.io/NOCTURNA/combate/) elegí ventaja de Nocturna para probar Katana o Defensa. La guardia combina animación y ajustes del brazo. Los ataques conservan sus ventanas de entrada y daño.

Los códigos de las tablas coinciden con los identificadores de los bancos de movimiento. Female Locomotion se usa en Nocturna y Action Adventure en ambos rivales. Del pack adicional, m0, m4 y m8 están disponibles en los tres personajes, m5 en los rivales y el resto de clips integrados en Nocturna.

## En juego y en Retrato (28)

| ID | Pack | Archivo | Uso o motivo |
|---|---|---|---|
| f0 | Female Locomotion Pack | `idle.fbx` | Reposo neutro de C2 integrado en el GLB |
| f2 | Female Locomotion Pack | `left strafe walk.fbx` | Paso izquierdo en tercera persona |
| f3 | Female Locomotion Pack | `left strafe.fbx` | Carrera lateral izquierda en tercera persona |
| f5 | Female Locomotion Pack | `right strafe walk.fbx` | Paso derecho en tercera persona |
| f6 | Female Locomotion Pack | `right strafe.fbx` | Carrera lateral derecha en tercera persona |
| f8 | Female Locomotion Pack | `running.fbx` | Carrera libre |
| f9 | Female Locomotion Pack | `walking.fbx` | Marcha libre |
| e7 | Action Adventure Pack | `idle (2).fbx` | Pausa de patrulla |
| e8 | Action Adventure Pack | `idle (3).fbx` | Alerta en pausa y guardia del Mafioso en combate |
| e11 | Action Adventure Pack | `idle.fbx` | Vigilancia en pausa |
| e17 | Action Adventure Pack | `run to stop.fbx` | Frenada al final de la ruta en alerta |
| e18 | Action Adventure Pack | `running.fbx` | Carrera en alerta |
| e21 | Action Adventure Pack | `walking.fbx` | Marcha de patrulla |
| m0 | animaciones | `Action Idle To Fight Idle.fbx` | Avance sin SED y guardia rival |
| m2 | animaciones | `Crouched Sneaking Left.fbx` | Cobertura baja hacia la izquierda |
| m3 | animaciones | `Crouched Sneaking Right.fbx` | Cobertura baja hacia la derecha |
| m4 | animaciones | `Dying.fbx` | Derrota de Nocturna y caída del Cobrador |
| m5 | animaciones | `Falling Back Death.fbx` | Caída del Mafioso |
| m6 | animaciones | `Female Crouch Pose.fbx` | Reposo en sigilo |
| m13 | animaciones | `Stable Sword Inward Slash.fbx` | Katana, secuencia de dos aciertos |
| m14 | animaciones | `Stable Sword Outward Slash.fbx` | Katana, un acierto |
| m15 | animaciones | `Stand To Cover.fbx` | Entrada en cobertura alta |
| m9 | animaciones | `Run With Sword.fbx` | Carrera con SED en mano |
| m11 | animaciones | `Sheathing Sword.fbx` | Transición para guardar SED |
| m21 | animaciones | `Withdrawing Sword.fbx` | Desenfundar SED y reposo de combate en el último cuadro |
| sneak | Adjunto | `Sneaking Forward.fbx` | Caminata sigilosa |
| coverL | Adjunto | `Left Cover Sneak.fbx` | Cobertura alta izquierda |
| coverR | Adjunto | `Right Cover Sneak.fbx` | Cobertura alta derecha |

Al detenerse en cobertura se conserva el primer cuadro del último lado elegido. En baja se usan m2 y m3. En alta se usan coverL y coverR.

## Solo en Retrato · posibles usos futuros (23)

| ID | Pack | Archivo | Uso o motivo |
|---|---|---|---|
| f1 | Female Locomotion Pack | `jump.fbx` | Salto libre cuando tenga colisión y aterrizaje |
| f4 | Female Locomotion Pack | `left turn.fbx` | Giro sobre el pie izquierdo |
| f7 | Female Locomotion Pack | `right turn.fbx` | Giro sobre el pie derecho |
| e0 | Action Adventure Pack | `cover to stand (2).fbx` | Salida de cobertura alta |
| e1 | Action Adventure Pack | `cover to stand.fbx` | Salida de cobertura baja |
| e2 | Action Adventure Pack | `crouched sneaking left.fbx` | Sigilo lateral izquierdo |
| e3 | Action Adventure Pack | `crouched sneaking right.fbx` | Sigilo lateral derecho |
| e4 | Action Adventure Pack | `falling idle.fbx` | Caída desde altura |
| e5 | Action Adventure Pack | `falling to roll.fbx` | Rodada al caer |
| e6 | Action Adventure Pack | `hard landing.fbx` | Aterrizaje fuerte |
| e9 | Action Adventure Pack | `idle (4).fbx` | Espera en cobertura baja |
| e10 | Action Adventure Pack | `idle (5).fbx` | Espera en cobertura alta |
| e12 | Action Adventure Pack | `jumping up.fbx` | Impulso de salto |
| e13 | Action Adventure Pack | `left cover sneak.fbx` | Paso cubierto izquierdo |
| e14 | Action Adventure Pack | `left turn.fbx` | Giro izquierdo |
| e15 | Action Adventure Pack | `right cover sneak.fbx` | Paso cubierto derecho |
| e16 | Action Adventure Pack | `right turn.fbx` | Giro derecho |
| e19 | Action Adventure Pack | `stand to cover (2).fbx` | Entrada en cobertura baja |
| e20 | Action Adventure Pack | `stand to cover.fbx` | Entrada en cobertura alta |
| m8 | animaciones | `Roundhouse Kick.fbx` | Patada circular para ambos bandos |
| m10 | animaciones | `Runningroll.fbx` | Evasión con rodada |
| m16 | animaciones | `Standing Cover Turn.fbx` | Cambio de orientación en cobertura |
| m17 | animaciones | `Start Walking.fbx` | Arranque de marcha |

## Sin integrar · reservadas (3)

| ID | Pack | Archivo | Uso o motivo |
|---|---|---|---|
| m12 | animaciones | `Shooting.fbx` | Reservada para una escena 3D equipada. Balacera conserva los dos sprites aprobados. |
| m18 | animaciones | `Stealth Assassination1.fbx` | Clip sincronizado con m19. Requiere una escena con dos personajes y posiciones coordinadas. |
| m19 | animaciones | `Stealth Assassination2.fbx` | Segunda mitad del par m18 y m19. No se reproduce por separado. |

## Descartadas para el diseño actual (3)

| ID | Pack | Archivo | Uso o motivo |
|---|---|---|---|
| m1 | animaciones | `Brutal Assassination.fbx` | Escena sin pareja compatible en los packs. No corresponde a las acciones actuales. |
| m7 | animaciones | `Rifle Turn.fbx` | El equipo que presupone este giro no forma parte del diseño actual de los rivales. |
| m20 | animaciones | `Walk With Rifle.fbx` | La marcha presupone equipo que ninguno de los dos rivales lleva en la patrulla. |

## Recursos del juego

Las versiones HD y Liviana de `nocturna-oreja-07.glb` conservan los hombros de C2, la marca del antebrazo, la pose de enlace y los 65 huesos de V3. Los anteojos se fijan a `mixamorigHead`. La oreja, los aros y el pelo usan el esqueleto del personaje. La cara sigue el hueso de la cabeza y los pesos se distribuyen gradualmente debajo de la mandíbula. El GLB incluye 12 animaciones, entre ellas el reposo neutro `f0`. Las otras 33 se cargan desde `nocturna-c2.bin`, `cobertura18.bin`, `impactos-nocturna.bin` y `cobertura.json`. La escena del GLB incluye la conversión de ejes por hueso (`retarget`), la escala de pelvis (`hipScale`) y las correcciones de apoyo por fotograma (`footOffsets`). Si cambia la pose de enlace o la malla, hay que volver a calcular estos datos. Si se remuestrea una pista, hay que actualizar sus correcciones de apoyo.

Los bancos de `recursos/movimientos` contienen las curvas de los personajes. La altura de pelvis y las rotaciones de 52 huesos se muestrearon a unos 15 cuadros por segundo (30 en `cobertura18.bin`), con interpolación durante la reproducción. El movimiento horizontal queda a cargo del juego. No se incluyen los FBX originales ni los ZIP.

Los cuatro fondos transparentes de `combate/banners` comparten paleta y reciben el texto en tiempo de ejecución. El dragón identifica a Nocturna y la victoria, la corona a los rivales, la gota a las habilidades de sangre y el eclipse roto a la derrota. Tajo Carmesí mantiene el primer plano aprobado de los ojos.

## Verificación del personaje

Con Node.js 24, ejecutá `node diseno/constitucion/pruebas/nocturna.mjs` desde la raíz del proyecto. La prueba carga las dos calidades, comprueba los materiales y el esqueleto y evalúa 495 poses por calidad. También verifica el apoyo en las poses de referencia, el agarre de SED y la posición del panel de viales.
