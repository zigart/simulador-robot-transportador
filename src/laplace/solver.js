/**
 * Ida y vuelta de un carro sobre una guía recta.
 * x''(t) = A sen(ωt) − 2A sen(ω(t−T)) u(t−T) + A sen(ω(t−2T)) u(t−2T),
 * con x(0) = x0 y x'(0) = v0.
 *
 * T es el tiempo de ida y d la distancia de entrega. Para que el carro
 * recorra exactamente d en el tiempo T y quede detenido si parte del reposo:
 *   ω = 2π/T ,   A = 2πd/T².
 * Con T = 4 s y d = 2 m queda ω = π/2 y A = π/4, el caso del enunciado.
 *
 * El ladrillo es f(t) = (A/ω)(t − sen(ωt)/ω) = (d/T) t − (d/(2π)) sen(2πt/T).
 * x₁(t) = f(t) − 2f(t−T) u(t−T) + f(t−2T) u(t−2T),
 * x(t) = x0 + v0 t + x₁(t).
 */

export const T_DEFAULT = 4
export const D_DEFAULT = 2
export const T_MAX = 24
export const D_MAX = 30
export const TF_MAX = 60

export const T = T_DEFAULT
export const D = D_DEFAULT
export const OMEGA = (2 * Math.PI) / T
export const A = (2 * Math.PI * D) / (T * T)
export const TF_DEFAULT = 2.5 * T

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

function mcd(a, b) {
  let x = Math.abs(a)
  let y = Math.abs(b)
  while (y) {
    const resto = x % y
    x = y
    y = resto
  }
  return x || 1
}

function heaviside(t) {
  return t >= 0 ? 1 : 0
}

/** ω = 2π/T y A = 2πd/T². */
export function derivar(periodo = T_DEFAULT, distancia = D_DEFAULT) {
  const omega = (2 * Math.PI) / periodo
  const amplitud = (2 * Math.PI * distancia) / (periodo * periodo)
  return { T: periodo, d: distancia, omega, A: amplitud }
}

export function tfPorDefecto(periodo = T_DEFAULT) {
  return Math.round(2.5 * periodo * 1e6) / 1e6
}

function problema(params = {}) {
  const periodo = Number.isFinite(params.T) && params.T > 0 ? params.T : T_DEFAULT
  const distancia = Number.isFinite(params.d) && params.d > 0 ? params.d : D_DEFAULT
  return derivar(periodo, distancia)
}

/** f(t) = (d/T) t − (d/(2π)) sen(2πt/T), para t ≥ 0. */
function f(t, { d, T: periodo, omega }) {
  return (d / periodo) * t - (d / (2 * Math.PI)) * Math.sin(omega * t)
}

/** f'(t) = (d/T) (1 − cos(ωt)) = (A/ω) (1 − cos(ωt)). */
function fPrima(t, { d, T: periodo, omega }) {
  return (d / periodo) * (1 - Math.cos(omega * t))
}

/** Miembro derecho de la EDO, en m/s². No depende de las condiciones iniciales. */
export function aceleracion(t, params = {}) {
  const { A: amplitud, omega, T: periodo } = problema(params)
  return (
    amplitud * Math.sin(omega * t) -
    2 * amplitud * Math.sin(omega * (t - periodo)) * heaviside(t - periodo) +
    amplitud * Math.sin(omega * (t - 2 * periodo)) * heaviside(t - 2 * periodo)
  )
}

export function velocidad(t, params = {}) {
  const datos = problema(params)
  const v0 = params.v0 ?? 0
  let v = v0 + fPrima(t, datos)
  if (t >= datos.T) v -= 2 * fPrima(t - datos.T, datos)
  if (t >= 2 * datos.T) v += fPrima(t - 2 * datos.T, datos)
  return v
}

export function posicion(t, params = {}) {
  const datos = problema(params)
  const x0 = params.x0 ?? 0
  const v0 = params.v0 ?? 0
  let x = x0 + v0 * t + f(t, datos)
  if (t >= datos.T) x -= 2 * f(t - datos.T, datos)
  if (t >= 2 * datos.T) x += f(t - 2 * datos.T, datos)
  return x
}

/** Etapa del perfil de aceleración (vale para cualquier x0, v0: a(t) no cambia). */
export function etapa(t, params = {}) {
  const { T: periodo } = problema(params)
  const v0 = params.v0 ?? 0
  if (t < periodo / 2) return 'Aceleración de ida'
  if (t < periodo) return 'Frenado de ida'
  if (t < periodo + periodo / 2) return 'Aceleración de vuelta'
  if (t < 2 * periodo) return 'Frenado de vuelta'
  return v0 === 0 ? 'Reposo' : 'Velocidad constante'
}

export function metricas(params, tf) {
  const datos = problema(params)
  const pasos = Math.max(400, Math.ceil(tf / 0.005))
  const dt = tf / pasos

  let vmax = Number.NEGATIVE_INFINITY
  let vmin = Number.POSITIVE_INFINITY
  let distancia = 0
  let prev = velocidad(0, params)

  for (let i = 0; i <= pasos; i += 1) {
    const v = velocidad(i * dt, params)
    vmax = Math.max(vmax, v)
    vmin = Math.min(vmin, v)
    if (i > 0) distancia += 0.5 * (Math.abs(prev) + Math.abs(v)) * dt
    prev = v
  }

  return {
    T: datos.T,
    d: datos.d,
    A: datos.A,
    omega: datos.omega,
    dosT: 2 * datos.T,
    tFrenoIda: datos.T / 2,
    tFrenoVuelta: (3 * datos.T) / 2,
    vmax,
    vmin,
    distancia,
    desplazamiento: posicion(tf, params) - (params.x0 ?? 0),
    xT: posicion(datos.T, params),
    x2T: posicion(2 * datos.T, params),
    xTf: posicion(tf, params),
    reposoAlFinal: (params.v0 ?? 0) === 0,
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
      a: aceleracion(t, params),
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

/** Múltiplo de π en texto plano (π/2, 2π/3, …) o el decimal si no es una fracción corta. */
export function textoPi(valor) {
  if (!Number.isFinite(valor)) return '—'
  const coef = valor / Math.PI
  const sign = coef < 0 ? '−' : ''
  const abs = Math.abs(coef)
  if (abs < 1e-12) return '0'

  for (let den = 1; den <= 48; den += 1) {
    const num = Math.round(abs * den)
    if (Math.abs(abs * den - num) <= 1e-8 * den) {
      const g = mcd(num, den)
      const n = num / g
      const d = den / g
      if (n === 0) return '0'
      if (n === 1 && d === 1) return `${sign}π`
      if (d === 1) return `${sign}${n}π`
      if (n === 1) return `${sign}π/${d}`
      return `${sign}${n}π/${d}`
    }
  }

  return formatEs(valor, 4)
}

export function exponenteUnicode(n) {
  return String(n)
    .split('')
    .map((ch) => SUPERSCRIPTS[ch] ?? ch)
    .join('')
}
