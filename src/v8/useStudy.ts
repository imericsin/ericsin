import { useEffect, useState } from 'react'
import { studies } from '../v7/content'

/** A case study's content: undefined while it loads, null if there is none. */
export function useStudy(slug: string) {
  const [study, setStudy] = useState(() => studies.peek(slug))
  useEffect(() => {
    if (!slug) return
    setStudy(studies.peek(slug))
    let live = true
    studies.load(slug).catch(() => null).then(s => { if (live) setStudy(s) })
    return () => { live = false }
  }, [slug])
  return study
}
