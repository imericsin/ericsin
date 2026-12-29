import { useEffect } from 'react'

/* TRIAL: three ways to open the Directory menu, for Eric to choose between.
   Once one is picked, inline it in Directory.tsx and delete this file, the
   .trial styles and ripple.tsx's wave (Gradient.tsx still needs compile). */

export const OPTIONS = ['Focus', 'Curtain', 'Glow'] as const
export type Kind = (typeof OPTIONS)[number]

const OUT = 'cubic-bezier(0.23, 1, 0.32, 1)' // --ease-out
const DRAWER = 'cubic-bezier(0.32, 0.72, 0, 1)' // --ease-drawer

export function openMotion(kind: Kind, dialog: HTMLElement) {
  const $ = (s: string) => [...dialog.querySelectorAll(s)]
  const [sheet] = $('.menu__sheet')
  const pages = $('.menu__pages a')
  const rest = $('.menu__work, .menu__contact, .menu__socials')
  dialog.getAnimations({ subtree: true }).forEach(a => a instanceof CSSTransition || a.cancel())
  const play = (el: Element, frames: PropertyIndexedKeyframes, duration: number, delay = 0, easing = OUT) =>
    el.animate(frames, { duration, delay, easing, fill: 'backwards' })

  if (kind === 'Focus') {
    // The closing blur and fade, played the other way: it comes into focus.
    play(dialog, { opacity: [0, 1], filter: ['blur(12px)', 'blur(0)'] }, 280)
    ;[...pages, ...rest].forEach((el, i) => play(el, { transform: ['translateY(8px)', 'none'] }, 280, i * 20))
  } else if (kind === 'Curtain') {
    // Black drops from the top edge and the page names rise into it.
    play(sheet, { clipPath: ['inset(0 0 100% 0)', 'inset(0 0 0% 0)'] }, 380, 0, DRAWER)
    pages.forEach((el, i) => play(el, { transform: ['translateY(60%)', 'none'], clipPath: ['inset(0 0 100% 0)', 'inset(0 0 -10% 0)'] }, 360, 80 + i * 35))
    rest.forEach(el => play(el, { opacity: [0, 1] }, 260, 180))
  } else {
    // Quick cut to black, then the colour swells up from the bottom edge.
    play(dialog, { opacity: [0, 1] }, 140)
    $('.menu__glow').forEach(el => play(el, { transform: ['translateY(70%)', 'none'], opacity: [0, 0.85] }, 600))
    ;[...pages, ...rest].forEach((el, i) => play(el, { opacity: [0, 1] }, 200, 40 + i * 25))
  }
}

/** Small switcher; the number keys do the same. */
export function Trial({ kind, onPick }: { kind: Kind; onPick: (k: Kind) => void }) {
  return (
    <div className="trial" role="group" aria-label="Menu motion">
      {OPTIONS.map((o, i) => (
        <button key={o} type="button" aria-pressed={o === kind} onClick={() => onPick(o)}>{i + 1} {o}</button>
      ))}
    </div>
  )
}

export function useTrialKeys(onPick: (k: Kind) => void) {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as Element).closest('input, textarea, [contenteditable]')) return
      const o = OPTIONS[Number(e.key) - 1]
      if (o) onPick(o)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })
}
