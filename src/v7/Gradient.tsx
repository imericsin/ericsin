import { useEffect, useRef } from 'react'
import { reducedMotion } from './shared'

// The gradient artwork itself, sampled through a slow swell: colours lean
// sideways and the glow rises and settles. The bottom edge stays put.
const FRAG = `
precision highp float;
uniform sampler2D art;
uniform vec2 size;
uniform float t, amount;
void main() {
  vec2 uv = gl_FragCoord.xy / size;
  float x = uv.x, y = uv.y;
  float lean = .050 * sin(t * .55 + x * 4. + y * 1.6) + .030 * sin(t * .83 - x * 9.);
  float lift = .16 * sin(t * .47 - x * 5.) + .11 * sin(t * .71 + x * 11.);
  uv.x += amount * lean;
  uv.y *= 1. + amount * lift;
  vec4 c = texture2D(art, clamp(uv, 0., 1.));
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
    const uT = u('t'), uAmount = u('amount')
    gl.uniform2f(u('size'), canvas.width, canvas.height)

    let frame = 0, last = 0, t = 0, ready = false, visible = false
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      const dt = now - last
      if (dt < 32) return // 30fps is plenty at this speed
      last = now
      t += Math.min(dt, 100) / 1000 // no jump after a pause
      gl.uniform1f(uT, t)
      gl.uniform1f(uAmount, Math.min(1, t / 3)) // eases out of the still image
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      canvas.parentElement!.dataset.live = ''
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
    return () => { ready = false; cancelAnimationFrame(frame); io.disconnect() }
  }, [])

  return <canvas ref={ref} width={544} height={156} />
}
