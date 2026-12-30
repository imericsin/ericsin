import { useEffect, useState } from 'react'

const clock = () => new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Los_Angeles' })

/** Eric's time and place, and which build this is, as on the original site. */
export default function Now() {
  const [time, setTime] = useState(clock)
  useEffect(() => {
    const id = setInterval(() => setTime(clock()), 10_000)
    return () => clearInterval(id)
  }, [])
  return (
    <dl className="now">
      <div><dt>Local time</dt><dd>{time}</dd></div>
      <div><dt>Area</dt><dd>Anaheim, CA</dd></div>
      <div><dt>Version</dt><dd>6.{__GIT_COMMIT_SHA__ || 'dev'}</dd></div>
    </dl>
  )
}
