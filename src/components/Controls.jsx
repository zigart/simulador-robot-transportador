import { textoPi } from '../laplace/solver.js'

function Field({ id, label, unit, value, onChange, error, wide }) {
  const errorId = error ? `${id}-error` : undefined

  return (
    <label className={wide ? 'field field-span' : 'field'} htmlFor={id}>
      <span>
        {label} <small>({unit})</small>
      </span>
      <input
        id={id}
        name={`dato-${id}`}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        data-lpignore="true"
        data-1p-ignore="true"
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

function Controls({ draft, errors, derivados, canSimular, onChange, onSimular, onInteractuar }) {
  return (
    <section className="panel">
      <div className="section-heading">
        <h2>Datos del problema</h2>
        <p>
          Cargá el tiempo de ida T, la distancia d y las condiciones iniciales, y apretá Simular.
          ω y A salen de T y d.
        </p>
      </div>

      <ul className="constants" aria-label="Parámetros derivados">
        <li>ω = 2π/T{derivados ? ` = ${textoPi(derivados.omega)} rad/s` : ''}</li>
        <li>A = 2πd/T²{derivados ? ` = ${textoPi(derivados.A)} m/s²` : ''}</li>
      </ul>

      <form
        autoComplete="off"
        onPointerDown={onInteractuar}
        onKeyDown={onInteractuar}
        onSubmit={(event) => {
          event.preventDefault()
          onSimular()
        }}
      >
        <div className="form-grid">
          <Field
            id="T"
            label="Tiempo de ida T"
            unit="s"
            value={draft.T}
            onChange={(value) => onChange('T', value)}
            error={errors.T}
          />
          <Field
            id="d"
            label="Distancia de entrega d"
            unit="m"
            value={draft.d}
            onChange={(value) => onChange('d', value)}
            error={errors.d}
          />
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
            wide
          />
        </div>

        <div className="actions">
          <button type="submit" className="primary" disabled={!canSimular}>
            Simular
          </button>
        </div>
      </form>
    </section>
  )
}

export default Controls
