import { BlockMath } from 'react-katex'
import { T, formatMath, posicion, velocidad } from '../laplace/solver.js'

function LaplaceSteps({ x0, v0 }) {
  const x4 = formatMath(posicion(T, { x0, v0 }), 4)
  const x8 = formatMath(posicion(2 * T, { x0, v0 }), 4)
  const v8 = formatMath(velocidad(2 * T, { x0, v0 }), 4)
  const x0m = formatMath(x0, 4)
  const v0m = formatMath(v0, 4)

  const steps = [
    {
      title: '1. Ecuación y datos',
      formulas: [
        `x''(t)=A\\operatorname{sen}(\\omega t)-2A\\operatorname{sen}(\\omega(t-T))\\,u(t-T)+A\\operatorname{sen}(\\omega(t-2T))\\,u(t-2T)`,
        `x(0)=${x0m},\\quad x'(0)=${v0m},\\quad A=\\pi/4,\\quad \\omega=\\pi/2,\\quad T=4`,
      ],
    },
    {
      title: '2. Transformada de los dos miembros',
      formulas: [
        `\\mathcal{L}\\{x''(t)\\}=s^2 X(s)-s\\,x(0)-x'(0)`,
        `\\mathcal{L}\\{\\operatorname{sen}(\\omega(t-a))\\,u(t-a)\\}=e^{-as}\\frac{\\omega}{s^2+\\omega^2}`,
        `s^2 X(s)-s\\,x(0)-x'(0)=(1-2e^{-Ts}+e^{-2Ts})\\frac{A\\omega}{s^2+\\omega^2}`,
      ],
    },
    {
      title: '3. Factorización del retardo',
      formulas: [
        `1-2e^{-Ts}+e^{-2Ts}=(1-e^{-Ts})^2`,
        `s^2 X(s)-s\\,x(0)-x'(0)=(1-e^{-Ts})^2\\frac{A\\omega}{s^2+\\omega^2}`,
      ],
    },
    {
      title: '4. Despeje de X(s)',
      formulas: [
        `X(s)=\\frac{x_0}{s}+\\frac{v_0}{s^2}+(1-e^{-Ts})^2\\frac{A\\omega}{s^2(s^2+\\omega^2)}`,
        `X(s)=\\frac{${x0m}}{s}+\\frac{${v0m}}{s^2}+(1-e^{-4s})^2\\frac{(\\pi/4)(\\pi/2)}{s^2(s^2+(\\pi/2)^2)}`,
      ],
    },
    {
      title: '5. Fracciones simples y el ladrillo f(t)',
      formulas: [
        `\\frac{A\\omega}{s^2(s^2+\\omega^2)}=\\frac{A}{\\omega}\\left(\\frac{1}{s^2}-\\frac{1}{s^2+\\omega^2}\\right)`,
        `f(t)=\\frac{A}{\\omega}t-\\frac{A}{\\omega^2}\\operatorname{sen}(\\omega t)=\\frac{t}{2}-\\frac{1}{\\pi}\\operatorname{sen}\\frac{\\pi t}{2}`,
        `f'(t)=\\frac{A}{\\omega}\\bigl(1-\\cos(\\omega t)\\bigr)`,
      ],
    },
    {
      title: '6. Antitransformada',
      formulas: [
        `x(t)=x_0+v_0 t+f(t)-2f(t-T)\\,u(t-T)+f(t-2T)\\,u(t-2T)`,
        `v(t)=v_0+f'(t)-2f'(t-T)\\,u(t-T)+f'(t-2T)\\,u(t-2T)`,
      ],
    },
    {
      title: '7. Forma por tramos del caso en reposo, y el caso general',
      formulas: [
        `x_1(t)=\\begin{cases} \\frac{t}{2}-\\frac{1}{\\pi}\\operatorname{sen}\\frac{\\pi t}{2} & 0\\le t<4 \\\\ 4-\\frac{t}{2}+\\frac{1}{\\pi}\\operatorname{sen}\\frac{\\pi t}{2} & 4\\le t<8 \\\\ 0 & t\\ge 8 \\end{cases}`,
        `v_1(t)=\\begin{cases} \\frac{1}{2}-\\frac{1}{2}\\cos\\frac{\\pi t}{2} & 0\\le t<4 \\\\ -\\frac{1}{2}+\\frac{1}{2}\\cos\\frac{\\pi t}{2} & 4\\le t<8 \\\\ 0 & t\\ge 8 \\end{cases}`,
        `a(t)=\\begin{cases} \\frac{\\pi}{4}\\operatorname{sen}\\frac{\\pi t}{2} & 0\\le t<4 \\\\ -\\frac{\\pi}{4}\\operatorname{sen}\\frac{\\pi t}{2} & 4\\le t<8 \\\\ 0 & t\\ge 8 \\end{cases}`,
        `x(t)=x_0+v_0 t+x_1(t),\\quad v(t)=v_0+v_1(t)`,
      ],
    },
    {
      title: '8. Qué queda para t ≥ 8 s',
      formulas: [
        `x(t)=x_0+v_0 t,\\quad v(t)=v_0,\\quad a(t)=0`,
        `\\text{Con estos datos: } x(4)=${x4},\\ x(8)=${x8},\\ v(8)=${v8}`,
      ],
    },
  ]

  return (
    <section className="panel">
      <div className="section-heading">
        <h2>Pasos de la transformada de Laplace</h2>
        <p>
          Ida y vuelta con dos escalones. La aceleración no depende de las condiciones iniciales;
          x(t) suma x(0) + x′(0)·t al caso en reposo.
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
