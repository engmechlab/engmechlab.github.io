(() => {
  const compact = matchMedia('(max-width:900px)')
  const bar = document.querySelector('.mast')
  const nav = document.querySelector('nav')
  const strip = document.querySelector('.chapters')
  const links = [...document.querySelectorAll('.chapters a')]
  const sections = links.map(link => document.getElementById(link.hash.slice(1)))
  let active = -1
  if (!nav) return

  function offset() {
    return bar.offsetHeight + (compact.matches ? nav.offsetHeight : 0)
  }

  function highlight(index) {
    if (index === active || index < 0) return
    active = index
    links.forEach((link, i) => {
      link.classList.toggle('active', i === index)
      if (i === index) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    })
    const item = links[index]
    const behavior = 'instant'
    if (compact.matches) {
      strip.scrollTo({left:item.offsetLeft - (strip.clientWidth - item.offsetWidth)/2, behavior})
    } else {
      const y = item.offsetTop - nav.scrollTop
      if (y < 0 || y + item.offsetHeight > nav.clientHeight) {
        nav.scrollTo({top:item.offsetTop - nav.clientHeight/2, behavior})
      }
    }
  }

  function track() {

    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 1) {
      highlight(sections.length - 1)
      return
    }
    const limit = offset() + 8
    highlight(sections.reduce((current, s, i) =>
      s.getBoundingClientRect().top <= limit ? i : current, 0))
  }

  // The last section can be shorter than the viewport.
  addEventListener('hashchange', track)
  addEventListener('resize', () => { active = -1; track() })
  addEventListener('scroll', track, {passive:true})
  track()
})()

// Only overflowing equations, tables and listings need a keyboard scroll stop.
const scrollRegions = new ResizeObserver(entries => {
  for (const {target} of entries) {
    if (target.scrollWidth > target.clientWidth) target.tabIndex = 0
    else target.removeAttribute('tabindex')
  }
})
document.querySelectorAll('.katex-display, .scroll, pre').forEach(region => scrollRegions.observe(region))
