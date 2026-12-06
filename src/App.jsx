import { useMemo, useState } from 'react'
import Animation from './components/Animation.jsx'
import Charts from './components/Charts.jsx'
import Controls from './components/Controls.jsx'
import LaplaceSteps from './components/LaplaceSteps.jsx'
import Metrics from './components/Metrics.jsx'
import Verification from './components/Verification.jsx'
import { TF_MAX } from './laplace/solver.js'
import { leerQuery, parseDecimal, sincronizarUrl, toInputString } from './url/query.js'

function toDraft(estado) {
  return {
    x0: toInputString(estado.x0),
    v0: toInputString(estado.v0),
    tf: toInputString(estado.tf),
  }
}

export function parseDraft(draft) {
  const errors = {}
  const x0 = parseDecimal(draft.x0)
  const v0 = parseDecimal(draft.v0)
  const tf = parseDecimal(draft.tf)

  if (x0 == null) errors.x0 = 'Ingresá un número. Podés usar coma decimal.'
  else if (x0 < -20 || x0 > 20) errors.x0 = 'Tiene que estar entre −20 y 20 m.'

  if (v0 == null) errors.v0 = 'Ingresá un número. Podés usar coma decimal.'
  else if (v0 < -5 || v0 > 5) errors.v0 = 'Tiene que estar entre −5 y 5 m/s.'

  if (tf == null || !(tf > 0) || tf > TF_MAX) {
    errors.tf = `Tiene que ser mayor que 0 y hasta ${TF_MAX} s.`
  }

  const isValid = Object.keys(errors).length === 0

  return {
    errors,
    isValid,
    estado: isValid ? { x0, v0, tf } : null,
  }
}

function App() {
  const initial = useMemo(() => leerQuery(window.location.search), [])
  const [draft, setDraft] = useState(() => toDraft(initial))
  const [sim, setSim] = useState(initial)
  const [resetToken, setResetToken] = useState(0)

  const parsed = useMemo(() => parseDraft(draft), [draft])

  function updateField(key, value) {
    setDraft((prev) => ({ ...prev, [key]: value }))
  }

  function aplicarEstado(estado) {
    setDraft(toDraft(estado))
    setSim(estado)
    sincronizarUrl(estado)
    setResetToken((n) => n + 1)
  }

  function handleSimular() {
    if (!parsed.isValid) return
    aplicarEstado(parsed.estado)
  }

  function handleEjemplo() {
    const tf = parsed.estado?.tf ?? sim.tf
    aplicarEstado({ x0: 0, v0: 0.5, tf })
  }

  return (
    <main className="app-shell">
      <header className="hero">
        <p className="eyebrow">UNTREF · Matemáticas Especiales · Ingeniería en Computación</p>
        <h1>Carro en una guía recta, con la transformada de Laplace</h1>
        <p className="lead">
          El carro de un depósito sale por la guía, recorre 2 m y vuelve. La aceleración es
          senoidal y la ecuación se resuelve con la transformada de Laplace. Cargá x(0) y x′(0): la
          simulación, los gráficos y un RK4 independiente usan esa solución.
        </p>
      </header>

      <div className="layout">
        <Controls
          draft={draft}
          errors={parsed.errors}
          canSimular={parsed.isValid}
          onChange={updateField}
          onSimular={handleSimular}
          onEjemplo={handleEjemplo}
        />
        <Metrics x0={sim.x0} v0={sim.v0} tf={sim.tf} />
      </div>

      <Animation x0={sim.x0} v0={sim.v0} tf={sim.tf} resetToken={resetToken} />
      <Charts x0={sim.x0} v0={sim.v0} tf={sim.tf} />
      <LaplaceSteps x0={sim.x0} v0={sim.v0} />
      <Verification x0={sim.x0} v0={sim.v0} tf={sim.tf} />
    </main>
  )
}

export default App
