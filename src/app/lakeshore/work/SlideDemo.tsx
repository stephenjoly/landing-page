'use client'

import { useState } from 'react'
import { JolifyArt } from './ProductArt'

export function SlideDemo() {
  const [aligned, align] = useState(false)
  return (
    <figure className="slideDemo">
      <div className="art" data-aligned={aligned}>
        <JolifyArt />
      </div>
      <div className="slideControls">
        <span role="status">
          {aligned ? 'Centred and evenly spaced' : 'Three uneven shapes'}
        </span>
        <button
          className="pill frost"
          type="button"
          onClick={() => align(!aligned)}
        >
          {aligned ? 'Reset slide' : 'Align and distribute'}
          <span aria-hidden="true">{aligned ? '↺' : '→'}</span>
        </button>
      </div>
      <figcaption>
        Try the alignment on this sample slide. The add-in runs inside
        PowerPoint.
      </figcaption>
    </figure>
  )
}
