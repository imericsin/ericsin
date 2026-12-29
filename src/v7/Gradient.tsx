import { useEffect, useRef } from 'react'
import { reducedMotion, stage } from './motion'

// The canvas is the full window height; the artwork fills the lowest 69.34% of
// it, as in the design. The room above is for the glow to climb into.
const TALL = 100 / 69.34

// The gradient artwork itself, sampled through a slow swell: colours lean
// sideways and the glow rises and settles. It climbs towards the cursor, is
// dragged along by it, and surges while the page scrolls. The bottom edge
// stays put, and the top always fades to nothing, however high it climbs.
const FRAG = `
precision highp float;
uniform sampler2D art;
uniform vec2 size, cursor, drag;
uniform float t, amount, near, surge;
void main() {
  vec2 at = gl_FragCoord.xy / size;
  float x = at.x, y = at.y * ${TALL.toFixed(4)};
  float lean = .065 * sin(t * .66 + x * 4. + y * 1.6) + .035 * sin(t * 1.0 - x * 9.);
  float lift = .20 * sin(t * .56 - x * 5.) + .13 * sin(t * .85 + x * 11.);

  float column = exp(-pow((x - cursor.x) / .13, 2.));
  float pool = column * exp(-pow((at.y - cursor.y) / .42, 2.));
  float climb = near * column * (.12 + .42 * cursor.y) + surge * (.22 + .10 * sin(x * 7. + t));

  vec2 uv = vec2(x + amount * lean - drag.x * pool, y * (1. + amount * lift) * (1. - climb) - drag.y * pool * y);
  vec4 c = texture2D(art, clamp(uv, 0., 1.));
  c *= (1. - smoothstep(.5, 1., uv.y)) * (1. - smoothstep(.8, 1., at.y));
  c *= 1. + .12 * near * pool;
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5;
  gl_FragColor = c + grain / 255. * c.a;
}`

/** Full-canvas fragment shader program, bound and ready to draw. */
function compile(gl: WebGLRenderingContext, frag: string) {
  const program = gl.createProgram()!
  for (const [type, src] of [
    [gl.VERTEX_SHADER, 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }'],
    [gl.FRAGMENT_SHADER, frag],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, src)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const p = gl.getAttribLocation(program, 'p')
  gl.enableVertexAttribArray(p)
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)
  return program
}

/** Moving version of /v7/gradient.webp. The still image shows until it runs,
    and stays for anyone who prefers reduced motion or has no WebGL. */
export default function Gradient() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas || reducedMotion()) return
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, depth: false })
    if (!gl) return
    const program = compile(gl, FRAG)
    const u = (n: string) => gl.getUniformLocation(program, n)
    const uT = u('t'), uAmount = u('amount'), uCursor = u('cursor'), uDrag = u('drag'), uNear = u('near'), uSurge = u('surge')
    gl.uniform2f(u('size'), canvas.width, canvas.height)

    const behind = canvas.parentElement!.classList.contains('backdrop')
    let frame = 0, last = 0, t = 0, ready = false, visible = false

    // Where the cursor is, and where the light has got to: it follows with a lag,
    // and the distance still to go is what drags the colours along.
    const cursor = { x: 0.5, y: 0.3 }, light = { x: 0.5, y: 0.3 }
    let near = 0, surge = 0, push = 0, touched = -1e4, met = false

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      if (behind && stage.covered) return // the open Directory hides it
      const dt = now - last
      const awake = now - touched < 2500
      if (dt < (awake ? 12 : 32)) return // 30fps is plenty for the slow drift
      last = now
      const step = Math.min(dt, 100) // no jump after a pause
      t += step / 1000
      const ease = (ms: number) => 1 - Math.exp(-step / ms)
      light.x += (cursor.x - light.x) * ease(260)
      light.y += (cursor.y - light.y) * ease(260)
      near += ((awake && met ? 1 : 0) - near) * ease(awake ? 350 : 1400)
      surge += (0 - surge) * ease(420)
      push += (0 - push) * ease(300)
      gl.uniform2f(uCursor, light.x, light.y)
      gl.uniform2f(uDrag, (cursor.x - light.x) * 0.7 + push, (cursor.y - light.y) * 0.5)
      gl.uniform1f(uNear, near)
      gl.uniform1f(uSurge, surge)
      gl.uniform1f(uT, t)
      gl.uniform1f(uAmount, Math.min(1, t / 3)) // eases out of the still image
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      canvas.parentElement!.dataset.live = ''
    }

    const onMove = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect()
      if (!b.width || e.pointerType === 'touch') return
      cursor.x = (e.clientX - b.left) / b.width
      cursor.y = (b.bottom - e.clientY) / b.height
      if (!met) { met = true; light.x = cursor.x; light.y = cursor.y }
      touched = performance.now()
    }
    // Any scroller counts: the page, or the strip of work cards.
    const seen = new WeakMap<Element, [number, number]>()
    const onScroll = (e: Event) => {
      const el = e.target instanceof Element ? e.target : document.documentElement
      const [x, y] = seen.get(el) ?? [el.scrollLeft, el.scrollTop]
      const dx = el.scrollLeft - x, dy = el.scrollTop - y
      seen.set(el, [el.scrollLeft, el.scrollTop])
      surge = Math.min(1, surge + Math.hypot(dx, dy) / 1400)
      push = Math.max(-0.12, Math.min(0.12, push + dx / 9000))
      touched = performance.now()
    }

    const update = () => {
      cancelAnimationFrame(frame)
      if (ready && visible) frame = requestAnimationFrame(tick)
    }

    const art = new Image()
    art.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art)
      for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      ready = true
      update()
    }
    art.src = '/v7/gradient.webp'

    // The menu's copy only runs while the menu is open.
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; update() })
    io.observe(canvas)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true, capture: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll, { capture: true })
      ready = false
      cancelAnimationFrame(frame)
      io.disconnect()
    }
  }, [])

  return <canvas ref={ref} width={544} height={226} />
}
