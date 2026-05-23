const modeOptions = [
  {
    mode: '3-5',
    className: 'option-card option-card-primary',
    title: 'Grades 3–5',
    copy: 'Build confidence with simple, structured thinking.',
  },
  {
    mode: '6-8',
    className: 'option-card option-card-primary',
    title: 'Grades 6–8',
    copy: 'Practice reasoning, discussion, and defending ideas.',
  },
  {
    mode: 'esl',
    className: 'option-card option-card-support',
    kicker: 'Extra support',
    title: 'Sentence starters',
    copy: 'Support every student in explaining their thinking.',
  },
]

export function EntryScreen({ isActive, onSelectMode }) {
  return (
    <section
      className={`screen ${isActive ? 'active' : ''}`}
      aria-labelledby="entryTitle"
    >
      <div className="screen-copy">
        <p className="section-label" id="entryTitle">
          Start here
        </p>
        <p className="subtext">Kick off a focused, real-world discussion.</p>
      </div>

      <div className="grade-grid" role="group" aria-label="Choose student group">
        {modeOptions.map((option) => (
          <button
            key={option.mode}
            className={option.className}
            type="button"
            onClick={() => onSelectMode(option.mode)}
          >
            {option.kicker ? (
              <span className="option-kicker">{option.kicker}</span>
            ) : null}
            <span className="option-title">
              {option.title}
              {option.mode !== 'esl' ? (
                <span className="option-arrow" aria-hidden="true">
                  →
                </span>
              ) : null}
            </span>
            <span className="option-copy">{option.copy}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
