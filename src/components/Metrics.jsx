import { formatEs, metricas } from '../laplace/solver.js'

function Metrics({ T, d, x0, v0, tf }) {
  const params = { T, d, x0, v0 }
  const m = metricas(params, tf)
  const ida = formatEs(m.T, 2)
  const vuelta = formatEs(m.dosT, 2)

  return (
    <section className="panel metrics-panel">
      <div className="section-heading">
        <h2>Métricas</h2>
        <p>
          Ida de {formatEs(m.d, 2)} m en {ida} s, y vuelta, sobre 0 a {formatEs(tf, 2)} s.
        </p>
      </div>
      <div className="metrics-grid">
        <article>
          <span>Velocidad máxima</span>
          <strong>{formatEs(m.vmax, 4)} m/s</strong>
        </article>
        <article>
          <span>Velocidad mínima</span>
          <strong>{formatEs(m.vmin, 4)} m/s</strong>
        </article>
        <article>
          <span>Distancia recorrida</span>
          <strong>{formatEs(m.distancia, 4)} m</strong>
        </article>
        <article>
          <span>Desplazamiento neto</span>
          <strong>{formatEs(m.desplazamiento, 4)} m</strong>
        </article>
        <article>
          <span>Posición al terminar la ida, x({ida} s)</span>
          <strong>{formatEs(m.xT, 4)} m</strong>
        </article>
        <article>
          <span>Posición al terminar la vuelta, x({vuelta} s)</span>
          <strong>{formatEs(m.x2T, 4)} m</strong>
        </article>
        <article>
          <span>Empieza a frenar la ida</span>
          <strong>{formatEs(m.tFrenoIda, 2)} s</strong>
        </article>
        <article>
          <span>Empieza a frenar la vuelta</span>
          <strong>{formatEs(m.tFrenoVuelta, 2)} s</strong>
        </article>
      </div>
      {v0 === 0 ? (
        <p className="hint">
          Con x′(0) = 0, desde los {vuelta} s el carro queda en reposo
          {x0 === 0 ? ` y, si salió del origen, x(${vuelta} s) = 0.` : '.'}
        </p>
      ) : (
        <p className="hint">
          Con x′(0) ≠ 0, después de los {vuelta} s no se detiene: sigue a {formatEs(v0, 3)} m/s y
          la posición es x(0) + x′(0)·t.
        </p>
      )}
    </section>
  )
}

export default Metrics
