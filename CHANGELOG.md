# Changelog

Format: [Keep a Changelog](https://keepachangelog.com/) · Versioning: [SemVer](https://semver.org/).

## [Unreleased]

## [0.1.0] — 2026-12-15 (draft · borrador)

### Added · Añadido
- New userscript for FMInside player pages: reads the open page, converts FM → PES 2013 and outputs the **PSD** to paste into the PES 2013 Editor. · Userscript nuevo para fichas de FMInside: lee la página abierta, convierte FM → PES 2013 y entrega el **PSD** para pegar en el editor.
- PES-style panel (Shadow DOM) with 7 tabs: Information, Skills I/II, Position, Features (cards), Progress sheet, Pitch. · Panel estilo PES con 7 pestañas.
- Letter grades Technique / Speed / Physical / Mentality (`grades.js`). **Physical is an uncalibrated proposal.** · Letras de grado; **Estado físico es una propuesta sin calibrar**.
- Editable registered/secondary positions and OVA bias; editable PSD; Copy PSD button. · Posiciones y sesgo editables; PSD editable; botón Copiar PSD.
- Suggested cards highlighted (P gold, S green) with origin tooltip; cap-dropped cards shown dimmed. · Tarjetas sugeridas resaltadas con origen; descartadas por tope atenuadas.
- Regression tests: PSD **byte-identical** to `club-pes2013.user.js` v0.1.0 on 24 players × 2 modes. · Tests de regresión: PSD idéntico al script anterior.

### Not included · No incluido
- Club mode, Transfermarkt, `players.csv`, skin tone (code kept in `src/csv/`, not bundled). · Modo club, CSV: código en `src/csv/`, sin empaquetar.
