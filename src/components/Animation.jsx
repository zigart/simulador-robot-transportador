import { useEffect, useMemo, useRef, useState } from 'react'
import { estadoCaja, planificarCarga } from '../animation/carga.js'
import { D, aceleracion, etapa, formatEs, posicion, velocidad } from '../laplace/solver.js'

const WHEEL_R_M = 0.068

function encuadre(x, span) {
  const pad = Math.max(0.58, Math.min(0.75, span * 0.2))
  const home = -0.78
  if (x < home + pad) return x - pad
  if (x > home + span - pad) return x - (span - pad)
  return home
}

function textoCaja(caja) {
  if (caja.delivered) return 'Caja en la entrega'
  if (caja.carrying) return 'Caja en el carro'
  return 'Caja en el retiro'
}

function Rueda({ cx, cy, r, angle }) {
  const spoke = Math.max(1.4, r * 0.16)
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${angle})`}>
      <circle r={r} fill="#111827" />
      <circle r={r * 0.62} fill="none" stroke="#e5e7eb" strokeWidth={spoke} />
      {[0, 60, 120].map((deg) => (
        <line
          key={deg}
          x1="0"
          y1={-r + 1.5}
          x2="0"
          y2={r - 1.5}
          stroke="#e5e7eb"
          strokeWidth={spoke}
          transform={`rotate(${deg})`}
        />
      ))}
      <circle r={Math.max(2, r * 0.2)} fill="#f59e0b" />
    </g>
  )
}

function CajaDibujo({ x, y, w, h }) {
  const tape = Math.max(2, h * 0.08)
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={3} fill="#c2410c" stroke="#7c2d12" strokeWidth="1.4" />
      <path d={`M ${x} ${y + h * 0.42} H ${x + w}`} stroke="#fde68a" strokeWidth={tape} />
      <path d={`M ${x + w / 2} ${y} V ${y + h}`} stroke="#fde68a" strokeWidth={tape} />
    </g>
  )
}

function Pallet({ center, deckY, railY, ppm }) {
  const w = 0.52 * ppm
  const h = Math.max(8, 0.075 * ppm)
  const x = center - w / 2
  const leg = Math.max(4, 0.045 * ppm)
  const legH = Math.max(0, railY - (deckY + h))
  return (
    <g>
      <rect x={x + w * 0.16} y={deckY + h} width={leg} height={legH} fill="#7c2d12" />
      <rect x={x + w * 0.74} y={deckY + h} width={leg} height={legH} fill="#7c2d12" />
      <rect x={x} y={deckY} width={w} height={h} rx="2" fill="#b45309" />
      <rect x={x + 3} y={deckY + 2} width={w - 6} height={Math.max(2, h * 0.28)} fill="#9a3412" />
      <rect x={x + 3} y={deckY + h * 0.62} width={w - 6} height={Math.max(2, h * 0.22)} fill="#9a3412" />
    </g>
  )
}

function Letrero({ x, y, postTo, text, fill }) {
  const w = Math.max(78, text.length * 7.6 + 20)
  return (
    <g>
      <line x1={x} y1={y + 24} x2={x} y2={postTo} stroke="#475569" strokeWidth="3" />
      <rect x={x - w / 2} y={y} width={w} height="24" rx="5" fill={fill} />
      <text x={x} y={y + 16} textAnchor="middle" fill="#fff" fontSize="12" fontWeight="700">
        {text}
      </text>
    </g>
  )
}

function Chip({ x, y, text, fill, anchor }) {
  const w = Math.max(86, text.length * 7.2 + 22)
  const left = anchor === 'end' ? x - w : x
  return (
    <g>
      <rect x={left} y={y} width={w} height="24" rx="12" fill={fill} />
      <text x={left + w / 2} y={y + 16} textAnchor="middle" fill="#fff" fontSize="12" fontWeight="700">
        {text}
      </text>
    </g>
  )
}

function Marcadores({ width, signY, postTo, X }) {
  const estaciones = [
    { x: -0.55, nombre: 'RETIRO', chip: 'Retiro', fill: '#1d4ed8' },
    { x: D + 0.55, nombre: 'ENTREGA', chip: 'Entrega', fill: '#15803d' },
  ]
  const puestos = []
  const izquierda = []
  const derecha = []

  for (const estacion of estaciones) {
    const px = X(estacion.x)
    if (px >= 52 && px <= width - 62) puestos.push({ ...estacion, px })
    else if (px < 52) izquierda.push(estacion)
    else derecha.push(estacion)
  }

  return (
    <g>
      {puestos.map((estacion) => (
        <Letrero
          key={estacion.nombre}
          x={estacion.px}
          y={signY}
          postTo={postTo}
          text={estacion.nombre}
          fill={estacion.fill}
        />
      ))}
      {izquierda.map((estacion, index) => (
        <Chip
          key={estacion.nombre}
          x={12}
          y={signY + index * 30}
          text={`← ${estacion.chip}`}
          fill={estacion.fill}
          anchor="start"
        />
      ))}
      {derecha.map((estacion, index) => (
        <Chip
          key={estacion.nombre}
          x={width - 12}
          y={signY + index * 30}
          text={`${estacion.chip} →`}
          fill={estacion.fill}
          anchor="end"
        />
      ))}
    </g>
  )
}

function Escena({ width, x, v, caja }) {
  const minPpm = width < 560 ? 146 : 168
  const span = Math.min(4.7, Math.max(2.15, width / minPpm))
  const ppm = width / span
  const height = Math.round(Math.min(460, Math.max(width < 560 ? 292 : 360, ppm * 1.62)))
  const camLeft = encuadre(x, span)
  const X = (meters) => (meters - camLeft) * ppm
  const compact = width < 640

  const railY = Math.round(height * 0.74)
  const wheelR = WHEEL_R_M * ppm
  const bodyW = 0.78 * ppm
  const bodyH = Math.max(16, 0.14 * ppm)
  const wheelCy = railY - wheelR
  const bodyBottom = wheelCy - wheelR * 0.05
  const deckY = bodyBottom - bodyH
  const boxW = 0.34 * ppm
  const boxH = 0.26 * ppm
  const cx = X(x)
  const angle = (x / WHEEL_R_M) * (180 / Math.PI)
  const wallBottom = compact ? 46 : Math.round(height * 0.32)
  const signY = compact ? 11 : wallBottom + 16

  const ticks = []
  const first = Math.floor(camLeft * 2) / 2
  const last = Math.ceil((camLeft + span) * 2) / 2
  for (let m = first; m <= last + 1e-6; m += 0.5) ticks.push(Math.round(m * 2) / 2)

  const shelves = []
  if (!compact) {
    const from = Math.floor(camLeft) - 1
    const to = camLeft + span + 1
    for (let m = from; m < to; m += 1.2) shelves.push(m)
  }

  const boxCenter = X(caja.boxX)
  const led = Math.abs(v) < 0.05 ? '#94a3b8' : v > 0 ? '#22c55e' : '#f59e0b'
  const binColors = ['#b45309', '#0f766e', '#1d4ed8', '#9f1239']

  return (
    <svg
      className="scene"
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      role="img"
      style={{ fontFamily: 'Segoe UI, Helvetica Neue, Arial, sans-serif' }}
      aria-label={`Carro del depósito en x = ${formatEs(x, 2)} metros. ${textoCaja(caja)}.`}
    >
      <defs>
        <linearGradient id="deposito-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f5f5f4" />
          <stop offset="1" stopColor="#d6d3d1" />
        </linearGradient>
        <linearGradient id="deposito-rail" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e2e8f0" />
          <stop offset="0.45" stopColor="#64748b" />
          <stop offset="1" stopColor="#334155" />
        </linearGradient>
        <linearGradient id="deposito-chassis" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#14b8a6" />
          <stop offset="1" stopColor="#0f766e" />
        </linearGradient>
      </defs>

      <rect width={width} height={height} fill="#1f2937" />
      {shelves.map((m, index) => {
        const sx = X(m)
        const sw = 0.95 * ppm
        const sh = wallBottom - 18
        return (
          <g key={m}>
            <rect x={sx} y={16} width={sw} height={sh} rx="3" fill="#334155" />
            {[0.16, 0.42, 0.68].map((row, rowIndex) => (
              <rect
                key={row}
                x={sx + 5}
                y={16 + sh * row}
                width={sw - 10}
                height={sh * 0.18}
                rx="2"
                fill={binColors[(index + rowIndex) % binColors.length]}
                opacity="0.9"
              />
            ))}
          </g>
        )
      })}

      <rect y={wallBottom} width={width} height={railY - wallBottom} fill="#e2e8f0" />
      <rect y={railY} width={width} height={height - railY} fill="url(#deposito-floor)" />

      <rect
        x={X(-0.2)}
        y={railY}
        width={0.7 * ppm}
        height={Math.min(36, height - railY - 28)}
        fill="rgba(29, 78, 216, 0.16)"
      />
      <rect
        x={X(D - 0.28)}
        y={railY}
        width={0.7 * ppm}
        height={Math.min(36, height - railY - 28)}
        fill="rgba(22, 163, 74, 0.18)"
      />
      <rect y={railY + 14} width={width} height="4" fill="#facc15" opacity="0.9" />

      {ticks.map((m) => {
        const px = X(m)
        if (px < -20 || px > width + 20) return null
        const major = Math.abs(m - Math.round(m)) < 1e-6
        return (
          <g key={m}>
            <line
              x1={px}
              y1={railY}
              x2={px}
              y2={railY + (major ? 22 : 12)}
              stroke="#78716c"
              strokeWidth={major ? 1.6 : 1}
            />
            {px > 22 && px < width - 22 ? (
              <text
                x={px}
                y={railY + 38}
                textAnchor="middle"
                fill="#44403c"
                fontSize="12"
                fontWeight={major ? '700' : '500'}
              >
                {major ? `${Math.round(m)} m` : formatEs(m, 1)}
              </text>
            ) : null}
          </g>
        )
      })}

      <rect x="0" y={railY - 6} width={width} height="11" fill="url(#deposito-rail)" />
      {ticks
        .filter((_, index) => index % 2 === 0)
        .map((m) => (
          <rect key={`tie-${m}`} x={X(m) - 4} y={railY - 2} width="8" height="8" fill="#1f2937" opacity="0.35" />
        ))}

      <Pallet center={X(0)} deckY={deckY} railY={railY} ppm={ppm} />
      <Pallet center={X(D)} deckY={deckY} railY={railY} ppm={ppm} />

      <ellipse cx={cx} cy={railY + 5} rx={bodyW * 0.46} ry="5" fill="rgba(15, 23, 42, 0.28)" />
      <rect x={cx - bodyW / 2} y={deckY} width={bodyW} height={bodyH} rx="7" fill="url(#deposito-chassis)" />
      <rect x={cx - bodyW / 2} y={deckY} width="8" height={bodyH} rx="3" fill="#facc15" />
      <rect x={cx + bodyW / 2 - 8} y={deckY} width="8" height={bodyH} rx="3" fill="#facc15" />
      <rect
        x={cx - bodyW * 0.18}
        y={deckY + bodyH * 0.28}
        width={bodyW * 0.36}
        height={bodyH * 0.46}
        rx="3"
        fill="#134e4a"
      />
      <circle cx={cx + bodyW * 0.28} cy={deckY + bodyH * 0.5} r={Math.max(3.5, bodyH * 0.18)} fill={led} />
      <line
        x1={cx - bodyW * 0.34}
        y1={deckY}
        x2={cx - bodyW * 0.34}
        y2={deckY - boxH - 0.05 * ppm}
        stroke="#334155"
        strokeWidth="3"
      />
      <rect
        x={cx - bodyW * 0.34 - 8}
        y={deckY - boxH - 0.05 * ppm - 10}
        width="16"
        height="11"
        rx="3"
        fill="#0f172a"
      />
      <Rueda cx={cx - bodyW * 0.3} cy={wheelCy} r={wheelR} angle={angle} />
      <Rueda cx={cx + bodyW * 0.3} cy={wheelCy} r={wheelR} angle={angle} />
      <CajaDibujo x={boxCenter - boxW / 2} y={deckY - boxH} w={boxW} h={boxH} />
      <Marcadores width={width} signY={Math.max(signY, 12)} postTo={railY} X={X} />
    </svg>
  )
}

function Animation({ x0, v0, tf, resetToken }) {
  const params = useMemo(() => ({ x0, v0 }), [x0, v0])
  const [playing, setPlaying] = useState(true)
  const [t, setT] = useState(0)
  const [width, setWidth] = useState(0)
  const tRef = useRef(0)
  const frameRef = useRef(null)

  const x = posicion(t, params)
  const v = velocidad(t, params)
  const a = aceleracion(t)
  const plan = useMemo(() => planificarCarga(params, tf), [params, tf])
  const caja = estadoCaja(plan, t, params)

  useEffect(() => {
    const node = frameRef.current
    if (!node) return undefined
    const measure = () => setWidth(node.clientWidth)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    tRef.current = 0
    setT(0)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setPlaying(!reduce)
  }, [x0, v0, tf, resetToken])

  useEffect(() => {
    if (!playing) return undefined

    let frame = 0
    let last = null

    const tick = (now) => {
      if (last == null) last = now
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const next = tRef.current + dt

      if (next >= tf) {
        tRef.current = tf
        setT(tf)
        setPlaying(false)
        return
      }

      tRef.current = next
      setT(next)
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, tf])

  function togglePlay() {
    if (!playing && tRef.current >= tf - 1e-4) {
      tRef.current = 0
      setT(0)
    }
    setPlaying((value) => !value)
  }

  function reiniciar() {
    tRef.current = 0
    setT(0)
    setPlaying(true)
  }

  return (
    <section className="panel">
      <div className="section-heading">
        <h2>Simulación en el depósito</h2>
        <p>
          El carro sigue x(t) sobre la guía. Con las condiciones en reposo saca la caja del retiro,
          la deja en la bahía de los 2 m y vuelve. Si x′(0) no es cero, no se detiene y la vista lo
          acompaña más allá de la bahía.
        </p>
      </div>

      <div className="readouts">
        <span>t = {formatEs(t, 3)} s</span>
        <span>x = {formatEs(x, 4)} m</span>
        <span>v = {formatEs(v, 4)} m/s</span>
        <span>a = {formatEs(a, 4)} m/s²</span>
        <span className="etapa">{etapa(t, params)}</span>
        <span className="chip-caja">{textoCaja(caja)}</span>
      </div>

      <div className="scene-frame" ref={frameRef}>
        {width > 0 ? (
          <Escena width={width} x={x} v={v} caja={caja} />
        ) : (
          <div className="scene-placeholder" />
        )}
      </div>

      <div className="anim-controls">
        <button type="button" className="ghost" onClick={togglePlay}>
          {playing ? 'Pausa' : 'Reproducir'}
        </button>
        <button type="button" className="ghost" onClick={reiniciar}>
          Reiniciar
        </button>
        <input
          type="range"
          min={0}
          max={tf}
          step={0.01}
          value={Math.min(t, tf)}
          onChange={(event) => {
            const next = Number(event.target.value)
            tRef.current = next
            setT(next)
            setPlaying(false)
          }}
          aria-label="Tiempo de la simulación"
          aria-valuetext={`${formatEs(t, 2)} segundos`}
        />
      </div>
    </section>
  )
}

export default Animation
