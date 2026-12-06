import { useMemo } from 'react'
import { exponenteUnicode, formatEs } from '../laplace/solver.js'
import { compararConAnalitica } from '../numerics/rk4.js'

function Verification({ T, d, x0, v0, tf }) {
  const params = useMemo(() => ({ T, d, x0, v0 }), [T, d, x0, v0])
  const result = useMemo(() => compararConAnalitica(params, tf, 1e-3), [params, tf])

  const orden =
    result.maxErrorX > 0 && result.maxErrorX < 1
      ? Math.floor(-Math.log10(result.maxErrorX))
      : null

  return (
    <section className="panel">
      <div className="section-heading">
        <h2>Verificación numérica (RK4)</h2>
        <p>
          Se integra x′ = v, v′ = a(t) con Runge–Kutta de orden 4, paso de 0,001 s, y se compara
          contra la solución cerrada. a(t) es el miembro derecho de la ecuación, no la derivada de
          la fórmula de v.
        </p>
      </div>
      <div className="metrics-grid">
        <article>
          <span>Mayor error en posición</span>
          <strong>{formatEs(result.maxErrorX, 8)} m</strong>
        </article>
        <article>
          <span>Mayor error en velocidad</span>
          <strong>{formatEs(result.maxErrorV, 8)} m/s</strong>
        </article>
      </div>
      <p className="verify-note">
        El mayor desvío en posición es {formatEs(result.maxErrorX, 8)} m
        {orden != null ? ` (orden de 10${exponenteUnicode(-orden)} m)` : ''}. El de velocidad es{' '}
        {formatEs(result.maxErrorV, 8)} m/s.
      </p>
    </section>
  )
}

export default Verification
