// Preserve previously shared V32 chapter and plan links.
if (['#tour', '#main', '#upper', '#orbit'].includes(location.hash)) {
  location.replace('v32/' + location.hash)
}

function element(tag, text, style) {
  const el = document.createElement(tag)
  if (text) el.textContent = text
  if (style) el.className = style
  return el
}

function link(text, url, style) {
  const a = element('a', text, style)
  a.href = url
  return a
}

window.orchardStudies.forEach((study, i) => {
  const page = study.id + '/'
  const card = element('article')
  const photo = link('', page, 'photo')
  const image = element('img')
  image.alt = 'Open ' + study.id.toUpperCase()
  if (i) image.loading = 'lazy'
  image.src = study.cover
  photo.append(image)
  const info = element('div', '', 'info')
  const title = element(i ? 'h3' : 'h1')
  title.append(link(study.title, page))
  info.append(element('small', (i ? '' : 'Latest design   /   ') + study.id.toUpperCase()),
              title, element('p', study.note))
  const nav = element('nav')
  nav.append(link(i ? 'Open study →' : 'Explore in 3D →', i ? page : study.model, 'action'))
  if (study.film) nav.append(link('Walkthrough', study.film))
  if (study.pdf) nav.append(link('Plans (PDF)', study.pdf))
  if (i) nav.append(link('Compare', 'compare/?right=' + study.id))
  info.append(nav)
  card.append(photo, info)
  document.getElementById(i ? 'previous' : 'latest').append(card)
})
