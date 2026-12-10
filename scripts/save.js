// Ich speichere den Rätselstand im Browser und biete einen Spielstand-Code zum Mitnehmen an.
// Es gibt keine Konten und keinen Server: Alles bleibt im Browser, bis jemand den Code selbst kopiert.
(() => {
  const hasGame = typeof gameApp !== 'undefined';
  const autosaveInterval = 15_000;

  // Sudoku speichert schon bei jeder Eingabe. Mudoku und Wodoku sichere ich hier unter brainly:<saveKey>.
  const saveKey = hasGame ? gameApp.saveKey : null;
  const localSaveKey = hasGame && saveKey !== 'sudokuSave' ? `brainly:${saveKey}` : null;
  if (localSaveKey) {
    const saveLocally = () => {
      try {
        localStorage.setItem(localSaveKey, gameApp.captureSave());
      } catch {
        // Ich behalte den Spielstand im aktuellen Tab, wenn der Browser den Speicher blockiert.
      }
    };
    try {
      const snapshot = localStorage.getItem(localSaveKey);
      if (snapshot !== null) gameApp.restoreSave(snapshot);
    } catch {
      // Ich starte mit der normalen Voreinstellung, wenn ich den lokalen Spielstand nicht öffnen kann.
    }
    setInterval(saveLocally, autosaveInterval);
    window.addEventListener('pagehide', saveLocally);
  }

  // ---------- Spielstand-Code ----------

  // Auf ashwite.github.io teilen sich alle meine Projekte denselben Browserspeicher.
  // Diese Funktion entscheidet, welche Einträge zu brainly gehören und in den Code dürfen.
  // Feste Namen stehen in einer Liste, Gruppen erkenne ich am Anfang des Schlüssels.
  // Die Einstellungen sudoku-theme und sudoku-language nehme ich mit, damit brainly auf dem neuen Gerät gleich aussieht.
  const brainlyKeys = ['denkpause-sudoku-v1', 'sudoku-theme', 'sudoku-language'];
  const brainlyPrefixes = ['brainly:', 'puzzle-xp:', 'minigame-xp:'];
  function isBrainlyKey(key) {
    return brainlyKeys.includes(key) || brainlyPrefixes.some(prefix => key.startsWith(prefix));
  }

  // Der Code beginnt mit einer Kennung, damit ich fremde oder kaputte Codes sofort erkenne.
  const codePrefix = 'brainly1:';
  const status = document.querySelector('#footer-account-status');
  const message = (de, en) => document.documentElement.lang === 'en' ? en : de;
  const showStatus = text => { status.textContent = text; };

  // Ich sammle alle brainly-Einträge als JSON und mache daraus einen Text, der sich kopieren lässt.
  // encodeURIComponent sorgt dafür, dass btoa auch mit Umlauten zurechtkommt.
  function createCode() {
    const entries = {};
    for (let index = 0; index < localStorage.length; index++) {
      const key = localStorage.key(index);
      if (key && isBrainlyKey(key)) entries[key] = localStorage.getItem(key);
    }
    return codePrefix + btoa(encodeURIComponent(JSON.stringify(entries)));
  }

  // Ich lese einen Code, prüfe jeden Eintrag und schreibe nur gültige brainly-Einträge zurück.
  function applyCode(code) {
    const text = code.trim();
    if (!text.startsWith(codePrefix)) throw new Error('Unknown code');
    const entries = JSON.parse(decodeURIComponent(atob(text.slice(codePrefix.length))));
    if (!entries || typeof entries !== 'object' || Array.isArray(entries)) throw new Error('Invalid code');
    const valid = Object.entries(entries).filter(([key, value]) => isBrainlyKey(key) && typeof value === 'string');
    if (!valid.length) throw new Error('Empty code');
    valid.forEach(([key, value]) => localStorage.setItem(key, value));
  }

  const exportButton = document.querySelector('#save-export');
  const importButton = document.querySelector('#save-import');
  if (!exportButton || !importButton) return;

  exportButton.onclick = async () => {
    try {
      // Vor dem Export sichere ich den offenen Rätselstand, damit er im Code steckt.
      if (localSaveKey) localStorage.setItem(localSaveKey, gameApp.captureSave());
      const code = createCode();
      try {
        await navigator.clipboard.writeText(code);
        showStatus(message('Spielstand-Code kopiert. Auf dem anderen Gerät unter „Spielstand laden“ einfügen.',
          'Save code copied. Paste it under “Load progress” on your other device.'));
      } catch {
        window.prompt(message('Diesen Code kopieren:', 'Copy this code:'), code);
      }
    } catch {
      showStatus(message('Spielstand konnte nicht exportiert werden.', 'Could not export progress.'));
    }
  };

  importButton.onclick = () => {
    const code = window.prompt(message('Spielstand-Code einfügen:', 'Paste your save code:'));
    if (!code) return;
    try {
      applyCode(code);
      location.reload();
    } catch {
      showStatus(message('Dieser Code ist ungültig.', 'This code is not valid.'));
    }
  };
})();
