const tau = Math.PI * 2
const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

function gradient(paint, stops) {
  stops.forEach(([position, color]) => paint.addColorStop(position, color))
  return paint
}

function tile(context, size, radius = 30) {
  context.beginPath()
  context.roundRect(-size / 2, -size / 2, size, size, radius)
}

function glow(context, x, y, radius, color) {
  context.fillStyle = gradient(context.createRadialGradient(x, y, 0, x, y, radius), [
    [0, color], [1, color.slice(0, 7) + '00']
  ])
  context.fillRect(x - radius, y - radius, radius * 2, radius * 2)
}

function texture(kind) {
  const surface = document.createElement('canvas')
  surface.width = surface.height = 1024
  const ctx = surface.getContext('2d')
  ctx.translate(512, 512)
  ctx.scale(3, 3)
  const lid = kind === 'lid'
  const core = kind === 'core'
  tile(ctx, 334)
  ctx.clip()
  ctx.fillStyle = gradient(ctx.createLinearGradient(-165, 165, 158, -158), lid
    ? [[0, '#142851'], [.23, '#0b1329'], [.55, '#162644'], [.79, '#0e172c'], [1, '#325188']]
    : [[0, '#070f26'], [.54, '#102450'], [1, '#020924']])
  ctx.fillRect(-168, -168, 336, 336)
  if (core) {
    ctx.fillStyle = '#074af8'
    ctx.fillRect(-168, -168, 336, 336)
    glow(ctx, 0, 0, 226, '#80ffff')
  }
  ctx.fillStyle = lid ? '#7eafff35' : '#9ebfff80'
  for (let x = -160; x <= 160; x += 8) {
    for (let y = -160; y <= 160; y += 8) {
      ctx.fillRect(x, y, .94, .94)
    }
  }
  for (let side = 0; side < 4; side++) {
    ctx.rotate(Math.PI / 2)
    for (let i = -16; i <= 16; i++) {
      const x = i * 7
      const length = lid ? 9 + (i * i % 11) : 33 + (i * i % 41)
      ctx.strokeStyle = lid ? '#86b9ff45' : '#b4eaff91'
      ctx.lineWidth = .65
      ctx.beginPath()
      ctx.moveTo(x, 166)
      ctx.lineTo(x, 161 - length * .5)
      ctx.lineTo(x * .92, 152 - length * .5)
      ctx.lineTo(x * .92, 152 - length)
      ctx.stroke()
      ctx.fillStyle = i % 6 === 0 ? '#99f3ff' : '#82b5ff77'
      ctx.beginPath()
      ctx.arc(x * .92, 152 - length, i % 6 === 0 ? 1.5 : .92, 0, tau)
      ctx.fill()
    }
    ctx.lineWidth = 1
    ctx.strokeStyle = '#7aa9ff99'
    ctx.beginPath()
    ctx.arc(133, 133, 6, 0, tau)
    ctx.stroke()
    ctx.fillStyle = '#020b21'
    ctx.fill()
    ctx.fillStyle = '#4f78ae'
    ctx.fillRect(130, 132, 6, 1.5)
  }
  for (const [size, color] of [[327, '#bddeff80'], [318, '#02072399'], [305, '#92b8ff40']]) {
    tile(ctx, size, 24)
    ctx.strokeStyle = color
    ctx.stroke()
  }
  if (lid) {
    glow(ctx, -113, -146, 173, '#498dff70')
    glow(ctx, 118, 157, 145, '#316bff48')
    glow(ctx, -3, 0, 122, '#006fff7a')
    ctx.lineWidth = 14
    ctx.lineJoin = ctx.lineCap = 'round'
    ctx.strokeStyle = '#efffff'
    ctx.shadowColor = '#258fff'
    ctx.shadowBlur = 42
    const code = new Path2D('M-46 -41 L-87 0 L-46 41 M20 -68 L-20 68 M46 -41 L87 0 L46 41')
    ctx.stroke(code)
    ctx.shadowBlur = 13
    ctx.stroke(code)
  } else {
    ctx.lineWidth = 2
    for (let size = 94; size < 250; size += 17) {
      tile(ctx, size, 13)
      ctx.strokeStyle = '#82eaff90'
      ctx.stroke()
    }
    glow(ctx, 0, 0, 178, '#bcffff')
  }
  return surface
}

const finishes = {
  steel: [[0, '#4673a8'], [.012, '#d4f5ff'], [.031, '#344c76'], [.08, '#142440'], [.33, '#03091d'], [.65, '#23416a'], [.86, '#090e1b'], [.98, '#223656'], [1, '#95bdfa']],
  glass: [[0, '#9ffaff'], [.035, '#0479ff'], [.22, '#001e72'], [.55, '#004fff'], [.78, '#092f9d'], [.97, '#339eff'], [1, '#b8fbff']],
  light: [[0, '#fcffff'], [.1, '#35dcff'], [.4, '#428aff'], [.68, '#46edff'], [1, '#ffffff']]
}

function extrusion(ctx, size, level, height, finish, face, camera) {
  const { cos, sin, tilt, vertical } = camera
  const width = size / 2
  const corner = (width - 30) * (Math.abs(cos) - Math.abs(sin))
  const half = (width - 30) * (Math.abs(cos) + Math.abs(sin)) + 30
  ctx.save()
  ctx.translate(0, -level * vertical)
  const path = new Path2D()
  const shape = new Path2D()
  shape.roundRect(-width, -width, size, size, 30)
  path.addPath(shape, new DOMMatrix([cos, sin * tilt, -sin, cos * tilt, 0, 0]))
  const edge = ctx.createLinearGradient(-half, 0, half, 0)
  const center = (corner + half) / (half * 2)
  gradient(edge, finishes[finish])
  const bright = finish === 'steel' ? '#b1dbff' : '#dcffff'
  for (const [offset, color] of [[-.075, '#142a57'], [-.035, '#507ebe'], [-.009, bright], [.006, '#6685ae'], [.043, '#0a1531']]) {
    const stop = center + offset
    if (stop > .01 && stop < .99 && finish === 'steel') edge.addColorStop(stop, color)
  }
  const depth = height * vertical
  ctx.fillStyle = edge
  ctx.strokeStyle = edge
  ctx.lineWidth = 1
  for (let y = depth; y >= 0; y -= 2) {
    ctx.save()
    ctx.translate(0, y)
    ctx.fill(path)
    if (y === depth) {
      ctx.strokeStyle = finish === 'steel' ? '#81acde' : '#72faff'
      ctx.stroke(path)
    }
    ctx.restore()
  }
  if (face) {
    ctx.save()
    ctx.transform(cos, sin * tilt, -sin, cos * tilt, 0, 0)
    ctx.drawImage(face, -width, -width, size, size)
    ctx.restore()
  } else {
    ctx.fillStyle = finish === 'steel' ? '#091328' : '#0a65ff'
    ctx.fill(path)
  }
  ctx.strokeStyle = finish === 'steel' ? '#a7ccfb' : '#c1ffff'
  ctx.lineWidth = finish === 'light' ? 2 : 1.2
  ctx.stroke(path)
  ctx.restore()
}

function drawOrbit(ctx, time, front) {
  ctx.save()
  ctx.rotate(-.29)
  ctx.scale(1, .32)
  const start = front ? 0 : Math.PI
  ctx.beginPath()
  ctx.arc(0, 0, 303, start, start + Math.PI)
  ctx.strokeStyle = front ? '#6aaaff6b' : '#558aff55'
  ctx.lineWidth = 1.3
  ctx.stroke()
  ctx.restore()
  for (const phase of [.2, 2.85, 4.65]) {
    const angle = time * .24 + phase
    if (Math.sin(angle) >= 0 !== front) continue
    const x = 303 * Math.cos(angle)
    const y = 97 * Math.sin(angle)
    ctx.save()
    ctx.rotate(-.29)
    glow(ctx, x, y, 19, '#146effca')
    glow(ctx, x, y, 8, '#48cfff')
    ctx.fillStyle = '#dcfcff'
    ctx.beginPath()
    ctx.arc(x, y, 2.7, 0, tau)
    ctx.fill()
    ctx.restore()
  }
}

function createScene(canvas) {
  const ctx = canvas.getContext('2d')
  const textures = ['lid', 'core', 'base'].map(texture)
  const lights = Array.from({ length: 106 }, (_, i) => ({
    x: Math.sin(i * 833) * 295, y: Math.cos(i * 581.7) * 215, radius: .5 + i % 5 * .21
  }))
  return function render(angle, pitch, gap, time) {
    const scale = canvas.width / 680
    ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2)
    ctx.clearRect(-340, -330, 680, 660)
    const camera = { cos: Math.cos(angle), sin: Math.sin(angle), tilt: Math.sin(pitch), vertical: Math.cos(pitch) }
    const separation = 108 + gap * 46
    drawOrbit(ctx, time, false)
    for (const { x, y, radius } of lights) {
      const wave = Math.sin(time + x)
      ctx.globalAlpha = .52 + .38 * wave
      ctx.fillStyle = '#64baff'
      ctx.fillRect(x, y + wave * 9, radius, radius)
    }
    ctx.globalAlpha = 1
    ctx.translate(0, -8 + Math.sin(time * 1.3) * 6)
    glow(ctx, 0, 61, 305, '#0b56ed80')
    const layer = (size, level, height, finish, face) => extrusion(ctx, size, level, height, finish, face, camera)
    layer(319, -separation - 22, 7, 'steel')
    layer(330, -separation - 18, 5, 'light')
    layer(334, -separation, 18, 'steel', textures[2])
    ctx.globalCompositeOperation = 'lighter'
    glow(ctx, 0, separation * camera.vertical, 178, '#005affab')
    ctx.globalCompositeOperation = 'source-over'
    layer(322, -15, 6, 'light')
    layer(333, 8, 24, 'glass', textures[1])
    layer(331, 13, 5, 'light', textures[1])
    ctx.globalCompositeOperation = 'lighter'
    glow(ctx, 0, 22, 186, '#005aff91')
    ctx.globalCompositeOperation = 'source-over'
    layer(312, separation - 13, 10, 'steel')
    layer(319, separation - 8, 6, 'light')
    layer(332, separation - 1, 8, 'steel')
    layer(334, separation + 20, 20, 'steel', textures[0])
    drawOrbit(ctx, time, true)
  }
}

export function mountProcessor(canvas, toggle) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const render = createScene(canvas)
  let angle = .62
  let pitch = .54
  let time = 0
  let gap = 0
  let target = 0
  let drag = null
  let frame = 0
  let last = 0
  let visible = false

  function update(now) {
    frame = 0
    if (!visible || document.hidden) return
    const animated = !reduced.matches && !drag
    const delta = Math.min(50, now - last)
    if (!animated || delta >= 32) {
      last = now
      if (animated) time += delta / 1000
      gap += (target - gap) * (reduced.matches ? 1 : .16)
      render(angle + .085 * Math.sin(time * .57), pitch, gap, time)
    }
    if (animated || Math.abs(target - gap) > .001) schedule()
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update)
  }

  function expand() {
    target = 1 - target
    toggle.setAttribute('aria-pressed', String(Boolean(target)))
    toggle.querySelector('span').textContent = target ? 'Collapse layers' : 'Expand layers'
    schedule()
  }

  canvas.addEventListener('pointerdown', event => {
    if (drag || event.button !== 0) return
    canvas.setPointerCapture(event.pointerId)
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, angle, pitch }
  })
  canvas.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return
    angle = drag.angle + (event.clientX - drag.x) * .012
    pitch = clamp(drag.pitch + (event.clientY - drag.y) * .005, .25, .71)
    schedule()
  })
  canvas.addEventListener('lostpointercapture', () => {
    drag = null
    schedule()
  })
  canvas.addEventListener('keydown', event => {
    const directions = { ArrowLeft: -.15, ArrowRight: .15, ArrowUp: -.05, ArrowDown: .05 }
    if (!Object.hasOwn(directions, event.key)) return
    event.preventDefault()
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') angle += directions[event.key]
    else pitch = clamp(pitch + directions[event.key], .25, .71)
    schedule()
  })
  toggle.addEventListener('click', expand)
  reduced.addEventListener('change', schedule)
  document.addEventListener('visibilitychange', schedule)
  new ResizeObserver(() => {
    const width = Math.min(1530, Math.ceil(canvas.clientWidth * Math.max(1.5, devicePixelRatio)))
    canvas.width = width
    canvas.height = Math.round(width * 660 / 680)
    schedule()
  }).observe(canvas)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    schedule()
  }).observe(canvas)
}
