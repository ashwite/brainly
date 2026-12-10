# brainly

Drei Minispiele für zwischendurch. Löse ein Sudoku, kläre einen Kriminalfall oder finde einen Weg von einem Wort zum nächsten. In allen drei Spielen sammelst du XP für dasselbe Level.

## So geht’s los

Öffne die Seite im Browser. Du landest zuerst bei [Sudoku](pages/sudoku.html), der Startseite. Mit **<** und **>** oben in der Kopfzeile blätterst du durch die Spiele: [Drift](pages/drift.html), Sudoku, [Mudoku](pages/mudoku.html) und [Wodoku](pages/wodoku.html). Die Schwierigkeit steigt in jedem Spiel separat. Nach fünf verschiedenen gelösten Rätseln startet die mittlere Stufe, nach zehn die höchste. Bereits begonnene Rätsel kannst du zu Ende spielen.

Zum lokalen Start brauchst du Node.js mit npm und Python 3. Führe im Projektordner diesen Befehl aus.

```sh
npm run dev
```

Lass das Terminal geöffnet und ruf [brainly im Browser](http://localhost:4173/) auf.

## Sudoku

Fülle die freien Felder mit den Zahlen 1 bis 9. Jede Zahl darf in jeder Zeile, jeder Spalte und jedem 3×3-Block nur einmal vorkommen.

Wähle ein freies Feld und tippe auf eine Zahl unter dem Raster oder drücke sie auf der Tastatur. Mit der Rücktaste, der Entf-Taste oder einem zweiten Tipp auf das Feld löschst du deine Eingabe. Die Glühbirne zeigt dir eine falsche Eingabe oder mögliche Zahlen für ein freies Feld. Nach einem gelösten Sudoku beginnt ein neues Rätsel auf deiner aktuellen Stufe.

## Mudoku

Lies die Fallakte und klicke auf die Raumquadrate **A**, **B**, **C** und **D**, um jeweils eine Person auszuwählen. Der gewählte Name erscheint im Quadrat. Die Hinweise beziehen sich auf die Reihenfolge **A → B → C → D**. „Direkt links“ bedeutet direkt davor. Wähle dann die Person aus, die am Tatort war. Bei manchen Fällen musst du zusätzlich die falsche Aussage angeben.

Falsche Zuordnungen werden wellig unterstrichen. Mit dem Haken **✓** prüfst du deine Eingaben. Der Reset-Pfeil **↺** leert die Auswahl. Sobald alle Antworten stimmen, erscheint die Auflösung. Nach fünf Sekunden öffnet sich der nächste ungelöste Fall deiner aktuellen Stufe, sofern einer verfügbar ist.

## Wodoku

Erreiche das Zielwort, indem du pro Zug genau einen Buchstaben austauschst. Jeder Zug muss ein gültiges Wort aus der Wortliste ergeben. Du kannst keine Buchstaben hinzufügen, entfernen oder umstellen und darfst ein Wort nur einmal pro Runde verwenden.

Mit **✓** oder Enter prüfst du das eingegebene Wort. Mit **↺** daneben startest du das aktuelle Rätsel neu. Drei Sekunden nach der Lösung öffnet sich das nächste ungelöste Rätsel deiner aktuellen Stufe, sofern eines verfügbar ist.

## Level

Auf jeder Seite steht unter der Kopfzeile eine kleine Zeile mit deinem Level, deinen Gesamt-XP und deinem Rang, zum Beispiel **LEVEL 7 · 6.400 XP · GOLD**. Eine feine Linie ganz oben am Bildschirmrand zeigt, wie weit du bis zum nächsten Level bist.

| Abschluss | Belohnung |
| --- | --- |
| Richtig gelöst mit Hilfestellung, etwa mit der Glühbirne in Sudoku | 50 XP |
| Richtig gelöst ohne Hilfestellung | 100 XP |

Jedes Rätsel bringt einmal XP. Du startest auf Level 1 und steigst alle **1.000 XP** ein Level auf.

Nach einem gelösten Rätsel erscheint kurz in der Bildschirmmitte **„Super!“**. Wenn du angemeldet bist, steht dort dein Benutzername, zum Beispiel **„Super Anni!“**.

## Automatische Spielstände

Dein Level-Fortschritt bleibt direkt im Browser gespeichert. Sudoku speichert Eingaben sofort. Mudoku und Wodoku sichern ihren Rätselstand alle 15 Sekunden und beim Verlassen der Seite.

Im Footer findest du **Spielstand kopieren** und **Spielstand laden**. brainly speichert deinen Fortschritt nur in deinem Browser. Mit „Spielstand kopieren“ landet er als Code in der Zwischenablage, mit „Spielstand laden“ fügst du ihn auf einem anderen Gerät wieder ein. Es gibt keine Konten und keinen Server.

## Sprache, Darstellung und Hilfe

Im Footer kannst du zwischen Deutsch und Englisch wechseln. Oben rechts schaltest du zwischen Hell- und Dunkelmodus um. Diese Einstellungen gelten für alle Seiten.

Die Anleitungen zu allen Spielen findest du auf der Seite [Hilfe](pages/hilfe.html) im Footer. [Datenschutz](pages/datenschutz.html) ist ebenfalls im Footer verlinkt.

## Quellcode lesen

Ich beginne in `scripts/site-shell.js`, dort entstehen Kopfzeile, Level-Zeile und Footer für alle Seiten. Die einzelnen Seiten liegen in `pages/`. HTML legt fest, welche Überschriften, Bilder und Felder auf der Seite vorkommen. Ein Element mit einer `id` hat eine eindeutige Kennung. Darüber können CSS und JavaScript es wiederfinden.

- In `styles/style.css` ändere ich Farben, Schriftgrößen und Abstände. Ein Abschnitt mit `@media` enthält Regeln für bestimmte Bildschirmbreiten oder Browsereinstellungen.
- In `scripts/site-shell.js` finde ich die gemeinsame Kopf- und Fußzeile. `navigation.js` wechselt zwischen Sprachen und Farben. `text.js` enthält die Texte in beiden Sprachen.
- In `scripts/app.js` finde ich die Regeln für Sudoku und Mudoku. Die Falltexte stehen in `cases.js`. Die Wortpaare und Spielregeln für Wodoku stehen in `wodoku.js`.
- In `scripts/levels.js` zähle ich gelöste Rätsel und XP. `save.js` speichert Mudoku und Wodoku und erzeugt den Spielstand-Code. `characters.js` zeigt den kurzen Glückwunsch. Die Anleitungen stehen in `pages/hilfe.html`.
- In `package.json` lege ich fest, welcher Befehl hinter `npm run dev` steckt. Die Datei nutzt JSON, ein Textformat für Daten, das keine Kommentare erlaubt.

JavaScript reagiert auf Ereignisse wie einen Klick. `localStorage` ist der Speicher des Browsers für Daten, die beim nächsten Öffnen wieder verfügbar sein sollen. Mit „Spielstand kopieren“ und „Spielstand laden“ nimmst du deinen Fortschritt als Code auf ein anderes Gerät mit.
