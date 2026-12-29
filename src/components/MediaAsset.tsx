import { useRef, type CSSProperties } from 'react'
import { useAutoplay } from '../hooks/useAutoplay'
import { fog } from '../lib/transitions'
import type { AssetFile } from '../types/work'

interface Props {
  asset: AssetFile
  className?: string
  noClip?: boolean
  vtName?: string
}

export default function MediaAsset({ asset, className, noClip, vtName }: Props) {
  const vtStyle = vtName ? { viewTransitionName: vtName } as CSSProperties : undefined

  // noClip marks the full-bleed hero, which is above the fold — it loads
  // eagerly. Every other block sits below the fold, so defer it.
  const isHero = !!noClip
  const videoRef = useRef<HTMLVideoElement>(null)
  useAutoplay(videoRef, !isHero)

  const media = asset.kind === 'Video' ? (
    <video
      ref={videoRef}
      className={className}
      style={vtStyle}
      src={asset.src}
      poster={asset.fallback}
      autoPlay={isHero}
      loop
      muted
      playsInline
      preload={isHero ? 'auto' : 'metadata'}
    />
  ) : (
    <img
      className={className}
      style={vtStyle}
      src={asset.src}
      alt=""
      loading={isHero ? 'eager' : 'lazy'}
      decoding="async"
      {...(isHero ? { fetchPriority: 'high' as const } : {})}
    />
  )

  if (noClip) return <div ref={fog}>{media}</div>
  return <div ref={fog} className="clip-reveal">{media}</div>
}
