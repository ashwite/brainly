// Ich male viele kleine Pluszeichen in den Hintergrund. Sie treiben langsam umher und fliehen vor der Maus.
// Wer die Maustaste gedrückt hält und ein Pluszeichen erwischt, hält es fest, bis die Taste losgelassen wird.
// Beim Loslassen fliegt es mit dem Schwung der Maus weiter.
(() => {
  const root = document.documentElement
  const canvas = document.createElement('canvas')
  canvas.className = 'plus-field'
  canvas.setAttribute('aria-hidden', 'true')
  document.body.prepend(canvas)
  const context = canvas.getContext('2d')

  // Wer am Gerät „Bewegung reduzieren“ eingeschaltet hat, sieht die Pluszeichen still stehen.
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  // Auf langsamen Geräten male ich nur halb so viele Pluszeichen.
  const slow =
    (navigator.deviceMemory !== undefined && navigator.deviceMemory < 4) ||
    (navigator.hardwareConcurrency !== undefined && navigator.hardwareConcurrency < 4)

  // Ich lege hier fest, wie sich das Feld anfühlt. Alle Längen sind in Pixeln, Zeiten in Sekunden.
  const ARM = 3            // halbe Länge eines Plus-Strichs
  const FLEE_RADIUS = 160  // ab diesem Abstand zur Maus fliehen die Pluszeichen
  const FLEE_FORCE = 4000  // wie stark sie wegbeschleunigen, wenn die Maus ganz nah ist
  const CATCH_RADIUS = 16  // so nah muss die Maus kommen, um ein Pluszeichen zu fangen
  const DRIFT_SPEED = 10   // Geschwindigkeit beim ruhigen Umhertreiben
  const RETURN = 6         // wie stark sie nach dem Fliehen zu ihrem Platz zurückgezogen werden
  const DAMPING = 4.5      // Bremse, damit sie beim Zurückkommen nicht hin und her schwingen

  let width = 0
  let height = 0
  let ink = '#1c1c1c'
  let pluses = []

  // Die Maus: wo sie ist, wie schnell sie sich bewegt, ob die Taste gedrückt ist und welches Pluszeichen sie hält.
  const pointer = { x: 0, y: 0, vx: 0, vy: 0, active: false, pressed: false, time: 0 }
  let held = null

  // Ich lese die Schriftfarbe aus dem CSS. So passen die Pluszeichen zum hellen und zum dunklen Modus.
  function readInk() {
    ink = getComputedStyle(root).getPropertyValue('--ink').trim() || ink
  }

  function makePlus() {
    const x = Math.random() * width
    const y = Math.random() * height
    return {
      x,
      y,
      // Jedes Pluszeichen hat einen eigenen Platz (home). Der Platz treibt langsam umher.
      // Das Pluszeichen hängt wie an einem Gummiband daran: Flieht es vor der Maus, zieht das Band es danach wieder zurück.
      homeX: x,
      homeY: y,
      vx: 0,
      vy: 0,
      // Jedes Pluszeichen hat eine eigene Richtung, in die es gerade treibt. Sie ändert sich langsam.
      heading: Math.random() * Math.PI * 2,
      angle: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.4,
    }
  }

  // Ich passe die Leinwand an die Fenstergröße an. devicePixelRatio sorgt für scharfe Striche auf Retina-Bildschirmen.
  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    width = window.innerWidth
    height = window.innerHeight
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    // Etwa ein Pluszeichen pro 5 000 Quadratpixel, also eins pro Kästchen von etwa 70 × 70 px.
    let count = Math.round((width * height) / 5000)
    count = Math.max(60, Math.min(400, count))
    if (slow) count = Math.round(count / 2)
    while (pluses.length < count) pluses.push(makePlus())
    pluses.length = count
    if (held && !pluses.includes(held)) held = null
    draw()
  }

  function update(dt) {
    for (const plus of pluses) {
      if (plus === held) {
        // Das festgehaltene Pluszeichen folgt der Maus mit einer kleinen Verzögerung. Das wirkt weicher.
        const follow = 1 - Math.exp(-25 * dt)
        plus.x += (pointer.x - plus.x) * follow
        plus.y += (pointer.y - plus.y) * follow
        plus.angle += 2 * dt
        continue
      }

      // Langsames Umhertreiben: Nicht das Pluszeichen selbst, sondern sein Platz wandert. Die Richtung wackelt ein bisschen.
      plus.heading += (Math.random() - 0.5) * 1.2 * dt
      plus.homeX += Math.cos(plus.heading) * DRIFT_SPEED * dt
      plus.homeY += Math.sin(plus.heading) * DRIFT_SPEED * dt

      // Gummiband: Je weiter das Pluszeichen von seinem Platz weg ist, desto stärker zieht es zurück.
      let ax = (plus.homeX - plus.x) * RETURN * RETURN
      let ay = (plus.homeY - plus.y) * RETURN * RETURN

      // Fliehen: Je näher die Maus, desto stärker der Schub weg von ihr. Solange die Maus da ist, gewinnt die Flucht.
      if (pointer.active) {
        const dx = plus.x - pointer.x
        const dy = plus.y - pointer.y
        const distance = Math.hypot(dx, dy)
        if (distance > 0.01 && distance < FLEE_RADIUS) {
          const closeness = 1 - distance / FLEE_RADIUS
          const push = closeness * closeness * FLEE_FORCE * 4
          ax += (dx / distance) * push
          ay += (dy / distance) * push
          // Mit gedrückter Taste fange ich ein Pluszeichen, sobald die Maus nah genug dran ist.
          if (pointer.pressed && !held && distance < CATCH_RADIUS) grab(plus)
        }
      }

      // Ich rechne Kraft in Geschwindigkeit und Geschwindigkeit in Bewegung um. Die Bremse verhindert Nachschwingen.
      plus.vx += ax * dt
      plus.vy += ay * dt
      const brake = Math.exp(-DAMPING * 2 * dt)
      plus.vx *= brake
      plus.vy *= brake
      plus.x += plus.vx * dt
      plus.y += plus.vy * dt
      // Schnelle Pluszeichen drehen sich mehr, so sieht die Flucht lebendiger aus.
      plus.angle += (plus.spin + Math.hypot(plus.vx, plus.vy) * 0.01) * dt

      // Wer links aus dem Bild treibt, kommt rechts wieder herein, und genauso oben und unten.
      // Ich verschiebe Platz und Pluszeichen gemeinsam, damit das Gummiband nicht quer über den Bildschirm zieht.
      const margin = ARM * 2
      const spanX = width + margin * 2
      const spanY = height + margin * 2
      const shiftX = plus.homeX < -margin ? spanX : plus.homeX > width + margin ? -spanX : 0
      const shiftY = plus.homeY < -margin ? spanY : plus.homeY > height + margin ? -spanY : 0
      plus.homeX += shiftX
      plus.x += shiftX
      plus.homeY += shiftY
      plus.y += shiftY
    }
  }

  // Ich zeichne einen Plus-Strich nach dem anderen in denselben Pfad und male am Ende alle auf einmal. Das ist schnell.
  function addPlus(plus) {
    const cos = Math.cos(plus.angle) * ARM
    const sin = Math.sin(plus.angle) * ARM
    context.moveTo(plus.x - cos, plus.y - sin)
    context.lineTo(plus.x + cos, plus.y + sin)
    context.moveTo(plus.x + sin, plus.y - cos)
    context.lineTo(plus.x - sin, plus.y + cos)
  }

  function draw() {
    context.clearRect(0, 0, width, height)
    context.strokeStyle = ink
    context.lineWidth = 1.2
    context.lineCap = 'round'

    context.globalAlpha = 0.3
    context.beginPath()
    for (const plus of pluses) if (plus !== held) addPlus(plus)
    context.stroke()

    // Das festgehaltene Pluszeichen male ich kräftiger, damit man sieht, dass man es hat.
    if (held) {
      context.globalAlpha = 0.9
      context.lineWidth = 1.6
      context.beginPath()
      addPlus(held)
      context.stroke()
    }
    context.globalAlpha = 1
  }

  function grab(plus) {
    held = plus
    root.classList.add('plus-grabbing')
    // Während man festhält, soll kein Text auf der Seite markiert werden.
    getSelection()?.removeAllRanges()
  }

  function release() {
    pointer.pressed = false
    if (!held) return
    // Beim Loslassen bekommt das Pluszeichen den Schwung der Maus mit, höchstens 900 px pro Sekunde.
    const speed = Math.hypot(pointer.vx, pointer.vy)
    const scale = speed > 900 ? 900 / speed : 1
    held.vx = pointer.vx * scale
    held.vy = pointer.vy * scale
    held.heading = Math.atan2(held.vy, held.vx)
    // Der neue Platz liegt ein Stück in Wurfrichtung. Dort landet das Pluszeichen und bleibt, statt zurückzufliegen.
    held.homeX = held.x + held.vx * 0.25
    held.homeY = held.y + held.vy * 0.25
    held = null
    root.classList.remove('plus-grabbing')
  }

  // Auf Knöpfen, Links, Eingabefeldern, dem Sudoku und dem Drift-Spiel soll ein Mausklick ganz normal funktionieren.
  // Dort starte ich deshalb kein Fangen.
  const interactive = 'a, button, input, textarea, select, label, [contenteditable], [role="button"], #board, canvas, .header-pager'

  window.addEventListener('pointermove', (event) => {
    const now = event.timeStamp
    const gap = (now - pointer.time) / 1000
    // Ich merke mir, wie schnell die Maus gerade ist. Daraus wird später der Schwung beim Loslassen.
    if (pointer.active && gap > 0 && gap < 0.1) {
      pointer.vx = pointer.vx * 0.5 + ((event.clientX - pointer.x) / gap) * 0.5
      pointer.vy = pointer.vy * 0.5 + ((event.clientY - pointer.y) / gap) * 0.5
    }
    pointer.x = event.clientX
    pointer.y = event.clientY
    pointer.time = now
    pointer.active = true
  }, { passive: true })

  window.addEventListener('pointerdown', (event) => {
    pointer.x = event.clientX
    pointer.y = event.clientY
    pointer.active = true
    // Fangen gibt es nur mit Maus oder Stift. Auf dem Handy würde es mit dem Scrollen streiten.
    if (event.pointerType === 'touch' || event.button !== 0) return
    if (event.target.closest?.(interactive)) return
    pointer.pressed = true
  })

  window.addEventListener('pointerup', (event) => {
    release()
    // Nach einer Berührung auf dem Handy ist der Finger weg. Dann muss auch niemand mehr fliehen.
    if (event.pointerType === 'touch') pointer.active = false
  })
  window.addEventListener('pointercancel', () => { release(); pointer.active = false })
  window.addEventListener('blur', release)
  // Wenn die Maus das Fenster verlässt, beruhigen sich die Pluszeichen wieder.
  document.addEventListener('mouseout', (event) => {
    if (!event.relatedTarget) pointer.active = false
  })

  // Wenn jemand zwischen hellem und dunklem Modus wechselt, hole ich die neue Schriftfarbe und male neu.
  new MutationObserver(() => { readInk(); draw() }).observe(root, { attributes: true, attributeFilter: ['data-theme'] })
  window.addEventListener('resize', resize)

  readInk()
  resize()

  if (reduceMotion) return

  // requestAnimationFrame ruft mich vor jedem Bild auf, meist 60-mal pro Sekunde. In einem versteckten Tab pausiert es von selbst.
  let last = performance.now()
  function frame(now) {
    // Ich rechne mit der echten vergangenen Zeit. So ist die Bewegung auf 60- und 120-Hz-Bildschirmen gleich schnell.
    const dt = Math.min((now - last) / 1000, 1 / 30)
    last = now
    update(dt)
    draw()
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
})()
