import { useEffect, type RefObject } from 'react'

/**
 * Plays a muted, looping video only while it is near the viewport. With the
 * autoplay attribute every video on the page downloads in full on load,
 * however far down it is; with this and preload="metadata" each one waits.
 */
export function useAutoplay(ref: RefObject<HTMLVideoElement | null>, enabled = true) {
  useEffect(() => {
    const video = ref.current
    if (!video || !enabled) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        // play() rejects in low power mode; the poster or first frame stays up.
        if (entry.isIntersecting) video.play().catch(() => {})
        else video.pause()
      },
      { rootMargin: '300px 0px' }
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [ref, enabled])
}
