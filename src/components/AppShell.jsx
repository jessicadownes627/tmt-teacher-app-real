import { TopBar } from './TopBar'

export function AppShell({ children, statusMessage }) {
  return (
    <main className="app-shell">
      <section className="phone-frame">
        <div className="ambient-orb orb-one" />
        <div className="ambient-orb orb-two" />
        <TopBar statusMessage={statusMessage} />
        {children}
      </section>
    </main>
  )
}
