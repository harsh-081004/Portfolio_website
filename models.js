import { Vector3, Matrix4 } from './three.module.min.js'
import land from './land.js'
const { PI, sin, cos, sqrt, abs, max, min, floor } = Math,
  T = PI * 2
const camera = new Matrix4(),
  yaw = new Matrix4()
const point = (x, y, z) => new Vector3(x, y, z).applyMatrix4(camera)
let ctx
function dot(x, y, r, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, r, 0, T)
  ctx.fill()
}
function glow(x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  dot(x, y, r, g)
}
function line(a, b, color, width = 1) {
  ctx.beginPath()
  ctx.moveTo(a.x, -a.y)
  ctx.lineTo(b.x, -b.y)
  ctx.lineWidth = width
  ctx.strokeStyle = color
  ctx.stroke()
}
// Orthographic depth buffer. Rasterize the three visible faces of each solid.
const surface = document.createElement('canvas'),
  sc = surface.getContext('2d')
let size, image, pixels, depth, S, axes
function prepare() {
  const n = min(1300, max(550, Math.round(ctx.getTransform().a * 800)))
  if (size !== n) {
    surface.width = surface.height = size = n
    S = n / 600
    image = sc.createImageData(n, n)
    pixels = new Uint32Array(image.data.buffer)
    depth = new Float32Array(n * n)
  }
  depth.fill(-Infinity)
  pixels.fill(0)
  axes = [point(1, 0, 0), point(0, 1, 0), point(0, 0, 1)]
}
function tint(rgb, l) {
  return (
    0xff000000 |
    (min(255, (rgb & 255) * l) << 16) |
    (min(255, ((rgb >> 8) & 255) * l) << 8) |
    min(255, (rgb >> 16) * l)
  )
}
function face(a, b, d, w, h, color) {
  const ux = b.x * w * S,
    uy = -b.y * w * S,
    uz = b.z * w,
    vx = d.x * h * S,
    vy = -d.y * h * S,
    vz = d.z * h
  const det = ux * vy - vx * uy
  if (abs(det) < 0.001) return
  const x0 = (300 + a.x) * S - (ux + vx) / 2,
    y0 = (300 - a.y) * S - (uy + vy) / 2,
    z0 = a.z - (uz + vz) / 2
  const dx = vy / det,
    dy = -vx / det,
    ex = -uy / det,
    ey = ux / det
  const y1 = max(0, Math.ceil(y0 + min(0, uy) + min(0, vy))),
    y2 = min(size - 1, floor(y0 + max(0, uy) + max(0, vy)))
  for (let y = y1; y <= y2; y++) {
    const u = (y - y0) * dy,
      v = (y - y0) * ey
    let left = 0,
      right = size - 1
    if (abs(dx) < 1e-10) {
      if (u < 0 || u > 1) continue
    } else {
      left = max(left, x0 + (dx > 0 ? -u : 1 - u) / dx)
      right = min(right, x0 + (dx > 0 ? 1 - u : -u) / dx)
    }
    if (abs(ex) < 1e-10) {
      if (v < 0 || v > 1) continue
    } else {
      left = max(left, x0 + (ex > 0 ? -v : 1 - v) / ex)
      right = min(right, x0 + (ex > 0 ? 1 - v : -v) / ex)
    }
    let x = Math.ceil(left),
      i = y * size + x,
      z = z0 + uz * u + vz * v + (x - x0) * (uz * dx + vz * ex)
    for (; x <= right; x++, i++, z += uz * dx + vz * ex)
      if (z > depth[i]) {
        pixels[i] = color
        depth[i] = z
      }
  }
}
function box(x, y, z, w, h, d, rgb, lit = false) {
  const c = point(x, y, z),
    [X, Y, Z] = axes
  face(c.clone().addScaledVector(Y, h / 2), X, Z, w, d, tint(rgb, lit ? 1 : 1.12))
  face(c.clone().addScaledVector(X, X.z > 0 ? w / 2 : -w / 2), Y, Z, h, d, tint(rgb, lit ? 1 : 0.59))
  face(c.clone().addScaledVector(Z, Z.z > 0 ? d / 2 : -d / 2), X, Y, w, h, tint(rgb, lit ? 1 : 0.84))
}
const navy = 0x352037,
  steel = 0x795269,
  ice = 0xffd590,
  cyan = 0xa3ffd7,
  gold = 0xffb546
function base(accent) {
  box(0, -14, 0, 396, 18, 302, navy)
  box(0, -5, 0, 396, 3, 302, accent, true)
  box(0, 0, 0, 400, 8, 306, 0x533b4a)
  for (let x = -180; x <= 180; x += 30) box(x, 4, 0, 0.65, 0.3, 300, steel)
  for (let z = -135; z <= 135; z += 30) box(0, 4, z, 395, 0.3, 0.65, steel)
}
function warehouse(t) {
  base(0xffa545)
  // Loading bays, steel ribs, skylights and rooftop cooling units
  box(-33, 53, -64, 260, 98, 137, 0xb74733)
  for (let x = -158; x < 97; x += 10) box(x, 54, 5, 2, 96, 2, 0xf28e57)
  box(-33, 104, -64, 268, 8, 146, ice)
  for (let x = -148; x <= 72; x += 24) box(x, 109, -64, 3, 3, 138, 0xd07d45)
  for (let x of [-105, -42, 21]) {
    box(x, 111, -64, 41, 6, 87, navy)
    for (let i = -3; i <= 3; i++) box(x, 115, -64 + i * 12, 38, 2, 10, 0x488c77)
    box(x, 35, 7, 49, 61, 5, navy)
    for (let i = 0; i < 5; i++) box(x, 57 - i * 7, 11, 43, 6, 3, steel)
    box(x, 68, 11, 50, 3, 3, cyan, true)
    for (let dx of [-23, 23]) box(x + dx, 17, 12, 4, 26, 4, gold)
  }
  box(-33, 88, 9, 264, 20, 5, 0x78324a)
  for (let x = -152; x < 90; x += 16) box(x, 89, 12, 12, 10, 2, 0xffd672, true)
  for (let i = 0; i < 3; i++) {
    box(67, 116, -107 + i * 43, 26, 15, 30, 0xb36545)
    for (let j = -2; j <= 2; j++) box(67, 124, -107 + i * 43 + j * 5, 22, 1, 3, navy)
  }
  // Sortation conveyor
  for (const x of [-156, -100, -40, 20, 80, 140]) box(x, 14, 76, 6, 20, 27, steel)
  box(0, 24, 76, 354, 8, 38, navy)
  for (let i = 0; i < 50; i++) box(-171 + i * 7, 29, 76, 5, 3, 34, 0x8398b5)
  for (const z of [56, 96]) box(0, 30, z, 358, 5, 4, cyan, true)
  for (let i = 0; i < 7; i++) {
    const x = ((t * 37 + i * 49) % 343) - 171,
      h = i % 2 ? 27 : 20
    box(x, 31 + h / 2, 76, 29, h, 25, 0xf1933c)
    box(x, 31 + h / 2, 76, 5, h + 1, 26, 0xffdb8f)
    box(x + 7, 36 + h / 2, 88.7, 6, 4, 1, 0xfff8dd)
  }
  for (let x of [127, 163])
    for (let i = 0; i < 4; i++) {
      box(x, 17 + i * 26, -79, 31, 24, 71, steel)
      box(x, 17 + i * 26, -42, 28, 21, 4, navy)
      for (let j = 0; j < 3; j++)
        box(x, 11 + i * 26 + j * 6, -39, 21, 2, 2, (i + j) % 3 ? cyan : 0xff9660, true)
    }
  for (let j = 0; j < 3; j++) {
    const x = 126 + j * 15
    box(x, 8, 2, 4, 4, 84, 0x4bb697, true)
    box(x, 8, 42, 4, 4, 29, 0x4bb697, true)
    box(x, 10, -37 + ((t * 56 + j * 21) % 90), 5, 5, 10, 0xb5ffff, true)
  }
  for (let x = -180; x < 185; x += 28) box(x, 5, 126, 14, 1, 2, ice)
}
function campus(t) {
  base(0xab7aff)
  box(0, 5, 0, 384, 2, 290, 0x214a54)
  box(0, 7, 51, 55, 2, 189, 0x8785b2)
  box(0, 7, 52, 384, 2, 37, 0x8785b2)
  function hall(x, z, w, d, n) {
    box(x, 10 + n * 12, z, w, n * 24, d, 0x423e75)
    for (let i = 0; i < n; i++) {
      const y = 21 + i * 24
      box(x, y + 10, z, w + 6, 4, d + 6, 0x988bca)
      for (let s of [-1, 1]) {
        for (let j = 0; j < floor(w / 16); j++)
          box(
            x - w / 2 + 10 + j * 16,
            y,
            z + (s * d) / 2,
            10,
            13,
            2,
            (i + j) % 4 ? 0xffd891 : 0xbaafff,
            true,
          )
        for (let j = 0; j < floor(d / 16); j++)
          box(
            x + (s * w) / 2,
            y,
            z - d / 2 + 9 + j * 16,
            2,
            13,
            10,
            (i + j) % 3 ? 0xc6bbff : 0xffd48a,
            true,
          )
      }
    }
    box(x, 11 + n * 24, z, w + 10, 4, d + 10, 0xcc9aff, true)
    box(x, 16 + n * 24, z, w + 4, 6, d + 4, 0x574c9b)
    box(x, 21 + n * 24, z, w - 18, 4, d - 18, navy)
  }
  hall(0, -76, 182, 77, 3)
  hall(-140, -40, 78, 144, 4)
  hall(140, -40, 78, 144, 3)
  hall(0, -65, 45, 48, 6)
  box(0, 167, -65, 35, 10, 34, 0x9488e8)
  box(0, 184, -65, 3, 30, 3, ice)
  box(12, 194, -65, 22, 12, 2, 0xb15dff, true)
  for (let x = -48; x <= 48; x += 24) box(x, 36, -22, 7, 56, 7, ice)
  box(0, 65, -22, 118, 7, 35, 0xb2aafa)
  for (let j = 0; j < 5; j++) box(0, 9 + j * 3, 11 - j * 6, 105, 3, 7, 0xcabede)
  for (let s of [-1, 1])
    for (let x of [56, 98, 140, 177]) {
      for (let z of [90, 128]) {
        box(x * s, 19, z, 5, 25, 5, 0x594065)
        box(x * s, 34, z, 23, 27, 22, 0x138d82)
        box(x * s, 51, z, 15, 15, 15, 0x4ad2ac)
      }
    }
  for (let z = 28; z < 145; z += 34)
    for (let x of [-32, 32]) {
      box(x, 24, z, 3, 34, 3, navy)
      box(x, 43, z, 7, 9, 7, 0xffe4ae, true)
    }
  for (let i = 0; i < 8; i++) {
    const x = ((i * 49 + t * 13) % 370) - 185
    box(x, 13, 46 + (i % 2) * 13, 4, 10, 4, i % 2 ? gold : cyan)
    box(x, 20, 46 + (i % 2) * 13, 4, 4, 4, 0xffcfac)
  }
}
// Geographic sphere with land sampled from Natural Earth via world-atlas.
let continents
function sphere(lon, lat, r) {
  const a = (lon * PI) / 180,
    b = (lat * PI) / 180
  return new Vector3(r * sin(a) * cos(b), r * sin(b), r * cos(a) * cos(b))
}
function coast() {
  const map = document.createElement('canvas')
  map.width = 1440
  map.height = 720
  const g = map.getContext('2d')
  g.fill(new Path2D(land), 'evenodd')
  const mask = g.getImageData(0, 0, 1440, 720).data
  continents = []
  for (let lat = -88; lat < 89; lat += 1.18)
    for (let lon = -180; lon < 180; lon += 1.18 / cos((lat * PI) / 180)) {
      if (mask[4 * (1440 * floor((90 - lat) * 4) + floor((lon + 180) * 4)) + 3] > 110)
        continents.push(sphere(lon, lat, 183))
    }
}
function track(fn, color, width = 1, front = true) {
  ctx.beginPath()
  let drawing = false
  for (let j = 0; j <= 144; j++) {
    const p = fn((j * T) / 144)
    if (front && p.z < 0) {
      drawing = false
      continue
    }
    if (drawing) ctx.lineTo(p.x, -p.y)
    else ctx.moveTo(p.x, -p.y)
    drawing = true
  }
  ctx.lineWidth = width
  ctx.strokeStyle = color
  ctx.stroke()
}
function craft(p, angle) {
  ctx.save()
  ctx.translate(p.x, -p.y)
  ctx.rotate(angle)
  ctx.scale(0.92, 0.92)
  ctx.fillStyle = '#e9f6ff'
  ctx.fillRect(-18, -2, 36, 4)
  for (let x of [-43, 13]) {
    ctx.fillStyle = '#92d5ff'
    ctx.fillRect(x, -10, 30, 20)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 2; j++) {
        ctx.fillStyle = '#2358bb'
        ctx.fillRect(x + i * 7 + 1, -9 + j * 9, 6, 8)
      }
  }
  ctx.fillStyle = '#f2a534'
  ctx.fillRect(-10, -12, 20, 24)
  ctx.fillStyle = '#ffe5a3'
  ctx.fillRect(-9, -12, 13, 24)
  ctx.beginPath()
  ctx.arc(0, 13, 10, 0, PI)
  ctx.fillStyle = '#d5ebff'
  ctx.fill()
  ctx.restore()
}
function globe(t, alarm, turn, tilt) {
  if (!continents) coast()
  camera
    .makeRotationX(0.24 + tilt)
    .multiply(yaw.makeRotationY(-1.2 + turn + t * (alarm ? 0.038 : 0.087)))
  const accent = alarm ? '#ff735f' : '#52efe8'
  glow(0, 0, 258, alarm ? '#de386a88' : '#14cfff99')
  const orbit = (a, i) =>
    new Vector3(245 * cos(a), 99 * sin(a), 215 * sin(a)).applyAxisAngle(
      new Vector3(0, 0, 1),
      i ? 0.63 : -0.52,
    )
  if (!alarm)
    for (let i = 0; i < 2; i++) {
      track((a) => orbit(a, i), '#6fefff78', 1, false)
      const p = orbit(t * 0.35 + i * 2.9, i)
      if (p.z < 0) craft(p, i ? -0.63 : 0.52)
    }
  const ocean = ctx.createRadialGradient(-64, -75, 6, 0, 0, 185)
  ocean.addColorStop(0, alarm ? '#402041' : '#135a93')
  ocean.addColorStop(0.85, alarm ? '#190f2d' : '#051848')
  ocean.addColorStop(1, alarm ? '#833249' : '#197caa')
  dot(0, 0, 185, accent)
  dot(0, 0, 183, ocean)
  for (let i = -75; i <= 75; i += 15)
    track((a) => sphere((a * 180) / PI, i, 183).applyMatrix4(camera), '#b8dcff36', 0.75)
  for (let i = 0; i < 180; i += 15)
    track((a) => sphere(i, (a * 180) / PI, 183).applyMatrix4(camera), '#b8dcff36', 0.75)
  const p = new Vector3()
  ctx.fillStyle = alarm ? '#e27984' : '#56ebcc'
  for (const v of continents) {
    p.copy(v).applyMatrix4(camera)
    if (p.z <= 0) continue
    const s = 1.25 + (1.55 * p.z) / 183
    ctx.fillRect(p.x - s / 2, -p.y - s / 2, s, s)
  }
  if (alarm) {
    // Decorative monitoring sweep and simulated signals.
    ctx.save()
    ctx.beginPath()
    ctx.arc(0, 0, 182, 0, T)
    ctx.clip()
    ctx.rotate(t * 0.65)
    for (let i = 0; i < 50; i++) {
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.arc(0, 0, 184, -i * 0.018, 0.018 - i * 0.018)
      ctx.fillStyle = 'rgba(255,70,56,' + (0.32 - i * 0.006) + ')'
      ctx.fill()
    }
    line({ x: 0, y: 0 }, { x: 183, y: 0 }, '#ffb093', 2)
    ctx.restore()
    for (const [lon, lat] of [
      [77, 23],
      [33, -6],
      [114, -6],
      [136, 35],
      [-74, 40],
      [-67, -22],
      [26, 47],
      [-122, 35],
      [-5, 15],
      [93, 51],
      [151, -33],
    ]) {
      const v = sphere(lon, lat, 184).applyMatrix4(camera)
      if (v.z < 0) continue
      glow(v.x, -v.y, 26, '#ff3419ff')
      dot(v.x, -v.y, 4, '#ffdfad')
      for (let j = 0; j < 2; j++) {
        const u = (t * 0.6 + j * 0.5 + lon + 200) % 1
        ctx.beginPath()
        ctx.arc(v.x, -v.y, 6 + u * 25, 0, T)
        ctx.strokeStyle = 'rgba(255,152,108,' + (1 - u) + ')'
        ctx.lineWidth = 2
        ctx.stroke()
      }
    }
    for (let i = 0; i < 120; i++) {
      const a = (i * T) / 120,
        r = i % 5 ? 207 : 215
      line({ x: 202 * cos(a), y: 202 * sin(a) }, { x: r * cos(a), y: r * sin(a) }, '#ff857891', 1.4)
    }
  } else {
    for (const [lon, lat] of [
      [62, -13],
      [130, 19],
      [-50, 26],
      [-151, -17],
      [8, 50],
    ]) {
      for (let j = 0; j < 4; j++) {
        track(
          (a) => {
            const r = 1 + a * 2,
              b = (j * PI) / 2 + a + t * 0.55
            return sphere(lon + r * cos(b) * 1.4, lat + r * sin(b) * 0.8, 184).applyMatrix4(camera)
          },
          '#ebffffba',
          2.2,
        )
      }
    }
    for (let i = 0; i < 2; i++) {
      track((a) => orbit(a, i), '#bcffffac', 1.2)
      const p = orbit(t * 0.35 + i * 2.9, i)
      if (p.z >= 0) craft(p, i ? -0.63 : 0.52)
    }
  }
}
export function renderModel(context, id, t, turn, tilt) {
  ctx = context
  if (id >= 2) {
    globe(t, id === 3, turn, tilt)
    return
  }
  ctx.save()
  ctx.translate(0, 40)
  camera.makeRotationX(0.52 + tilt).multiply(yaw.makeRotationY(-0.63 + turn + 0.19 * sin(t * 0.45)))
  prepare()
  if (id === 0) warehouse(t)
  else campus(t)
  sc.putImageData(image, 0, 0)
  ctx.drawImage(surface, -300, -300, 600, 600)
  for (let j = 0; j < 4; j++) {
    const pos =
      id === 0
        ? point(-150 + ((t * 42 + j * 84) % 330), 30, 98)
        : point(j % 2 ? 32 : -32, 43, j < 2 ? 130 : 96)
    const at = floor((300 - pos.y) * S) * size + floor((pos.x + 300) * S)
    if (depth[at] <= pos.z + 6) glow(pos.x, -pos.y, 23, id ? '#ffd788ad' : '#47fbffc9')
  }
  ctx.restore()
}
