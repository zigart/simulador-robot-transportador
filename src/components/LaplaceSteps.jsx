import { BlockMath } from 'react-katex'
import { armarPasos } from '../laplace/pasos.js'

function LaplaceSteps({ T, d, x0, v0 }) {
  const steps = armarPasos({ T, d, x0, v0 })

  return (
    <section className="panel">
      <div className="section-heading">
        <h2>Ecuaciones</h2>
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
