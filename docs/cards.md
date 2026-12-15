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
