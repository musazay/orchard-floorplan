'use strict'
const $ = id => document.getElementById(id)
const video = document.querySelector('video')
const chapters = $('chapters')
const stops = [...chapters.options].map(o => Number(o.value))

function playFrom(seconds) {
  video.currentTime = seconds
  video.play().catch(() => { /* Native controls remain available if playback requires a tap. */ })
}
document.querySelectorAll('[data-time]').forEach(link => {
  link.onclick = () => playFrom(Number(link.dataset.time))
})
chapters.onchange = () => playFrom(Number(chapters.value))
video.ontimeupdate = () => {
  if (document.activeElement !== chapters) {
    chapters.selectedIndex = stops.filter(t => t <= video.currentTime).length - 1
  }
}

// Keep the point under the cursor or between two fingers fixed when zooming.
const dialog = document.querySelector('dialog')
const sheet = $('sheet')
const art = sheet.querySelector('img')
const touches = new Map()
let ratio, factor
function size(k, px=sheet.clientWidth/2, py=sheet.clientHeight/2) {
  const rect = art.getBoundingClientRect()
  const dx = rect.width ? (px-rect.left)/rect.width : .5
  const dy = rect.height ? (py+sheet.offsetTop-rect.top)/rect.height : .5
  factor = Math.min(7, Math.max(1,k))
  const w = factor * Math.min(sheet.clientWidth, sheet.clientHeight*ratio)
  art.style.width = w+'px'
  art.style.height = w/ratio+'px'
  sheet.scrollLeft = (dx || 0)*w-px
  sheet.scrollTop = (dy || 0)*w/ratio-py
}
document.querySelectorAll('.enlarge').forEach(link => {
  link.onclick = event => {
    if (!dialog.showModal || event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    const img = link.querySelector('img')
    ratio = Number(img.getAttribute("width")) / Number(img.getAttribute("height"))
    art.src = link.href
    art.alt = img.alt
    $('zoomTitle').textContent = link.closest('section').querySelector('h2').textContent
    dialog.showModal()
    size(innerWidth < 700 ? 2 : 1.25)
    sheet.scrollLeft = (sheet.scrollWidth-sheet.clientWidth)/2
    sheet.scrollTop = (sheet.scrollHeight-sheet.clientHeight)/2
  }
})
$('fit').onclick = () => size(1)
$('bigger').onclick = () => size(factor*1.4)
$('smaller').onclick = () => size(factor/1.4)
$('close').onclick = () => dialog.close()
dialog.onclose = () => touches.clear()
dialog.onkeydown = e => {
  if (['+','=','-'].includes(e.key)) size(factor*(e.key==='-' ? 1/1.4 : 1.4))
}
addEventListener('resize',()=>{if(dialog.open) size(factor)})
sheet.onpointerdown = e => {
  sheet.setPointerCapture(e.pointerId)
  touches.set(e.pointerId,e)
}
sheet.onlostpointercapture = sheet.onpointercancel = sheet.onpointerup = e => touches.delete(e.pointerId)
sheet.onpointermove = e => {
  const last = touches.get(e.pointerId)
  if (!last) return
  touches.set(e.pointerId,e)
  if (touches.size === 2) {
    const p = [...touches.values()].find(t=>t.pointerId!==e.pointerId)
    const dist = t => Math.hypot(t.clientX-p.clientX,t.clientY-p.clientY)
    size(factor*dist(e)/Math.max(1,dist(last)),(e.clientX+p.clientX)/2,(e.clientY+p.clientY)/2-sheet.offsetTop)
  } else sheet.scrollBy(last.clientX-e.clientX,last.clientY-e.clientY)
}

// Keep the elevation visible until the interactive exterior is ready.
const canvas = document.querySelector('canvas')
const hint = $('hint')
function setExterior(interactive) {
  canvas.hidden = $('controls').hidden = !interactive
  $('elevation').hidden = interactive
  hint.textContent = interactive
    ? 'Drag to rotate. Pinch or use + and − to zoom.'
    : '3D is unavailable here. Open either elevation to see the house.'
}
canvas.addEventListener('webglcontextlost', () => setExterior(false))
async function showExterior() {
  try {
    await startOrbit(houseGeometry)
    setExterior(true)
  } catch {
    setExterior(false)
  }
}
showExterior()
