import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, CloseIcon } from './Icons'

// Accessible screenshot gallery: focus moves in and back out, arrows navigate,
// Escape closes, Tab stays inside, and the page behind doesn't scroll.
export default function Lightbox({ title, images, startIndex = 0, onClose }) {
  const [index, setIndex] = useState(startIndex)
  const dialogRef = useRef(null)
  const closeRef = useRef(null)
  // Remember what opened the gallery once, at first render (StrictMode re-runs effects,
  // and by then the close button would already hold focus)
  const [opener] = useState(() => document.activeElement)
  const count = images.length

  const go = (step) => setIndex((i) => (i + step + count) % count)

  useEffect(() => {
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()

    return () => {
      document.body.style.overflow = overflow
      opener?.focus?.()
    }
  }, [opener])

  const onKeyDown = (e) => {
    if (e.key === 'Escape') onClose()
    else if (e.key === 'ArrowRight' && count > 1) go(1)
    else if (e.key === 'ArrowLeft' && count > 1) go(-1)
    else if (e.key === 'Tab') {
      // Simple focus trap
      const focusable = dialogRef.current.querySelectorAll('button')
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
  }

  return (
    <div className="lightbox" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={dialogRef} className="lightbox__dialog" role="dialog" aria-modal="true" aria-label={`${title} screenshots`} onKeyDown={onKeyDown}>
        <div className="lightbox__bar">
          <p>
            <strong>{title}</strong> <span className="muted">{index + 1} / {count}</span>
          </p>
          <button ref={closeRef} type="button" className="icon-btn" onClick={onClose} aria-label="Close gallery">
            <CloseIcon />
          </button>
        </div>

        <div className="lightbox__stage">
          {count > 1 && (
            <button type="button" className="lightbox__nav lightbox__nav--prev" onClick={() => go(-1)} aria-label="Previous screenshot">
              <ChevronLeft size={22} />
            </button>
          )}
          <img key={images[index]} src={images[index]} alt={`${title} screenshot ${index + 1} of ${count}`} />
          {count > 1 && (
            <button type="button" className="lightbox__nav lightbox__nav--next" onClick={() => go(1)} aria-label="Next screenshot">
              <ChevronRight size={22} />
            </button>
          )}
        </div>

        {count > 1 && (
          <div className="lightbox__thumbs">
            {images.map((src, i) => (
              <button key={src} type="button" className={i === index ? 'is-active' : ''} onClick={() => setIndex(i)} aria-label={`Show screenshot ${i + 1}`} aria-current={i === index}>
                <img src={src} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
