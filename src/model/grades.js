// SPDX-License-Identifier: Apache-2.0
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: Niveles E–A (rvOf) y letras Técnica/Velocidad/Estado físico/Entereza.
// EN: E–A levels (rvOf) and Technique/Speed/Physical/Mentality letters.

const RV = {E:0,D:1,C:2,B:3,A:4};   // supuesto: el enum del editor no está en el código decompilado
const rvOf = v => v<65.5?RV.E : v<73.5?RV.D : v<81.5?RV.C : v<89.5?RV.B : RV.A;

// ES Las 4 letras de la ficha de PES (Técnica, Velocidad, Estado físico, Entereza), sobre las habilidades PES `o`.
// EN The 4 letter grades of the PES info page (Technique, Speed, Physical, Mentality), over the PES abilities `o`.
// Técnica/Velocidad/Entereza reutilizan exactamente las medias de `awareness` (rT, rS, rR).
// Technique/Speed/Mentality reuse exactly the means used in `awareness` (rT, rS, rR).
// Estado físico: PROPUESTA por calibrar (BodyBalance, Stamina, Jump, KickingPower). / Physical: UNCALIBRATED proposal.
const GRADE_KEYS = ['technique', 'speed', 'physical', 'mentality'];
const GRADE_LETTERS = ['E', 'D', 'C', 'B', 'A'];   // índice = RV / index = RV
function gradeMeans(o){
  return {
    technique: (o.HeaderAccuracy+o.DribbleAccuracy+o.ShortPassAccuracy+o.ShortPassSpeed+o.LongPassAccuracy+o.LongPassSpeed+o.ShotAccuracy+o.PlaceKicking+o.Swerve+o.BallControl)/10,
    speed: (o.Responsiveness+o.ExplosivePower+o.DribbleSpeed+o.TopSpeed)/4,
    physical: (o.BodyBalance+o.Stamina+o.Jump+o.KickingPower)/4,
    mentality: (o.Tenacity+o.Teamwork)/2
  };
}
// Devuelve {technique:{v,level,letter},...} / Returns {technique:{v,level,letter},...}
function computeGrades(o){
  const m = gradeMeans(o), out = {};
  for (const k of GRADE_KEYS) { const level = rvOf(m[k]); out[k] = { v: m[k], level, letter: GRADE_LETTERS[level] }; }
  return out;
}
