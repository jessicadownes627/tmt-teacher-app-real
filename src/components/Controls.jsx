export function Controls({ buttons }) {
  return (
    <div className="controls">
      {buttons.map((button) => (
        <button
          key={button.key}
          className={button.variant}
          type="button"
          onClick={button.onClick}
          aria-pressed={button.ariaPressed}
        >
          {button.label}
        </button>
      ))}
    </div>
  )
}
