import { useEffect, useSyncExternalStore } from 'react'
import { Link, useLocation, useNavigate, type LinkProps } from 'react-router-dom'
import { prepare } from './content'
import { leave, unleave } from './motion'

const PATIENCE = 300 // ms; past this the page opens and finishes loading in view

let latest = 0

/** Where a pressed link is taking us, until that page is there, so navigation can answer the press at once. */
let heading: string | null = null
const watchers = new Set<() => void>()
const setHeading = (to: string | null) => { heading = to; watchers.forEach(w => w()) }
export function useHeading() {
  const { pathname } = useLocation()
  useEffect(() => setHeading(null), [pathname])
  return useSyncExternalStore(w => { watchers.add(w); return () => { watchers.delete(w) } }, () => heading) ?? pathname
}

/** Drops a navigation that is still waiting for its page. */
export const stay = () => { latest++; setHeading(null); unleave() }
// Back can cancel a page before it has ever appeared, so no render would do this.
window.addEventListener('popstate', stay)

interface Props extends Omit<LinkProps, 'to'> {
  to: string
}

/**
 * A link that gets its page ready first: on hover, focus or press, and for a
 * moment on click if need be. What is on screen stays until the next page can
 * replace it whole, then dissolves. The last link pressed wins.
 */
export default function Go({ to, state, onClick, ...rest }: Props) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const warm = () => { void prepare(to) }
  return (
    <Link
      to={to}
      state={state}
      onPointerEnter={warm}
      onPointerDown={warm}
      onFocus={warm}
      onClick={async e => {
        onClick?.(e)
        if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        const mine = ++latest
        setHeading(to)
        await Promise.race([prepare(to), new Promise(r => setTimeout(r, PATIENCE))])
        if (mine !== latest) return
        const same = to === pathname
        if (!same) await leave()
        if (mine === latest) navigate(to, { replace: same, state })
      }}
      {...rest}
    />
  )
}
