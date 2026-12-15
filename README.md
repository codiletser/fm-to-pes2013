<p align="center"><img src="assets/icon-128.png" alt="FM→PES 2013" width="96"></p>

# FM → PES 2013 PSD (FMInside)

![license MIT](https://img.shields.io/badge/license-MIT%20(own%20code)-blue) ![version](https://img.shields.io/badge/version-0.1.0-green) ![CI](https://github.com/codiletser/fm-to-pes2013/actions/workflows/ci.yml/badge.svg)

**[English](#english) · [Español](#español)**

---

## English

A userscript that, on a **FMInside** player page, converts the Football Manager attributes into **PES 2013** abilities, shows them in a panel that mimics PES 2013's look, and gives you the **PSD** text to **copy and paste into the PES 2013 Editor**.

> Fan project. Not affiliated with Konami, Sports Interactive or FMInside. It only reads **the page you have open** — it makes no requests of its own.

### Install
1. Install [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/).
2. Open the raw script and confirm the install: **[`dist/fm-to-pes2013.user.js`](https://raw.githubusercontent.com/codiletser/fm-to-pes2013/main/dist/fm-to-pes2013.user.js)** (also attached to each [Release](https://github.com/codiletser/fm-to-pes2013/releases)).

### Manual
1. **Requirements:** a userscript extension and a FMInside account **signed in** (hidden attributes, preferred moves and injury proneness are only shown to signed-in users).
2. **Open a player page** on `fminside.net/players/…`. A dark panel appears bottom-right.
3. **Read the panel** (one compact view): top = overall rating (★ = adjusted to CA), the four letters **Technique / Speed / Physical / Mentality** (E→A), age/height/weight/foot. Below, the 14 position tags: **click** = registered, **Shift+click** = secondary (click the registered one again to go back to automatic). Views: **Skills** (bars: white, **75–79 yellow-green**, **80+ amber**), **Pitch**, **Progress**. Suggested cards: **P gold / S green** (hover = origin; struck-through = dropped by the OVA/position cap).
4. **Adjust:** **drag a skill bar** to change it (±15, ● marks it, double-click resets, *Reset adjustments* clears all). **Auto** fits the rating to `caToPes(CA)` (+ **OVA bias**); untick it for a manual **Factor**. **Mode**: `split` (physicals untouched) / `scale` / `uniform`.
5. **Copy PSD**: the text box is editable; the button copies it (CRLF line breaks).
6. **Paste into PES 2013 Editor** (player editing → paste the PSD text).
7. **Troubleshooting:** *no hidden attributes* → sign in to FMInside; *shirt name* → capped at 15 chars by the editor; *nationality not recognised* → becomes `Free Nationality`; *cards dropped by cap* → see tab 5.

### How it is calculated
Wild's editor engine (**unchanged results**) + our level adjustment, automatic position, cards and caps. See [`docs/formulas.md`](docs/formulas.md) and [`docs/cards.md`](docs/cards.md).

### Limitations · Roadmap
- Physical-state letter is an **uncalibrated proposal**; letter colours are a proposal.
- Only Spanish names verified from screenshots are used for positions; card names fall back to the editor's English except `P03`/`S14`.
- PES pages 2/9, 8/9, 9/9 are not reproduced.
- Roadmap: club mode and public CSV export (`src/csv/`, not bundled yet).

### Development
```
npm test          # 73 tests, PSD byte-identical to club-pes2013 v0.1.0
npm run build     # -> dist/fm-to-pes2013.user.js
node scripts/serve.js   # mock FMInside pages at http://localhost:5173
```

### Links
[Issues](https://github.com/codiletser/fm-to-pes2013/issues) · [Releases](https://github.com/codiletser/fm-to-pes2013/releases) · [CHANGELOG](CHANGELOG.md) · [CREDITS](CREDITS.md) · [NOTICE](NOTICE.md) · [PES 2013 Editor by W!Ld@](https://pespatchs.com/2013/01/pes-2013-editor-2-0.html) · [PES Master](https://www.pesmaster.com/) · [SoFIFA](https://sofifa.com/) · [FMInside](https://fminside.net/)

### Credits & license
Engine formulas: *PES 2013 Editor v2.0* by **W!Ld@** (used with credit, **not** MIT). Own code: **MIT © 2026 codiletser**. See [CREDITS](CREDITS.md), [NOTICE](NOTICE.md), [LICENSE](LICENSE).

---

## Español

Userscript que, en la ficha de un jugador de **FMInside**, convierte los atributos de Football Manager a habilidades de **PES 2013**, las muestra en un panel que imita el estilo de PES 2013 y te da el texto **PSD** para **copiar y pegar en el PES 2013 Editor**.

> Proyecto de fans. Sin afiliación con Konami, Sports Interactive ni FMInside. Solo lee **la página que tienes abierta**; no hace peticiones propias.

### Instalar
1. Instala [Tampermonkey](https://www.tampermonkey.net/) o [Violentmonkey](https://violentmonkey.github.io/).
2. Abre el script y confirma la instalación: **[`dist/fm-to-pes2013.user.js`](https://raw.githubusercontent.com/codiletser/fm-to-pes2013/main/dist/fm-to-pes2013.user.js)** (también en cada [Release](https://github.com/codiletser/fm-to-pes2013/releases)).

### Manual
1. **Requisitos:** extensión de userscripts y cuenta de FMInside **con sesión iniciada** (los atributos ocultos, las tendencias y la propensión a lesiones solo se ven con sesión).
2. **Abre la ficha** en `fminside.net/players/…`: aparece un panel oscuro abajo a la derecha.
3. **Lee el panel** (una sola vista compacta): arriba la valoración (★ = ajustada al CA), las cuatro letras **Técnica / Velocidad / Estado físico / Entereza** (E→A) y edad/altura/peso/pie. Debajo, las 14 chapas de posición: **clic** = registrada, **Mayús+clic** = secundaria (clic en la registrada vuelve a automática). Vistas: **Habilidades** (barras: blanco, **75–79 amarillo-verdoso**, **80+ ámbar**), **Cancha**, **Progreso**. Tarjetas sugeridas: **P dorado / S verde** (tooltip = origen; tachadas = descartadas por el tope por OVA/posición).
4. **Ajusta:** **arrastra una barra** para cambiarla (±15, ● la marca, doble clic restablece, *Restablecer ajustes* limpia todo). **Auto** lleva la valoración a `caToPes(CA)` (+ **sesgo de OVA**); desmárcalo para un **Factor** manual. **Modo**: `split` (físicas intactas) / `scale` / `uniform`.
5. **Copiar PSD**: el cuadro es editable; el botón copia el texto (saltos CRLF).
6. **Pega en el PES 2013 Editor** (edición de jugador → pegar el PSD).
7. **Problemas:** *sin atributos ocultos* → inicia sesión en FMInside; *nombre de camiseta* → máx. 15 caracteres; *nacionalidad no reconocida* → `Free Nationality`; *tarjetas descartadas* → pestaña 5.

### Cómo se calcula
Motor del editor de Wild (**resultados sin tocar**) + nuestro ajuste de nivel, posición automática, tarjetas y topes. Ver [`docs/formulas.md`](docs/formulas.md) y [`docs/cards.md`](docs/cards.md).

### Limitaciones · Roadmap
- La letra de **Estado físico** es una **propuesta sin calibrar**; los colores de las letras son una propuesta.
- Solo se usan nombres en español verificados en capturas; las tarjetas caen al nombre inglés del editor salvo `P03`/`S14`.
- No se reproducen las páginas 2/9, 8/9 y 9/9 de PES.
- Roadmap: modo club y exportación CSV pública (`src/csv/`, aún sin empaquetar).

### Desarrollo
```
npm test          # 73 pruebas, PSD idéntico byte a byte a club-pes2013 v0.1.0
npm run build     # -> dist/fm-to-pes2013.user.js
node scripts/serve.js   # fichas FMInside simuladas en http://localhost:5173
```

### Créditos y licencia
Fórmulas del motor: *PES 2013 Editor v2.0* de **W!Ld@** (uso con crédito, **no** MIT). Código propio: **MIT © 2026 codiletser**. Ver [CREDITS](CREDITS.md), [NOTICE](NOTICE.md), [LICENSE](LICENSE).
