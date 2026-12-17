// Loading skeleton (shaped like the real page so nothing jumps) and the error screen.

export function SlowNote() {
  return (
    <p className="slow-note" role="status">
      <span className="spinner" aria-hidden="true" /> Waking up the server, this can take up to a minute…
    </p>
  )
}

export function Skeleton({ slow }) {
  return (
    <div aria-busy="true" aria-label="Loading portfolio">
      <section className="hero">
        <div className="container hero__grid">
          <div className="hero__copy">
            <div className="sk sk--line" style={{ width: 180 }} />
            <div className="sk sk--title" />
            <div className="sk sk--line" style={{ width: '70%' }} />
            <div className="sk sk--line" style={{ width: '55%' }} />
            {slow && <SlowNote />}
          </div>
          <div className="glance card"><div className="sk sk--block" /></div>
        </div>
      </section>
      <section className="section section--alt">
        <div className="container projects-grid">
          {[0, 1].map((i) => (
            <div key={i} className="card project">
              <div className="sk sk--media" />
              <div className="project__body">
                <div className="sk sk--line" style={{ width: '40%' }} />
                <div className="sk sk--line" />
                <div className="sk sk--line" style={{ width: '80%' }} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export function ErrorScreen({ onRetry }) {
  return (
    <section className="section error-screen" role="alert">
      <div className="container">
        <div className="card error-card">
          <h1>Couldn’t load the portfolio</h1>
          <p className="muted">The server didn’t respond. It may still be waking up, so please try again.</p>
          <button type="button" className="btn btn--primary" onClick={onRetry}>Retry</button>
        </div>
      </div>
    </section>
  )
}
