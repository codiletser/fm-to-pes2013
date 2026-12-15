// SPDX-License-Identifier: Apache-2.0
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: Punto de entrada. Solo lee LA PÁGINA que el usuario tiene abierta; no hace peticiones a FMInside.
// EN: Entry point. Only reads THE PAGE the user has open; makes no requests to FMInside.

(function main() {
  if (document.getElementById('fm2pes-host')) return;
  let tries = 0;
  // ES La ficha puede pintarse tarde: se reintenta unos segundos. / EN The page may render late: retry for a few seconds.
  const attempt = () => {
    const raw = readPage(document);
    if (raw) { document.body.appendChild(createPanel(raw)); return; }
    if (++tries < 12) setTimeout(attempt, 500);
  };
  attempt();
})();
