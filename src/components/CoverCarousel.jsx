import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, ImagesIcon } from './Icons'

const INTERVAL_MS = 3500
const SWIPE_PX = 40

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// Project cover that slides through the screenshots by itself.
// It pauses while hovered or focused, when off screen, when the tab is hidden,
// and never auto-plays for people who asked for reduced motion.
// Clicking the image opens the full gallery at the slide being shown.
export default function CoverCarousel({ name, images, onOpen, delay = 0 }) {
  const count = images.length
  const [index, setIndex] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [inView, setInView] = useState(false)
  const [reduced, setReduced] = useState(prefersReducedMotion)
  const [tabVisible, setTabVisible] = useState(() => typeof document === 'undefined' || !document.hidden)
  const rootRef = useRef(null)
  const swipe = useRef({ x: 0, moved: false })

  const go = (step) => setIndex((i) => (i + step + count) % count)

  // Only play while the card is on screen
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return setInView(true)
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.4 })
    io.observe(rootRef.current)
    return () => io.disconnect()
  }, [])

  // Follow the system's reduced-motion setting and the tab's visibility as they change
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    const onMotion = () => setReduced(mq.matches)
    const onVisibility = () => setTabVisible(!document.hidden)
    mq?.addEventListener?.('change', onMotion)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      mq?.removeEventListener?.('change', onMotion)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  const playing = count > 1 && inView && tabVisible && !hovered && !focused && !reduced

  // One timer per slide: changing slide by hand (arrow, dot, swipe) restarts the countdown.
  // `delay` staggers the cards so they don't all flip at the same moment.
  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => setIndex((i) => (i + 1) % count), INTERVAL_MS + delay)
    return () => clearTimeout(timer)
  }, [playing, count, delay, index])

  // Load screenshots only as they're about to be shown (current, next, previous),
  // so a project with many images doesn't download them all up front
  const [reach, setReach] = useState(1)
  useEffect(() => setReach((r) => Math.max(r, index + 1)), [index])
  const shouldLoad = (i) => i <= reach || i === (index - 1 + count) % count

  // Touch / pen swipe. Mouse users get arrows, so a mouse drag is left alone.
  const onPointerDown = (e) => {
    if (e.pointerType === 'mouse') return
    swipe.current = { x: e.clientX, moved: false }
  }
  const onPointerUp = (e) => {
    if (e.pointerType === 'mouse' || count < 2) return
    const dx = e.clientX - swipe.current.x
    if (Math.abs(dx) > SWIPE_PX) {
      swipe.current.moved = true
      go(dx < 0 ? 1 : -1)
    }
  }
  const onOpenClick = () => {
    if (swipe.current.moved) {
      swipe.current.moved = false // that was a swipe, not a tap
      return
    }
    onOpen(index)
  }

  return (
    <div
      ref={rootRef}
      className="project__cover carousel"
      role="group"
      aria-roledescription="carousel"
      aria-label={`${name} screenshots`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      // Only tabbing in pauses it. A mouse click also focuses the button it hits, and closing the
      // gallery puts focus back on the cover (with no previous element, so relatedTarget is null);
      // counting those would leave it paused until you click somewhere else.
      onFocus={(e) => setFocused(e.target.matches(':focus-visible') && e.relatedTarget != null)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocused(false)}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
    >
      <button
        type="button"
        className="carousel__open"
        onClick={onOpenClick}
        aria-label={`Open gallery of ${name}, screenshot ${index + 1} of ${count}`}
      >
        <span className="carousel__track" style={{ transform: `translateX(-${index * 100}%)` }}>
          {images.map((src, i) => (
            <img
              key={src}
              src={shouldLoad(i) ? src : undefined}
              alt={i === index ? `${name} screenshot ${i + 1}` : ''}
              aria-hidden={i !== index}
              loading="lazy"
              draggable="false"
            />
          ))}
        </span>
      </button>

      {count > 1 && (
        <>
          <button type="button" className="carousel__arrow carousel__arrow--prev" onClick={() => go(-1)} aria-label="Previous screenshot">
            <ChevronLeft size={18} />
          </button>
          <button type="button" className="carousel__arrow carousel__arrow--next" onClick={() => go(1)} aria-label="Next screenshot">
            <ChevronRight size={18} />
          </button>

          <div className="carousel__dots">
            {images.map((src, i) => (
              <button
                key={src}
                type="button"
                className={`carousel__dot ${i === index ? 'is-active' : ''}`}
                onClick={() => setIndex(i)}
                aria-label={`Show screenshot ${i + 1}`}
                aria-current={i === index}
              >
                {/* The active dot fills up while it waits for the next slide */}
                {i === index && playing && <span key={index} style={{ animationDuration: `${INTERVAL_MS}ms` }} />}
              </button>
            ))}
          </div>

          <span className="project__count" aria-hidden="true">
            <ImagesIcon size={14} /> {index + 1}/{count}
          </span>
        </>
      )}
    </div>
  )
}
