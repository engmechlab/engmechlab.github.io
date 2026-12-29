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

  // Preserve native scrolling in Chromium. Match its timing in Safari/WebKit.
  const webkit = /AppleWebKit/.test(navigator.userAgent) &&
    !/(Chrome|Chromium|Edg)\//.test(navigator.userAgent)
  if (webkit) {
    document.documentElement.style.scrollBehavior = 'auto'

    function cancel() {
      if (!frame) return
      cancelAnimationFrame(frame)
      frame = 0
      track()
    }

    // Solve the time coordinate of cubic-bezier(.42,0,0,1).
    function ease(time) {
      let lo = 0, hi = 1
      for (let i = 0; i < 14; i++) {
        const u = (lo + hi) / 2
        if (1.26*u*(1-u)**2 + u**3 < time) lo = u
        else hi = u
      }
      const u = (lo + hi) / 2
      return u*u*(3 - 2*u)
    }

    document.addEventListener('click', event => {
      const link = event.target.closest('a[href^="#"]')
      if (!link || event.defaultPrevented || event.button || event.metaKey ||
          event.ctrlKey || event.shiftKey || event.altKey || reduced.matches) return
      const target = document.getElementById(link.hash.slice(1))
      if (!target) return
      event.preventDefault()
      cancelAnimationFrame(frame)
      if (location.hash !== link.hash) history.pushState(null, '', link.hash)
      const start = scrollY
      const end = target.id === 'top' ? 0 : Math.max(0, Math.min(
        document.documentElement.scrollHeight - innerHeight,
        start + target.getBoundingClientRect().top - offset()))
      const delta = end - start
      const duration = Math.min(1500, 16.67 * Math.sqrt(Math.abs(delta)))
      if (nav) highlight(Math.max(0, sections.indexOf(target)))
      const begin = performance.now()
      function step(now) {
        const elapsed = Math.max(0, now - begin)
        if (elapsed < duration && !reduced.matches) {
          window.scrollTo(0, start + delta * ease(elapsed / duration))
          frame = requestAnimationFrame(step)
          return
        }
        frame = 0
        window.scrollTo(0, end)
        if (!target.hasAttribute('tabindex')) {
          target.tabIndex = -1
          target.addEventListener('blur', () => target.removeAttribute('tabindex'), {once:true})
        }
        target.focus({preventScroll:true})
        track()
      }
      frame = requestAnimationFrame(step)
    })
    for (const type of ['wheel','touchstart','pointerdown','popstate']) {
      addEventListener(type, cancel, {passive:true})
    }
    addEventListener('keydown', e => {
      if (['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' ','Escape'].includes(e.key)) cancel()
    })
  }

  addEventListener('resize', () => { active = -1; track() })
  addEventListener('scroll', track, {passive:true})
  track()
})()
