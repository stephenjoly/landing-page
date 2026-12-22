'use client'
import Image from 'next/image'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import ski from '@/images/photos/image-1.jpg'
import rack from '@/images/photos/image-2.jpg'
import trail from '@/images/photos/image-3.jpg'
import ride from '@/images/photos/image-4.jpeg'
import cove from '@/images/photos/image-5.jpg'
import './album.css'

const photos = [
  {
    image: cove,
    title: 'Limestone cove',
    description:
      'A pocket of turquoise water tucked below the cliffs. Look closely and you can see how small the beach is.',
  },
  {
    image: trail,
    title: 'Hydrangea trail',
    description:
      'The red trail disappears into the trees. I stopped for the contrast between the blue flowers and the path.',
  },
  {
    image: ski,
    title: 'On the slopes',
    description:
      'Four helmets, four pairs of goggles and a group photo before the next run.',
  },
  {
    image: ride,
    title: 'After the ride',
    description:
      'A road bike held overhead at the end of a ride. Cycling is one way I spend time away from a screen.',
  },
  {
    image: rack,
    title: 'My home lab',
    description:
      'The shelves where I try out new software, run my own services and test backups.',
  },
]

const slots = [-3, -2, -1, 0, 1, 2, 3]
const photoAt = (cursor: number) =>
  ((cursor % photos.length) + photos.length) % photos.length

type View = 'closed' | 'browse' | 'photo' | 'full'

function Icon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden="true"
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  )
}

export function OffClock() {
  const dialog = useRef<HTMLDialogElement>(null)
  const album = useRef<HTMLDivElement>(null)
  const selected = useRef<HTMLButtonElement>(null)
  const drag = useRef<{ id: number; x: number; y: number } | null>(null)
  const swiped = useRef(false)
  const [cursor, setCursor] = useState(0)
  const [view, setView] = useState<View>('closed')
  const open = view !== 'closed'
  const zoom = view === 'photo' || view === 'full'
  const full = view === 'full'
  const index = photoAt(cursor)
  const current = photos[index]
  const step = (by: number) => setCursor((value) => value + by)

  useLayoutEffect(() => {
    const focus = document.activeElement
    if (
      open &&
      (!album.current?.contains(focus) ||
        focus?.matches('.galleryPhoto[tabindex="-1"]'))
    ) {
      selected.current?.focus({ preventScroll: true })
    }
  }, [cursor, open, view])

  useEffect(() => {
    const el = dialog.current
    if (!open || !el) return
    let last = 0,
      travel = 0,
      direction = 0
    function wheel(e: WheelEvent) {
      if (e.ctrlKey || e.metaKey) return
      const delta = e.deltaX || (e.shiftKey ? e.deltaY : 0)
      if (!delta || (!e.shiftKey && Math.abs(delta) <= Math.abs(e.deltaY)))
        return
      e.preventDefault()
      if (e.timeStamp - last > 165) travel = direction = 0
      last = e.timeStamp
      if (direction === Math.sign(delta)) {
        travel = 0
        return
      }
      if (travel * delta < 0) travel = 0
      travel += delta * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 100 : 1)
      if (Math.abs(travel) >= 34) {
        direction = Math.sign(travel)
        step(direction)
        travel = 0
      }
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  }, [open])

  useEffect(() => {
    if (!full) return
    const onExit = () => {
      if (!document.fullscreenElement)
        setView((v) => (v === 'full' ? 'photo' : v))
    }
    document.addEventListener('fullscreenchange', onExit)
    return () => document.removeEventListener('fullscreenchange', onExit)
  }, [full])

  function leave(next: View) {
    if (album.current && document.fullscreenElement === album.current)
      void document.exitFullscreen().catch(() => {})
    setView(next)
    if (next === 'closed') dialog.current?.close()
  }

  function resetDrag() {
    drag.current = null
    album.current?.style.removeProperty('--pull')
    album.current?.removeAttribute('data-dragging')
  }

  return (
    <>
      <button
        className="pill frost galleryButton"
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          setView('browse')
          dialog.current?.showModal()
        }}
      >
        <span>
          {[trail, ski, cove].map((img) => (
            <Image key={img.src} src={img} alt="" width={36} height={36} />
          ))}
        </span>
        Off the clock <span aria-hidden="true">⤢</span>
      </button>
      <dialog
        ref={dialog}
        className="albumDialog"
        aria-label="Off the clock"
        data-zoom={zoom}
        data-full={full}
        onClose={() => {
          resetDrag()
          swiped.current = false
          setView('closed')
        }}
        onCancel={(e) => {
          if (zoom) {
            e.preventDefault()
            leave(full ? 'photo' : 'browse')
          }
        }}
        onClickCapture={(e) => {
          if (swiped.current && e.detail) {
            e.preventDefault()
            e.stopPropagation()
            swiped.current = false
          } else if (e.target === e.currentTarget) leave('closed')
        }}
        onKeyDown={(e) => {
          if (e.altKey || e.metaKey || e.ctrlKey) return
          if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            e.preventDefault()
            step(e.key === 'ArrowRight' ? 1 : -1)
          }
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return
          swiped.current = false
          if ((e.target as Element).closest('.galleryControls, .albumBar'))
            return
          drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
        }}
        onPointerMove={(e) => {
          const start = drag.current
          if (!start || start.id !== e.pointerId) return
          const dx = e.clientX - start.x
          if (!swiped.current) {
            if (
              Math.abs(dx) < 8 ||
              Math.abs(dx) <= Math.abs(e.clientY - start.y)
            )
              return
            swiped.current = true
            e.currentTarget.setPointerCapture(e.pointerId)
            album.current?.setAttribute('data-dragging', '')
          }
          album.current?.style.setProperty(
            '--pull',
            Math.max(-94, Math.min(94, dx * 0.62)) + 'px',
          )
        }}
        onPointerUp={(e) => {
          const start = drag.current
          if (!start || start.id !== e.pointerId) return
          const dx = start.x - e.clientX
          if (
            Math.abs(dx) > 36 &&
            Math.abs(dx) > Math.abs(start.y - e.clientY)
          ) {
            swiped.current = true
            step(Math.sign(dx))
          }
          resetDrag()
        }}
        onPointerCancel={resetDrag}
      >
        <div className="lakeAlbum" ref={album}>
          <div className="albumBar">
            {zoom ? (
              <button
                type="button"
                className="frost albumBack"
                onClick={() => leave('browse')}
              >
                <Icon path="m14 6-6 6 6 6" /> All photos
              </button>
            ) : (
              <h2 className="albumTitle">Off the clock</h2>
            )}
            {zoom && (
              <button
                type="button"
                className="frost"
                title={full ? 'Exit full screen' : 'Full screen'}
                aria-label={full ? 'Exit full screen' : 'Full screen'}
                onClick={() => {
                  if (full) return leave('photo')
                  setView('full')
                  void album.current?.requestFullscreen?.().catch(() => {})
                }}
              >
                <Icon
                  path={
                    full
                      ? 'M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6'
                      : 'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5'
                  }
                />
              </button>
            )}
            <button
              type="button"
              className="frost"
              aria-label="Close photos"
              onClick={() => leave('closed')}
            >
              <Icon path="M6 6l12 12M6 18 18 6" />
            </button>
          </div>
          <div className="albumArc">
            {open &&
              slots.map((place) => {
                const offset = cursor + place
                const id = photoAt(offset)
                const photo = photos[id]
                const active = place === 0
                const hidden = Math.abs(place) > 2 || (zoom && !active)
                return (
                  <button
                    key={offset}
                    ref={active ? selected : undefined}
                    type="button"
                    className="galleryPhoto"
                    data-place={place}
                    data-image={id}
                    tabIndex={active ? 0 : -1}
                    inert={hidden}
                    aria-hidden={hidden}
                    aria-label={
                      active
                        ? zoom
                          ? 'Exit full photo'
                          : 'Enlarge photo'
                        : 'Enlarge ' + photo.title
                    }
                    onClick={() => {
                      if (zoom) leave(full ? 'photo' : 'browse')
                      else {
                        setCursor(offset)
                        setView('photo')
                      }
                    }}
                  >
                    <Image
                      src={photo.image}
                      fill
                      alt={photo.title}
                      loading="eager"
                      placeholder="blur"
                      draggable={false}
                      sizes={
                        active && zoom
                          ? '100vw'
                          : '(max-width: 720px) 72vw, 600px'
                      }
                    />
                    <span className="photoLabel" aria-hidden="true">
                      {photo.title}
                      <span>
                        <Icon path="M14 4h6v6m0-6-7 7M10 20H4v-6m0 6 7-7" />
                      </span>
                    </span>
                  </button>
                )
              })}
          </div>
          <div className="albumNotes">
            <div
              aria-live="polite"
              aria-atomic="true"
              className="galleryCaption"
            >
              <div key={cursor}>
                <strong className={zoom ? undefined : 'sr-only'}>
                  {current.title}
                </strong>
                <p>{current.description}</p>
              </div>
            </div>
            <div className="galleryControls">
              <button
                type="button"
                aria-label="Previous photo"
                className="frost"
                onClick={() => step(-1)}
              >
                <Icon path="m14 6-6 6 6 6" />
              </button>
              <span>
                {String(index + 1).padStart(2, '0')} <span>/</span>{' '}
                {String(photos.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                aria-label="Next photo"
                className="frost"
                onClick={() => step(1)}
              >
                <Icon path="m10 6 6 6-6 6" />
              </button>
            </div>
          </div>
        </div>
      </dialog>
    </>
  )
}
