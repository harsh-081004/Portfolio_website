import { Scene, Group, OrthographicCamera, Vector3, Matrix4, Shape } from './three.module.min.js'
const canvas = document.querySelector('.art canvas'),
  ctx = canvas.getContext('2d')
const scene = new Scene(),
  stack = new Group(),
  camera = new OrthographicCamera(-350, 350, 350, -350, 1, 3000)
scene.add(stack)
const m = new Matrix4(),
  v = new Vector3()
function p(x, y, z) {
  v.set(x, y, z).applyMatrix4(m)
  return [350 * v.x, -350 * v.y]
}
function path(points, fill, line, width = 1, close = true) {
  ctx.beginPath()
  for (const point of points) ctx.lineTo(...point)
  if (close) ctx.closePath()
  if (fill) {
    ctx.fillStyle = fill
    ctx.fill()
  }
  if (line) {
    ctx.lineWidth = width
    ctx.strokeStyle = line
    ctx.stroke()
  }
}
function gradient(x, y, X, Y, ...colors) {
  const g = ctx.createLinearGradient(x, y, X, Y)
  colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c))
  return g
}
function dot(x, y, r, c) {
  ctx.fillStyle = c
  ctx.beginPath()
  ctx.arc(x, y, r, 0, 7)
  ctx.fill()
}
const square = new Shape()
square.moveTo(-160, -184)
square.lineTo(160, -184)
square.quadraticCurveTo(184, -184, 184, -160)
square.lineTo(184, 160)
square.quadraticCurveTo(184, 184, 160, 184)
square.lineTo(-160, 184)
square.quadraticCurveTo(-184, 184, -184, 160)
square.lineTo(-184, -160)
square.quadraticCurveTo(-184, -184, -160, -184)
const rim = square.getPoints(12)
function plate(y, ice, top) {
  const edge = (dy, s = 1) => rim.map((q) => p(q.x * s, y + dy, q.y * s))
  const depth = ice ? 24 : 32
  const side = gradient(
    -252,
    0,
    252,
    0,
    ...(ice
      ? ['#739df3', '#d8efff', '#a4c5ff', '#eafaff', '#85afff', '#c4deff', '#728fe2']
      : ['#163cea', '#558aff', '#2452ff', '#1231d4', '#061899', '#2144ed', '#071698']),
  )
  path(edge(-depth), '#1328bd', '#8ccaff', 2)
  const a = edge(0),
    b = edge(-depth)
  for (let i = 1; i < a.length; i++)
    if (a[i][0] < a[i - 1][0]) path([a[i - 1], a[i], b[i], b[i - 1]], side, side, 0.8)
  const front = (pts) => {
    let l = pts.findIndex((t) => t[0] === Math.min(...pts.map((q) => q[0]))),
      r = pts.findIndex((t) => t[0] === Math.max(...pts.map((q) => q[0])))
    return r < l ? pts.slice(r, l + 1) : pts.slice(r).concat(pts.slice(0, l + 1))
  }
  for (const d of [2, depth - 4, depth - 1]) path(front(edge(-d)), null, '#d7ffff99', 1, false)
  if (p(0, 0, 184)[1] > p(0, 0, 0)[1])
    for (let i = -140; i < 145; i += 12)
      path([p(i, y - 6, 184), p(i, y - depth + 5, 184)], null, '#ffffff36', 0.9, false)
  if (p(184, 0, 0)[1] > p(0, 0, 0)[1])
    for (let i = 0; i < 3; i++) dot(...p(184, y - depth / 2, 122 - i * 17), 2.3, 'white')
  const face = ice
    ? gradient(-120, -90, 80, 155, '#799ffa', '#b9d9ff', '#effaff', '#b7d6ff')
    : gradient(
        -185,
        y * -0.82 - 62,
        150,
        -y * 0.82 + 92,
        '#81d5ff',
        '#407aff',
        '#245bff',
        '#1335ed',
        '#0e24bb',
      )
  path(a, face, '#b4edff', 2)
  path(edge(0, 0.978), null, '#efffffaa', 1)
  for (let i = -160; i <= 160; i += 20)
    for (const flip of [true, false]) {
      const q = (j) => (flip ? p(i, y, j) : p(j, y, i))
      path([q(-178), q(178)], null, ice ? '#336cff42' : '#dcffff42', 0.75, false)
    }
  for (let i of [-145, 145])
    for (let j of [-145, 145]) {
      const pos = p(i, y, j)
      dot(...pos, 5, ice ? '#2764ff' : '#d6ffff')
      dot(...pos, 2, 'white')
    }
  if (top) {
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    for (let k = 2; k >= 0; k--) {
      const h = y + 5 + (2 - k) * 23
      const pts = [p(-64, h, -64), p(64, h, -64), p(64, h, 64), p(-64, h, 64)]
      const frontIndex = pts.findIndex((q) => q[1] === Math.max(...pts.map((z) => z[1])))
      if (k)
        path(
          [pts[(frontIndex + 3) % 4], pts[frontIndex], pts[(frontIndex + 1) % 4]],
          null,
          'white',
          9,
          false,
        )
      else path(pts, '#fff', 'white', 4)
    }
  }
}
const portrait = new Image()
let avatar = false
portrait.onload = () => {
  avatar = true
  canvas.setAttribute(
    'aria-label',
    'Portrait of Harsh wearing glasses and a black jacket against a retro sunburst',
  )
  frame(time)
}
function frame(t) {
  const { width: w, height: h } = canvas.getBoundingClientRect(),
    d = Math.min(devicePixelRatio, 2)
  if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) {
    canvas.width = Math.round(w * d)
    canvas.height = Math.round(h * d)
  }
  const scale = Math.min(w / 675, h / 650) * d
  ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2)
  ctx.clearRect((-w * d) / scale, (-h * d) / scale, (2 * w * d) / scale, (2 * h * d) / scale)
  const scroll = paused ? 0 : Math.min(scrollY / innerHeight, 2.5)
  camera.position.set(0, avatar ? 266 + my * 36 : 570 + my * 85, 940)
  camera.lookAt(0, 0, 0)
  camera.updateMatrixWorld()
  stack.rotation.y = -0.68 + Math.sin(t * 0.39) * 0.085 + mx * 0.19 + scroll * 2.5 + spin
  stack.position.y = Math.sin(t * 1.12) * 7 + 6
  scene.updateMatrixWorld()
  m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(stack.matrixWorld)
  if (avatar) {
    ctx.save()
    ctx.translate(0, 16)
    const phase = spin + t * 0.18 + scroll * 2 + mx * 0.35
    const inks = ['#12644e', '#a82a45', '#ed572e', '#ffa62d', '#ffda61']
    for (let i = 0; i < inks.length; i++) {
      const radius = 258 - i * 22
      dot(-26 + i * 12, 13 - i * 6, radius, inks[i])
    }
    // Small screen-printed accents that follow the orbit of the pointer.
    for (let i = 0; i < 5; i++) {
      const angle = phase + (i * Math.PI * 2) / 5
      ctx.save()
      ctx.translate(302 * Math.cos(angle), (258 + my * 12) * Math.sin(angle) - 8)
      ctx.rotate(angle * 1.35)
      if (i % 2) dot(0, 0, 8, inks[i])
      else {
        ctx.fillStyle = inks[i]
        for (let k = 0; k < 6; k++) {
          ctx.fillRect(-3, -19, 6, 38)
          ctx.rotate(Math.PI / 6)
        }
      }
      ctx.restore()
    }
    ctx.beginPath()
    ctx.arc(0, 0, 222, 0, Math.PI)
    ctx.lineTo(-222, -295)
    ctx.lineTo(222, -295)
    ctx.closePath()
    ctx.clip()
    ctx.drawImage(portrait, -239, -277, 502, 502)
    ctx.restore()
    return
  }
  if (!portrait.complete) return
  const gap = 115 + Math.sin(t) * 5 + Math.min(scroll, 1) * 20 + speed * 22
  for (let k = -1; k <= 1; k++) {
    const y = k * gap
    plate(y, k === 0, k === 1)
    if (k < 1)
      for (let i of [-145, 145])
        for (let j of [-145, 145]) {
          ctx.setLineDash([3, 5])
          path([p(i, y, j), p(i, y + gap - 22, j)], null, '#316dff', 1.5, false)
          ctx.setLineDash([])
          dot(...p(i, y + (gap - 26) * ((t * 0.46 + i + j + 500) % 1), j), 3, '#2961ff')
        }
  }
}
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)')
let paused = motionPreference.matches,
  mx = 0,
  my = 0,
  x = 0,
  y = 0,
  time = 0,
  last = 0
let spin = 0,
  velocity = 0,
  drag = null,
  speed = 0,
  prior = scrollY
canvas.onpointerdown = (e) => {
  if (paused) return
  canvas.setPointerCapture(e.pointerId)
  drag = e.clientX
  velocity = 0
}
canvas.onpointermove = (e) => {
  if (drag === null || paused) return
  velocity = Math.max(-0.16, Math.min(0.16, (e.clientX - drag) * 0.009))
  spin += (e.clientX - drag) * 0.009
  drag = e.clientX
}
canvas.onlostpointercapture = () => (drag = null)
function animate(now) {
  const delta = Math.min(50, now - last)
  if (!paused && delta > 25 && canvas.getBoundingClientRect().bottom > 0) {
    if (drag === null) {
      spin += velocity
      velocity *= 0.93
    }
    speed = Math.max(speed * 0.87, Math.min(1, Math.abs(scrollY - prior) / 80))
    prior = scrollY
    time += delta * 0.001
    last = now
    mx += (x - mx) * 0.09
    my += (y - my) * 0.09
    frame(time)
  }
  requestAnimationFrame(animate)
}
function label() {
  document.body.dataset.paused = paused
}
motionPreference.addEventListener('change', (e) => {
  paused = e.matches
  label()
})
addEventListener('pointermove', (e) => {
  x = (e.clientX / innerWidth) * 2 - 1
  y = (e.clientY / innerHeight) * 2 - 1
})
new ResizeObserver(() => frame(time)).observe(canvas)
label()
frame(0)
requestAnimationFrame(animate)

portrait.src = './harsh-avatar.png'
