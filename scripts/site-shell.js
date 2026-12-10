// Ich baue die gemeinsame Kopf- und Fußzeile einmal für alle Seiten. So kann ich Links und Bedienelemente an einer Stelle ändern.
(() => {
  // Ich verwende dieselbe Kopf- und Fußzeile auf allen Seiten.
  // Ich leite die Projektadresse aus der Adresse dieses Skripts ab. So funktionieren die Links auch in einem Unterordner.
  const base = new URL('../', document.currentScript.src).href
  // Ich verwende dieselbe Spielreihenfolge oben und in der Fußnavigation.
  const games = { drift: 'Drift', sudoku: 'Sudoku', mudoku: 'Mudoku', wodoku: 'Wodoku' }
  // Ich lese aus dem Seitenkörper, ob ein Spiel geöffnet ist.
  const game = document.body.dataset.game
  // Ich zeige alle Spiele nebeneinander als Links. Das Spiel, auf dem ich gerade bin, bekommt aria-current und wird hervorgehoben.
  const currentSlug = location.pathname.split('/').pop().replace(/\.html$/, '')
  const gameLinks = Object.entries(games).map(([slug, name]) =>
    `<a class="pager-link" href="${base}pages/${slug}.html"${slug === currentSlug ? ' aria-current="page"' : ''}>${name}</a>`
  ).join('\n      ')
  document.body.insertAdjacentHTML('afterbegin', `
  <!-- Ich zeige ganz oben am Bildschirmrand eine feine Linie, die sich bis zum nächsten Level füllt. -->
  <!-- Sie steht vor der Kopfzeile, weil deren Einblend-Animation fest positionierte Elemente sonst mitverschiebt. -->
  <progress id="level-progress" class="level-progress" max="1000" value="0" aria-labelledby="level-title"></progress>
  <header>
      <div class="header-top">
    <!-- Die Spiele-Navigation ist eine Glas-Pille, die unten rechts am Bildschirmrand schwebt. -->
    <nav class="header-pager" data-label="games" aria-label="Spiele">
      ${gameLinks}
    </nav>
    <div class="header-controls">
      <button id="theme" type="button" class="theme-toggle" aria-label="Dunkelmodus einschalten" aria-pressed="false">
        <!-- Der Schalter ist nur ein Punkt in Schriftfarbe: schwarz im hellen, weiß im dunklen Modus. -->
        <span class="theme-dot" aria-hidden="true"></span>
      </button>
    </div>
        </div>
    <!-- Ich zeige unter der Kopfzeile nur eine kleine, ruhige Zeile mit Level, XP und Rang. -->
    <div id="level" class="level-line" tabindex="-1">
      <!-- Ich lasse den vollständigen Stand für Screenreader stehen. Die sichtbare Zeile darunter ist nur Gestaltung. -->
      <h2 id="level-title" class="sr-only" data-level-status>Level 1 · 0 XP</h2>
      <p aria-hidden="true">
        Level <span data-level-number>1</span>
        <span class="level-dot">·</span> <span data-level-total>0 XP</span>
        <span class="level-dot">·</span> <span data-level-rank data-rank="bronze">Bronze</span>
      </p>
    </div>
  </header>`)

  // Ich baue die kleinen Info-Links genauso wie die Spiele-Links. Die Seite, auf der ich gerade bin, bekommt aria-current.
  const infoPages = { hilfe: ['help', 'Hilfe'], impressum: ['imprint', 'Impressum'], datenschutz: ['privacy', 'Datenschutz'] }
  const infoLinks = Object.entries(infoPages).map(([slug, [key, name]]) =>
    `<a href="${base}pages/${slug}.html" data-text="${key}"${slug === currentSlug ? ' aria-current="page"' : ''}>${name}</a>`
  ).join('\n      ')

  document.body.insertAdjacentHTML('beforeend', `
  <div class="footer-area">
    <footer class="site-footer">
      <nav class="footer-links" aria-label="Fußnavigation" data-label="footerNavigation">
        <div class="footer-meta">
          <button id="save-export" type="button" data-text="saveExport">Spielstand kopieren</button>
          <button id="save-import" type="button" data-text="saveImport">Spielstand laden</button>
          <div class="languages footer-languages" role="group" data-label="language">
            <button type="button" data-language="en" lang="en" aria-label="English">en</button>
            <span aria-hidden="true">/</span>
            <button type="button" data-language="de" lang="de" aria-label="Deutsch">de</button>
          </div>
        </div>
      </nav>
      <span id="footer-account-status" role="status"></span>
    </footer>
    <!-- Hilfe, Impressum und Datenschutz stehen klein in der Ecke unten rechts, direkt unter der Spiele-Pille. -->
    <nav class="corner-links" aria-label="Infos" data-label="footerNavigation">
      ${infoLinks}
    </nav>
  </div>`)
})()
