<p align="center"><img src="assets/icon-128.png" alt="FM→PES 2013" width="96"></p>

# FM → PES 2013 PSD (FMInside)

![license Apache 2.0](https://img.shields.io/badge/license-Apache%202.0%20(own%20code)-blue) ![version](https://img.shields.io/badge/version-0.1.0-green) ![CI](https://github.com/codiletser/fm-to-pes2013/actions/workflows/ci.yml/badge.svg)

**[English](#english) · [Español](#español)**

<p align="center"><img src="docs/img/preview.png" alt="Panel on an FMInside player page · Panel sobre una ficha de FMInside" width="900"></p>
<p align="center"><sub>The panel on a real FMInside player page · El panel sobre una ficha real de FMInside</sub></p>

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
3. **Read the panel** (single compact view, no tabs): the **mini stadium** shows the OVA of all 14 positions — registered highlighted, secondaries lit, the rest dimmed; **click** = registered (click it again = back to automatic), **Shift+click** = secondary. Next to it: overall rating, the four letters **Technique / Speed / Physical / Mentality** (E→A) and the 23 skills (white, **75–79 yellow-green**, **80+ amber**). Hover anything for a short description (ES/EN). All cards are listed — first those **available at the registered position**, then the rest dimmed: **chosen** are filled, the ones suggested by the script carry a • (hover = origin: editor style · FM tendency · ability rule).
4. **Edit everything that goes into the PSD:** name, shirt name, nation, age, height, weight, foot; **drag any skill bar** (1–99) or small value (awareness, weak foot, form, injury); double-click = back to the proposed value; click cards to choose them (a hint shows when you exceed the suggested cap). **Auto** (on by default) fits the rating to the **target OVA** (default `caToPes(CA)`, editable); untick for a manual **Factor**; **Mode** `split` / `scale` / `uniform`. **↻ Reset capture** re-reads the page and discards every edit.
5. **Copy PSD**: the text box is editable; the button copies it (CRLF line breaks).
6. **Paste into PES 2013 Editor** (player editing → paste the PSD text).
7. **Troubleshooting:** *no hidden attributes* → sign in to FMInside; *shirt name* → capped at 15 chars by the editor; *nationality not recognised* → becomes `Free Nationality`; *cards dropped by cap* → see tab 5.

### How it is calculated
Wild's editor engine (**unchanged results**) + our level adjustment, automatic position, cards and caps. See [`docs/formulas.md`](docs/formulas.md) and [`docs/cards.md`](docs/cards.md).

### Limitations · Roadmap
- The panel's credits are shown at its bottom.
- Physical-state letter is an **uncalibrated proposal**; letter colours are a proposal.
- Only Spanish names verified from screenshots are used for positions; card names fall back to the editor's English except `P03`/`S14`.
- PES pages 2/9, 8/9, 9/9 are not reproduced.
- Roadmap: club mode and public CSV export (`src/csv/`, not bundled yet).

### Development
```
npm test          # 82 tests, PSD byte-identical to club-pes2013 v0.1.0
npm run build     # -> dist/fm-to-pes2013.user.js
node scripts/serve.js   # mock FMInside pages at http://localhost:5173
```

### Links
[Issues](https://github.com/codiletser/fm-to-pes2013/issues) · [Releases](https://github.com/codiletser/fm-to-pes2013/releases) · [CHANGELOG](CHANGELOG.md) · [CREDITS](CREDITS.md) · [NOTICE](NOTICE.md) · [PES 2013 Editor by W!Ld@](https://pespatchs.com/2013/01/pes-2013-editor-2-0.html) · [PES Master](https://www.pesmaster.com/) · [SoFIFA](https://sofifa.com/) · [FMInside](https://fminside.net/)

### Credits & license
Engine formulas: *PES 2013 Editor v2.0* by **W!Ld@** (used with credit, **not** Apache-2.0). Own code: **Apache-2.0 © 2026 codiletser**. See [CREDITS](CREDITS.md), [NOTICE](NOTICE.md), [LICENSE](LICENSE).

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
3. **Lee el panel** (una sola vista compacta, sin pestañas): el **mini estadio** muestra el OVA de las 14 posiciones — registrada resaltada, secundarias encendidas, el resto atenuado; **clic** = registrada (otro clic = vuelve a automática), **Mayús+clic** = secundaria. A su lado: valoración, las cuatro letras **Técnica / Velocidad / Estado físico / Entereza** (E→A) y las 23 habilidades (blanco, **75–79 amarillo-verdoso**, **80+ ámbar**). Pasa el cursor sobre cualquier cosa para ver su descripción (ES/EN). Se listan todas las tarjetas — primero las **disponibles en la posición registrada**, luego el resto atenuado: las **elegidas** van rellenas y las sugeridas por el script llevan • (tooltip = origen: estilo del editor · tendencia FM · regla por habilidades).
4. **Edita todo lo que entra al PSD:** nombre, camiseta, nación, edad, altura, peso, pie; **arrastra cualquier barra** (1–99) o valor pequeño (awareness, pie débil, forma, lesión); doble clic = vuelve al propuesto; clic en las tarjetas para elegirlas (avisa si pasas el tope sugerido). **Auto** (activo por defecto) lleva la valoración al **OVA objetivo** (por defecto `caToPes(CA)`, editable); desmárcalo para un **Factor** manual; **Modo** `split` / `scale` / `uniform`. **↻ Reiniciar captura** vuelve a leer la ficha y descarta todas las ediciones.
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
npm test          # 82 pruebas, PSD idéntico byte a byte a club-pes2013 v0.1.0
npm run build     # -> dist/fm-to-pes2013.user.js
node scripts/serve.js   # fichas FMInside simuladas en http://localhost:5173
```

### Créditos y licencia
Fórmulas del motor: *PES 2013 Editor v2.0* de **W!Ld@** (uso con crédito, **no** Apache-2.0). Código propio: **Apache-2.0 © 2026 codiletser**. Ver [CREDITS](CREDITS.md), [NOTICE](NOTICE.md), [LICENSE](LICENSE).
