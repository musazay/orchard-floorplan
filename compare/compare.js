const studies = window.orchardStudies
const query = new URLSearchParams(location.search)
const sides = ['left', 'right'].map(id => document.getElementById(id))
const floors = ['first', 'upper'].map(id => document.getElementById(id))
let floor = query.get('floor') === 'upper' ? 'upper' : 'first'

sides.forEach((select, i) => {
  for (const s of studies) select.add(new Option(s.id.toUpperCase(), s.id))
  select.value = studies.find(s => s.id === query.get(select.id))?.id || studies[i].id
  select.onchange = () => draw(i)
})
floors.forEach(button => {
  button.onclick = () => { floor = button.id; draw() }
})

function draw(changed = 0) {
  if (sides[0].value === sides[1].value) {
    sides[1 - changed].value = studies.find(s => s.id !== sides[changed].value).id
  }
  const pair = sides.map(select => studies.find(s => s.id === select.value))
  const onlyMain = pair.some(s => !s.upper)
  if (onlyMain) floor = 'first'
  floors[1].disabled = onlyMain
  for (const b of floors) b.setAttribute('aria-pressed', String(b.id === floor))
  document.getElementById('hint').textContent =
    (onlyMain ? 'V0 has only a main floor. ' : '') +
    'Select a plan for full resolution. Each drawing fits its panel, so scales can differ.'
  sides.forEach((select, i) => {
    const study = pair[i]
    const section = select.closest('section')
    section.querySelector('.tools a').href = '../' + study.id + '/'
    const sheet = section.querySelector('.sheet')
    const img = sheet.querySelector('img')
    img.alt = study.id.toUpperCase() + (floor === 'first' ? ' main floor' : ' upper floor')
    img.src = sheet.href = '../' + study[floor]
    query.set(select.id, study.id)
  })
  query.set('floor', floor)
  if (location.protocol.startsWith('http')) history.replaceState(null, '', '?' + query)
}
draw()
