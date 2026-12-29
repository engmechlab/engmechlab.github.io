(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const compact = matchMedia('(max-width:900px)')
  const bar = document.querySelector('.mast')
  const nav = document.querySelector('nav')
  const strip = document.querySelector('.chapters')
  const links = [...document.querySelectorAll('.chapters a')]
  const sections = links.map(link => document.getElementById(link.hash.slice(1)))
  let active = -1
  let frame = 0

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
    if (!nav || frame) return
    const limit = offset() + 8
    highlight(sections.reduce((current, s, i) =>
      s.getBoundingClientRect().top <= limit ? i : current, 0))
  }

  function cancel() {
    if (!frame) return
    cancelAnimationFrame(frame)
    frame = 0
    track()
  }

  function move(target) {
    cancelAnimationFrame(frame)
    const start = scrollY
    const end = target.id === 'top' ? 0 : Math.max(0, Math.min(
      document.documentElement.scrollHeight - innerHeight,
      start + target.getBoundingClientRect().top - offset()))
    const delta = end - start
    const duration = Math.min(2350, 720 + 12 * Math.sqrt(Math.abs(delta)))
    const begin = performance.now()
    if (nav) highlight(Math.max(0, sections.indexOf(target)))
    function step(now) {
      const t = reduced.matches || Math.abs(delta) < 2 ? 1 :
        Math.max(0, Math.min(1, (now - begin) / duration))
      // Smootherstep starts and ends with zero velocity and acceleration.
      const progress = t*t*t*(10 + t*(-15 + 6*t))
      window.scrollTo(0, start + delta * progress)
      if (t < 1) {
        frame = requestAnimationFrame(step)
        return
      }
      frame = 0
      if (!target.hasAttribute('tabindex')) {
        target.tabIndex = -1
        target.addEventListener('blur', () => target.removeAttribute('tabindex'), {once:true})
      }
      target.focus({preventScroll:true})
      track()
    }
    frame = requestAnimationFrame(step)
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]')
    if (!link || event.defaultPrevented || event.button || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return
    const target = document.getElementById(link.hash.slice(1))
    if (!target) return
    event.preventDefault()
    if (location.hash !== link.hash) history.pushState(null, '', link.hash)
    move(target)
  })
  for (const type of ['wheel','touchstart','pointerdown','popstate']) {
    addEventListener(type, cancel, {passive:true})
  }
  addEventListener('keydown', e => {
    if (['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' ','Escape'].includes(e.key)) cancel()
  })
  addEventListener('resize', () => { cancel(); active = -1; track() })
  addEventListener('scroll', track, {passive:true})
  track()
})()
