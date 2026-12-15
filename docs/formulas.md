# Formulas · Fórmulas

Detail (ES) lives in the project manual *Manual de fórmulas FMInside → PES 2013 v0.2.21*. This page marks **what is original and what is ours**. · El detalle está en el manual del proyecto; aquí se marca **qué es original y qué es nuestro**.

## 1. Original formulas (credit) · Fórmulas originales (crédito)

*PES 2013 Editor v2.0* by **W!Ld@** — https://pespatchs.com/2013/01/pes-2013-editor-2-0.html. Same results as the editor; only the shape changes. · Mismo resultado que el editor; solo cambia la forma.

| File · Archivo | Contents · Contenido |
|---|---|
| `src/engine/convertFM.js` | FM attributes → 23 PES abilities per position (`PlayerPES`), 4-step structure. · Atributos FM → 23 habilidades por posición. |
| `src/engine/ova.js` | OVA by position: `round(base + Σ (ability − 50) × weight)` (Konami formula via the editor). |
| `src/engine/ratings.js` | Ratings derived from FM attributes (`PlayerFM`). |
| `src/engine/round.js` | C#-style `toInt32` (half to even), `roundTo`, `addSteps`. |

Quirks kept on purpose (golden rule: **do not "fix" them**): `defence += 2` twice inside `bodyBalance` blocks; `Anticipation`/`Bravery` listed twice in `RatingGoalkeeper`. · Rarezas conservadas a propósito.

## 2. Our contribution (codiletser) · Nuestro aporte

| Constant / rule · Constante / regla | Where · Dónde | Origin & sample · Origen y muestra |
|---|---|---|
| `caToPes`: OVA ≈ 0.8·CA + 22 (54 at CA 40 → 99 at CA 96), floor `PES_MIN_OVA = 54`, error `CA_TO_PES_ERR = ±3` | `model/level.js` | 130 FM27/SoFIFA pairs + top-36 FM27 vs PES Master |
| Adjustment methods `split` (default) / `scale` / `uniform`; physical abilities untouched in `split` | `model/level.js` | design decision · decisión de diseño |
| Automatic registered position and OVA promotion within the zone, favoured side tie-break | `model/positions.js` | own rule · regla propia |
| `POS_MIN = 15` (editor counted > 9) | `model/positions.js` | own rule |
| Literal overrides (`lin`) for ExplosivePower / Teamwork / HeaderAccuracy | `model/level.js` | agreement with a linear alternative converter (±2.5) |
| Left-footer weak foot −1; jump blend when height > 187 | `model/player.js` | PES 2013 real averages (2,084 outfield players; jump cliff) |
| Shirt name rules | `model/naming.js` | own rule; editor caps at 15 chars |
| Card rules and caps | see [`cards.md`](cards.md) | PES Master, 2,345 players |
| **Four letters** (`grades.js`): Technique, Speed, Mentality reuse `awareness` means (`rvOf`: E<65.5 · D<73.5 · C<81.5 · B<89.5 · A) | `model/grades.js` | **Physical = mean(BodyBalance, Stamina, Jump, KickingPower) is an UNCALIBRATED proposal** — to validate against PES Master / screenshot 1/9 |
| Panel UI, progress sheet, pitch | `ui/` | own CSS; colours sampled from `docs/reference/` |

## 3. Calibration data · Datos de calibración
PES Master (2,345-player sample), SoFIFA, FMInside.

## 4. Colours sampled from the screenshots · Colores muestreados
Skill ≥ 80 `#fdd511` · 75–79 `#d9f54c` · red `#ea3f3c` · position stripes GK `#fbb307` · DEF `#00b0d5` · MID `#91ce00` · FWD `#a70d0d` · card P `#e2ce69` · S `#90e361` · progress dot `#1ac4ff` · bands `#623734 #624c35 #626237 #626237 #376235`. Letter-grade colours are **our proposal** (PES draws the letters white).
