// Illustrative lattice and deflection families, independent of the FEM solver.
function draw(canvas) {
  const dpr = Math.min(devicePixelRatio, 3)
  canvas.width = Math.round(canvas.clientWidth * dpr)
  canvas.height = Math.round(canvas.clientHeight * dpr)
  const ctx = canvas.getContext('2d')
  ctx.scale(canvas.width / 520, canvas.height / 185)
  ctx.translate(260, 92.5)
  if (canvas.id === 'cell') {
    const r = 24, h = Math.sqrt(3) * r
    for (let i = -9; i <= 9; i++) {
      for (let j = -5; j <= 5; j++) {
        const u = i * 1.5 * r, v = (j + (i % 2) / 2) * h
        const center = i === 0 && j === 0
        ctx.beginPath()
        for (let k = 0; k <= 6; k++) {
          const x = u + r * Math.cos(k * Math.PI / 3)
          const y = v + r * Math.sin(k * Math.PI / 3)
          const weight = Math.exp(-x*x/23000 - y*y/15000)
          ctx.lineTo(x * (1 + .36 * weight), y * (1 - .33 * weight) + 30 * Math.sin(x/65) * weight)
        }
        ctx.strokeStyle = center ? '#861f41' : 'rgba(134,31,65,' + (.12+.5*Math.exp(-u*u/31000)) + ')'
        ctx.lineWidth = center ? 2.5 : .75
        if (center) {ctx.fillStyle = '#861f4115'; ctx.fill()}
        ctx.stroke()
      }
    }
  } else {
    for (let i = -12; i <= 12; i++) {
      const height = 6*i
      ctx.beginPath()
      ctx.moveTo(-219,0)
      ctx.bezierCurveTo(-155,0,-72,height,0,height)
      ctx.bezierCurveTo(72,height,155,0,219,0)
      ctx.lineWidth = i === -10 ? 2.6 : .95
      ctx.strokeStyle = i === -10 ? '#861f41' : '#bb5325aa'
      ctx.stroke()
    }
    ctx.fillStyle = '#861f41'
    for (const [x,y] of [[-219,0],[0,-60],[219,0]]) {
      ctx.beginPath()
      ctx.arc(x,y,4,0,2*Math.PI)
      ctx.fill()
    }
  }
}
document.querySelectorAll('canvas').forEach(canvas => {
  new ResizeObserver(() => draw(canvas)).observe(canvas)
})
