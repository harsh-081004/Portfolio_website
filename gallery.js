import projects from './projects.js'
import { renderModel } from './models.js'
const $ = (s) => document.querySelector(s)
const link = (url, label, cls) =>
  '<a class="' + cls + '" href="' + url + '" target="_blank" rel="noopener">' + label + '</a>'
const category = { Data: 'Data engineering', ML: 'Machine learning', Web: 'Web apps' }
function show(p) {
  $('#detail').innerHTML =
    '<div class="label">' +
    category[p.cat] +
    '</div><h2 id="project-name">' +
    p.name +
    '</h2><p>' +
    p.intro +
    '</p><p>' +
    p.body +
    '</p><strong>' +
    p.tech +
    '</strong><div>' +
    link(p.url, 'View on GitHub', 'repo') +
    (p.live ? link(p.live, 'Open live demo', 'visit') : '') +
    '</div>'
  $('dialog').showModal()
}
$('#close').onclick = () => $('dialog').close()
$('dialog').onclick = (e) => {
  if (e.target === $('dialog')) {
    const r = e.target.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      e.target.close()
  }
}
const articles = projects.slice(0, 4).map((p) => {
  const a = document.createElement('article')
  a.innerHTML =
    '<div class="label">' +
    category[p.cat] +
    '</div><h2>' +
    p.name +
    '</h2><p>' +
    p.intro +
    '</p><strong>' +
    p.tech +
    '</strong><button>Explore project</button>'
  if (p.live) {
    const actions = document.createElement('div')
    actions.className = 'featureActions'
    actions.append(a.querySelector('button'))
    actions.insertAdjacentHTML('beforeend', link(p.live, 'Open live demo', 'visit'))
    a.append(actions)
  }
  a.querySelector('button').onclick = () => show(p)
  $('#features').append(a)
  return a
})
for (const [key, title] of Object.entries({ All: 'All', Live: 'Live demos', ...category })) {
  const b = document.createElement('button')
  b.textContent = title
  b.onclick = () => {
    for (const option of $('#filters').children) option.setAttribute('aria-pressed', option === b)
    $('#list').replaceChildren()
    for (const p of projects.filter(
      (p) => key === 'All' || key === p.cat || p.also?.includes(key) || (key === 'Live' && p.live),
    )) {
      const row = document.createElement('button')
      row.className = 'row'
      row.dataset.category = p.cat
      row.innerHTML =
        '<b>' +
        p.name +
        '</b>' +
        '<small>' +
        p.tech +
        '</small><em>' +
        (p.live ? 'Live demo' : 'Details') +
        '</em>'
      row.onclick = () => show(p)
      $('#list').append(row)
    }
  }
  $('#filters').append(b)
  if (key === 'Live') $('#quick').onclick = () => b.click()
  if (key === 'All') b.click()
}
const c = $('#cloud'),
  ctx = c.getContext('2d')
let time = 0,
  last = 0,
  active = -1,
  old = -1,
  mix = 1,
  dirty = true,
  drag = null
const views = articles.map(() => ({ turn: 0, zoom: 1, tilt: 0 }))
const view = () => views[Math.max(0, active)]
const clamp = (n, a, b) => Math.max(a, Math.min(n, b))
function zoom(amount) {
  view().zoom = clamp(view().zoom + amount, 0.75, 1.75)
  dirty = true
}
function resetView() {
  Object.assign(view(), { turn: 0, tilt: 0, zoom: 1 })
  dirty = true
}
c.onpointerdown = (e) => {
  drag = [e.clientX, e.clientY]
  c.setPointerCapture(e.pointerId)
}
c.onpointermove = (e) => {
  if (!drag) return
  view().turn += (e.clientX - drag[0]) * 0.009
  view().tilt = clamp(view().tilt + (e.clientY - drag[1]) * 0.005, -0.32, 0.46)
  drag = [e.clientX, e.clientY]
  dirty = true
}
c.onlostpointercapture = () => (drag = null)
c.onkeydown = (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') view().turn += e.key === 'ArrowLeft' ? -0.2 : 0.2
  else if (['=', '+', '-'].includes(e.key)) zoom(e.key === '-' ? -0.25 : 0.25)
  else if (e.key === '0') resetView()
  else return
  e.preventDefault()
  dirty = true
}
for (const event of ['scroll', 'resize'])
  addEventListener(event, () => (dirty = true), { passive: true })
new MutationObserver(() => (dirty = true)).observe(document.body, { attributes: true })
function draw(now) {
  requestAnimationFrame(draw)
  const paused = document.body.dataset.paused === 'true'
  if (now - last < 33 || (paused && !dirty) || document.hidden) return
  const { width, height, top, bottom } = c.getBoundingClientRect()
  if (bottom <= 0 || top > innerHeight || !width) return
  const dt = Math.min(64, now - last)
  last = now
  dirty = false
  const ratio = Math.min(devicePixelRatio, 2),
    mobile = innerWidth <= 760
  if (c.width !== Math.round(width * ratio) || c.height !== Math.round(height * ratio)) {
    c.width = Math.round(width * ratio)
    c.height = Math.round(height * ratio)
  }
  const focus = innerHeight * (mobile ? 0.7 : 0.5)
  let idx = 0
  articles.forEach((a, i) => {
    if (a.getBoundingClientRect().top <= focus) idx = i
  })
  if (active !== idx) {
    old = active
    active = idx
    mix = old < 0 ? 1 : 0
    c.setAttribute(
      'aria-label',
      projects[idx].name +
        ' interactive 3D model. Drag or use left and right arrows to rotate, plus and minus to zoom.',
    )
  }
  if (!paused) time += dt * 0.001
  mix = paused ? 1 : Math.min(1, mix + dt / 650)
  const ease = mix * mix * (3 - 2 * mix),
    scale = Math.min(width, height - (mobile ? 18 : 90)) / 600
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, c.width, c.height)
  ctx.setTransform(
    scale * ratio,
    0,
    0,
    scale * ratio,
    c.width / 2,
    c.height / 2,
  )
  function paint(id, f, shift) {
    if (f <= 0) return
    ctx.save()
    ctx.globalAlpha = f
    ctx.translate(0, shift * 80)
    const k = views[id].zoom * (0.7 + 0.3 * f)
    ctx.scale(k, k)
    renderModel(ctx, id, time, views[id].turn + shift * 0.95, views[id].tilt)
    ctx.restore()
  }
  paint(old, 1 - ease, -ease)
  paint(idx, ease, 1 - ease)
}
requestAnimationFrame(draw)
