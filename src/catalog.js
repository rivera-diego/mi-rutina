// Everything that ships with the app: exercises, their media and the routine templates.
export const exercises = {
  "cardio": {
    "name": "Bicicleta o cardio",
    "duration": "10–15 min",
    "description": "Al terminar las pesas."
  },
  "bench": {
    "name": "Press de banca plano con barra",
    "group": "Pecho · tríceps",
    "muscle": "Pecho",
    "equipment": "Barra y banca plana",
    "steps": [
      "Acuéstate con pies firmes y escápulas estables en la banca.",
      "Sujeta la barra algo más ancho que los hombros y bájala controladamente hacia el pecho.",
      "Empuja hasta subir la barra sin perder la posición de hombros y espalda."
    ],
    "warning": "Usa los seguros de la banca o pide ayuda a un compañero.",
    "tip": "Pies firmes · control al bajar · no rebotes sobre el pecho."
  },
  "pulldown": {
    "name": "Jalón al pecho en polea alta",
    "group": "Espalda · dorsales",
    "muscle": "Espalda",
    "equipment": "Polea alta sentado",
    "steps": [
      "Ajusta los soportes de muslos y toma un agarre pronado cómodo.",
      "Baja la barra hacia la parte superior del pecho llevando los codos hacia abajo.",
      "Vuelve despacio, permitiendo que los brazos se extiendan sin subir los hombros bruscamente."
    ],
    "warning": "No lleves la barra por detrás de la nuca ni uses el balanceo del cuerpo.",
    "tip": "Pecho elevado · codos abajo · barra por delante."
  },
  "isorow": {
    "name": "Remo ISO-lateral con soporte de pecho",
    "group": "Espalda · romboides · dorsales",
    "muscle": "Espalda",
    "equipment": "Remo ISO-lateral con discos",
    "steps": [
      "Ajusta el asiento y apoya el pecho contra el soporte acolchado.",
      "Usa el agarre neutro: palmas enfrentadas. Comienza con los brazos extendidos.",
      "Tira de las empuñaduras hacia el torso, moviendo los codos hacia atrás.",
      "Regresa controladamente sin despegar el pecho del soporte."
    ],
    "warning": "Ambos brazos pueden moverse de manera independiente. Empieza trabajando juntos; si hay desequilibrio, haz el mismo número de repeticiones por lado.",
    "tip": "Agarre neutro · pecho pegado al apoyo · sin impulsarte."
  },
  "shoulder": {
    "name": "Press de hombros en máquina",
    "group": "Hombros · tríceps",
    "muscle": "Hombros",
    "equipment": "Press de hombros sentado",
    "steps": [
      "Ajusta el asiento para que las agarraderas empiecen cerca de la altura de las orejas.",
      "Presiona hacia arriba sin arquear demasiado la zona lumbar.",
      "Baja lentamente hasta un rango cómodo para tus hombros."
    ],
    "warning": "No fuerces una amplitud que cause molestias en el hombro.",
    "tip": "Espalda apoyada · sin arquear la cintura."
  },
  "pec": {
    "name": "Contractora de pecho (Pec Deck)",
    "group": "Pecho",
    "muscle": "Pecho",
    "equipment": "Pec Deck / Butterfly",
    "steps": [
      "Ajusta el asiento y los brazos de la máquina a una posición cómoda.",
      "Con los codos ligeramente flexionados, junta las empuñaduras al frente.",
      "Abre lentamente sin llevar los hombros demasiado hacia atrás."
    ],
    "warning": "No uses una apertura excesiva ni intentes mover el peso a tirones.",
    "tip": "Apertura cómoda · movimiento redondo y controlado."
  },
  "biceps": {
    "name": "Curl de bíceps en máquina",
    "group": "Bíceps",
    "muscle": "Bíceps",
    "equipment": "Máquina de bíceps sentado",
    "steps": [
      "Ajusta el asiento; apoya la parte superior de los brazos donde corresponde.",
      "Flexiona los codos y eleva las agarraderas sin impulsar el tronco.",
      "Baja despacio, manteniendo el apoyo del brazo."
    ],
    "warning": "Evita despegar los brazos del soporte o usar hombros y espalda para levantar.",
    "tip": "Codos quietos · subida suave · bajada lenta."
  },
  "dip": {
    "name": "Fondos sentados (Dip Machine)",
    "group": "Tríceps · pecho",
    "muscle": "Tríceps",
    "equipment": "Máquina de fondos sentado",
    "steps": [
      "Siéntate con espalda estable y ajusta el asiento si es posible.",
      "Sujeta las agarraderas y presiónalas hacia abajo extendiendo los codos.",
      "Permite que vuelvan de forma controlada sin forzar los hombros."
    ],
    "tip": "Tronco estable · sin bloquear de golpe los codos."
  },
  "legpress": {
    "name": "Prensa inclinada",
    "group": "Cuádriceps · glúteos",
    "muscle": "Cuádriceps",
    "equipment": "Prensa a 45°",
    "steps": [
      "Coloca los pies al ancho aproximado de hombros, con toda la planta apoyada.",
      "Flexiona rodillas bajando lo que permita tu movilidad sin despegar la pelvis del respaldo.",
      "Empuja con todo el pie y evita bloquear bruscamente las rodillas."
    ],
    "tip": "Talones apoyados · rodillas alineadas · pelvis en respaldo."
  },
  "seatedcurl": {
    "name": "Curl femoral sentado",
    "group": "Isquiotibiales",
    "muscle": "Isquiotibiales",
    "equipment": "Máquina de femoral sentado",
    "steps": [
      "Ajusta respaldo, apoyo de muslos y almohadilla de tobillos a tu altura.",
      "Flexiona las rodillas llevando los pies hacia atrás o abajo según el diseño.",
      "Vuelve lentamente, sin levantar la pelvis del asiento."
    ],
    "warning": "Evita despegar las caderas del asiento o golpear el tope de la máquina.",
    "tip": "Muslos sujetos · sin impulso · vuelve despacio."
  },
  "extension": {
    "name": "Extensión de cuádriceps",
    "group": "Cuádriceps",
    "muscle": "Cuádriceps",
    "equipment": "Máquina de extensiones",
    "steps": [
      "Siéntate con la rodilla alineada con el eje de giro de la máquina.",
      "Coloca el rodillo sobre la parte inferior de la espinilla, cerca del tobillo.",
      "Extiende las rodillas con control y baja sin dejar caer la carga."
    ],
    "warning": "No golpees el final del recorrido ni entrenes con dolor de rodillas.",
    "tip": "Eje bien ajustado · sin lanzar el peso."
  },
  "glutes": {
    "name": "Abducción de cadera en máquina",
    "group": "Glúteo medio · abductores",
    "muscle": "Glúteos",
    "equipment": "Máquina de apertura para glúteos",
    "steps": [
      "Ajusta asiento y almohadillas al diseño de la máquina.",
      "Abre las piernas contra la resistencia sin empujar con la espalda.",
      "Regresa lentamente, sin dejar chocar las placas de peso."
    ],
    "tip": "Abre con control · pelvis estable · sin rebotes."
  },
  "calves": {
    "name": "Elevaciones de talones en prensa",
    "group": "Pantorrillas",
    "muscle": "Pantorrillas",
    "equipment": "Prensa apta para pantorrillas",
    "steps": [
      "Comprueba con un instructor que tu prensa permite esta variante con seguros y apoyo seguro.",
      "Con las rodillas casi extendidas, realiza un movimiento pequeño desde los tobillos.",
      "Eleva los talones presionando con la parte delantera del pie y regresa lentamente."
    ],
    "warning": "Comprueba que los pies tengan un apoyo firme y que la prensa esté asegurada.",
    "tip": "Movimiento del tobillo · seguridad del apoyo primero."
  },
  "abs": {
    "name": "Abdominales en banca declinada",
    "group": "Abdominales",
    "muscle": "Abdominales",
    "equipment": "Banca declinada con pies sujetos",
    "steps": [
      "Coloca los pies en los apoyos y ajusta una inclinación suave.",
      "Tensa el abdomen y eleva el torso de manera controlada, sin tirar del cuello.",
      "Desciende despacio hasta una amplitud cómoda, sin quedar colgando de cabeza."
    ],
    "warning": "Detén el ejercicio si aparece mareo o dolor.",
    "tip": "Inclinación moderada · movimiento controlado."
  },
  "incline": {
    "name": "Press inclinado con mancuernas",
    "group": "Pecho superior · tríceps",
    "muscle": "Pecho",
    "equipment": "Banca inclinada + mancuernas",
    "steps": [
      "Ajusta la banca a una inclinación moderada (aprox. 15–30°).",
      "Con los pies firmes, lleva las mancuernas a los lados del pecho.",
      "Empuja hacia arriba y baja lentamente, sin forzar los hombros."
    ],
    "tip": "Banca poco inclinada · muñecas alineadas."
  },
  "seatedpress": {
    "name": "Press de pecho sentado en máquina",
    "group": "Pecho · tríceps",
    "muscle": "Pecho",
    "equipment": "Máquina de press de pecho",
    "steps": [
      "Ajusta el asiento para que las empuñaduras queden a la altura media del pecho.",
      "Mantén los pies firmes y la espalda en el respaldo. Empuja las empuñaduras hacia delante con las muñecas alineadas.",
      "Regresa despacio hasta una posición cómoda para los hombros y repite."
    ]
  },
  "reversepec": {
    "name": "Aperturas inversas en Pec Deck",
    "group": "Deltoides posterior",
    "muscle": "Hombros",
    "equipment": "Pec Deck con ajuste inverso",
    "steps": [
      "Siéntate mirando hacia la máquina, con el pecho en el apoyo y los agarres a la altura de los hombros.",
      "Desde los brazos al frente, abre hacia los lados manteniendo una ligera flexión de codos.",
      "Vuelve al centro despacio y mantén el pecho apoyado durante todo el recorrido."
    ]
  },
  "highrow": {
    "name": "Remo alto en máquina",
    "group": "Espalda alta · dorsales",
    "muscle": "Espalda",
    "equipment": "Máquina de remo alto",
    "steps": [
      "Ajusta el asiento y toma las empuñaduras superiores de la máquina.",
      "Tira de los brazos hacia abajo y atrás en la trayectoria prevista por la máquina.",
      "Regresa lentamente sin encoger los hombros ni balancear el tronco."
    ],
    "tip": "Baja los codos · espalda estable."
  },
  "lateral": {
    "name": "Elevaciones laterales en polea",
    "group": "Deltoides lateral",
    "muscle": "Hombros",
    "equipment": "Polea funcional ajustable",
    "steps": [
      "Coloca la polea en la posición más baja y trabaja un brazo a la vez.",
      "Eleva el brazo hacia el costado hasta aproximadamente la altura del hombro.",
      "Baja despacio sin girar el tronco ni encoger excesivamente el hombro."
    ],
    "warning": "Empieza con poco peso; en polea la resistencia puede sentirse más intensa que con mancuernas.",
    "tip": "Codo suave · sin elevar el hombro hacia la oreja."
  },
  "lyingcurl": {
    "name": "Curl femoral recostado",
    "group": "Isquiotibiales",
    "muscle": "Isquiotibiales",
    "equipment": "Máquina de femoral tumbado",
    "steps": [
      "Acuéstate boca abajo sobre la máquina y ajusta la almohadilla cerca de los tobillos.",
      "Flexiona las rodillas llevando la almohadilla hacia los glúteos.",
      "Baja lentamente manteniendo la cadera sobre el soporte."
    ],
    "warning": "Evita despegar la pelvis o arquear demasiado la espalda para mover más peso.",
    "tip": "Cadera apoyada · sin elevar el torso."
  },
  "adductor": {
    "name": "Aductores sentado (cerrar piernas)",
    "group": "Aductores",
    "muscle": "Aductores",
    "equipment": "Máquina convencional de aductores",
    "steps": [
      "Siéntate y ajusta una apertura cómoda y los seguros de la máquina.",
      "Cierra las piernas de forma controlada contra las almohadillas.",
      "Regresa lentamente sin permitir que las piernas se abran bruscamente."
    ],
    "tip": "Cerrar piernas · movimiento controlado."
  },
  "inclinebar": {
    "name": "Press inclinado con barra",
    "group": "Pecho superior · tríceps",
    "muscle": "Pecho",
    "equipment": "Barra y banca inclinada",
    "steps": [
      "Recuéstate en la banca a unos 30 o 45 grados, con los pies firmes.",
      "Baja la barra con control hacia la parte alta del pecho.",
      "Empuja hacia arriba sin despegar la espalda ni los hombros."
    ],
    "warning": "Usa los seguros o pide ayuda a un compañero.",
    "tip": "Banca no muy alta · codos algo cerrados."
  },
  "declinebar": {
    "name": "Press declinado con barra",
    "group": "Pecho inferior · tríceps",
    "muscle": "Pecho",
    "equipment": "Barra y banca declinada",
    "steps": [
      "Asegura los pies en los rodillos y recuéstate con la cabeza abajo.",
      "Baja la barra con control hacia la parte baja del pecho.",
      "Empuja hasta extender los brazos sin rebotar."
    ],
    "warning": "Pide ayuda para sacar y dejar la barra.",
    "tip": "Pies bien sujetos · bajada lenta."
  },
  "dbbench": {
    "name": "Press de banca con mancuernas",
    "group": "Pecho · tríceps",
    "muscle": "Pecho",
    "equipment": "Mancuernas y banca plana",
    "steps": [
      "Recuéstate con una mancuerna en cada mano a la altura del pecho.",
      "Empuja hacia arriba hasta casi juntar las mancuernas.",
      "Baja despacio hasta sentir el pecho estirado, sin forzar los hombros."
    ],
    "tip": "Muñecas rectas · mismo recorrido en los dos brazos."
  },
  "dbfly": {
    "name": "Aperturas con mancuernas",
    "group": "Pecho",
    "muscle": "Pecho",
    "equipment": "Mancuernas y banca plana",
    "steps": [
      "Recuéstate con las mancuernas arriba y las palmas enfrentadas.",
      "Abre los brazos en arco con los codos un poco doblados.",
      "Vuelve por el mismo arco apretando el pecho."
    ],
    "tip": "Poco peso · el ángulo del codo no cambia."
  },
  "cablecross": {
    "name": "Cruce de poleas",
    "group": "Pecho",
    "muscle": "Pecho",
    "equipment": "Dos poleas altas",
    "steps": [
      "Toma un agarre en cada mano y da un paso al frente.",
      "Lleva las manos hacia delante y al centro, con los codos un poco doblados.",
      "Vuelve despacio hasta sentir el pecho estirado."
    ],
    "tip": "Torso quieto · junta las manos sin encoger los hombros."
  },
  "smithbench": {
    "name": "Press de banca en Smith",
    "group": "Pecho · tríceps",
    "muscle": "Pecho",
    "equipment": "Máquina Smith y banca plana",
    "steps": [
      "Coloca la banca para que la barra baje a la mitad del pecho.",
      "Gira la barra para soltarla y bájala con control.",
      "Empuja hasta extender los brazos y vuelve a engancharla al terminar."
    ],
    "tip": "Ajusta los topes antes de empezar."
  },
  "pushup": {
    "name": "Flexiones",
    "group": "Pecho · tríceps",
    "muscle": "Pecho",
    "equipment": "Peso corporal",
    "steps": [
      "Apoya las manos algo más abiertas que los hombros y estira las piernas.",
      "Baja el pecho cerca del suelo con el cuerpo en línea recta.",
      "Empuja el suelo hasta extender los brazos."
    ],
    "tip": "Abdomen firme · si cuesta, apoya las rodillas."
  },
  "chestdip": {
    "name": "Fondos en paralelas",
    "group": "Pecho inferior · tríceps",
    "muscle": "Pecho",
    "equipment": "Barras paralelas",
    "steps": [
      "Sostente con los brazos extendidos e inclina un poco el torso.",
      "Baja doblando los codos hasta que los brazos queden casi paralelos al suelo.",
      "Empuja hasta volver arriba."
    ],
    "warning": "No bajes más si sientes molestia en los hombros.",
    "tip": "Torso inclinado para trabajar más el pecho."
  },
  "pullup": {
    "name": "Dominadas",
    "group": "Dorsales · bíceps",
    "muscle": "Espalda",
    "equipment": "Barra de dominadas",
    "steps": [
      "Cuélgate con las palmas hacia delante y las manos algo más abiertas que los hombros.",
      "Sube llevando los codos hacia abajo hasta pasar el mentón de la barra.",
      "Baja despacio hasta extender los brazos."
    ],
    "tip": "Sin balanceo · si cuesta, usa la máquina asistida o una banda."
  },
  "chinup": {
    "name": "Dominadas supinas",
    "group": "Dorsales · bíceps",
    "muscle": "Espalda",
    "equipment": "Barra de dominadas",
    "steps": [
      "Cuélgate con las palmas hacia ti y las manos al ancho de los hombros.",
      "Sube con el pecho hacia la barra.",
      "Baja despacio hasta extender los brazos."
    ],
    "tip": "El bíceps ayuda más que en las dominadas normales."
  },
  "barrow": {
    "name": "Remo con barra",
    "group": "Espalda · dorsales · bíceps",
    "muscle": "Espalda",
    "equipment": "Barra",
    "steps": [
      "Inclina el torso desde la cadera, con la espalda recta y las rodillas algo dobladas.",
      "Lleva la barra hacia el abdomen, con los codos hacia atrás.",
      "Baja con control sin redondear la espalda."
    ],
    "warning": "Baja el peso si no puedes mantener la espalda recta.",
    "tip": "Torso quieto · aprieta la espalda arriba."
  },
  "dbrow": {
    "name": "Remo con mancuerna a una mano",
    "group": "Dorsales · espalda",
    "muscle": "Espalda",
    "equipment": "Mancuerna y banca",
    "steps": [
      "Apoya una rodilla y una mano en la banca, con la espalda recta.",
      "Lleva la mancuerna hacia la cadera, con el codo pegado al cuerpo.",
      "Baja hasta extender el brazo y luego cambia de lado."
    ],
    "tip": "Cadera y hombros sin girar."
  },
  "cablerow": {
    "name": "Remo sentado en polea baja",
    "group": "Espalda · dorsales · bíceps",
    "muscle": "Espalda",
    "equipment": "Polea baja sentado",
    "steps": [
      "Siéntate con las rodillas algo dobladas y la espalda recta.",
      "Lleva el agarre hacia el abdomen juntando los omóplatos.",
      "Vuelve despacio hasta extender los brazos."
    ],
    "tip": "No te balancees para mover el peso."
  },
  "tbar": {
    "name": "Remo en T",
    "group": "Espalda · dorsales",
    "muscle": "Espalda",
    "equipment": "Máquina o barra T",
    "steps": [
      "Colócate sobre la plataforma e inclina el torso con la espalda recta.",
      "Lleva el agarre hacia el pecho juntando los omóplatos.",
      "Baja con control hasta extender los brazos."
    ],
    "tip": "Rodillas algo dobladas · cuello en línea con la espalda."
  },
  "straightarm": {
    "name": "Jalón con brazos rectos",
    "group": "Dorsales",
    "muscle": "Espalda",
    "equipment": "Polea alta",
    "steps": [
      "De pie frente a la polea, toma la barra con los brazos casi rectos.",
      "Baja la barra en arco hasta los muslos.",
      "Sube despacio hasta la altura de los ojos."
    ],
    "tip": "Los codos casi no se doblan · siente el dorsal."
  },
  "closepulldown": {
    "name": "Jalón con agarre en V",
    "group": "Dorsales · bíceps",
    "muscle": "Espalda",
    "equipment": "Polea alta con agarre en V",
    "steps": [
      "Ajusta el soporte de los muslos y toma el agarre con las palmas enfrentadas.",
      "Lleva el agarre hacia la parte alta del pecho.",
      "Sube despacio hasta estirar los dorsales."
    ],
    "tip": "Pecho arriba · codos hacia abajo."
  },
  "deadlift": {
    "name": "Peso muerto",
    "group": "Espalda baja · glúteos · femorales",
    "muscle": "Espalda",
    "equipment": "Barra",
    "steps": [
      "Coloca la barra sobre la mitad del pie y tómala con la espalda recta.",
      "Empuja el suelo y sube la barra pegada a las piernas.",
      "Ponte de pie con los glúteos firmes y baja por el mismo camino."
    ],
    "warning": "Aprende la técnica con poco peso. Detente si no puedes mantener la espalda recta.",
    "tip": "Barra siempre cerca · abdomen firme antes de subir."
  },
  "shrug": {
    "name": "Encogimientos con mancuernas",
    "group": "Trapecios",
    "muscle": "Espalda",
    "equipment": "Mancuernas",
    "steps": [
      "De pie, sostén una mancuerna a cada lado.",
      "Sube los hombros hacia las orejas y haz una pausa.",
      "Baja despacio hasta el final."
    ],
    "tip": "No gires los hombros · brazos relajados."
  },
  "backextension": {
    "name": "Hiperextensiones",
    "group": "Espalda baja · glúteos",
    "muscle": "Espalda",
    "equipment": "Banco de hiperextensiones",
    "steps": [
      "Apoya la cadera en la almohadilla y asegura los pies.",
      "Baja el torso con la espalda recta.",
      "Sube hasta quedar en línea con las piernas, sin pasarte."
    ],
    "tip": "Sube con los glúteos · sin impulso."
  },
  "barshoulder": {
    "name": "Press militar sentado con barra",
    "group": "Hombros · tríceps",
    "muscle": "Hombros",
    "equipment": "Barra y banca",
    "steps": [
      "Siéntate con la espalda firme y la barra a la altura de los hombros.",
      "Empuja la barra por encima de la cabeza.",
      "Baja con control hasta la parte alta del pecho."
    ],
    "warning": "Usa los seguros o pide ayuda a un compañero.",
    "tip": "Abdomen firme · no arquees la espalda baja."
  },
  "dbshoulder": {
    "name": "Press de hombros con mancuernas",
    "group": "Hombros · tríceps",
    "muscle": "Hombros",
    "equipment": "Mancuernas y banca con respaldo",
    "steps": [
      "Siéntate con las mancuernas a la altura de las orejas.",
      "Empuja hacia arriba hasta casi extender los brazos.",
      "Baja despacio a la posición inicial."
    ],
    "tip": "Espalda apoyada · muñecas sobre los codos."
  },
  "arnold": {
    "name": "Press Arnold",
    "group": "Hombros · tríceps",
    "muscle": "Hombros",
    "equipment": "Mancuernas y banca con respaldo",
    "steps": [
      "Siéntate con las mancuernas frente al pecho y las palmas hacia ti.",
      "Sube girando las palmas hacia delante.",
      "Baja girándolas de vuelta hacia ti."
    ],
    "tip": "Giro suave · menos peso que en el press normal."
  },
  "dblateral": {
    "name": "Elevaciones laterales con mancuernas",
    "group": "Deltoides lateral",
    "muscle": "Hombros",
    "equipment": "Mancuernas",
    "steps": [
      "De pie, sostén una mancuerna a cada lado.",
      "Sube los brazos hacia los lados hasta la altura de los hombros.",
      "Baja despacio sin dejar caer el peso."
    ],
    "tip": "Codos algo doblados · sin impulso del cuerpo."
  },
  "frontraise": {
    "name": "Elevaciones frontales con mancuernas",
    "group": "Deltoides anterior",
    "muscle": "Hombros",
    "equipment": "Mancuernas",
    "steps": [
      "De pie, sostén las mancuernas delante de los muslos.",
      "Sube los brazos al frente hasta la altura de los hombros.",
      "Baja despacio."
    ],
    "tip": "Torso quieto · poco peso."
  },
  "facepull": {
    "name": "Jalón a la cara con cuerda",
    "group": "Deltoides posterior · espalda alta",
    "muscle": "Hombros",
    "equipment": "Polea alta con cuerda",
    "steps": [
      "Toma la cuerda con las dos manos y da un paso atrás.",
      "Llévala hacia la cara abriendo los codos.",
      "Vuelve despacio hasta extender los brazos."
    ],
    "tip": "Codos altos · separa las manos al final."
  },
  "reardelt": {
    "name": "Pájaros con mancuernas",
    "group": "Deltoides posterior",
    "muscle": "Hombros",
    "equipment": "Mancuernas y banca",
    "steps": [
      "Siéntate al borde de la banca e inclina el torso sobre los muslos.",
      "Abre los brazos hacia los lados con los codos algo doblados.",
      "Baja despacio sin balancearte."
    ],
    "tip": "Poco peso · espalda recta."
  },
  "machinelateral": {
    "name": "Elevaciones laterales en máquina",
    "group": "Deltoides lateral",
    "muscle": "Hombros",
    "equipment": "Máquina de elevaciones laterales",
    "steps": [
      "Ajusta el asiento para que los hombros queden a la altura del eje.",
      "Sube los brazos contra las almohadillas hasta la altura de los hombros.",
      "Baja despacio sin soltar el peso."
    ],
    "tip": "Empuja con los codos, no con las manos."
  },
  "barcurl": {
    "name": "Curl con barra",
    "group": "Bíceps",
    "muscle": "Bíceps",
    "equipment": "Barra",
    "steps": [
      "De pie, toma la barra con las palmas hacia arriba.",
      "Sube la barra con los codos pegados al cuerpo.",
      "Baja despacio hasta casi extender los brazos."
    ],
    "tip": "Sin balancear la espalda."
  },
  "ezcurl": {
    "name": "Curl con barra Z",
    "group": "Bíceps",
    "muscle": "Bíceps",
    "equipment": "Barra Z",
    "steps": [
      "Toma la barra por la parte inclinada, con las palmas hacia arriba.",
      "Sube la barra con los codos pegados al cuerpo.",
      "Baja despacio hasta casi extender los brazos."
    ],
    "tip": "Más cómodo para las muñecas que la barra recta."
  },
  "dbcurl": {
    "name": "Curl con mancuernas",
    "group": "Bíceps",
    "muscle": "Bíceps",
    "equipment": "Mancuernas",
    "steps": [
      "De pie, sostén las mancuernas con las palmas hacia delante.",
      "Sube las mancuernas sin mover los codos.",
      "Baja despacio hasta extender los brazos."
    ],
    "tip": "Puedes alternar los brazos · cuenta las repeticiones de cada uno."
  },
  "hammer": {
    "name": "Curl martillo",
    "group": "Bíceps · antebrazos",
    "muscle": "Bíceps",
    "equipment": "Mancuernas",
    "steps": [
      "De pie, sostén las mancuernas con las palmas enfrentadas.",
      "Sube sin girar las muñecas.",
      "Baja despacio hasta extender los brazos."
    ],
    "tip": "Codos quietos a los lados."
  },
  "inclinecurl": {
    "name": "Curl inclinado con mancuernas",
    "group": "Bíceps",
    "muscle": "Bíceps",
    "equipment": "Mancuernas y banca inclinada",
    "steps": [
      "Recuéstate en la banca inclinada con los brazos colgando.",
      "Sube las mancuernas sin adelantar los codos.",
      "Baja despacio hasta estirar el bíceps."
    ],
    "tip": "Hombros apoyados en el respaldo · poco peso."
  },
  "preacher": {
    "name": "Curl predicador en máquina",
    "group": "Bíceps",
    "muscle": "Bíceps",
    "equipment": "Máquina de curl predicador",
    "steps": [
      "Ajusta el asiento y apoya los brazos en la almohadilla.",
      "Sube el agarre doblando los codos.",
      "Baja despacio sin soltar el peso al final."
    ],
    "tip": "Axilas pegadas a la almohadilla."
  },
  "cablecurl": {
    "name": "Curl en polea baja",
    "group": "Bíceps",
    "muscle": "Bíceps",
    "equipment": "Polea baja con barra",
    "steps": [
      "De pie frente a la polea, toma la barra con las palmas hacia arriba.",
      "Sube la barra con los codos pegados al cuerpo.",
      "Baja despacio hasta extender los brazos."
    ],
    "tip": "Tensión constante · torso quieto."
  },
  "pushdown": {
    "name": "Extensión de tríceps en polea",
    "group": "Tríceps",
    "muscle": "Tríceps",
    "equipment": "Polea alta con barra",
    "steps": [
      "De pie frente a la polea, pega los codos al cuerpo.",
      "Empuja la barra hacia abajo hasta extender los brazos.",
      "Sube despacio hasta la altura del pecho."
    ],
    "tip": "Solo se mueven los antebrazos."
  },
  "ropepushdown": {
    "name": "Extensión de tríceps con cuerda",
    "group": "Tríceps",
    "muscle": "Tríceps",
    "equipment": "Polea alta con cuerda",
    "steps": [
      "Toma la cuerda con las palmas enfrentadas y los codos pegados.",
      "Empuja hacia abajo y separa las puntas al final.",
      "Sube despacio sin mover los codos."
    ],
    "tip": "Haz una pausa corta abajo."
  },
  "skullcrusher": {
    "name": "Press francés con barra",
    "group": "Tríceps",
    "muscle": "Tríceps",
    "equipment": "Barra y banca plana",
    "steps": [
      "Recuéstate con la barra arriba y los brazos extendidos.",
      "Dobla los codos y baja la barra hacia la frente.",
      "Extiende los brazos sin abrir los codos."
    ],
    "warning": "Empieza con poco peso y usa un compañero si te acercas al fallo.",
    "tip": "Codos quietos · baja lento."
  },
  "overheadtriceps": {
    "name": "Extensión de tríceps sobre la cabeza",
    "group": "Tríceps",
    "muscle": "Tríceps",
    "equipment": "Mancuerna y banca con respaldo",
    "steps": [
      "Siéntate y sostén una mancuerna con las dos manos sobre la cabeza.",
      "Bájala por detrás de la cabeza doblando los codos.",
      "Extiende los brazos hasta volver arriba."
    ],
    "tip": "Codos hacia el frente · abdomen firme."
  },
  "closebench": {
    "name": "Press de banca con agarre cerrado",
    "group": "Tríceps · pecho",
    "muscle": "Tríceps",
    "equipment": "Barra y banca plana",
    "steps": [
      "Toma la barra con las manos al ancho de los hombros.",
      "Bájala al pecho con los codos cerca del cuerpo.",
      "Empuja hasta extender los brazos."
    ],
    "warning": "Usa los seguros o pide ayuda a un compañero.",
    "tip": "No juntes demasiado las manos, por las muñecas."
  },
  "kickback": {
    "name": "Patada de tríceps con mancuerna",
    "group": "Tríceps",
    "muscle": "Tríceps",
    "equipment": "Mancuerna y banca",
    "steps": [
      "Apoya una mano y una rodilla en la banca, con el codo doblado junto al cuerpo.",
      "Extiende el brazo hacia atrás.",
      "Dobla el codo despacio y luego cambia de lado."
    ],
    "tip": "El brazo no baja · solo se mueve el antebrazo."
  },
  "benchdip": {
    "name": "Fondos en banco",
    "group": "Tríceps · pecho",
    "muscle": "Tríceps",
    "equipment": "Banca",
    "steps": [
      "Apoya las manos en el borde de la banca y adelanta los pies.",
      "Baja doblando los codos hacia atrás.",
      "Empuja hasta extender los brazos."
    ],
    "warning": "No bajes más si sientes molestia en los hombros.",
    "tip": "Espalda cerca de la banca · rodillas dobladas si cuesta."
  },
  "squat": {
    "name": "Sentadilla con barra",
    "group": "Cuádriceps · glúteos",
    "muscle": "Cuádriceps",
    "equipment": "Barra y jaula",
    "steps": [
      "Apoya la barra en la parte alta de la espalda y separa los pies al ancho de los hombros.",
      "Baja con la cadera hacia atrás y las rodillas en la dirección de los pies.",
      "Sube empujando el suelo con todo el pie."
    ],
    "warning": "Ajusta los seguros de la jaula antes de empezar.",
    "tip": "Pecho arriba · abdomen firme."
  },
  "frontsquat": {
    "name": "Sentadilla frontal",
    "group": "Cuádriceps · glúteos",
    "muscle": "Cuádriceps",
    "equipment": "Barra y jaula",
    "steps": [
      "Apoya la barra sobre la parte delantera de los hombros, con los codos altos.",
      "Baja con el torso lo más recto posible.",
      "Sube empujando el suelo con todo el pie."
    ],
    "warning": "Ajusta los seguros de la jaula antes de empezar.",
    "tip": "Codos altos todo el tiempo."
  },
  "hacksquat": {
    "name": "Sentadilla hack",
    "group": "Cuádriceps · glúteos",
    "muscle": "Cuádriceps",
    "equipment": "Máquina hack",
    "steps": [
      "Apoya la espalda y los hombros, con los pies al ancho de los hombros.",
      "Quita los seguros y baja con control.",
      "Empuja la plataforma sin bloquear las rodillas."
    ],
    "tip": "Espalda siempre apoyada."
  },
  "goblet": {
    "name": "Sentadilla goblet",
    "group": "Cuádriceps · glúteos",
    "muscle": "Cuádriceps",
    "equipment": "Mancuerna",
    "steps": [
      "Sostén una mancuerna en vertical contra el pecho.",
      "Baja con los codos por dentro de las rodillas.",
      "Sube empujando el suelo con todo el pie."
    ],
    "tip": "Buena opción para aprender a hacer sentadillas."
  },
  "smithsquat": {
    "name": "Sentadilla en Smith",
    "group": "Cuádriceps · glúteos",
    "muscle": "Cuádriceps",
    "equipment": "Máquina Smith",
    "steps": [
      "Apoya la barra en la parte alta de la espalda y adelanta un poco los pies.",
      "Gira la barra para soltarla y baja con control.",
      "Sube sin bloquear las rodillas y engancha la barra al terminar."
    ],
    "tip": "Ajusta los topes antes de empezar."
  },
  "lunge": {
    "name": "Zancadas con mancuernas",
    "group": "Cuádriceps · glúteos",
    "muscle": "Cuádriceps",
    "equipment": "Mancuernas",
    "steps": [
      "De pie, sostén una mancuerna a cada lado.",
      "Da un paso largo y baja hasta acercar la rodilla de atrás al suelo.",
      "Empuja con la pierna de delante para volver y cambia de lado."
    ],
    "tip": "Torso recto · cuenta las repeticiones de cada pierna."
  },
  "bulgarian": {
    "name": "Sentadilla búlgara",
    "group": "Cuádriceps · glúteos",
    "muscle": "Cuádriceps",
    "equipment": "Mancuernas y banca",
    "steps": [
      "Apoya el empeine de un pie en la banca, detrás de ti.",
      "Baja doblando la rodilla de delante.",
      "Sube empujando con todo el pie y luego cambia de lado."
    ],
    "tip": "Encuentra el equilibrio sin peso antes de cargar."
  },
  "stepup": {
    "name": "Subidas al banco con mancuernas",
    "group": "Cuádriceps · glúteos",
    "muscle": "Cuádriceps",
    "equipment": "Mancuernas y banco",
    "steps": [
      "Coloca todo el pie sobre el banco.",
      "Sube empujando con esa pierna, sin impulso de la otra.",
      "Baja con control y cambia de lado."
    ],
    "tip": "Banco firme, a la altura de la rodilla o más bajo."
  },
  "romanian": {
    "name": "Peso muerto rumano con barra",
    "group": "Isquiotibiales · glúteos",
    "muscle": "Isquiotibiales",
    "equipment": "Barra",
    "steps": [
      "De pie, sostén la barra frente a los muslos con las rodillas algo dobladas.",
      "Lleva la cadera hacia atrás y baja la barra pegada a las piernas.",
      "Vuelve a subir apretando los glúteos."
    ],
    "tip": "Baja solo hasta sentir el estiramiento · espalda recta."
  },
  "dbromanian": {
    "name": "Peso muerto rumano con mancuernas",
    "group": "Isquiotibiales · glúteos",
    "muscle": "Isquiotibiales",
    "equipment": "Mancuernas",
    "steps": [
      "De pie, sostén las mancuernas frente a los muslos.",
      "Lleva la cadera hacia atrás y baja con la espalda recta.",
      "Vuelve a subir apretando los glúteos."
    ],
    "tip": "Mancuernas cerca de las piernas."
  },
  "goodmorning": {
    "name": "Buenos días con barra",
    "group": "Isquiotibiales · espalda baja",
    "muscle": "Isquiotibiales",
    "equipment": "Barra",
    "steps": [
      "Apoya la barra en la parte alta de la espalda.",
      "Inclina el torso llevando la cadera hacia atrás, con la espalda recta.",
      "Vuelve a subir apretando los glúteos."
    ],
    "warning": "Usa poco peso hasta dominar la técnica.",
    "tip": "Rodillas algo dobladas · movimiento lento."
  },
  "glutebridge": {
    "name": "Puente de glúteos con barra",
    "group": "Glúteos · isquiotibiales",
    "muscle": "Glúteos",
    "equipment": "Barra",
    "steps": [
      "Acuéstate con las rodillas dobladas y la barra sobre la cadera.",
      "Sube la cadera apretando los glúteos.",
      "Haz una pausa arriba y baja despacio."
    ],
    "tip": "Usa una almohadilla en la barra · mentón hacia el pecho."
  },
  "pullthrough": {
    "name": "Tirón de cadera en polea",
    "group": "Glúteos · isquiotibiales",
    "muscle": "Glúteos",
    "equipment": "Polea baja con cuerda",
    "steps": [
      "De espaldas a la polea, toma la cuerda entre las piernas.",
      "Lleva la cadera hacia atrás con la espalda recta.",
      "Ponte de pie empujando la cadera hacia delante."
    ],
    "tip": "Los brazos solo sujetan la cuerda."
  },
  "hipextension": {
    "name": "Patada de glúteo en polea",
    "group": "Glúteos",
    "muscle": "Glúteos",
    "equipment": "Polea baja con tobillera",
    "steps": [
      "Sujeta la tobillera y apóyate en la máquina.",
      "Lleva la pierna hacia atrás sin arquear la espalda.",
      "Vuelve despacio y luego cambia de lado."
    ],
    "tip": "Aprieta el glúteo al final."
  },
  "standingcalf": {
    "name": "Elevación de talones de pie en máquina",
    "group": "Pantorrillas",
    "muscle": "Pantorrillas",
    "equipment": "Máquina de pantorrillas de pie",
    "steps": [
      "Coloca los hombros bajo las almohadillas y la punta de los pies en la plataforma.",
      "Sube los talones todo lo que puedas.",
      "Baja despacio hasta sentir el estiramiento."
    ],
    "tip": "Rodillas casi rectas · pausa arriba."
  },
  "seatedcalf": {
    "name": "Elevación de talones sentado",
    "group": "Pantorrillas · sóleo",
    "muscle": "Pantorrillas",
    "equipment": "Máquina de pantorrillas sentado",
    "steps": [
      "Siéntate con las rodillas bajo la almohadilla y la punta de los pies en la plataforma.",
      "Sube los talones todo lo que puedas.",
      "Baja despacio hasta sentir el estiramiento."
    ],
    "tip": "Recorrido completo · sin rebotes."
  },
  "crunch": {
    "name": "Abdominales en el suelo",
    "group": "Abdominales",
    "muscle": "Abdominales",
    "equipment": "Peso corporal",
    "steps": [
      "Acuéstate con las rodillas dobladas y las manos junto a la cabeza.",
      "Levanta los hombros del suelo contrayendo el abdomen.",
      "Baja despacio."
    ],
    "tip": "No tires del cuello · espalda baja apoyada."
  },
  "cablecrunch": {
    "name": "Abdominales en polea",
    "group": "Abdominales",
    "muscle": "Abdominales",
    "equipment": "Polea alta con cuerda",
    "steps": [
      "Arrodíllate frente a la polea y lleva la cuerda junto a la cabeza.",
      "Encoge el torso llevando los codos hacia los muslos.",
      "Sube despacio sin soltar la tensión."
    ],
    "tip": "La cadera no se mueve · trabaja el abdomen."
  },
  "hangingleg": {
    "name": "Elevación de piernas colgado",
    "group": "Abdominales · flexores de cadera",
    "muscle": "Abdominales",
    "equipment": "Barra de dominadas",
    "steps": [
      "Cuélgate de la barra con los brazos extendidos.",
      "Sube las piernas al frente sin balancearte.",
      "Baja despacio."
    ],
    "tip": "Si cuesta, dobla las rodillas."
  },
  "russiantwist": {
    "name": "Giro ruso",
    "group": "Abdominales · oblicuos",
    "muscle": "Abdominales",
    "equipment": "Peso corporal o disco",
    "steps": [
      "Siéntate con las rodillas dobladas e inclina el torso hacia atrás.",
      "Gira el torso hacia un lado y luego hacia el otro.",
      "Mantén el abdomen firme todo el tiempo."
    ],
    "tip": "Gira el torso, no solo los brazos."
  },
};

// Starting points for the routines of the user. The first four keep the ids they had as fixed workouts.
// Each item is [exerciseId, sets, reps]; exercises measured in time have only the id.
export const templates = [
  {
    id: 'superior-a', name: 'Superior 1', color: 'red',
    items: [
      ['bench', 3, '8–12'], ['pulldown', 3, '8–12'], ['isorow', 3, '8–12'], ['shoulder', 2, '8–12'],
      ['pec', 2, '12–15'], ['biceps', 2, '10–15'], ['dip', 2, '10–15'], ['cardio'],
    ],
  },
  {
    id: 'inferior-a', name: 'Inferior 1', color: 'blue',
    items: [
      ['legpress', 3, '10–15'], ['seatedcurl', 3, '10–15'], ['extension', 2, '12–15'], ['glutes', 2, '15–20'],
      ['calves', 3, '12–20'], ['abs', 3, '15'],
    ],
  },
  {
    id: 'superior-b', name: 'Superior 2', color: 'yellow',
    items: [
      ['incline', 3, '8–12'], ['highrow', 3, '8–12'], ['pulldown', 2, '10–12'], ['seatedpress', 2, '10–12'],
      ['reversepec', 2, '12–20'], ['biceps', 2, '10–15'], ['dip', 2, '10–15'], ['cardio'],
    ],
  },
  {
    id: 'inferior-b', name: 'Inferior 2', color: 'green',
    items: [
      ['legpress', 3, '10–15'], ['lyingcurl', 3, '10–15'], ['glutes', 3, '12–20'], ['extension', 2, '12–15'],
      ['adductor', 2, '12–20'], ['calves', 3, '12–20'], ['abs', 3, '15'],
    ],
  },
  {
    id: 'cuerpo-completo', name: 'Cuerpo completo', color: 'violet',
    items: [
      ['legpress', 3, '10–15'], ['bench', 3, '8–12'], ['pulldown', 3, '8–12'], ['seatedcurl', 2, '10–15'],
      ['shoulder', 2, '8–12'], ['biceps', 2, '10–15'], ['dip', 2, '10–15'], ['abs', 3, '15'],
    ],
  },
];

export const exerciseMedia = {
  bench: { motion: require('../assets/exercises/bench.gif'), still: require('../assets/exercises/bench-still.jpg') },
  pulldown: { motion: require('../assets/exercises/pulldown.gif'), still: require('../assets/exercises/pulldown-still.jpg') },
  isorow: { motion: require('../assets/exercises/isorow.gif'), still: require('../assets/exercises/isorow-still.jpg') },
  shoulder: { motion: require('../assets/exercises/shoulder.gif'), still: require('../assets/exercises/shoulder-still.jpg') },
  pec: { motion: require('../assets/exercises/pec.gif'), still: require('../assets/exercises/pec-still.jpg') },
  biceps: { motion: require('../assets/exercises/biceps.gif'), still: require('../assets/exercises/biceps-still.jpg') },
  dip: { motion: require('../assets/exercises/dip.gif'), still: require('../assets/exercises/dip-still.jpg') },
  legpress: { motion: require('../assets/exercises/legpress.gif'), still: require('../assets/exercises/legpress-still.jpg') },
  seatedcurl: { motion: require('../assets/exercises/seatedcurl.gif'), still: require('../assets/exercises/seatedcurl-still.jpg') },
  extension: { motion: require('../assets/exercises/extension.gif'), still: require('../assets/exercises/extension-still.jpg') },
  glutes: { motion: require('../assets/exercises/glutes.gif'), still: require('../assets/exercises/glutes-still.jpg') },
  calves: { motion: require('../assets/exercises/calves.gif'), still: require('../assets/exercises/calves-still.jpg') },
  abs: { motion: require('../assets/exercises/abs.gif'), still: require('../assets/exercises/abs-still.jpg') },
  incline: { motion: require('../assets/exercises/incline.gif'), still: require('../assets/exercises/incline-still.jpg') },
  seatedpress: { motion: require('../assets/exercises/seatedpress.gif'), still: require('../assets/exercises/seatedpress-still.jpg') },
  reversepec: { motion: require('../assets/exercises/reversepec.gif'), still: require('../assets/exercises/reversepec-still.jpg') },
  highrow: { motion: require('../assets/exercises/highrow.gif'), still: require('../assets/exercises/highrow-still.jpg') },
  lateral: { motion: require('../assets/exercises/lateral.gif'), still: require('../assets/exercises/lateral-still.jpg') },
  lyingcurl: { motion: require('../assets/exercises/lyingcurl.gif'), still: require('../assets/exercises/lyingcurl-still.jpg') },
  adductor: { motion: require('../assets/exercises/adductor.gif'), still: require('../assets/exercises/adductor-still.jpg') },
  cardio: { still: require('../assets/exercises/cardio.webp') },
  inclinebar: { motion: require('../assets/exercises/inclinebar.gif'), still: require('../assets/exercises/inclinebar-still.jpg') },
  declinebar: { motion: require('../assets/exercises/declinebar.gif'), still: require('../assets/exercises/declinebar-still.jpg') },
  dbbench: { motion: require('../assets/exercises/dbbench.gif'), still: require('../assets/exercises/dbbench-still.jpg') },
  dbfly: { motion: require('../assets/exercises/dbfly.gif'), still: require('../assets/exercises/dbfly-still.jpg') },
  cablecross: { motion: require('../assets/exercises/cablecross.gif'), still: require('../assets/exercises/cablecross-still.jpg') },
  smithbench: { motion: require('../assets/exercises/smithbench.gif'), still: require('../assets/exercises/smithbench-still.jpg') },
  pushup: { motion: require('../assets/exercises/pushup.gif'), still: require('../assets/exercises/pushup-still.jpg') },
  chestdip: { motion: require('../assets/exercises/chestdip.gif'), still: require('../assets/exercises/chestdip-still.jpg') },
  pullup: { motion: require('../assets/exercises/pullup.gif'), still: require('../assets/exercises/pullup-still.jpg') },
  chinup: { motion: require('../assets/exercises/chinup.gif'), still: require('../assets/exercises/chinup-still.jpg') },
  barrow: { motion: require('../assets/exercises/barrow.gif'), still: require('../assets/exercises/barrow-still.jpg') },
  dbrow: { motion: require('../assets/exercises/dbrow.gif'), still: require('../assets/exercises/dbrow-still.jpg') },
  cablerow: { motion: require('../assets/exercises/cablerow.gif'), still: require('../assets/exercises/cablerow-still.jpg') },
  tbar: { motion: require('../assets/exercises/tbar.gif'), still: require('../assets/exercises/tbar-still.jpg') },
  straightarm: { motion: require('../assets/exercises/straightarm.gif'), still: require('../assets/exercises/straightarm-still.jpg') },
  closepulldown: { motion: require('../assets/exercises/closepulldown.gif'), still: require('../assets/exercises/closepulldown-still.jpg') },
  deadlift: { motion: require('../assets/exercises/deadlift.gif'), still: require('../assets/exercises/deadlift-still.jpg') },
  shrug: { motion: require('../assets/exercises/shrug.gif'), still: require('../assets/exercises/shrug-still.jpg') },
  backextension: { motion: require('../assets/exercises/backextension.gif'), still: require('../assets/exercises/backextension-still.jpg') },
  barshoulder: { motion: require('../assets/exercises/barshoulder.gif'), still: require('../assets/exercises/barshoulder-still.jpg') },
  dbshoulder: { motion: require('../assets/exercises/dbshoulder.gif'), still: require('../assets/exercises/dbshoulder-still.jpg') },
  arnold: { motion: require('../assets/exercises/arnold.gif'), still: require('../assets/exercises/arnold-still.jpg') },
  dblateral: { motion: require('../assets/exercises/dblateral.gif'), still: require('../assets/exercises/dblateral-still.jpg') },
  frontraise: { motion: require('../assets/exercises/frontraise.gif'), still: require('../assets/exercises/frontraise-still.jpg') },
  facepull: { motion: require('../assets/exercises/facepull.gif'), still: require('../assets/exercises/facepull-still.jpg') },
  reardelt: { motion: require('../assets/exercises/reardelt.gif'), still: require('../assets/exercises/reardelt-still.jpg') },
  machinelateral: { motion: require('../assets/exercises/machinelateral.gif'), still: require('../assets/exercises/machinelateral-still.jpg') },
  barcurl: { motion: require('../assets/exercises/barcurl.gif'), still: require('../assets/exercises/barcurl-still.jpg') },
  ezcurl: { motion: require('../assets/exercises/ezcurl.gif'), still: require('../assets/exercises/ezcurl-still.jpg') },
  dbcurl: { motion: require('../assets/exercises/dbcurl.gif'), still: require('../assets/exercises/dbcurl-still.jpg') },
  hammer: { motion: require('../assets/exercises/hammer.gif'), still: require('../assets/exercises/hammer-still.jpg') },
  inclinecurl: { motion: require('../assets/exercises/inclinecurl.gif'), still: require('../assets/exercises/inclinecurl-still.jpg') },
  preacher: { motion: require('../assets/exercises/preacher.gif'), still: require('../assets/exercises/preacher-still.jpg') },
  cablecurl: { motion: require('../assets/exercises/cablecurl.gif'), still: require('../assets/exercises/cablecurl-still.jpg') },
  pushdown: { motion: require('../assets/exercises/pushdown.gif'), still: require('../assets/exercises/pushdown-still.jpg') },
  ropepushdown: { motion: require('../assets/exercises/ropepushdown.gif'), still: require('../assets/exercises/ropepushdown-still.jpg') },
  skullcrusher: { motion: require('../assets/exercises/skullcrusher.gif'), still: require('../assets/exercises/skullcrusher-still.jpg') },
  overheadtriceps: { motion: require('../assets/exercises/overheadtriceps.gif'), still: require('../assets/exercises/overheadtriceps-still.jpg') },
  closebench: { motion: require('../assets/exercises/closebench.gif'), still: require('../assets/exercises/closebench-still.jpg') },
  kickback: { motion: require('../assets/exercises/kickback.gif'), still: require('../assets/exercises/kickback-still.jpg') },
  benchdip: { motion: require('../assets/exercises/benchdip.gif'), still: require('../assets/exercises/benchdip-still.jpg') },
  squat: { motion: require('../assets/exercises/squat.gif'), still: require('../assets/exercises/squat-still.jpg') },
  frontsquat: { motion: require('../assets/exercises/frontsquat.gif'), still: require('../assets/exercises/frontsquat-still.jpg') },
  hacksquat: { motion: require('../assets/exercises/hacksquat.gif'), still: require('../assets/exercises/hacksquat-still.jpg') },
  goblet: { motion: require('../assets/exercises/goblet.gif'), still: require('../assets/exercises/goblet-still.jpg') },
  smithsquat: { motion: require('../assets/exercises/smithsquat.gif'), still: require('../assets/exercises/smithsquat-still.jpg') },
  lunge: { motion: require('../assets/exercises/lunge.gif'), still: require('../assets/exercises/lunge-still.jpg') },
  bulgarian: { motion: require('../assets/exercises/bulgarian.gif'), still: require('../assets/exercises/bulgarian-still.jpg') },
  stepup: { motion: require('../assets/exercises/stepup.gif'), still: require('../assets/exercises/stepup-still.jpg') },
  romanian: { motion: require('../assets/exercises/romanian.gif'), still: require('../assets/exercises/romanian-still.jpg') },
  dbromanian: { motion: require('../assets/exercises/dbromanian.gif'), still: require('../assets/exercises/dbromanian-still.jpg') },
  goodmorning: { motion: require('../assets/exercises/goodmorning.gif'), still: require('../assets/exercises/goodmorning-still.jpg') },
  glutebridge: { motion: require('../assets/exercises/glutebridge.gif'), still: require('../assets/exercises/glutebridge-still.jpg') },
  pullthrough: { motion: require('../assets/exercises/pullthrough.gif'), still: require('../assets/exercises/pullthrough-still.jpg') },
  hipextension: { motion: require('../assets/exercises/hipextension.gif'), still: require('../assets/exercises/hipextension-still.jpg') },
  standingcalf: { motion: require('../assets/exercises/standingcalf.gif'), still: require('../assets/exercises/standingcalf-still.jpg') },
  seatedcalf: { motion: require('../assets/exercises/seatedcalf.gif'), still: require('../assets/exercises/seatedcalf-still.jpg') },
  crunch: { motion: require('../assets/exercises/crunch.gif'), still: require('../assets/exercises/crunch-still.jpg') },
  cablecrunch: { motion: require('../assets/exercises/cablecrunch.gif'), still: require('../assets/exercises/cablecrunch-still.jpg') },
  hangingleg: { motion: require('../assets/exercises/hangingleg.gif'), still: require('../assets/exercises/hangingleg-still.jpg') },
  russiantwist: { motion: require('../assets/exercises/russiantwist.gif'), still: require('../assets/exercises/russiantwist-still.jpg') },
};
