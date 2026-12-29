import { Link, useNavigate, type LinkProps } from 'react-router-dom'
import { prepare } from './content'

const PATIENCE = 300 // ms; past this the page opens and finishes loading in view

let latest = 0
/** Drops a navigation that is still waiting for its page. */
export const stay = () => { latest++ }

interface Props extends Omit<LinkProps, 'to'> {
  to: string
  /** Runs in the last moment before the page changes. */
  onLeave?: () => void
}

/**
 * A link that gets its page ready first: on hover, focus or press, and for a
 * moment on click if need be. What is on screen stays until the next page can
 * replace it whole. The last link pressed wins.
 */
export default function Go({ to, onLeave, onClick, ...rest }: Props) {
  const navigate = useNavigate()
  const warm = () => { void prepare(to) }
  return (
    <Link
      to={to}
      onPointerEnter={warm}
      onPointerDown={warm}
      onFocus={warm}
      onClick={async e => {
        onClick?.(e)
        if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        const mine = ++latest
        await Promise.race([prepare(to), new Promise(r => setTimeout(r, PATIENCE))])
        if (mine !== latest) return
        onLeave?.()
        navigate(to, { replace: to === window.location.pathname })
      }}
      {...rest}
    />
  )
}
