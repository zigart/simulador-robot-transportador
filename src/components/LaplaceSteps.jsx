import { BlockMath } from 'react-katex'
import { armarPasos } from '../laplace/pasos.js'

function LaplaceSteps({ T, d, x0, v0 }) {
  const steps = armarPasos({ T, d, x0, v0 })

  return (
    <section className="panel">
      <div className="section-heading">
        <h2>Pasos de la transformada de Laplace</h2>
        <p>
          Ida y vuelta con dos escalones. ω = 2π/T y A = 2πd/T² salen del tiempo de ida y de la
          distancia. La aceleración no depende de las condiciones iniciales; x(t) suma x(0) +
          x′(0)·t al caso en reposo.
        </p>
      </div>
      <div className="steps">
        {steps.map((step) => (
          <article key={step.title} className="step-card">
            <h3>{step.title}</h3>
            {step.formulas.map((formula) => (
              <div key={formula} className="formula">
                <BlockMath math={formula} />
              </div>
            ))}
          </article>
        ))}
      </div>
    </section>
  )
}

export default LaplaceSteps
