import { useEffect, useMemo, useRef, useState } from 'react'
import Animation from './components/Animation.jsx'
import Charts from './components/Charts.jsx'
import Controls from './components/Controls.jsx'
import LaplaceSteps from './components/LaplaceSteps.jsx'
import Metrics from './components/Metrics.jsx'
import Verification from './components/Verification.jsx'
import { derivar } from './laplace/solver.js'
import {
  alCambiarCampo,
  estadoInicial,
  toInputString,
  validarEntrada,
  visitaSinDatos,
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
  const reposo = useMemo(() => estadoInicial(), [])
  const [draft, setDraft] = useState(() => toDraft(reposo))
  const [sim, setSim] = useState(reposo)
  const [resetToken, setResetToken] = useState(0)
  const toco = useRef(false)

  const parsed = useMemo(() => validarEntrada(draft), [draft])
  const derivados = parsed.estado ? derivar(parsed.estado.T, parsed.estado.d) : null

  useEffect(() => {
    if (!visitaSinDatos(window.location.search)) {
      window.history.replaceState({}, '', window.location.pathname)
    }
    const imponer = () => {
      if (toco.current) return
      const base = estadoInicial()
      setDraft(toDraft(base))
      setSim(base)
    }
    imponer()
    const timers = [0, 50, 200, 600].map((ms) => window.setTimeout(imponer, ms))
    return () => timers.forEach((id) => window.clearTimeout(id))
  }, [])

  function marcarTocado() {
    toco.current = true
  }

  function updateField(key, value) {
    if (!toco.current) {
      setDraft(toDraft(estadoInicial()))
      return
    }
    setDraft((prev) => alCambiarCampo(prev, key, value))
  }

  function aplicarEstado(estado) {
    setDraft(toDraft(estado))
    setSim(estado)
    setResetToken((n) => n + 1)
  }

  function handleSimular() {
    if (!parsed.isValid) return
    aplicarEstado(parsed.estado)
  }

  return (
    <main className="app-shell">
      <div className="layout">
        <Controls
          draft={draft}
          errors={parsed.errors}
          derivados={derivados}
          canSimular={parsed.isValid}
          onChange={updateField}
          onSimular={handleSimular}
          onInteractuar={marcarTocado}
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
