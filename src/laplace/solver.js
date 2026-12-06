/**
 * Ida y vuelta de un carro sobre una guía recta.
 * x''(t) = A sen(ωt) − 2A sen(ω(t−T)) u(t−T) + A sen(ω(t−2T)) u(t−2T),
 * con A = π/4, ω = π/2 y T = 4 s. x(t) sale de la transformada de Laplace.
 */

export const A = Math.PI / 4
export const OMEGA = Math.PI / 2
export const T = 4
export const D = 2
export const TF_DEFAULT = 10
export const TF_MAX = 60

const SUPERSCRIPTS = {
  '-': '⁻',
  0: '⁰',
  1: '¹',
  2: '²',
  3: '³',
  4: '⁴',
  5: '⁵',
  6: '⁶',
  7: '⁷',
  8: '⁸',
  9: '⁹',
}

function heaviside(t) {
  return t >= 0 ? 1 : 0
}

/** Ladrillo f(t) = (A/ω) t − (A/ω²) sen(ωt), antitransformada de Aω / (s²(s²+ω²)). */
function f(t) {
  return (A / OMEGA) * t - (A / (OMEGA * OMEGA)) * Math.sin(OMEGA * t)
}

/** f'(t) = (A/ω) (1 − cos(ωt)). */
function fPrima(t) {
  return (A / OMEGA) * (1 - Math.cos(OMEGA * t))
}

/** Miembro derecho de la EDO, en m/s². No depende de las condiciones iniciales. */
export function aceleracion(t) {
  return (
    A * Math.sin(OMEGA * t) -
    2 * A * Math.sin(OMEGA * (t - T)) * heaviside(t - T) +
    A * Math.sin(OMEGA * (t - 2 * T)) * heaviside(t - 2 * T)
  )
}

export function velocidad(t, { v0 }) {
  let v = v0 + fPrima(t)
  if (t >= T) v -= 2 * fPrima(t - T)
  if (t >= 2 * T) v += fPrima(t - 2 * T)
  return v
}

export function posicion(t, { x0, v0 }) {
  let x = x0 + v0 * t + f(t)
  if (t >= T) x -= 2 * f(t - T)
  if (t >= 2 * T) x += f(t - 2 * T)
  return x
}

/** Etapa del perfil de aceleración (vale para cualquier x0, v0: a(t) no cambia). */
export function etapa(t, { v0 }) {
  if (t < T / 2) return 'Aceleración de ida'
  if (t < T) return 'Frenado de ida'
  if (t < T + T / 2) return 'Aceleración de vuelta'
  if (t < 2 * T) return 'Frenado de vuelta'
  return v0 === 0 ? 'Reposo' : 'Velocidad constante'
}

export function metricas({ x0, v0 }, tf) {
  const params = { x0, v0 }
  const steps = Math.max(400, Math.ceil(tf / 0.005))
  const dt = tf / steps

  let vmax = Number.NEGATIVE_INFINITY
  let vmin = Number.POSITIVE_INFINITY
  let distancia = 0
  let prev = velocidad(0, params)

  for (let i = 0; i <= steps; i += 1) {
    const v = velocidad(i * dt, params)
    vmax = Math.max(vmax, v)
    vmin = Math.min(vmin, v)
    if (i > 0) distancia += 0.5 * (Math.abs(prev) + Math.abs(v)) * dt
    prev = v
  }

  return {
    T,
    dosT: 2 * T,
    tFrenoIda: T / 2,
    tFrenoVuelta: (3 * T) / 2,
    vmax,
    vmin,
    distancia,
    desplazamiento: posicion(tf, params) - x0,
    xT: posicion(T, params),
    x2T: posicion(2 * T, params),
    xTf: posicion(tf, params),
    reposoAlFinal: v0 === 0,
  }
}

export function serieTemporal(params, tf, dt = 0.02) {
  const steps = Math.max(1, Math.ceil(tf / dt))
  const h = tf / steps
  const puntos = []

  for (let i = 0; i <= steps; i += 1) {
    const t = i * h
    puntos.push({
      t,
      a: aceleracion(t),
      v: velocidad(t, params),
      x: posicion(t, params),
    })
  }

  return puntos
}

export function formatEs(value, digits = 4) {
  if (!Number.isFinite(value)) return '—'

  const abs = Math.abs(value)
  if (abs < 1e-12) return '0'

  const tiny = 10 ** -digits
  if (abs < tiny) {
    const exp = Math.floor(Math.log10(abs))
    const mant = value / 10 ** exp
    const mantStr = new Intl.NumberFormat('es-AR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(mant)
    return `${mantStr}e${exp}`
  }

  return new Intl.NumberFormat('es-AR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  }).format(value)
}

/** Decimal con coma, seguro para meter adentro de una fórmula KaTeX. */
export function formatMath(value, digits = 4) {
  if (!Number.isFinite(value)) return '\\text{—}'

  const sign = value < 0 ? '-' : ''
  const trimmed = Math.abs(value)
    .toFixed(digits)
    .replace(/(\.\d*?)0+$/, '$1')
    .replace(/\.$/, '')
  const [intPart, frac] = trimmed.split('.')
  if (!frac) return `${sign}${intPart}`
  return `${sign}${intPart}{,}${frac}`
}

export function exponenteUnicode(n) {
  return String(n)
    .split('')
    .map((ch) => SUPERSCRIPTS[ch] ?? ch)
    .join('')
}
