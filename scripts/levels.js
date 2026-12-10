// Ich addiere XP aus gelösten Rätseln und aktiver Minispielzeit und bestimme die Rätselschwierigkeit.
const levelProgress = (() => {
  const prefix = 'puzzle-xp:'
  const minigamePrefix = 'minigame-xp:'
  // Ich erkenne an diesem Muster, welche gespeicherten Einträge zu Minispiel-Sitzungen gehören.
  // Puff heißt inzwischen Drift. Rune, Spark und Catch gibt es nicht mehr. Ich zähle ihre alten Einträge weiter mit, damit keine XP verloren gehen.
  const minigameKey = /^minigame-xp:(rune|spark|puff|drift|catch):[0-9]+(?:-[0-9]+){3}$/
  // Ich vergebe die Minispiel-XP in Abschnitten von drei Sekunden.
  const playInterval = 3000
  // Ich rechne fünf XP pro vollständig gespieltem Zeitabschnitt an.
  const xpPerInterval = 5
  // Ich verwende tausend XP als Abstand zwischen zwei Leveln.
  const xpPerLevel = 1000
  const xpWithHelp = 50
  const xpWithoutHelp = 100
  // Wodoku hieß früher Wordle. Ich behalte intern die Kennung wordle, damit gelöste Rätsel und XP erhalten bleiben.
  const games = ['sudoku', 'mudoku', 'wordle']
  // Ich vergebe Ränge nach dem Level. Jeder Rang gilt ab dem angegebenen Level bis zum nächsten Rang.
  const ranks = [
    { id: 'bronze', from: 1 },
    { id: 'silver', from: 3 },
    { id: 'gold', from: 6 },
    { id: 'platinum', from: 10 },
    { id: 'diamond', from: 15 },
  ]
  // Ich halte die XP dieses Tabs griffbereit, auch wenn der Browser das Speichern verhindert.
  const sessionAwards = new Map()

  // Ich erkenne Minispiel-XP an der Sitzungskennung und an vollständigen Schritten von fünf XP.
  function isMinigameAward(key, xp) {
    return minigameKey.test(key) && Number.isSafeInteger(xp) && xp > 0 && xp % xpPerInterval === 0
  }

  // Ich lese gespeicherte Rätsel- und Minispiel-XP und ergänze den Fortschritt aus diesem Tab.
  function readAwards() {
    const awards = new Map(sessionAwards)
    try {
      for (let index = 0; index < localStorage.length; index++) {
        const key = localStorage.key(index)
        if (!key?.startsWith(prefix) && !key?.startsWith(minigamePrefix)) continue
        const xp = Number(localStorage.getItem(key))
        if (key.startsWith(minigamePrefix)) {
          if (isMinigameAward(key, xp)) awards.set(key, Math.max(xp, awards.get(key) ?? 0))
          continue
        }
        // Ich rechne früher gespeicherte Abschlüsse mit der passenden XP-Stufe an.
        if (xp === 5 || xp === xpWithHelp) awards.set(key, xpWithHelp)
        if (xp === 10 || xp === xpWithoutHelp) awards.set(key, xpWithoutHelp)
      }
    } catch {
      // Ich zeige bei blockiertem Browserspeicher die XP aus dem aktuellen Tab an.
    }
    return awards
  }

  // Ich zähle die Anzahl der gelösten Rätsel derselben Kategorie. Die Kennung eines Rätsels dient als Schlüssel.
  function solvedCount(game) {
  const gamePrefix = `${prefix}${game}:`
  return [...readAwards().keys()].filter(key => key.startsWith(gamePrefix)).length
}
  // Ich steigere die Schwierigkeit nach fünf und nach zehn verschiedenen gelösten Rätseln derselben Kategorie.
function difficulty(game) {
  const solved = solvedCount(game)
  if (solved >= 10) return 'hard'
  if (solved >= 5) return 'medium'
  return 'easy'
}

  // Ich erkenne einen abgeschlossenen Fall anhand der Kombination aus Spiel- und Rätselkennung.
  function isSolved(game, puzzle) {
    return readAwards().has(`${prefix}${game}:${puzzle}`)
  }

  // Ich addiere Rätsel- und Minispiel-XP für die Level-Anzeige oben auf jeder Seite.
  function render() {
    // Ich greife auf das Element level-progress zu, damit ich es im weiteren Ablauf verwenden kann.
    const progress = document.querySelector('#level-progress')
    if (!progress) return

    let total = 0
    for (const [key, xp] of readAwards()) {
      if (key.startsWith(minigamePrefix) || games.includes(key.split(':')[1])) total += xp
    }
    // Ich teile die Gesamt-XP durch 1.000. Ganze Tausender erhöhen das Level, der Rest füllt den Fortschrittsbalken.
    const level = 1 + Math.floor(total / xpPerLevel)
    const number = new Intl.NumberFormat(document.documentElement.lang)
    const label = `Level ${number.format(level)} · ${number.format(total)} XP`
    for (const status of document.querySelectorAll('[data-level-status]')) {
      if (status.textContent !== label) status.textContent = label
    }

    // Die feine Linie oben füllt sich mit den XP seit dem letzten vollen Level.
    progress.max = xpPerLevel
    progress.value = total % xpPerLevel
    // Ich fülle die Level-Zahl und die Gesamt-XP in der kleinen Zeile.
    for (const element of document.querySelectorAll('[data-level-number]')) element.textContent = number.format(level)
    for (const element of document.querySelectorAll('[data-level-total]')) element.textContent = `${number.format(total)} XP`
    // Ich suche den höchsten Rang, dessen Startlevel erreicht ist, und schreibe ihn als Wort in die Zeile.
    const rank = ranks.findLast(rank => level >= rank.from)
    for (const element of document.querySelectorAll('[data-level-rank]')) {
      element.dataset.rank = rank.id
      element.textContent = translate(`rank_${rank.id}`)
    }
  }

  // Ich melde dem Charaktercode die Lösung. XP vergebe ich pro Rätsel nur einmal.
  function award(game, puzzle, usedHelp = false) {
    document.dispatchEvent(new Event('puzzle-solved'))
    const key = `${prefix}${game}:${puzzle}`
    if (sessionAwards.has(key)) return
    const xp = usedHelp ? xpWithHelp : xpWithoutHelp
    try {
      if (localStorage.getItem(key) !== null) return
      localStorage.setItem(key, String(xp))
    } catch {
      // Wenn der Browser den Speicher blockiert, behalte ich die XP im aktuellen Tab.
    }
    sessionAwards.set(key, xp)
    render()
  }

  // Ich sammle sichtbare Spielzeit rundenübergreifend und speichere pro geöffneter Spielseite einen XP-Eintrag.
  function trackPlayTime(game) {
    const id = crypto.getRandomValues(new Uint32Array(4)).join('-')
    const key = `${minigamePrefix}${game}:${id}`
    // Ich hebe noch nicht vergütete Millisekunden für den nächsten Spielabschnitt auf.
    let remaining = 0
    let total = 0
    // Ich speichere, seit wann der Tab sichtbar ist, damit Hintergrundzeit keine XP gibt.
    let visibleSince = document.hidden ? Infinity : performance.now()

    // Ich beginne nach einem Tabwechsel erst wieder beim Sichtbarwerden mit dem Zählen.
    document.addEventListener('visibilitychange', () => {
      visibleSince = document.hidden ? Infinity : performance.now()
    })

    return (start, end) => {
      // Ich rechne nur den sichtbaren Teil des laufenden Spielabschnitts an.
      // Ich runde die Zeitpunkte ab, damit sich bei vielen Einzelbildern keine Rundungsfehler summieren.
      remaining += Math.max(0, Math.floor(end) - Math.floor(Math.max(start, visibleSince)))
      const intervals = Math.floor(remaining / playInterval)
      if (intervals === 0) return 0

      remaining -= intervals * playInterval
      const earned = intervals * xpPerInterval
      total += earned
      sessionAwards.set(key, total)
      try {
        localStorage.setItem(key, String(total))
      } catch {
        // Ich behalte die XP im aktuellen Tab, wenn der Browser den Speicher blockiert.
      }
      render()
      // Ich gebe die gerade vergebenen XP für die Anzeige am Rundenende zurück.
      return earned
    }
  }

  // Ich speichere Rätsel- und Minispiel-XP gemeinsam als einen Text, falls ich sie später gesammelt sichern will.
  function captureSave() {
    return JSON.stringify([...readAwards()])
  }

  // Ich prüfe einen gesicherten XP-Stand vollständig, bevor ich gültige XP in den Browser übernehme.
  function restoreSave(snapshot) {
    let entries
    try {
      entries = JSON.parse(snapshot)
    } catch {
      return false
    }
    if (!Array.isArray(entries) || !entries.every(entry =>
      Array.isArray(entry) && entry.length === 2 &&
      typeof entry[0] === 'string' &&
      (isMinigameAward(entry[0], entry[1]) ||
        (/^puzzle-xp:(sudoku|mudoku|wordle):.+$/.test(entry[0]) &&
          (entry[1] === xpWithHelp || entry[1] === xpWithoutHelp)))
    )) return false

    // Ich ergänze fehlende Rätsel und übernehme je Minispiel-Sitzung den höheren XP-Stand.
    const existing = readAwards()
    for (const [key, xp] of entries) {
      const saved = existing.get(key)
      if (saved !== undefined && (!key.startsWith(minigamePrefix) || saved >= xp)) continue
      existing.set(key, xp)
      try {
        localStorage.setItem(key, String(xp))
      } catch {
        // Ohne Browserspeicher behalte ich den geladenen Fortschritt im aktuellen Tab.
      }
      sessionAwards.set(key, xp)
    }
    render()
    return true
  }

  // Den früher eingetragenen Namen brauche ich nicht mehr. Ich entferne ihn aus älteren Spielständen.
  try {
    localStorage.removeItem('level-player-name')
  } catch {
    // Ohne Browserspeicher gibt es nichts zu entfernen.
  }

  // Ich aktualisiere die sprachabhängige Darstellung beim Wechsel der Seitensprache.
  document.addEventListener('game-language-change', render)
  // Ich lade die aktuelle Anzeige, wenn diese Seite wieder sichtbar wird.
  window.addEventListener('pageshow', render)
  // Ich aktualisiere die Darstellung, wenn ein anderer Tab den Browserspeicher ändert.
  window.addEventListener('storage', event => {
    if (event.key === null || event.key.startsWith(prefix) || event.key.startsWith(minigamePrefix)) render()
  })
  render()
  return { award, trackPlayTime, difficulty, solvedCount, isSolved, saveKey: 'levelProgressSave', captureSave, restoreSave }
})()
