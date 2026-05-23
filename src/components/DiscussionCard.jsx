const curriculumLabels = {
  science: 'Science Spotlight',
  technology: 'Tech Talk',
  socialStudies: 'Big Question',
  generalKnowledge: 'In Our World',
}

const curriculumCardClasses = {
  science: 'card-science',
  technology: 'card-tech',
  socialStudies: 'card-social',
  generalKnowledge: 'card-general',
}

export function DiscussionCard({ card, modeLabel, esl }) {
  if (!card) {
    return (
      <article className="discussion-card is-visible">
        <div className="card-meta">
          <div className="card-meta-copy">
            <p className="section-label">Today's Topic</p>
            <p className="curriculum-label">Discussion card unavailable</p>
          </div>
          <div className="card-badges">
            <span className="badge">{modeLabel}</span>
          </div>
        </div>

        <div className="headline-wrap">
          <h2 className="headline" id="cardTitle">
            We couldn’t build a discussion card yet.
          </h2>
          <p className="why-it-matters">
            Try another group or refresh the headline set. The classroom-safe
            fallback pipeline is still available when valid stories are found.
          </p>
        </div>

        <section className="prompt-block">
          <p className="prompt-label">Main Question</p>
          <p className="main-question">
            What kind of real-world topic would help your class talk today?
          </p>
        </section>

        <section className="prompt-block">
          <p className="prompt-label">Follow-ups</p>
          <ul className="followups">
            <li className="followup-item">
              <strong className="followup-lead">Start small:</strong> Which
              topic feels easiest to discuss first?
            </li>
            <li className="followup-item">
              <strong className="followup-lead">Keep it concrete:</strong> What
              example would students understand quickly?
            </li>
          </ul>
          <p className="teacher-move">
            Teacher move: Return to the group picker, then try again once a
            valid card is available.
          </p>
        </section>

        <section className="quick-write" aria-labelledby="quickWriteTitle">
          <p className="prompt-label" id="quickWriteTitle">
            Quick Write
          </p>
          <p>
            Write one sentence describing a topic your class could discuss
            today.
          </p>
        </section>
      </article>
    )
  }

  const cardClassName = [
    'discussion-card',
    'is-visible',
    card.curationTag ? 'is-curated' : '',
    curriculumCardClasses[card.curriculumCategory],
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <article className={cardClassName}>
      <div className="card-meta">
        <div className="card-meta-copy">
          <p className="section-label">Today's Topic</p>
          <p className="curriculum-label">
            {curriculumLabels[card.curriculumCategory]}
          </p>
        </div>
        <div className="card-badges">
          {card.curationTag ? (
            <span className="badge badge-curation">{card.curationTag}</span>
          ) : null}
          <span className="badge">{modeLabel}</span>
        </div>
      </div>

      <div className="headline-wrap">
        <h2 className="headline" id="cardTitle">
          {card.topic}
        </h2>
        <p className="why-it-matters">{card.whyItMatters}</p>
        <section className="headline-citation" aria-labelledby="sourceLine">
          <p className="source-line" id="sourceLine">
            {card.sourceLine}
          </p>
          <p className="real-headline">{card.realHeadline}</p>
          <div className="source-meta-row">
            <p className="source-meta">{card.sourceMeta}</p>
            {card.freshness ? (
              <span className="freshness-badge">{card.freshness}</span>
            ) : null}
          </div>
          {card.sourceLink ? (
            <a
              className="source-link"
              href={card.sourceLink}
              target="_blank"
              rel="noreferrer noopener"
            >
              Read more →
            </a>
          ) : null}
        </section>
      </div>

      <section className="prompt-block">
        <p className="prompt-label">Main Question</p>
        <p className="main-question">{card.question}</p>
      </section>

      <section className="prompt-block">
        <p className="prompt-label">Follow-ups</p>
        <ul className="followups">
          {(esl ? card.eslFollowUps : card.followUps).map((followUp) => (
            <li key={followUp} className="followup-item">
              <strong className="followup-lead">{followUp.lead}</strong>{' '}
              {followUp.rest}
            </li>
          ))}
        </ul>
        <p className="teacher-move">
          {esl ? card.eslTeacherMove : card.teacherMove}
        </p>
      </section>

      <section className="quick-write" aria-labelledby="quickWriteTitle">
        <p className="prompt-label" id="quickWriteTitle">
          Quick Write
        </p>
        <p>{esl ? card.eslQuickWrite : card.quickWrite}</p>
      </section>
    </article>
  )
}
