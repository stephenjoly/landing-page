'use client'
import Image from 'next/image'
import { useRef, useState } from 'react'
import ski from '@/images/photos/image-1.jpg'
import rack from '@/images/photos/image-2.jpg'
import trail from '@/images/photos/image-3.jpg'
import ride from '@/images/photos/image-4.jpeg'
import cove from '@/images/photos/image-5.jpg'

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
export function OffClock() {
  const dialog = useRef<HTMLDialogElement>(null)
  const wheel = useRef({ time: 0, x: 0, locked: false })
  const start = useRef<number | null>(null)
  const [index, show] = useState(0)
  const [zoom, enlarge] = useState(false)
  const [opened, setOpened] = useState(false)
  const current = photos[index]
  const step = (by: number) =>
    show((i) => (i + by + photos.length) % photos.length)
  return (
    <>
      <button
        className="pill frost galleryButton"
        type="button"
        onClick={() => {
          setOpened(true)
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
        aria-label="Off the clock"
        data-zoom={zoom}
        onClose={() => {
          enlarge(false)
          setOpened(false)
        }}
        onCancel={(e) => {
          if (zoom) {
            e.preventDefault()
            enlarge(false)
          }
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close()
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') step(1)
          if (e.key === 'ArrowLeft') step(-1)
        }}
        onTouchStart={(e) => {
          start.current = e.touches[0].clientX
        }}
        onTouchEnd={(e) => {
          if (start.current === null) return
          const dx = start.current - e.changedTouches[0].clientX
          if (Math.abs(dx) > 44) step(Math.sign(dx))
          start.current = null
        }}
        onWheel={(e) => {
          if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
          const state = wheel.current
          if (e.timeStamp - state.time > 150) {
            state.locked = false
            state.x = 0
          }
          state.time = e.timeStamp
          state.x += e.deltaX
          if (!state.locked && Math.abs(state.x) > 38) {
            step(Math.sign(state.x))
            state.locked = true
          }
        }}
      >
        <div className="lakeAlbum">
          <div className="albumTitle">Off the clock</div>
          <button
            type="button"
            className="galleryClose frost"
            aria-label="Close photos"
            onClick={() => dialog.current?.close()}
          >
            ×
          </button>
          {opened && (
            <button
              className="galleryPhoto"
              type="button"
              onClick={() => enlarge(!zoom)}
              aria-label={zoom ? 'Exit full photo' : 'Enlarge photo'}
            >
              <Image
                src={current.image}
                sizes="(max-width: 1100px) 94vw, 1100px"
                fill
                alt={current.title}
              />
            </button>
          )}
          <div aria-live="polite" className="galleryCaption">
            <strong>{current.title}</strong>
            <p>{current.description}</p>
          </div>
          <div className="galleryControls">
            <button
              type="button"
              aria-label="Previous photo"
              className="frost"
              onClick={() => step(-1)}
            >
              ←
            </button>
            <span>
              {index + 1} / {photos.length}
            </span>
            <button
              type="button"
              aria-label="Next photo"
              className="frost"
              onClick={() => step(1)}
            >
              →
            </button>
          </div>
        </div>
      </dialog>
    </>
  )
}
