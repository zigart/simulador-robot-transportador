import { useEffect, useMemo, useRef, useState } from 'react'
import { bahias, estadoCaja, planificarCarga } from '../animation/carga.js'
import {
  ESTADOS_CAJA,
  ESTADOS_MOVIMIENTO,
  anchoEntero,
  formatoLectura,
} from '../animation/lectura.js'
import { aceleracion, etapa, formatEs, posicion, velocidad } from '../laplace/solver.js'

const WHEEL_R_M = 0.068

function margenGuia(d) {
  return Math.min(0.9, Math.max(0.4, d * 0.39))
}

function elegirSpan(width, d) {
  const margen = margenGuia(d)
  const largoGuia = d + 2 * margen
  const minPpm = width < 560 ? 80 : 150
  const maxSpan = Math.max(1.6, width / minPpm)
  const clasico = 4.7 * Math.max(d / 2, 1)
  if (largoGuia <= maxSpan) {
    return Math.min(maxSpan, Math.max(largoGuia, Math.min(clasico, maxSpan)))
  }
  return maxSpan
}

function encuadre(x, span, d, x0 = 0) {
  const izquierda = x0 - margenGuia(d)
  const pad = Math.max(0.4, Math.min(0.75, span * 0.18))
  let cam = izquierda
  if (x < cam + pad) cam = x - pad
  if (x > cam + span - pad) cam = x - (span - pad)
  return cam
}

function pasoEscala(span, width) {
  const objetivo = span / (width < 560 ? 5 : 8)
  const candidatos = [0.05, 0.1, 0.2, 0.25, 0.5, 1, 2, 5, 10, 20, 50]
  let paso = candidatos[0]
  for (const candidato of candidatos) {
    if (candidato <= objetivo * 1.35) paso = candidato
  }
  return paso
}

function cotasLectura(params, tf) {
  const pasos = 240
  let maxX = 0
  let maxV = 0
  let maxA = 0
  for (let i = 0; i <= pasos; i += 1) {
    const t = (tf * i) / pasos
    maxX = Math.max(maxX, Math.abs(posicion(t, params)))
    maxV = Math.max(maxV, Math.abs(velocidad(t, params)))
    maxA = Math.max(maxA, Math.abs(aceleracion(t, params)))
  }
  return {
    t: anchoEntero(tf, 2),
    x: anchoEntero(maxX, 2),
    v: anchoEntero(maxV, 2),
    a: anchoEntero(maxA, 2),
  }
}

function PastillaNumero({ etiqueta, valor, enteros, unidad }) {
  return (
    <span className="lectura">
      <span className="lectura-etiq">{etiqueta}</span>
      <span className="lectura-num">{formatoLectura(valor, 2, enteros)}</span>
      <span className="lectura-uni">{`\u00a0${unidad}`}</span>
    </span>
  )
}

function PastillaEstado({ texto, opciones, className }) {
  return (
    <span className={className}>
      <span className="estado-fijo">
        <span className="estado-sizer" aria-hidden="true">
          {opciones.map((opcion) => (
            <span key={opcion}>{opcion}</span>
          ))}
        </span>
        <span className="estado-valor">{texto}</span>
      </span>
    </span>
  )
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

function Pallet({ center, deckY, railY, ppm, anchoM }) {
  const w = anchoM * ppm
  const h = Math.max(8, 0.075 * ppm)
  const x = center - w / 2
  const leg = Math.max(4, 0.045 * ppm)
  const legH = Math.max(0, railY - (deckY + h))
  return (
    <g>
      <rect x={x + w * 0.16} y={deckY + h} width={leg} height={legH} fill="#7c2d12" />
      <rect x={x + w * 0.74} y={deckY + h} width={leg} height={legH} fill="#7c2d12" />
      <rect x={x} y={deckY} width={w} height={h} rx="2" fill="#b45309" />
      <rect x={x + 3} y={deckY + 2} width={Math.max(0, w - 6)} height={Math.max(2, h * 0.28)} fill="#9a3412" />
      <rect x={x + 3} y={deckY + h * 0.62} width={Math.max(0, w - 6)} height={Math.max(2, h * 0.22)} fill="#9a3412" />
    </g>
  )
}

function Poste({ x, y, postTo }) {
  return <line x1={x} y1={y + 24} x2={x} y2={postTo} stroke="#475569" strokeWidth="3" />
}

function Cartel({ x, y, text, fill }) {
  const w = Math.max(78, text.length * 7.6 + 20)
  return (
    <g>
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

function estacionesDe(retiro, entrega) {
  return [
    { x: retiro, nombre: 'RETIRO', chip: 'Retiro', fill: '#1d4ed8' },
    { x: entrega, nombre: 'ENTREGA', chip: 'Entrega', fill: '#15803d' },
  ]
}

function clasificarEstaciones(width, X, retiro, entrega) {
  const puestos = []
  const izquierda = []
  const derecha = []

  for (const estacion of estacionesDe(retiro, entrega)) {
    const px = X(estacion.x)
    if (px >= 52 && px <= width - 62) puestos.push({ ...estacion, px })
    else if (px < 52) izquierda.push(estacion)
    else derecha.push(estacion)
  }

  return { puestos, izquierda, derecha }
}

function Escena({ width, x, v, caja, d, x0 }) {
  const { retiro, entrega } = bahias({ x0, d })
  const span = elegirSpan(width, d)
  const ppm = width / span
  const camLeft = encuadre(x, span, d, retiro)
  const X = (meters) => (meters - camLeft) * ppm

  const wheelR = WHEEL_R_M * ppm
  const bodyW = 0.78 * ppm
  const bodyH = Math.max(16, 0.14 * ppm)
  const boxW = 0.34 * ppm
  const boxH = 0.26 * ppm
  const signY = 12
  const railY = Math.round(signY + 28 + wheelR * 2.2 + bodyH + boxH + 16)
  const height = railY + 52
  const wheelCy = railY - wheelR
  const bodyBottom = wheelCy - wheelR * 0.05
  const deckY = bodyBottom - bodyH
  const cx = X(x)
  const angle = (x / WHEEL_R_M) * (180 / Math.PI)
  const palletW = Math.min(0.52, Math.max(0.18, d * 0.26))
  const zoneW = Math.min(0.7, Math.max(0.16, d * 0.35))
  const paso = pasoEscala(span, width)

  const ticks = []
  const first = Math.floor(camLeft / paso) * paso
  const last = Math.ceil((camLeft + span) / paso) * paso
  for (let m = first; m <= last + paso * 1e-6; m += paso) {
    ticks.push(Number(m.toFixed(6)))
  }
  for (const marca of [retiro, entrega]) {
    if (!ticks.some((m) => Math.abs(m - marca) < paso * 0.08)) ticks.push(marca)
  }
  ticks.sort((a, b) => a - b)

  const boxCenter = X(caja.boxX)
  const led = Math.abs(v) < 0.05 ? '#94a3b8' : v > 0 ? '#22c55e' : '#f59e0b'
  const estaciones = clasificarEstaciones(width, X, retiro, entrega)
  const cadaMayor = paso >= 1 ? paso : Math.min(1, paso * 2)

  return (
    <svg
      className="scene"
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      role="img"
      style={{ fontFamily: 'Segoe UI, Helvetica Neue, Arial, sans-serif' }}
      aria-label={`Carro del depósito en x = ${formatEs(x, 2)} metros. ${textoCaja(caja)}. Entrega en ${formatEs(entrega, 2)} metros.`}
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

      <rect width={width} height={railY} fill="#e2e8f0" />
      <rect y={railY} width={width} height={height - railY} fill="url(#deposito-floor)" />

      <rect
        x={X(retiro - zoneW / 2)}
        y={railY}
        width={zoneW * ppm}
        height={Math.min(36, height - railY - 28)}
        fill="rgba(29, 78, 216, 0.16)"
      />
      <rect
        x={X(entrega - zoneW / 2)}
        y={railY}
        width={zoneW * ppm}
        height={Math.min(36, height - railY - 28)}
        fill="rgba(22, 163, 74, 0.18)"
      />
      <rect y={railY + 14} width={width} height="4" fill="#facc15" opacity="0.9" />

      {ticks.map((m) => {
        const px = X(m)
        if (px < -20 || px > width + 20) return null
        const major = Math.abs(m / cadaMayor - Math.round(m / cadaMayor)) < 1e-4
        const esEntrega = Math.abs(m - entrega) < paso * 0.08
        const esRetiro = Math.abs(m - retiro) < paso * 0.08
        return (
          <g key={m}>
            <line
              x1={px}
              y1={railY}
              x2={px}
              y2={railY + (major ? 22 : 12)}
              stroke={esEntrega ? '#15803d' : esRetiro ? '#1d4ed8' : '#78716c'}
              strokeWidth={major || esEntrega ? 1.6 : 1}
            />
            {px > 22 && px < width - 22 ? (
              <text
                x={px}
                y={railY + 38}
                textAnchor="middle"
                fill={esEntrega ? '#15803d' : esRetiro ? '#1d4ed8' : '#44403c'}
                fontSize="12"
                fontWeight={major || esEntrega ? '700' : '500'}
              >
                {major || esEntrega || esRetiro ? `${formatEs(m, paso >= 1 ? 0 : 2)} m` : formatEs(m, 1)}
              </text>
            ) : null}
          </g>
        )
      })}

      <rect x="0" y={railY - 6} width={width} height="11" fill="url(#deposito-rail)" />
      <rect
        x={X(Math.min(retiro, entrega))}
        y={railY - 6}
        width={Math.abs(X(entrega) - X(retiro))}
        height="11"
        fill="#0f766e"
        opacity="0.72"
      />
      {ticks
        .filter((_, index) => index % 2 === 0)
        .map((m) => (
          <rect key={`tie-${m}`} x={X(m) - 4} y={railY - 2} width="8" height="8" fill="#1f2937" opacity="0.35" />
        ))}

      {estaciones.puestos.map((estacion) => (
        <Poste key={`poste-${estacion.nombre}`} x={estacion.px} y={signY} postTo={railY} />
      ))}

      <Pallet center={X(retiro)} deckY={deckY} railY={railY} ppm={ppm} anchoM={palletW} />
      <Pallet center={X(entrega)} deckY={deckY} railY={railY} ppm={ppm} anchoM={palletW} />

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

      {estaciones.puestos.map((estacion) => (
        <Cartel
          key={`cartel-${estacion.nombre}`}
          x={estacion.px}
          y={signY}
          text={estacion.nombre}
          fill={estacion.fill}
        />
      ))}
      {estaciones.izquierda.map((estacion, index) => (
        <Chip
          key={estacion.nombre}
          x={12}
          y={signY + index * 30}
          text={`← ${estacion.chip}`}
          fill={estacion.fill}
          anchor="start"
        />
      ))}
      {estaciones.derecha.map((estacion, index) => (
        <Chip
          key={estacion.nombre}
          x={width - 12}
          y={signY + index * 30}
          text={`${estacion.chip} →`}
          fill={estacion.fill}
          anchor="end"
        />
      ))}
    </svg>
  )
}

function Animation({ T, d, x0, v0, tf, resetToken }) {
  const params = useMemo(() => ({ T, d, x0, v0 }), [T, d, x0, v0])
  const [playing, setPlaying] = useState(true)
  const [t, setT] = useState(0)
  const [width, setWidth] = useState(0)
  const tRef = useRef(0)
  const frameRef = useRef(null)

  const x = posicion(t, params)
  const v = velocidad(t, params)
  const a = aceleracion(t, params)
  const plan = useMemo(() => planificarCarga(params, tf), [params, tf])
  const caja = estadoCaja(plan, t, params)
  const cotas = useMemo(() => cotasLectura(params, tf), [params, tf])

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
  }, [T, d, x0, v0, tf, resetToken])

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
      </div>

      <div className="readouts">
        <PastillaNumero etiqueta="t =" valor={t} enteros={cotas.t} unidad="s" />
        <PastillaNumero etiqueta="x =" valor={x} enteros={cotas.x} unidad="m" />
        <PastillaNumero etiqueta="v =" valor={v} enteros={cotas.v} unidad="m/s" />
        <PastillaNumero etiqueta="a =" valor={a} enteros={cotas.a} unidad="m/s²" />
        <PastillaEstado texto={etapa(t, params)} opciones={ESTADOS_MOVIMIENTO} className="etapa" />
        <PastillaEstado texto={textoCaja(caja)} opciones={ESTADOS_CAJA} className="chip-caja" />
      </div>

      <div className="scene-frame" ref={frameRef}>
        {width > 0 ? (
          <Escena width={width} x={x} v={v} caja={caja} d={d} x0={x0} />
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
