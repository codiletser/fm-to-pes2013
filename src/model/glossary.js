// SPDX-License-Identifier: MIT
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: Glosario: qué hace cada tarjeta y cada habilidad (ES + EN) y en qué posiciones está disponible cada tarjeta P.
//     Textos escritos con palabras propias a partir de wikis/guías de fans de PES 2013 (demirsha-pes13, mynametyo,
//     coibongda, pesmastery); no son documentación oficial de Konami. Donde las fuentes difieren se usa la unión de posiciones.
//     Los nombres de tarjeta en español NO están verificados (salvo P03 y S14, de la captura 6/9).
// EN: Glossary: what each card and ability does (ES + EN) and the positions where each P card is available.
//     Texts written in our own words from PES 2013 fan wikis/guides (demirsha-pes13, mynametyo, coibongda,
//     pesmastery); not official Konami documentation. Where sources differ, the union of positions is used.
//     Spanish card names are NOT verified (except P03 and S14, from screenshot 6/9).

// [descripción EN, descripción ES, posiciones | null = cualquiera / positions | null = any]
const CARD_INFO = {
  P01: ['Static, old-school playmaker: lives on touch and passing rather than pace.', 'El clásico jugador estático que prefiere los toques y pases precisos a la velocidad o el movimiento.', ['CMF', 'AMF']],
  P02: ['Sits deep in front of the back line as a defensive shield.', 'Centrocampista que se queda atrás para defender la zaga.', ['DMF', 'CMF']],
  P03: ['Dribbler who beats defenders with step-overs and feints.', 'Virtuoso del regate que domina todo tipo de amagos para superar a los defensas.', ['LWF', 'SS', 'RWF', 'LMF', 'RMF']],
  P04: ['Pacey runner who pushes forward and attacks through balls.', 'Jugador rápido al que le gusta avanzar.', ['LWF', 'SS', 'RWF', 'LMF', 'RMF']],
  P05: ['Quick turns and dummies; sharp changes of direction in tight spaces.', 'Gran regateador al que le gusta utilizar rápidos giros y cambios de ritmo para burlar a los defensas.', ['LWF', 'SS', 'RWF', 'LMF', 'RMF']],
  P06: ['Long-ball specialist who plays quality passes from deep.', 'Experto en el pase largo capaz de dar pases precisos desde su propio campo.', ['DMF', 'CMF', 'LB', 'CB', 'RB']],
  P07: ['Delivers early crosses from the flanks.', 'Un jugador con gran visión de juego capaz de enviar balones al área desde cualquier posición.', ['LWF', 'RWF', 'LMF', 'RMF', 'LB', 'RB']],
  P08: ['Covers the whole pitch all game, attacking and defending.', 'Jugador polivalente e infatigable capaz de moverse por cualquier zona del campo durante todo el partido.', ['LMF', 'DMF', 'CMF', 'AMF', 'RMF']],
  P09: ['Cuts inside from wide areas to create chances.', 'Jugador que le gusta penetrar en el área con el balón controlado.', ['LWF', 'RWF', 'LMF', 'RMF', 'LB', 'RB']],
  P10: ['Looks for space outside the box to shoot from distance.', 'Jugador que no se lo piensa dos veces antes de chutar y busca posición de tiro aun estando lejos de área.', ['LMF', 'DMF', 'CMF', 'AMF', 'RMF', 'LB', 'CB', 'RB']],
  P11: ['Tight, combative marking of opponents in midfield.', 'Jugador correoso cuyo único cometido es mantener a raya a los delanteros rivales.', ['DMF', 'CMF']],
  P12: ['Predatory striker who attacks the space behind the last defender.', 'Jugador que le gusta buscar la espalda del último defensa para romper el fuera de juego.', ['SS', 'CF']],
  P13: ['Runs off the ball to drag defenders away and open space for teammates.', 'Jugador que crea espacios en la defensa para que los aprovechen sus compañeros.', ['SS', 'CF']],
  P14: ['Goal-hungry player who joins the attack at the slightest chance.', 'Jugador con mucho olfato de gol que se lanza al ataque a la mínima oportunidad.', ['LMF', 'CMF', 'AMF', 'RMF']],
  P15: ['Playmaker whose ball carrying lifts his teammates\' attacking play.', 'Jugador carismático capaz de hacer que sus compañeros se crezcan cuando tiene el balón.', ['LMF', 'CMF', 'AMF', 'RMF']],
  P16: ['Lurks in the box waiting for passes or crosses.', 'Delantero centro que se queda acechando en el área rival a la espera de balones.', ['CF']],
  P17: ['Defender who joins the attack.', 'Defensa al que le gusta sumarse al ataque y asediar el área contraria a la mínima oportunidad.', ['LB', 'CB', 'RB']],
  P18: ['Forward who tracks back to press and win the ball.', 'Jugador ofensivo que presiona constantemente al contrario para llevarse el balón.', ['SS', 'CF']],
  S01: ['Better first touch when passing and shooting.', 'Mejora los remates y pases al primer toque.', null],
  S02: ['Better accuracy when striking or passing with the outside of the foot.', 'Aumenta la precisión con el exterior del pie.', null],
  S03: ['Longer throw-ins.', 'Saques de banda más largos.', null],
  S04: ['Performs better when brought on late as a substitute.', 'Rinde mejor al entrar como suplente en la recta final.', null],
  S05: ['Faster acceleration and special high-speed turns.', 'Aceleración superior y giros especiales a alta velocidad.', null],
  S06: ['Dipping or curling shots from long range.', 'Disparos con caída o efecto desde larga distancia.', null],
  S07: ['Sharper execution of the Matthews feint and upper-body feints.', 'Mejor ejecución de la finta de Matthews y de las fintas de torso.', null],
  S08: ['Sharper execution of the cross-over turn.', 'Mejor ejecución del giro cruzado.', null],
  S09: ['Sharper execution of the Marseille roulette (and one-footed roulette).', 'Mejor ejecución de la ruleta (y de la ruleta con un pie).', null],
  S10: ['Sharper execution of the flip-flap and reverse flip-flap.', 'Mejor ejecución del flip-flap y su versión inversa.', null],
  S11: ['Sharper execution of ball flicks and the rainbow flick.', 'Mejor ejecución de los toques de elevación y del arcoíris.', null],
  S12: ['Sharper execution of step-overs and step-over dummies.', 'Mejor ejecución de las bicicletas y sus amagues.', null],
  S13: ['Sharper execution of L feint, drag-back turn and backheel feints.', 'Mejor ejecución de la finta en L, el giro de arrastre y las fintas de tacón.', null],
  S14: ['Sharper execution of sideways dribbles, scissors and step-overs.', 'Mejor ejecución de los regates laterales, tijeras y bicicletas laterales.', null],
  S15: ['Hits knuckle-ball shots more accurately: little spin, unpredictable flight.', 'Golpea mejor el disparo de nudillos: poco efecto y trayectoria impredecible.', null],
  S16: ['Tends to attempt volleys.', 'Tiende a intentar voleas.', null],
  S17: ['More accurate scissor (bicycle) kicks.', 'Chilenas más precisas.', null],
  S18: ['Better heel kicks and heel passes.', 'Mejores taconazos y pases de tacón.', null],
  S19: ['Backspin on long passes and lofted through balls so the ball stops instead of running on.', 'Efecto retro en pases largos y pases al hueco por alto: el balón frena en vez de seguir rodando.', null],
  S20: ['Sharper execution of the double touch (Iniesta-style ball switch).', 'Mejor ejecución del doble toque (cambio de balón estilo Iniesta).', null],
  S21: ['Sharper execution of the run-around.', 'Mejor ejecución del "run around" (rodear al rival con el balón).', null],
  S22: ['Sharper execution of the sombrero (flick over the opponent).', 'Mejor ejecución del sombrero (picarla por encima del rival).', null],
  S23: ['Pulls the ball back with the inside of the foot (180° drag).', 'Arrastra el balón hacia atrás con el interior del pie (giro de 180°).', null],
  S24: ['More effective lunging tackles.', 'Entradas con deslizamiento más efectivas.', null],
  S25: ['Sometimes dives to block with a header.', 'A veces se lanza a cabecear para bloquear.', null],
  S26: ['Goalkeeper throws travel farther.', 'Los saques con la mano del portero llegan más lejos.', ['GK']],
};

// ES ¿Está disponible la tarjeta en la posición? Las P según su lista; S26 solo portero; el portero solo puede llevar S26 (regla de pickCards).
// EN Is the card available at the position? P cards by their list; S26 goalkeeper only; a GK can only hold S26 (pickCards rule).
function cardFits(code, pos) {
  if (pos === 'GK') return code === 'S26';
  if (code === 'S26') return false;
  const info = CARD_INFO[code], list = info && info[2];
  return !list || list.includes(pos);
}

// [descripción EN, descripción ES] por clave PES / by PES key
const SKILL_INFO = {
  Attack: ['How suited he is to attacking play: gets into good attacking positions.', 'Qué tan apto es para atacar: se coloca bien en zonas de ataque.'],
  Defence: ['How suited he is to defending: gets into good defensive positions.', 'Qué tan apto es para defender: se coloca bien en zonas defensivas.'],
  HeaderAccuracy: ['How accurately he directs headers.', 'Precisión al dirigir los remates de cabeza.'],
  DribbleAccuracy: ['How well he keeps the ball when dribbling; opponents struggle to take it.', 'Qué tan bien conserva el balón al regatear; al rival le cuesta quitárselo.'],
  ShortPassAccuracy: ['How reliably short passes reach the target.', 'Fiabilidad de los pases cortos al llegar al destino.'],
  ShortPassSpeed: ['How fast his short passes travel.', 'Velocidad a la que viajan sus pases cortos.'],
  LongPassAccuracy: ['How reliably long (high or low) passes reach the target.', 'Fiabilidad de los pases largos (por alto o a ras) al llegar al destino.'],
  LongPassSpeed: ['How fast his long passes travel.', 'Velocidad a la que viajan sus pases largos.'],
  ShotAccuracy: ['How well he aims his shots, including at the corners of the goal.', 'Puntería de sus disparos, incluidos los rincones de la portería.'],
  PlaceKicking: ['Quality of set pieces: free kicks, corners and penalties.', 'Calidad del balón parado: faltas, córners y penaltis.'],
  Swerve: ['How much curl or spin he puts on the ball.', 'Cuánto efecto o rosca le da al balón.'],
  BallControl: ['How well he receives and controls the ball: first touch.', 'Qué tan bien recibe y controla el balón: primer toque.'],
  Responsiveness: ['Reaction time: first to loose balls.', 'Tiempo de reacción: llega primero a los balones sueltos.'],
  ExplosivePower: ['Agility and burst: moves quickly and is hard to catch.', 'Agilidad y arranque: se mueve rápido y es difícil de alcanzar.'],
  DribbleSpeed: ['How fast he can move with the ball.', 'Qué tan rápido se mueve con el balón.'],
  TopSpeed: ['How quickly he reaches his maximum running speed.', 'Qué tan rápido alcanza su velocidad máxima de carrera.'],
  BodyBalance: ['Holds off physical pressure and keeps his balance in challenges.', 'Aguanta la presión física y mantiene el equilibrio en los choques.'],
  Stamina: ['Endurance: how long he keeps his level during the match.', 'Resistencia: cuánto tiempo mantiene su nivel durante el partido.'],
  KickingPower: ['How much power he puts into shots.', 'Potencia que imprime a sus disparos.'],
  Jump: ['Maximum height he reaches when jumping.', 'Altura máxima que alcanza al saltar.'],
  Tenacity: ['Mental strength: copes with fatigue and recovers from it.', 'Fortaleza mental: afronta el cansancio y se recupera de él.'],
  Teamwork: ['How well he works with teammates, getting into positions to receive passes.', 'Qué tan bien juega con sus compañeros, ofreciéndose para recibir pases.'],
  GoalKeepingSkill: ['Overall goalkeeping ability.', 'Habilidad general como portero.'],
};
// Valores pequeños (post-edición) / small values (post-edit)
const EXTRA_INFO = {
  aa: ['Attack awareness (1–3): willingness to join the attack.', 'Actitud ofensiva (1–3): disposición a sumarse al ataque.'],
  da: ['Defence awareness (1–3): willingness to drop back and defend.', 'Actitud defensiva (1–3): disposición a replegarse y defender.'],
  wfa: ['Weak-foot accuracy (1–8): accuracy with the weaker foot.', 'Precisión con el pie malo (1–8).'],
  wff: ['Weak-foot frequency (1–8): how often he uses the weaker foot.', 'Frecuencia de uso del pie malo (1–8).'],
  form: ['Form / consistency (1–8): steadiness of his performances.', 'Regularidad (1–8): constancia de sus actuaciones.'],
  inj: ['Injury tolerance (A/B/C): A is the most resistant.', 'Resistencia a las lesiones (A/B/C): A es la más resistente.'],
};
// Las 4 letras: cómo las calcula este script (media de habilidades -> E<65.5 · D<73.5 · C<81.5 · B<89.5 · A).
// The 4 letters: how this script computes them (mean of abilities -> E<65.5 · D<73.5 · C<81.5 · B<89.5 · A).
const GRADE_INFO = {
  technique: ['Mean of Header, Dribble, Short/Long Pass (acc. and speed), Shot, Place Kicking, Swerve and Ball Control.', 'Media de Cabeza, Regate, Pase corto/largo (prec. y vel.), Tiro, Balón parado, Efecto y Control.'],
  speed: ['Mean of Response, Explosive Power, Dribble Speed and Top Speed.', 'Media de Reacción, Fuerza explosiva, Vel. de regate y Vel. punta.'],
  physical: ['Mean of Body Balance, Stamina, Jump and Kicking Power (uncalibrated proposal).', 'Media de Equilibrio, Resistencia, Salto y Potencia de tiro (propuesta sin calibrar).'],
  mentality: ['Mean of Tenacity and Teamwork.', 'Media de Fortaleza mental y Juego en equipo.'],
};
