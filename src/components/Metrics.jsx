import { formatEs, metricas } from '../laplace/solver.js'

function Metrics({ x0, v0, tf }) {
  const m = metricas({ x0, v0 }, tf)

  return (
    <section className="panel metrics-panel">
      <div className="section-heading">
        <h2>Métricas</h2>
        <p>Ida y vuelta en el intervalo de 0 a {formatEs(tf, 2)} s.</p>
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
          <span>Posición al terminar la ida, x(4 s)</span>
          <strong>{formatEs(m.xT, 4)} m</strong>
        </article>
        <article>
          <span>Posición al terminar la vuelta, x(8 s)</span>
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
          Con x′(0) = 0, desde los {formatEs(m.dosT, 0)} s el carro queda en reposo
          {x0 === 0 ? ' y, si salió del origen, x(8 s) = 0.' : '.'}
        </p>
      ) : (
        <p className="hint">
          Con x′(0) ≠ 0, después de los 8 s no se detiene: sigue a {formatEs(v0, 3)} m/s y la
          posición es x(0) + x′(0)·t.
        </p>
      )}
    </section>
  )
}

export default Metrics
