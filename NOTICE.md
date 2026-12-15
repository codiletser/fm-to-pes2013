# NOTICE · Avisos de terceros

**EN** — Fan project. Not affiliated with, endorsed by or sponsored by Konami, Sports Interactive or FMInside. It ships no Konami assets, distributes no Football Manager data, and only reads **the page the user has open** (no automated requests).
**ES** — Proyecto de fans. Sin afiliación, aval ni patrocinio de Konami, Sports Interactive ni FMInside. No incluye assets de Konami, no distribuye datos de Football Manager y **solo lee la página que el usuario tiene abierta** (sin peticiones automáticas).

## Third-party / derived parts · Partes de terceros o derivadas

| Part · Parte | Origin · Origen | Status · Estado |
|---|---|---|
| `src/engine/*` — FM→PES conversion (`PlayerPES`), OVA by position, ratings derived from FM attributes (`PlayerFM`) | *PES 2013 Editor v2.0* by **W!Ld@** — https://pespatchs.com/2013/01/pes-2013-editor-2-0.html | **Not relicensed.** Derived from the editor's logic; **not covered by this repo's Apache 2.0 license**; all rights in the original belong to its author. Used with credit. SPDX: `LicenseRef-Wild-Editor-Derived`. · **No se relicencia.** Derivado de la lógica del editor; **no cubierto por la licencia Apache 2.0**; todos los derechos del original son de su autor. Uso con crédito. |
| Nationality list (`NAT_ROWS`, from the editor's `cfg/nationality.cfg`) | Same editor · El mismo editor | Same as above · Igual que arriba |
| Calibration data · Datos de calibración | PES Master (2,345-player sample), SoFIFA, FMInside | Statistics derived for calibration only; no data is redistributed · Solo estadísticas derivadas para calibrar; no se redistribuyen datos |
| Game names (PES 2013, Football Manager) · Nombres de juegos | Konami, Sports Interactive | Trademarks of their owners · Marcas de sus dueños |

## Own code · Código propio

Apache-2.0 © 2026 codiletser (see `LICENSE`): `src/model`, `src/ui`, `src/reader`, `src/output`, `src/csv`, `src/main.js`, `scripts`, `test`, docs and icon.

## Removal · Retirada

If the original author or any other party asks for the engine to be removed, `src/engine/` is isolated so it can be withdrawn without affecting the rest. · Si el autor original u otra parte pide retirar el motor, `src/engine/` está aislado para poder retirarlo sin afectar al resto.
