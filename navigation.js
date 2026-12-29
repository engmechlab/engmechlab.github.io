(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const compact = matchMedia('(max-width:900px)')
  const bar = document.querySelector('.mast')
  const nav = document.querySelector('nav')
  const strip = document.querySelector('.chapters')
  const links = [...document.querySelectorAll('.chapters a')]
  const sections = links.map(link => document.getElementById(link.hash.slice(1)))
  let active = -1

  function offset() {
    return bar.offsetHeight + (nav && compact.matches ? nav.offsetHeight : 0)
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
    const behavior = reduced.matches ? 'instant' : 'smooth'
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
    if (!nav) return
    const limit = offset() + 8
    highlight(sections.reduce((current, s, i) =>
      s.getBoundingClientRect().top <= limit ? i : current, 0))
  }

  addEventListener('resize', () => { active = -1; track() })
  addEventListener('scroll', track, {passive:true})
  track()
})()
