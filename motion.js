// A single decorative graphic, animated as a layer rather than redrawn per frame.
const ribbon = document.querySelector('.ribbon')
const paths = Array.from(
  { length: 29 },
  (_, i) =>
    '<path d="M0 ' +
    (135 + 4 * i) +
    ' C210 ' +
    (380 - 7 * i) +
    ' 410 ' +
    (-45 + i * 10) +
    ' 720 ' +
    (90 + 4 * i) +
    '"/>',
)
ribbon.innerHTML =
  '<svg viewBox="0 0 720 340" fill="none" stroke="url(#spectrum-wave)" stroke-width="1"><defs><linearGradient id="spectrum-wave"><stop stop-color="#f26052"/><stop offset=".6" stop-color="#ffa447"/><stop offset="1" stop-color="#fee27c"/></linearGradient></defs><g opacity=".47">' +
  paths.join('') +
  '</g></svg>'

const clock = document.querySelector('.clock time')
const formatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
})
let timer
function tick() {
  clearTimeout(timer)
  if (document.hidden) return
  const value = formatter.format(new Date())
  clock.dateTime = value
  clock.textContent = value
  clock.setAttribute('aria-label', 'Local time in Bengaluru, ' + value)
  timer = setTimeout(tick, 60050 - (Date.now() % 60000))
}
tick()
document.addEventListener('visibilitychange', tick)

if ('IntersectionObserver' in window) {
  const once = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          entry.target.classList.add('enter')
          once.unobserve(entry.target)
        }
    },
    { threshold: 0.08 },
  )
  document
    .querySelectorAll('#archive h2,#filters,.bio,.clock,#contact h2,#contact p,.email')
    .forEach((el) => once.observe(el))
}
const list = document.querySelector('#list')
new MutationObserver(() => {
  list.classList.remove('refresh')
  requestAnimationFrame(() => requestAnimationFrame(() => list.classList.add('refresh')))
}).observe(list, { childList: true })
// Do not replay completed entrances after a pause or a motion setting change.
document.addEventListener('animationend', (event) => {
  if (event.animationName !== 'arrive') return
  event.target.classList.remove('enter')
  if (event.target.parentElement === list) list.classList.remove('refresh')
})

// Retain selectable text and paint only while there are particles in flight.
const nameHeading = document.querySelector('h1')
const trail = document.createElement('canvas')
trail.className = 'name-trail'
trail.setAttribute('aria-hidden', 'true')
nameHeading.append(trail)
const ink = trail.getContext('2d')
const palette = ['#00604b', '#ac254b', '#f35c2d', '#ed952e', '#ffcc3a', '#a95982']
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
let particles = [],
  raf = 0,
  lastPoint = null,
  box,
  density
function measure() {
  box = trail.getBoundingClientRect()
  density = Math.min(devicePixelRatio, 2)
  trail.width = Math.round(box.width * density)
  trail.height = Math.round(box.height * density)
  ink.setTransform(density, 0, 0, density, 0, 0)
}
function scatter(x, y, count) {
  const born = performance.now()
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2
    const speed = 25 + Math.random() * 77
    particles.push({
      x,
      y,
      born,
      dx: Math.cos(a) * speed,
      dy: Math.sin(a) * speed - 13,
      life: 420 + Math.random() * 480,
      size: 2.6 + Math.random() * 4.5,
      angle: a,
      color: palette[Math.floor(Math.random() * palette.length)],
      kind: Math.floor(Math.random() * 5),
    })
  }
  if (particles.length > 135) particles.splice(0, particles.length - 135)
  if (!raf) raf = requestAnimationFrame(paintTrail)
}
function paintTrail(now) {
  ink.clearRect(0, 0, box.width, box.height)
  particles = particles.filter((p) => now - p.born < p.life && !reduce.matches)
  for (const p of particles) {
    const age = Math.max(0, (now - p.born) / p.life)
    const k = 1 - (1 - age) ** 2.5
    const r = p.size * (1 - age * 0.67)
    ink.save()
    ink.translate(p.x + p.dx * k, p.y + p.dy * k + age * age * 24)
    ink.rotate(p.angle + age * 3)
    ink.globalAlpha = Math.min(1, (1 - age) * 2)
    ink.fillStyle = p.color
    if (p.kind === 0) {
      for (let j = 0; j < 4; j++) {
        ink.fillRect(-r * 0.23, -r * 1.4, r * 0.46, 2.8 * r)
        ink.rotate(Math.PI / 4)
      }
    } else if (p.kind === 1) ink.fillRect(-r * 0.75, -r * 0.75, r * 1.5, r * 1.5)
    else {
      ink.beginPath()
      ink.arc(0, 0, r, 0, p.kind === 2 ? Math.PI : 2 * Math.PI)
      ink.fill()
    }
    ink.restore()
  }
  raf = particles.length ? requestAnimationFrame(paintTrail) : 0
}
function emit(e, burst) {
  if (reduce.matches) return
  if (!box) measure()
  const rect = trail.getBoundingClientRect()
  const x = e.clientX - rect.left,
    y = e.clientY - rect.top
  const d = lastPoint ? Math.hypot(x - lastPoint.x, y - lastPoint.y) : 0
  if (!burst && d < 6) return
  if (burst) scatter(x, y, 18)
  else {
    const steps = Math.min(7, Math.ceil(d / 10))
    for (let i = 1; i <= steps; i++)
      scatter(x + (lastPoint.x - x) * (1 - i / steps), y + (lastPoint.y - y) * (1 - i / steps), 3)
  }
  lastPoint = { x, y }
}
nameHeading.addEventListener('pointerenter', (e) => {
  if (e.pointerType !== 'touch') emit(e, true)
})
nameHeading.addEventListener('pointerdown', (e) => emit(e, true))
nameHeading.addEventListener('pointermove', (e) => emit(e, false))
nameHeading.addEventListener('pointerleave', () => {
  lastPoint = null
})
window.addEventListener('resize', () => {
  box = null
  lastPoint = null
  if (raf) measure()
})
