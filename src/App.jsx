import { useMemo, useState } from 'react'
import Animation from './components/Animation.jsx'
import Charts from './components/Charts.jsx'
import Controls from './components/Controls.jsx'
import LaplaceSteps from './components/LaplaceSteps.jsx'
import Metrics from './components/Metrics.jsx'
import Verification from './components/Verification.jsx'
import { D_DEFAULT, T_DEFAULT, TF_MAX, derivar } from './laplace/solver.js'
import {
  alCambiarCampo,
  leerQuery,
  parseDecimal,
  sincronizarUrl,
  toInputString,
  validarEntrada,
} from './url/query.js'

function toDraft(estado) {
  return {
    T: toInputString(estado.T),
    d: toInputString(estado.d),
    x0: toInputString(estado.x0),
    v0: toInputString(estado.v0),
    tf: toInputString(estado.tf),
  }
}

function App() {
  const initial = useMemo(() => leerQuery(window.location.search), [])
  const [draft, setDraft] = useState(() => toDraft(initial))
  const [sim, setSim] = useState(initial)
  const [resetToken, setResetToken] = useState(0)

  const parsed = useMemo(() => validarEntrada(draft), [draft])
  const derivados = parsed.estado ? derivar(parsed.estado.T, parsed.estado.d) : null

  function updateField(key, value) {
    setDraft((prev) => alCambiarCampo(prev, key, value))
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
    const tfDraft = parseDecimal(draft.tf)
    const tf = tfDraft != null && tfDraft > 0 && tfDraft <= TF_MAX ? tfDraft : sim.tf
    aplicarEstado({ T: T_DEFAULT, d: D_DEFAULT, x0: 0, v0: 0.5, tf })
  }

  return (
    <main className="app-shell">
      <header className="hero">
        <p className="eyebrow">UNTREF · Matemáticas Especiales · Ingeniería en Computación</p>
        <h1>Carro en una guía recta, con la transformada de Laplace</h1>
        <p className="lead">
          El carro de un depósito sale por la guía, recorre una distancia d y vuelve. Con ω = 2π/T
          y A = 2πd/T² llega justo hasta d en el tiempo T y, si parte del reposo, se detiene. La
          ecuación se resuelve con la transformada de Laplace. Cargá T, d, x(0) y x′(0): la
          simulación, los gráficos y un RK4 independiente usan esa solución.
        </p>
      </header>

      <div className="layout">
        <Controls
          draft={draft}
          errors={parsed.errors}
          derivados={derivados}
          canSimular={parsed.isValid}
          onChange={updateField}
          onSimular={handleSimular}
          onEjemplo={handleEjemplo}
        />
        <Metrics T={sim.T} d={sim.d} x0={sim.x0} v0={sim.v0} tf={sim.tf} />
      </div>

      <Animation T={sim.T} d={sim.d} x0={sim.x0} v0={sim.v0} tf={sim.tf} resetToken={resetToken} />
      <Charts T={sim.T} d={sim.d} x0={sim.x0} v0={sim.v0} tf={sim.tf} />
      <LaplaceSteps T={sim.T} d={sim.d} x0={sim.x0} v0={sim.v0} />
      <Verification T={sim.T} d={sim.d} x0={sim.x0} v0={sim.v0} tf={sim.tf} />
    </main>
  )
}

export default App
