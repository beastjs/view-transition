// Sample successive poses of a rounded plane. Keep animation ticks local to
// the canvas so they never cause an Octane commit during a view transition.
export function mountMotion(canvas: HTMLCanvasElement, scrub: HTMLInputElement) {
  const ctx = canvas.getContext('2d')!
  const accent = getComputedStyle(canvas).getPropertyValue('--accent').trim()
  const mix = (amount: number, other = 'white') => `color-mix(in srgb, ${accent} ${amount}%, ${other})`
  // The trail's colors only depend on the position in the stack.
  const trail = Array.from({ length: 22 }, (_, i) => {
    const t = i / 22
    return {
      rim: mix(100 - 62 * t * t),
      top: mix(10 + 80 * t ** 3, 'transparent'),
      middle: `color-mix(in srgb, ${mix(48, 'black')} ${5 + 55 * t ** 2}%, transparent)`,
      bottom: mix(83 * t ** 2, 'transparent')
    }
  })
  let time = 0.32
  let rate = 1
  let last = 0
  let frame = 0
  let visible = false
  let paused = true

  function draw() {
    const phase = time * 2 * Math.PI
    ctx.setTransform(canvas.width / 640, 0, 0, canvas.height / 400, 0, 0)
    ctx.clearRect(0, 0, 640, 400)
    const glow = ctx.createRadialGradient(409, 190, 0, 409, 190, 188)
    glow.addColorStop(0, mix(30, 'transparent'))
    glow.addColorStop(1, mix(0.001, 'transparent'))
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, 640, 400)

    for (let i = 0; i <= 22; i++) {
      const t = i / 22
      const wave = Math.sin(phase - t * 4)
      const s = 116 + 77 * t + wave * 12
      const x = 97 + 388 * t + 18 * Math.cos(phase + t * 4)
      const y = 267 - 123 * t + Math.sin(t * 2 * Math.PI) * 37 + wave * 20
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(-0.38 + t * 0.62 + Math.sin(phase - t * 5) * 0.26)
      ctx.transform(0.94 - 0.38 * Math.sin(t * Math.PI), 0, 0.14 * wave, 1, 0, 0)
      ctx.beginPath()
      ctx.roundRect(-s / 2, -s / 2, s, s, s * 0.21)
      const face = ctx.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2)
      if (i === 22) {
        face.addColorStop(0, mix(32))
        face.addColorStop(0.21, mix(73))
        face.addColorStop(0.55, accent)
        face.addColorStop(0.85, mix(75, '#c60038'))
        face.addColorStop(1, mix(88))
      } else {
        ctx.globalAlpha = 0.26 + t * 0.74
        face.addColorStop(0, trail[i].top)
        face.addColorStop(0.45, trail[i].middle)
        face.addColorStop(1, trail[i].bottom)
      }
      ctx.fillStyle = face
      ctx.fill()
      if (i === 22) {
        const light = ctx.createRadialGradient(-s * 0.18, -s * 0.72, 0, -s * 0.18, -s * 0.72, s * 0.97)
        light.addColorStop(0, '#fff0e2a8')
        light.addColorStop(0.58, '#ffb5b514')
        light.addColorStop(0.72, '#fff5ed22')
        light.addColorStop(0.73, '#fff5ed00')
        ctx.fillStyle = light
        ctx.fill()
      }
      const edge = ctx.createLinearGradient(0, -s / 2, 0, s / 2)
      edge.addColorStop(0, i === 22 ? mix(14) : trail[i].rim)
      edge.addColorStop(0.33, mix(85))
      edge.addColorStop(0.75, accent)
      edge.addColorStop(1, i === 22 ? mix(60) : mix(90))
      ctx.strokeStyle = edge
      ctx.lineWidth = 1.15 + t * 0.65
      ctx.stroke()
      ctx.restore()
    }
    scrub.value = String(time * 1000)
    scrub.style.setProperty('--position', `${time * 100}%`)
  }

  function animate(now: number) {
    if (last) time = (time + (Math.min(now - last, 50) * rate) / 9000) % 1
    last = now
    draw()
    frame = requestAnimationFrame(animate)
  }
  function sync() {
    cancelAnimationFrame(frame)
    last = 0
    if (!paused && visible) frame = requestAnimationFrame(animate)
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  })
  observer.observe(canvas)
  const resize = new ResizeObserver(() => {
    canvas.width = Math.min(1800, canvas.clientWidth * Math.max(2, devicePixelRatio))
    canvas.height = (canvas.width * 400) / 640
    draw()
  })
  resize.observe(canvas)
  return {
    pause(value: boolean) {
      paused = value
      sync()
    },
    seek(value: number) {
      time = value / 1000
      draw()
    },
    speed(value: number) {
      rate = value
    },
    destroy() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      resize.disconnect()
    }
  }
}
