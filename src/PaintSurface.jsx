import React, { useRef, useEffect } from 'react'

export const finishes = [
  {
    name: 'Vermilion',
    ink: '#d84219',
    swatch: '#ed4b1c',
    colours: ['3b0617', '9f1004', 'ef3209', 'ff6920', 'ffb889', 'ffe4d5'],
  },
  {
    name: 'Cobalt',
    ink: '#1444bc',
    swatch: '#2855da',
    colours: ['041032', '0c1a78', '113ee5', '417afa', 'a5d8ff', 'eef6ff'],
  },
  {
    name: 'Malachite',
    ink: '#006649',
    swatch: '#008973',
    colours: ['021f28', '024338', '008366', '28b59b', 'a6ecbe', 'edffc4'],
  },
  {
    name: 'Amethyst',
    ink: '#7531b4',
    swatch: '#9042d8',
    colours: ['250527', '400870', '7830c4', 'ae5aea', 'ffc3ed', 'ffefdb'],
  },
]
const ramps = finishes.map((p) => {
  const colors = p.colours.map((c) => [0, 2, 4].map((k) => parseInt(c.slice(k, k + 2), 16)))
  const ramp = new Float32Array(768)
  for (let i = 0; i < 256; i++) {
    const x = (i / 256) * (colors.length - 1),
      j = Math.floor(x)
    for (let k = 0; k < 3; k++) ramp[i * 3 + k] = colors[j][k] + (colors[j + 1][k] - colors[j][k]) * (x - j)
  }
  return ramp
})
// Cache the pigment and height of a cross-section of wet paint. The flowing
// surface samples this strip at coordinates displaced by overlapping vortices.
const size = 8192,
  depth = new Float32Array(size),
  pigment = new Int16Array(size)
for (let i = 0; i < size; i++) {
  const t = (i * 2 * Math.PI) / size,
    a = t + 0.18 * Math.sin(t * 2.0 + 0.5) + 0.042 * Math.sin(t * 6 + 0.4)
  const value =
    0.45 +
    0.255 * Math.sin(a) +
    0.142 * Math.sin(2 * a + 1.4) +
    0.11 * Math.cos(4 * a + 0.7) +
    0.04 * Math.sin(9 * a) +
    0.012 * Math.sin(24 * a)
  pigment[i] = Math.min(255, Math.max(0, Math.round(value * 255))) * 3
  depth[i] =
    0.48 * Math.sin(a + 0.53) +
    0.24 * Math.cos(2 * a + 0.35) +
    0.05 * Math.sin(4 * a) +
    0.011 * Math.sin(9 * a) +
    0.002 * Math.cos(24 * a)
}
function field(out, w, h, t, mouse) {
  const s = 1 / Math.min(w, h),
    c1 = 0.09 * Math.sin(t * 0.77),
    c2 = -0.09 + 0.05 * Math.cos(t * 0.64),
    c3 = 0.23 * Math.cos(t * 0.4),
    c4 = 0.38 + 0.09 * Math.sin(t * 0.55)
  const r1 = 2.35 + 0.54 * Math.sin(t * 0.79),
    r2 = -2.45 + 0.45 * Math.cos(t),
    r3 = -2.1 + 0.57 * Math.sin(t * 0.7)
  for (let y = 0, i = 0; y < h; y++) {
    const row = (y - h * 0.5) * s
    for (let x = 0; x < w; x++, i++) {
      let u = (x - w * 0.5) * s,
        v = row,
        dx,
        dy,
        angle,
        sin,
        cos
      if (mouse.a > 0.01) {
        dx = u - mouse.x
        dy = v - mouse.y
        angle = mouse.a / (1 + 26 * (dx * dx + dy * dy))
        sin = Math.sin(angle)
        cos = Math.cos(angle)
        u = mouse.x + cos * dx - sin * dy
        v = mouse.y + sin * dx + cos * dy
      }
      dx = u - c1
      dy = v - c2
      angle = r1 / (1 + 7.4 * (dx * dx + dy * dy))
      sin = Math.sin(angle)
      cos = Math.cos(angle)
      u = c1 + cos * dx - sin * dy
      v = c2 + sin * dx + cos * dy
      dx = u + 0.46
      dy = v - c3
      angle = r2 / (1 + 12 * (dx * dx + dy * dy))
      sin = Math.sin(angle)
      cos = Math.cos(angle)
      u = -0.46 + cos * dx - sin * dy
      v = c3 + sin * dx + cos * dy
      dx = u - 0.39
      dy = v - c4
      angle = r3 / (1 + 11 * (dx * dx + dy * dy))
      sin = Math.sin(angle)
      cos = Math.cos(angle)
      u = 0.39 + cos * dx - sin * dy
      v = c4 + sin * dx + cos * dy
      const a =
        13.2 * (v * 0.83 + u * 0.56 + 0.105 * Math.cos(5.4 * u + t) + 0.012 * Math.sin(20 * u + 1.6 * t)) +
        0.5 * t
      out[i] = (a * (size / (2 * Math.PI))) & (size - 1)
    }
  }
}
// Use local height differences to light the folds and add a glossy reflection.
function light(pixels, buffer, w, h, ramp) {
  const s = Math.min(w, h) * 0.092
  for (let i = 0, k = 0; i < w * h; i++, k += 4) {
    const j = buffer[i],
      m = depth[j]
    const dx = (depth[buffer[i + 1]] - m) * s,
      dy = (depth[buffer[i + w]] - m) * s
    const normal = 1 / Math.sqrt(dx * dx + dy * dy + 1)
    const base = 0.82 + 0.23 * (1 - 0.36 * dx + 0.45 * dy) * normal
    const reflection = Math.max(0, (0.84 - 0.28 * dx + 0.46 * dy) * normal)
    const r2 = reflection * reflection,
      r4 = r2 * r2,
      r8 = r4 * r4,
      r32 = r8 * r8 * r8 * r8
    const shine = 34 * r8 + 152 * r32 * r32
    const index = pigment[j]
    pixels[k] = ramp[index] * base + shine
    pixels[k + 1] = ramp[index + 1] * base + shine
    pixels[k + 2] = ramp[index + 2] * base + shine
    pixels[k + 3] = 255
  }
}
export function PaintSurface({ tint, paused }) {
  const canvas = useRef(null),
    time = useRef(0),
    palette = useRef(ramps[0].slice()),
    target = useRef(tint)
  target.current = tint
  useEffect(() => {
    const el = canvas.current,
      ctx = el.getContext('2d', { alpha: false })
    if (!ctx) return
    const mouse = { x: 0, y: 0, a: 0 },
      to = { x: 0, y: 0, a: 0 }
    function move(e) {
      const box = el.getBoundingClientRect(),
        s = Math.min(box.width, box.height)
      to.x = (e.clientX - box.left - box.width / 2) / s
      to.y = (e.clientY - box.top - box.height / 2) / s
      to.a = 1.55
    }
    const leave = () => {
      to.a = 0
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    let image,
      coords,
      w,
      h,
      frameId,
      last = 0
    function draw(dt) {
      const live = palette.current,
        next = ramps[target.current]
      const step = paused ? 1 : 1 - Math.exp(-dt * 0.012)
      for (let k = 0; k < live.length; k++) live[k] += (next[k] - live[k]) * step
      for (const k of ['x', 'y', 'a']) mouse[k] += (to[k] - mouse[k]) * step * 0.5
      time.current += dt * 0.00045
      field(coords, w, h + 1, time.current, mouse)
      light(image.data, coords, w, h, live)
      ctx.putImageData(image, 0, 0)
    }
    function resize() {
      const rect = el.getBoundingClientRect()
      const factor = Math.min(1.4, (paused ? 610 : 438) / Math.max(rect.width, rect.height, 1))
      w = el.width = Math.max(1, Math.round(rect.width * factor))
      h = el.height = Math.max(1, Math.round(rect.height * factor))
      image = ctx.createImageData(w, h)
      coords = new Uint16Array(w * (h + 1))
      draw(0)
    }
    function run(t) {
      frameId = requestAnimationFrame(run)
      if (t - last < 39) return
      draw(Math.min(t - last, 80))
      last = t
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(el)
    if (!paused) frameId = requestAnimationFrame(run)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frameId)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [paused, paused ? tint : null])
  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label={'Flowing ' + finishes[tint].name + ' paint. Move your pointer to swirl the paint.'}
    />
  )
}
