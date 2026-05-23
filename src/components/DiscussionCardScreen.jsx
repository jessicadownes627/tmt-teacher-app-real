import { DiscussionCard } from './DiscussionCard'
import { Controls } from './Controls'

export function DiscussionCardScreen({
  isActive,
  modeLabel,
  card,
  esl,
  paywallMessage,
  onBack,
  onShuffle,
  onToggleSentenceStarters,
}) {
  return (
    <section
      className={`screen ${isActive ? 'active' : ''}`}
      aria-labelledby="cardTitle"
    >
      <div className="card-stack">
        <DiscussionCard card={card} modeLabel={modeLabel} esl={esl} />

        <Controls
          buttons={[
            {
              key: 'back',
              label: 'Change group',
              variant: 'ghost-button',
              onClick: onBack,
            },
            {
              key: 'shuffle',
              label: 'Give me another',
              variant: 'primary-button',
              onClick: onShuffle,
            },
          ]}
        />

        <Controls
          buttons={[
            {
              key: 'esl',
              label: esl ? 'Hide sentence starters' : 'Show sentence starters',
              variant: `secondary-button ${esl ? 'is-active' : ''}`.trim(),
              onClick: onToggleSentenceStarters,
              ariaPressed: esl,
            },
            {
              key: 'unlock',
              label: 'Unlock Unlimited',
              variant: 'ghost-button',
              onClick: () => {},
            },
          ]}
        />

        <div className="paywall-note" aria-live="polite">
          {paywallMessage}
        </div>
      </div>
    </section>
  )
}
