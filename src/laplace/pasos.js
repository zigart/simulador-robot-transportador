import { formatMath, posicion, velocidad } from './solver.js'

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

function racional(valor, maxDen = 48) {
  const abs = Math.abs(valor)
  const sign = valor < 0 ? -1 : 1
  if (abs < 1e-12) return { n: 0, d: 1, exacto: true }

  for (let den = 1; den <= maxDen; den += 1) {
    const num = Math.round(abs * den)
    if (Math.abs(abs * den - num) <= 1e-8 * den) {
      const g = mcd(num, den) || 1
      return { n: sign * (num / g), d: den / g, exacto: true }
    }
  }

  return { n: valor, d: 1, exacto: false }
}

function texPi(coef) {
  const r = racional(coef)
  if (!r.exacto) return `${formatMath(coef, 4)}\\pi`
  const sign = r.n < 0 ? '-' : ''
  const n = Math.abs(r.n)
  const d = r.d
  if (n === 0) return '0'
  if (n === 1 && d === 1) return `${sign}\\pi`
  if (d === 1) return `${sign}${n}\\pi`
  if (n === 1) return `${sign}\\frac{\\pi}{${d}}`
  return `${sign}\\frac{${n}\\pi}{${d}}`
}

function texPiCompacto(coef) {
  const r = racional(coef)
  if (!r.exacto) return `${formatMath(coef, 4)}\\pi`
  const sign = r.n < 0 ? '-' : ''
  const n = Math.abs(r.n)
  const d = r.d
  if (n === 0) return '0'
  if (n === 1 && d === 1) return `${sign}\\pi`
  if (d === 1) return `${sign}${n}\\pi`
  if (n === 1) return `${sign}\\pi/${d}`
  return `${sign}${n}\\pi/${d}`
}

function texSobrePi(numer) {
  const r = racional(numer)
  if (!r.exacto) return `\\frac{${formatMath(numer, 4)}}{\\pi}`
  const sign = r.n < 0 ? '-' : ''
  const n = Math.abs(r.n)
  const d = r.d
  if (n === 0) return '0'
  if (n === 1 && d === 1) return `${sign}\\frac{1}{\\pi}`
  if (d === 1) return `${sign}\\frac{${n}}{\\pi}`
  if (n === 1) return `${sign}\\frac{1}{${d}\\pi}`
  return `${sign}\\frac{${n}}{${d}\\pi}`
}

function texFraccion(coef) {
  const r = racional(coef)
  if (!r.exacto) return formatMath(coef, 4)
  const sign = r.n < 0 ? '-' : ''
  const n = Math.abs(r.n)
  const d = r.d
  if (n === 0) return '0'
  if (d === 1) return `${sign}${n}`
  return `${sign}\\frac{${n}}{${d}}`
}

function texCoefT(coef) {
  const r = racional(coef)
  if (!r.exacto) return `${formatMath(coef, 4)}t`
  const sign = r.n < 0 ? '-' : ''
  const n = Math.abs(r.n)
  const d = r.d
  if (n === 0) return '0'
  if (n === 1 && d === 1) return `${sign}t`
  if (d === 1) return `${sign}${n}t`
  if (n === 1) return `${sign}\\frac{t}{${d}}`
  return `${sign}\\frac{${n}t}{${d}}`
}

function texArgumento(periodo) {
  const r = racional(2 / periodo)
  if (!r.exacto) return `\\left(${texPi(2 / periodo)}\\, t\\right)`
  const sign = r.n < 0 ? '-' : ''
  const n = Math.abs(r.n)
  const d = r.d
  if (n === 1 && d === 1) return `${sign}\\pi t`
  if (n === 1) return `${sign}\\frac{\\pi t}{${d}}`
  if (d === 1) return `${sign}${n}\\pi t`
  return `${sign}\\frac{${n}\\pi t}{${d}}`
}

/** Ecuaciones de la solución, con el T, el d y los A, ω del usuario. El desarrollo está en el documento. */
export function armarPasos({ T: periodo, d, x0, v0 }) {
  const params = { T: periodo, d, x0, v0 }
  const Tm = formatMath(periodo, 4)
  const dosT = formatMath(2 * periodo, 4)
  const dm = formatMath(d, 4)
  const x0m = formatMath(x0, 4)
  const v0m = formatMath(v0, 4)
  const xT = formatMath(posicion(periodo, params), 4)
  const x2T = formatMath(posicion(2 * periodo, params), 4)
  const v2T = formatMath(velocidad(2 * periodo, params), 4)

  const aFrac = texPi((2 * d) / (periodo * periodo))
  const wFrac = texPi(2 / periodo)
  const aCompacto = texPiCompacto((2 * d) / (periodo * periodo))
  const wCompacto = texPiCompacto(2 / periodo)
  const sen = `\\operatorname{sen}${texArgumento(periodo)}`
  const ida = texCoefT(d / periodo)
  const amplitudSeno = texSobrePi(d / 2)
  const dosD = texFraccion(2 * d)

  return [
    {
      title: 'Ecuación y datos',
      formulas: [
        `x''(t)=A\\operatorname{sen}(\\omega t)-2A\\operatorname{sen}(\\omega(t-T))\\,u(t-T)+A\\operatorname{sen}(\\omega(t-2T))\\,u(t-2T)`,
        `T=${Tm}\\ \\mathrm{s},\\quad d=${dm}\\ \\mathrm{m},\\quad x(0)=${x0m},\\quad x'(0)=${v0m}`,
        `\\omega=\\frac{2\\pi}{T}=${wFrac},\\quad A=\\frac{2\\pi d}{T^{2}}=${aFrac}`,
      ],
    },
    {
      title: 'Transformada',
      formulas: [
        `X(s)=\\frac{${x0m}}{s}+\\frac{${v0m}}{s^2}+(1-e^{-${Tm}s})^2\\frac{(${aCompacto})(${wCompacto})}{s^2(s^2+(${wCompacto})^2)}`,
      ],
    },
    {
      title: 'Solución',
      formulas: [
        `x(t)=x_0+v_0 t+f(t)-2f(t-T)\\,u(t-T)+f(t-2T)\\,u(t-2T)`,
        `f(t)=${ida}-${amplitudSeno}${sen}`,
        `x_1(t)=\\begin{cases} ${ida}-${amplitudSeno}${sen} & 0\\le t<${Tm} \\\\ ${dosD}-${ida}+${amplitudSeno}${sen} & ${Tm}\\le t<${dosT} \\\\ 0 & t\\ge ${dosT} \\end{cases}`,
        `x(t)=x_0+v_0 t+x_1(t)`,
        `x(${Tm})=${xT},\\quad x(${dosT})=${x2T},\\quad v(${dosT})=${v2T}`,
      ],
    },
  ]
}
