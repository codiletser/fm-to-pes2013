// SPDX-License-Identifier: Apache-2.0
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
  S03: ['Increases the reach of throw-ins.', 'Aumenta el alcance de los saques de banda.', null],
  S04: ['Improves the player\'s performance when he comes on as a substitute.', 'Mejora el rendimiento del jugador cuando entra como suplente.', null],
  S05: ['Allows special turns while running with the ball.', 'Permite hacer giros especiales durante el avance en carrera.', null],
  S06: ['Can hit poisonous dipping lobs from distance: a nightmare for goalkeepers.', 'Jugador capaz de hacer vaselinas envenenadas desde lejos. Una pesadilla para los porteros.', null],
  S07: ['Improves technique and accuracy on the Matthews move and the upper-body feint.', 'Mejora la técnica y la precisión al hacer el movimiento de Matthews y el amago con el torso.', null],
  S08: ['Improves technique and accuracy on the 180° turn.', 'Mejora la técnica y la precisión al hacer el giro de 180º.', null],
  S09: ['Improves technique and accuracy on the roulette and the one-footed roulette.', 'Mejora la técnica y la precisión al hacer la ruleta y la ruleta con un solo pie.', null],
  S10: ['Improves technique and accuracy on the flip-flap and the reverse flip-flap.', 'Mejora la técnica y la precisión al hacer la elástica y la elástica inversa.', null],
  S11: ['Improves technique and accuracy when lifting the ball, or lifting it with the heel.', 'Mejora la técnica y la precisión al alzar el balón o alzar el balón con el talón.', null],
  S12: ['Improves technique and accuracy on feints such as the step-over and reverse step-over.', 'Mejora la técnica y la precisión al hacer amagos, como la bicicleta o la bicicleta inversa.', null],
  S13: ['Improves technique and accuracy on the L dribble, stop-and-go, V feint, backheel feint and sole touches.', 'Mejora la técnica y la precisión al hacer el regate en L, la parada y avance, el amago en V y la finta de tacón, y al tocar el balón con la suela.', null],
  S14: ['Improves technique and accuracy on the sideways cut and the sideways step-over.', 'Mejora la técnica y la precisión al hacer el recorte lateral y la bicicleta lateral.', null],
  S15: ['Improves the accuracy of instep (no-spin) shots.', 'Mejora la precisión de los tiros de empeine.', null],
  S16: ['The player will sometimes attempt volleys in the air.', 'El jugador intentará a veces voleas en el aire.', null],
  S17: ['Improves the accuracy of bicycle kicks.', 'Mejora la precisión de las chilenas.', null],
  S18: ['Increases accuracy on shots and lofted passes.', 'Aumenta la precisión en disparos y pases por alto.', null],
  S19: ['Applies backspin to long passes and lofted through balls.', 'Aplica retroceso en pases largos y pases en profundidad por alto.', null],
  S20: ['Improves technique and accuracy on the double touch.', 'Mejora la técnica y la precisión al hacer el doble toque.', null],
  S21: ['Improves technique and accuracy on the self-pass.', 'Mejora la técnica y la precisión al hacer el autopase.', null],
  S22: ['Improves technique and accuracy when executing a sombrero.', 'Mejora la técnica y precisión al ejecutar un sombrero.', null],
  S23: ['The player uses the inside of the foot for very technical dribbles.', 'El jugador usa el interior del pie para hacer regates muy técnicos.', null],
  S24: ['Improves the effectiveness of hard (lunging) tackles.', 'Mejora la eficacia de las entradas fuertes.', null],
  S25: ['The player will sometimes try to cut the ball out in an unusual way.', 'El jugador a veces intentará cortar el balón de una forma poco usual.', null],
  S26: ['Increases the reach of goal kicks.', 'Aumenta el alcance de los saques de portería.', ['GK']],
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
