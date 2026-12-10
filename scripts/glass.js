// Ich mache die Navigation oben zu einer Pille aus flüssigem Glas: Was beim Scrollen darunter durchläuft, wird am runden Rand gebogen wie unter einer Linse.
// Je nach Gerät wähle ich eine von drei Stufen:
//   1. Schnelle Computer mit Chrome oder Edge: echtes Biegen (Klasse glass-refract).
//   2. Alle anderen: milchiges Glas, das nur weichzeichnet (das macht das CSS allein).
//   3. Langsame Geräte: eine ruhige, feste Pille ohne Glas (Klasse glass-still).
(() => {
  const root = document.documentElement
  const pill = document.querySelector('.header-pager')
  if (!pill) return

  // Ich erkenne langsame Geräte an wenig Arbeitsspeicher, wenigen Prozessorkernen oder eingeschaltetem Datensparen.
  // deviceMemory und connection gibt es nicht in jedem Browser. Fehlt ein Wert, zählt er nicht als langsam.
  const slow =
    (navigator.deviceMemory !== undefined && navigator.deviceMemory < 4) ||
    (navigator.hardwareConcurrency !== undefined && navigator.hardwareConcurrency < 4) ||
    navigator.connection?.saveData === true
  if (slow) {
    root.classList.add('glass-still')
    return
  }

  // Das Biegen braucht einen SVG-Filter hinter dem Glas. Das können bisher nur Chrome, Edge und Opera.
  // userAgentData gibt es nur in diesen Browsern. Safari und Firefox behalten deshalb das milchige Glas.
  const canRefract = 'userAgentData' in navigator && CSS.supports('backdrop-filter', 'url(#liquid-glass)')
  // Wer am Gerät „Transparenz reduzieren“ eingeschaltet hat, bekommt kein Biegen.
  const reduceTransparency = matchMedia('(prefers-reduced-transparency: reduce)').matches
  // Auf Handys und Tablets lasse ich das Biegen weg und zeige nur das milchige Glas. So bleibt das Scrollen flüssig.
  const finePointer = matchMedia('(pointer: fine)').matches
  if (!canRefract || reduceTransparency || !finePointer) return

  // Ich lege den Filter unsichtbar in die Seite. feImage liefert die Biegekarte, feDisplacementMap verschiebt damit die Pixel.
  document.body.insertAdjacentHTML('beforeend', `
    <svg class="glass-filter" width="0" height="0" aria-hidden="true" style="position: absolute">
      <filter id="liquid-glass" x="0" y="0" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
        <feImage x="0" y="0" preserveAspectRatio="none" result="map"/>
        <feDisplacementMap in="SourceGraphic" in2="map" scale="10" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
    </svg>`)
  const filter = document.querySelector('#liquid-glass')
  const map = filter.querySelector('feImage')

  // Ich male eine Biegekarte in Pillenform, so groß wie die Navigation.
  // Rot sagt, wie weit ein Pixel nach links oder rechts rutscht, Grün dasselbe nach oben oder unten. 128 heißt: gar nicht.
  function drawMap(width, height) {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')
    const image = context.createImageData(width, height)
    // Die Pille hat an beiden Enden einen Halbkreis. Der Radius ist die halbe Höhe.
    const radius = height / 2
    // Nur ein Ring am Rand ist gebogen, wie die abgerundete Kante einer dicken Glasscheibe. Die Mitte bleibt völlig klar.
    const rim = Math.min(8, radius * 0.4)

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Ich suche den nächsten Punkt auf der Mittellinie der Pille. Von dort zeigt ein Pfeil zum aktuellen Pixel.
        const px = x + 0.5
        const py = y + 0.5
        const towardX = px - Math.max(radius, Math.min(px, width - radius))
        const towardY = py - radius
        const distance = Math.hypot(towardX, towardY)
        let dx = 0
        let dy = 0
        // fromEdge sagt, wie weit das Pixel vom Rand entfernt ist. Im Ring hole ich das Bild von weiter innen.
        // Die Stärke folgt einem Viertelkreis: ganz außen am stärksten, nach innen weich auslaufend, wie eine runde Glaskante.
        const fromEdge = radius - distance
        if (distance > 0 && fromEdge < rim) {
          const t = Math.max(0, fromEdge) / rim
          const strength = 1 - Math.sqrt(1 - (1 - t) ** 2)
          dx = -towardX / distance * strength
          dy = -towardY / distance * strength
        }
        const index = (y * width + x) * 4
        image.data[index] = 128 + Math.max(-1, Math.min(1, dx)) * 127
        image.data[index + 1] = 128 + Math.max(-1, Math.min(1, dy)) * 127
        image.data[index + 2] = 128
        image.data[index + 3] = 255
      }
    }
    context.putImageData(image, 0, 0)
    return canvas.toDataURL()
  }

  // Ich passe Filter und Biegekarte an die Größe der Pille an. Das passiert nur beim Laden und bei Größenänderungen, nicht beim Scrollen.
  let pending = 0
  function update() {
    pending = 0
    const width = Math.round(pill.offsetWidth)
    const height = Math.round(pill.offsetHeight)
    if (!width || !height) return
    for (const element of [filter, map]) {
      element.setAttribute('width', width)
      element.setAttribute('height', height)
    }
    map.setAttribute('href', drawMap(width, height))
    root.classList.add('glass-refract')
  }
  new ResizeObserver(() => {
    // Ich warte bis zum nächsten Bild, damit mehrere Änderungen hintereinander nur einmal gezeichnet werden.
    if (!pending) pending = requestAnimationFrame(update)
  }).observe(pill)
})()
