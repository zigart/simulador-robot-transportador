function Field({ id, label, unit, value, onChange, error }) {
  const errorId = error ? `${id}-error` : undefined

  return (
    <label className="field" htmlFor={id}>
      <span>
        {label} <small>({unit})</small>
      </span>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={value}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={errorId}
        onChange={(event) => onChange(event.target.value)}
      />
      {error ? (
        <em className="hint error" id={errorId}>
          {error}
        </em>
      ) : null}
    </label>
  )
}

function Controls({ draft, errors, canSimular, onChange, onSimular, onEjemplo }) {
  return (
    <section className="panel">
      <div className="section-heading">
        <h2>Condiciones iniciales</h2>
        <p>
          El modelo de ida y vuelta está fijo. Editá x(0) y x′(0) y apretá Simular. El ejemplo
          deja el carro en el origen con x′(0) = 0,5 m/s.
        </p>
      </div>

      <ul className="constants">
        <li>A = π/4 m/s²</li>
        <li>ω = π/2 rad/s</li>
        <li>T = 4 s</li>
        <li>d = 2 m</li>
      </ul>

      <form
        onSubmit={(event) => {
          event.preventDefault()
          onSimular()
        }}
      >
        <div className="form-grid">
          <Field
            id="x0"
            label="Posición inicial x(0)"
            unit="m"
            value={draft.x0}
            onChange={(value) => onChange('x0', value)}
            error={errors.x0}
          />
          <Field
            id="v0"
            label="Velocidad inicial x′(0)"
            unit="m/s"
            value={draft.v0}
            onChange={(value) => onChange('v0', value)}
            error={errors.v0}
          />
          <Field
            id="tf"
            label="Tiempo final"
            unit="s"
            value={draft.tf}
            onChange={(value) => onChange('tf', value)}
            error={errors.tf}
          />
        </div>

        <div className="actions">
          <button type="submit" className="primary" disabled={!canSimular}>
            Simular
          </button>
          <button type="button" className="ghost" onClick={onEjemplo}>
            v₀ = 0,5
          </button>
        </div>
      </form>
    </section>
  )
}

export default Controls
