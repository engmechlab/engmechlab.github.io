(() => {
  const compact = matchMedia('(max-width:900px)')
  const bar = document.querySelector('.mast')
  const nav = document.querySelector('nav')
  const strip = document.querySelector('.chapters')
  const links = [...document.querySelectorAll('.chapters a')]
  const sections = links.map(link => document.getElementById(link.hash.slice(1)))
  let active = -1
  if (!nav) return
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let frame = 0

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
    if (frame) return
    // The last section can be shorter than the viewport.
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 1) {
      highlight(sections.length - 1)
      return
    }
    const limit = offset() + 8
    highlight(sections.reduce((current, s, i) =>
      s.getBoundingClientRect().top <= limit ? i : current, 0))
  }

  // Preserve native scrolling in Chromium. Limit peak speed on long WebKit scrolls.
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

    // Integrate smooth acceleration and braking around a steady cruise.
    // Longer trips spend more time cruising to limit pixels per frame.
    function ease(t, distance) {
      const long = Math.min(1, distance / 8000)
      const accel = .28 - .10 * long
      const brake = .50 - .20 * long
      const speed = 1 / (1 - (accel + brake) / 2)
      const ramp = u => u*u*u*(1 - u/2)
      if (t < accel) return speed * accel * ramp(t / accel)
      if (t > 1 - brake) return 1 - speed * brake * ramp((1 - t) / brake)
      return speed * (t - accel / 2)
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
      const distance = Math.abs(delta)
      const duration = Math.min(1500, 16.67 * Math.sqrt(distance))
      if (nav) highlight(Math.max(0, sections.indexOf(target)))
      let elapsed = 0
      let previous = null
      function step(now) {
        // A late frame should not cause a large catch-up jump.
        elapsed += previous === null ? 0 : Math.min(35, now - previous)
        previous = now
        if (elapsed < duration && !reduced.matches) {
          window.scrollTo(0, start + delta * ease(elapsed / duration, distance))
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
