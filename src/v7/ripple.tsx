import type { MouseEvent } from 'react'
import { Link, useLocation, useNavigate, type LinkProps } from 'react-router-dom'
import { reducedMotion } from './shared'

/* One wave, used twice. It opens the Directory menu from its button, and it
   carries one page into the next from wherever the link was pressed. The
   reveal itself is a clip-path circle; a WebGL band of the gradient's colours
   rides on its edge, so the cut between black and white is never seen. */

// easeInOutSine: the front has to cross the whole screen at a readable pace.
// A stronger curve covers it in a frame or two and the colour is never seen.
// Eric's limit for the whole wave is 250ms.
const EASE = 'cubic-bezier(0.37, 0, 0.63, 1)'
const BAND = 300 // widest the colour gets, px

const FRAG = `
precision highp float;
uniform vec2 size, at;
uniform float r, t, band;
vec3 ramp(float x) {
  x = fract(x) * 6.0;
  vec3 c = mix(vec3(.23,.24,.50), vec3(.66,.40,.66), smoothstep(0., 1., x));
  c = mix(c, vec3(.94,.50,.53), smoothstep(1., 2., x));
  c = mix(c, vec3(1.,.75,.55), smoothstep(2., 3., x));
  c = mix(c, vec3(.80,.74,.93), smoothstep(3., 4., x));
  c = mix(c, vec3(.42,.65,.95), smoothstep(4., 5., x));
  return mix(c, vec3(.23,.24,.50), smoothstep(5., 6., x));
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) - at;
  float d = length(p), a = atan(p.y, p.x);
  float sway = sin(a * 5. + t * 2.1) * .6 + sin(a * 9. - t * 1.7) * .4;
  float s = (d - r) / band;                 // < 0 is already revealed
  float lead = 1. - smoothstep(.05, .34 + .08 * sway, s);
  float tail = smoothstep(-.95 - .2 * sway, -.06, s);
  float k = lead * tail * tail;
  vec3 c = ramp(a * .477465 + // three turns of the ramp, so it meets itself
     s * .42 + .06 * sway - t * .12 + .15);
  c += .22 * exp(-pow(s * 9., 2.));         // bright crest on the edge itself
  gl_FragColor = vec4(min(c, 1.) * k, k);
}`

let canvas: HTMLCanvasElement | undefined
let gl: WebGLRenderingContext | null = null
let uniforms: Record<string, WebGLUniformLocation | null> = {}
let frame = 0

function setup() {
  if (canvas) return canvas
  canvas = document.createElement('canvas')
  canvas.className = 'ripple'
  canvas.setAttribute('aria-hidden', 'true')
  gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false })
  if (!gl) return canvas
  const program = compile(gl, FRAG)
  for (const u of ['size', 'at', 'r', 't', 'band']) uniforms[u] = gl.getUniformLocation(program, u)
  return canvas
}

/** Compiles the shader ahead of time, so the first press doesn't stall on it. */
export function warmUp() {
  if (reducedMotion()) return
  setup()
  gl?.drawArrays(gl.TRIANGLES, 0, 3)
}

/** Full-canvas fragment shader program, bound and ready to draw. */
export function compile(gl: WebGLRenderingContext, frag: string) {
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

export interface Point { x: number; y: number }

/** Radius at which the circle, colour included, has left every corner. */
export function reach({ x, y }: Point) {
  return Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + BAND
}

/** Puts the (empty) colour layer in place. It must sit above what is revealed. */
function mount(host: Element) {
  const el = setup()
  // The band is soft, so half resolution is indistinguishable and far cheaper.
  el.width = Math.ceil(innerWidth / 2)
  el.height = Math.ceil(innerHeight / 2)
  host.append(el)
}

export interface Wave { radius: () => number; animation: Animation }

/** Animates a clip circle between two radii, with the colour on its edge. */
export function wave(
  target: { el: Element; pseudoElement?: string; host: Element },
  at: Point, from: number, to: number, duration: number,
): Wave {
  const circle = (r: number) => `circle(${r}px at ${at.x}px ${at.y}px)`
  const animation = target.el.animate(
    { clipPath: [circle(from), circle(to)] },
    { duration, easing: EASE, fill: 'both', pseudoElement: target.pseudoElement },
  )
  const radius = () => from + (to - from) * (animation.effect?.getComputedTiming().progress ?? 1)
  mount(target.host)
  cancelAnimationFrame(frame)
  const draw = () => {
    if (animation.playState !== 'running') return canvas?.remove()
    if (gl && canvas) {
      const r = radius()
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(uniforms.size, canvas.width, canvas.height)
      gl.uniform2f(uniforms.at, at.x / 2, at.y / 2)
      gl.uniform1f(uniforms.r, r / 2)
      // Starts as thin as the button and swells as it travels.
      gl.uniform1f(uniforms.band, (30 + (Math.min(BAND, innerWidth * 0.45) - 30) * Math.min(1, r / 500)) / 2)
      gl.uniform1f(uniforms.t, performance.now() / 1000 % 1000)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    frame = requestAnimationFrame(draw)
  }
  draw()
  return { radius, animation }
}

/* ── Page to page ── */

let commit: (() => void) | undefined
/** App calls this once a new route is in the DOM. */
export const routeCommitted = () => { commit?.(); commit = undefined }

const wait = (ms: number) => new Promise(r => setTimeout(r, ms))

async function ripplePage(navigate: () => void, at: Point) {
  const root = document.documentElement
  if (!document.startViewTransition || reducedMotion()) return navigate()
  const vt = document.startViewTransition(async () => {
    // From the menu, the wave leaves black and arrives at the page directly.
    document.querySelectorAll<HTMLDialogElement>('dialog[open]').forEach(d => d.close())
    root.dataset.ripple = ''
    const committed = new Promise<void>(r => { commit = r })
    navigate()
    await Promise.race([committed, wait(1000)])
    // A page that fetches its content gets a moment, so the wave has something to reveal.
    for (let i = 0; i < 5 && document.querySelector('main[data-loading]'); i++) await wait(16)
    mount(document.body)
  })
  try {
    await vt.ready
    wave({ el: root, pseudoElement: '::view-transition-new(root)', host: document.body }, at, 0, reach(at), 240)
  } catch { /* skipped, e.g. a background tab: the page has still changed */ }
}

/** Where a click landed; keyboard presses start from the middle of the link. */
export function origin(e: MouseEvent<Element>): Point {
  if (e.detail > 0) return { x: e.clientX, y: e.clientY }
  const b = e.currentTarget.getBoundingClientRect()
  return { x: b.left + b.width / 2, y: b.top + b.height / 2 }
}

/** An internal link that ripples to its page. Back, forward and ⌘K stay instant. */
export function RippleLink({ to, onSamePage, ...props }: LinkProps & { to: string; onSamePage?: () => void }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  return (
    <Link
      {...props}
      to={to}
      onClick={e => {
        if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        if (to === pathname) return onSamePage ? onSamePage() : window.scrollTo(0, 0)
        ripplePage(() => navigate(to), origin(e))
      }}
    />
  )
}
