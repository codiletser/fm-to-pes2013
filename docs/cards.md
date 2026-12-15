# Cards · Tarjetas

All of this is **our contribution** except the editor styles P01–P05. · Todo es **aporte propio** salvo los estilos del editor P01–P05.

## Sources (priority order) · Fuentes (por prioridad)
1. **Editor styles** `P01–P05` (`stylesP1to5`, from the editor's logic). P03 excludes P04/P05 (only 6 % of elite attackers have two or more).
2. **FM tendencies → card** (`MOVE_RULES`, own proposal), filtered by `CARD_REC` (recommended positions per P card from the editor's tooltips). Needs a signed-in FMInside.
3. **Ability rules** (`STAT_RULES`, own): trained on 2,345 PES Master players; only rules with ≥ 80 % precision (S05 Speed Merchant ≈ 31 %, kept for coverage). Includes `P01` Classic No.10 (ShortPassAccuracy ≥ 94 and Defence ≤ 55, 100 %, n = 13).
4. Goalkeepers: only `S26 GK Long Throw` (261 GKs in the CSV: none with any other card).

## Caps · Topes
Real 90th percentile of PES Master (2,345 players):
| OVA | <70 | 70–79 | 80–84 | 85–89 | 90+ |
|---|---|---|---|---|---|
| total cards | 1 | 3 | 5 | 6 | 10 |

Group cap: DEF 3 · MID 5 · WIDE 7 · CF 8 · SS 10. Max P cards: 2 (3 with OVA ≥ 90). t=0 (styles, ability rules) win over t=1 (FM tendencies), which are ordered by their real frequency in that position (`CARD_PREV`).

## In the panel · En el panel
**P gold, S green**, code + name (`P03 Mago del balón`, `S14 Hab. toque preciso`). Tooltip = origin (editor style · FM tendency · ability rule). Dimmed = dropped by cap. ES names: only the two seen in screenshot 6/9 are verified; the rest show the editor's English name until verified.

## Glossary & availability · Glosario y disponibilidad
`src/model/glossary.js` holds, for every card and ability, a short description (ES + EN, own words from fan wikis — see CREDITS) shown on hover, and the positions where each P card is available (union of sources; the 10 cards already in `CARD_REC` keep the editor's own list). In the panel, cards available at the registered position are listed first; the others are dimmed but can still be chosen. Goalkeepers: only S26; S26 is not available outside GK. Spanish **card** names remain unverified except P03/S14; descriptions are translated by us. · Las tarjetas disponibles en la posición registrada van primero; las demás atenuadas pero elegibles. Los nombres en español de las tarjetas siguen sin verificar salvo P03/S14.

Official data from the user's in-game screenshots: Spanish names and descriptions for P01–P18, S01, S02, and the position stars for P01–P18 (these replace the earlier wiki-based positions). The whole catalogue (P01–P18, S01–S26) is now verified from screenshots. · Datos oficiales de las capturas del juego: nombres y descripciones en español de P01–P18, S01–S26 y posiciones de P01–P18. Catálogo completo verificado.

Note: the engine can suggest P14 for a DMF, but the game does not allow P14 at DMF; the panel flags it as 'not available' and keeps the result unchanged (golden rule). · El motor puede sugerir P14 a un MCD, pero el juego no lo permite; el panel lo marca sin cambiar el resultado.

## Editor limits · Límites del editor
- **Max 11 cards** in total (11 slots in the editor); the panel blocks adding a 12th and shows `n/11`. · **Máximo 11 tarjetas** (11 casillas); el panel bloquea la 12ª.
- The script's own caps (by OVA / position, max 2–3 P) remain a *soft* warning only. · Los topes propios del script (por OVA/posición, P 2–3) solo avisan.
- Shirt name ≤ 15 chars; abilities 1–99; awareness 1–3; weak foot / form 1–8. Age/height/weight input ranges are not verified against the editor. · Rangos de edad/altura/peso no verificados.
