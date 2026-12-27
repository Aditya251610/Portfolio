const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const context = (c) => {
  const w = c.offsetWidth, h = c.offsetHeight, k = Math.min(2, window.devicePixelRatio || 1), g = c.getContext('2d')
  c.width = w * k; c.height = h * k; g.scale(k, k)
  return { w, h, g }
}

// Revoking the token turns Luffy into screentone dots. Returns a function that stops it.
export function dust(c, img) {
  if (!c || !img || reduced() || !img.complete) return () => {}
  const S = 7, iw = img.offsetWidth, ih = img.offsetHeight, ox = img.offsetLeft, oy = img.offsetTop, nx = Math.ceil(iw / S), ny = Math.ceil(ih / S)
  const o = document.createElement('canvas')
  o.width = nx; o.height = ny
  const q = o.getContext('2d')
  q.drawImage(img, 0, 0, nx, ny)
  const px = q.getImageData(0, 0, nx, ny).data
  const { w, h, g } = context(c), dots = []
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    const n = (y * nx + x) * 4
    if (px[n + 3] < 120) continue
    dots.push({ x: ox + (x + 0.5) * S, y: oy + (y + 0.5) * S, d: (x / nx) * 420 + Math.random() * 160, vx: 40 + Math.random() * 130, vy: -50 - Math.random() * 130, c: `rgb(${px[n]},${px[n + 1]},${px[n + 2]})` })
  }
  const t0 = performance.now()
  let raf
  const draw = (now) => {
    const t = now - t0
    g.clearRect(0, 0, w, h)
    for (const p of dots) {
      const a = Math.max(0, t - p.d) / 1000, r = 5 * (1 - a / 0.8)
      if (r <= 0) continue
      g.fillStyle = p.c; g.beginPath(); g.arc(p.x + p.vx * a, p.y + p.vy * a, a ? Math.min(r, 3.9) : r, 0, 7); g.fill()
    }
    if (t < 1400) raf = requestAnimationFrame(draw); else g.clearRect(0, 0, w, h)
  }
  draw(t0)
  return () => { cancelAnimationFrame(raf); g.clearRect(0, 0, w, h) }
}

// The message bends into a sheet and slips into the snail's phone.
export function letter(c) {
  if (!c || reduced()) return () => {}
  const root = c.parentElement, img = root.querySelector('.snail img'), box = root.querySelector('.formbox')
  const { w, h, g } = context(c)
  const R = root.getBoundingClientRect(), I = img.getBoundingClientRect()
  const tx = I.left - R.left + I.width * 0.7, ty = I.top - R.top + I.height * 0.2
  const X = box.offsetLeft + 2, Y = box.offsetTop + 2, W = box.offsetWidth - 4, H = box.offsetHeight - 4, down = Y > h / 3
  const cl = (n) => Math.max(0, Math.min(1, n)), sm = (n) => { const q = cl(n); return q * q * (3 - 2 * q) }
  const far = down ? Y + H - ty : X + W - tx
  const map = (u, v, t) => {
    const pinch = sm(t / 0.45), slide = Math.pow(cl((t - 0.18) / 0.82), 2.2)
    let x = X + u * W, y = Y + v * H
    if (down) { y += (ty - y) * slide; x = tx + (x - tx) * (1 - pinch * (1 - sm((y - ty) / far))) }
    else { x += (tx - x) * slide; y = ty + (y - ty) * (1 - pinch * (1 - sm((x - tx) / far))) }
    return [x, y]
  }
  const edge = (u0, v0, u1, v1, t) => { for (let i = 0; i <= 22; i++) { const q = i / 22; g.lineTo(...map(u0 + (u1 - u0) * q, v0 + (v1 - v0) * q, t)) } }
  const quad = (u0, v0, u1, v1, t) => { g.beginPath(); edge(u0, v0, u1, v0, t); edge(u1, v0, u1, v1, t); edge(u1, v1, u0, v1, t); edge(u0, v1, u0, v0, t); g.closePath() }
  const t0 = performance.now()
  let raf
  const draw = (now) => {
    const t = (now - t0) / 780
    g.clearRect(0, 0, w, h)
    if (t >= 1) return
    quad(0, 0, 1, 1, t); g.fillStyle = '#FFFEFA'; g.fill(); g.strokeStyle = '#15110F'; g.lineWidth = 4; g.lineJoin = 'round'; g.stroke()
    g.fillStyle = '#15110F'
    for (const [y, x] of [[0.16, 0.5], [0.28, 0.72], [0.42, 0.9], [0.5, 0.86], [0.58, 0.9], [0.66, 0.6]]) { quad(0.1, y, x, y + 0.018, t); g.fill() }
    raf = requestAnimationFrame(draw)
  }
  draw(t0)
  return () => cancelAnimationFrame(raf)
}

// Tags that can be picked up and thrown.
export function throwable(pool) {
  const tags = new Map()
  let held = null, heldEl = null, last = null, raf
  const at = (e) => { const r = pool.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top } }
  const place = (el, b) => { el.style.transform = `translate(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px) rotate(${(b.x * 0.04).toFixed(1)}deg)` }
  const step = () => {
    let live = false
    const W = pool.clientWidth, H = pool.clientHeight
    tags.forEach((b, el) => {
      if (b === held || (!b.vx && !b.vy)) return
      b.x += b.vx; b.y += b.vy; b.vx *= 0.955; b.vy *= 0.955
      const l = -el.offsetLeft, t = -el.offsetTop, r = l + W - el.offsetWidth, d = t + H - el.offsetHeight
      if (b.x < l) { b.x = l; b.vx = Math.abs(b.vx) * 0.7 } else if (b.x > r) { b.x = r; b.vx = -Math.abs(b.vx) * 0.7 }
      if (b.y < t) { b.y = t; b.vy = Math.abs(b.vy) * 0.7 } else if (b.y > d) { b.y = d; b.vy = -Math.abs(b.vy) * 0.7 }
      if (Math.hypot(b.vx, b.vy) < 0.15) { b.vx = 0; b.vy = 0 } else live = true
      place(el, b)
    })
    if (live) raf = requestAnimationFrame(step)
  }
  const grab = (e) => {
    const el = e.target.closest('.tag')
    if (!el) return
    const b = tags.get(el) || { x: 0, y: 0, vx: 0, vy: 0 }
    tags.set(el, b)
    b.vx = 0; b.vy = 0; held = b; heldEl = el; last = at(e)
    pool.setPointerCapture(e.pointerId)
  }
  const move = (e) => {
    if (!held) return
    const p = at(e)
    held.vx = p.x - last.x; held.vy = p.y - last.y; held.x += held.vx; held.y += held.vy; last = p
    place(heldEl, held)
  }
  const drop = () => {
    if (!held) return
    const cap = (n) => (reduced() ? 0 : Math.max(-26, Math.min(26, n)))
    held.vx = cap(held.vx); held.vy = cap(held.vy); held = null
    cancelAnimationFrame(raf); raf = requestAnimationFrame(step)
  }
  const on = [['pointerdown', grab], ['pointermove', move], ['pointerup', drop], ['pointercancel', drop]]
  on.forEach(([n, f]) => pool.addEventListener(n, f))
  return () => { cancelAnimationFrame(raf); on.forEach(([n, f]) => pool.removeEventListener(n, f)) }
}
