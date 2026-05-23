export function TopBar({ statusMessage }) {
  return (
    <header className="topbar">
      <div>
        <p className="eyebrow">Talk More Tonight: First Five</p>
        <h1>Start a class discussion in minutes</h1>
        <p className="subtext">Build thinking, speaking, and reasoning-fast.</p>
      </div>
      <div className="status-pill" aria-live="polite">
        {statusMessage}
      </div>
    </header>
  )
}
