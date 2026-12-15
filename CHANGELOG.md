# Changelog

Format: [Keep a Changelog](https://keepachangelog.com/) · Versioning: [SemVer](https://semver.org/).

## [Unreleased]

## [0.1.0] — 2026-12-15 (draft · borrador)

### Added · Añadido
- New userscript for FMInside player pages: reads the open page, converts FM → PES 2013 and outputs the **PSD** to paste into the PES 2013 Editor. · Userscript nuevo para fichas de FMInside: lee la página abierta, convierte FM → PES 2013 y entrega el **PSD** para pegar en el editor.
- Compact PES-style panel (Shadow DOM), no header/tabs: mini stadium with the OVA of the 14 positions, 23 draggable skills, small draggable values, all 44 cards selectable, editable identity, target OVA, reset-capture button, credits. · Panel compacto estilo PES: mini estadio, habilidades arrastrables, 44 tarjetas elegibles, identidad editable, OVA objetivo, reiniciar captura, créditos.
- Hover tooltips (ES/EN) describing every card, skill, small value, letter grade and position; cards available at the registered position listed first. · Tooltips al pasar el cursor (ES/EN); tarjetas disponibles para la posición primero.
- Letter grades Technique / Speed / Physical / Mentality (`grades.js`). **Physical is an uncalibrated proposal.** · Letras de grado; **Estado físico es una propuesta sin calibrar**.
- Auto-fit on by default (CA → OVA, editable target), modes split/scale/uniform, manual factor; editable PSD; Copy PSD. · Autoajuste por defecto, modos, factor manual, PSD editable.
- Regression tests: PSD **byte-identical** to `club-pes2013.user.js` v0.1.0 on 24 players × 2 modes. · Tests de regresión: PSD idéntico al script anterior.

### Not included · No incluido
- Club mode, Transfermarkt, `players.csv`, skin tone (code kept in `src/csv/`, not bundled). · Modo club, CSV: código en `src/csv/`, sin empaquetar.
