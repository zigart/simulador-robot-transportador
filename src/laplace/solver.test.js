import { describe, expect, it } from 'vitest'
import { compararConAnalitica } from '../numerics/rk4.js'
import {
  A,
  D,
  OMEGA,
  T,
  aceleracion,
  derivar,
  etapa,
  formatEs,
  formatMath,
  metricas,
  posicion,
  textoPi,
  velocidad,
} from './solver.js'

/** Fórmulas por tramos del caso x(0) = 0, x'(0) = 0. Oráculo del enunciado, no del código. */
function x1(t) {
  const s = Math.sin((Math.PI * t) / 2)
  if (t < 4) return t / 2 - s / Math.PI
  if (t < 8) return 4 - t / 2 + s / Math.PI
  return 0
}

function v1(t) {
  const c = Math.cos((Math.PI * t) / 2)
  if (t < 4) return 0.5 - 0.5 * c
  if (t < 8) return -0.5 + 0.5 * c
  return 0
}

function a1(t) {
  const s = Math.sin((Math.PI * t) / 2)
  if (t < 4) return (Math.PI / 4) * s
  if (t < 8) return -(Math.PI / 4) * s
  return 0
}

function rhs(t) {
  const u = (z) => (z >= 0 ? 1 : 0)
  return (
    A * Math.sin(OMEGA * t) -
    2 * A * Math.sin(OMEGA * (t - T)) * u(t - T) +
    A * Math.sin(OMEGA * (t - 2 * T)) * u(t - 2 * T)
  )
}

const TIEMPOS = Array.from({ length: 41 }, (_, i) => i * 0.25)

describe('solución de Laplace, ida y vuelta', () => {
  it('fija los datos del problema', () => {
    expect(A).toBeCloseTo(Math.PI / 4, 12)
    expect(OMEGA).toBeCloseTo(Math.PI / 2, 12)
    expect(T).toBe(4)
    expect(D).toBe(2)
    expect((2 * Math.PI) / OMEGA).toBeCloseTo(T, 12)
  })

  it('caso 1: x, v y a coinciden con las fórmulas por tramos', () => {
    const params = { x0: 0, v0: 0 }

    for (const t of TIEMPOS) {
      expect(posicion(t, params)).toBeCloseTo(x1(t), 8)
      expect(velocidad(t, params)).toBeCloseTo(v1(t), 8)
      expect(aceleracion(t)).toBeCloseTo(a1(t), 8)
      expect(aceleracion(t)).toBeCloseTo(rhs(t), 8)
    }

    expect(posicion(2, params)).toBeCloseTo(1, 10)
    expect(posicion(4, params)).toBeCloseTo(2, 10)
    expect(posicion(6, params)).toBeCloseTo(1, 10)
    expect(posicion(8, params)).toBeCloseTo(0, 10)
    expect(velocidad(2, params)).toBeCloseTo(1, 8)
    expect(velocidad(6, params)).toBeCloseTo(-1, 8)
    expect(aceleracion(8.5)).toBeCloseTo(0, 10)

    const m = metricas(params, 10)
    expect(m.vmax).toBeCloseTo(1, 6)
    expect(m.vmin).toBeCloseTo(-1, 6)
    expect(m.xT).toBeCloseTo(2, 8)
    expect(m.x2T).toBeCloseTo(0, 8)
    expect(m.desplazamiento).toBeCloseTo(0, 8)
    expect(m.distancia).toBeCloseTo(4, 2)
    expect(m.reposoAlFinal).toBe(true)
  })

  it('caso 2: x2 = 0,5 t + x1 y para t ≥ 8 queda x = 0,5 t', () => {
    const params = { x0: 0, v0: 0.5 }

    for (const t of TIEMPOS) {
      let esperado
      if (t < 4) esperado = t - Math.sin((Math.PI * t) / 2) / Math.PI
      else if (t < 8) esperado = 4 + Math.sin((Math.PI * t) / 2) / Math.PI
      else esperado = 0.5 * t

      expect(posicion(t, params)).toBeCloseTo(esperado, 8)
      expect(velocidad(t, params)).toBeCloseTo(0.5 + v1(t), 8)
      expect(aceleracion(t)).toBeCloseTo(a1(t), 8)
    }

    expect(posicion(4, params)).toBeCloseTo(4, 10)
    expect(posicion(8, params)).toBeCloseTo(4, 10)
    expect(posicion(9, params)).toBeCloseTo(4.5, 10)
    expect(velocidad(9, params)).toBeCloseTo(0.5, 10)
    expect(posicion(10, params)).toBeCloseTo(5, 10)

    const m = metricas(params, 10)
    expect(m.vmax).toBeCloseTo(1.5, 6)
    expect(m.vmin).toBeCloseTo(-0.5, 6)
    expect(m.x2T).toBeCloseTo(4, 8)
    expect(m.reposoAlFinal).toBe(false)
  })

  it('caso general: x(t) = x0 + v0 t + x1(t)', () => {
    const params = { x0: -1.25, v0: 0.35 }

    for (const t of [0, 1.5, 4, 6.25, 8, 9.5]) {
      expect(posicion(t, params)).toBeCloseTo(params.x0 + params.v0 * t + x1(t), 8)
      expect(velocidad(t, params)).toBeCloseTo(params.v0 + v1(t), 8)
      expect(aceleracion(t)).toBeCloseTo(a1(t), 8)
    }

    expect(posicion(12, params)).toBeCloseTo(params.x0 + params.v0 * 12, 8)
    expect(velocidad(12, params)).toBeCloseTo(params.v0, 8)
    expect(aceleracion(12)).toBeCloseTo(0, 10)
  })

  it('los tramos del enunciado empalman en 4 s y en 8 s', () => {
    const seno = (t) => Math.sin((Math.PI * t) / 2)
    const xIda = (t) => t / 2 - seno(t) / Math.PI
    const xVuelta = (t) => 4 - t / 2 + seno(t) / Math.PI

    expect(xIda(4)).toBeCloseTo(xVuelta(4), 12)
    expect(xIda(4)).toBeCloseTo(2, 12)
    expect(xVuelta(8)).toBeCloseTo(0, 12)
    expect(v1(4)).toBeCloseTo(0, 12)
    expect(v1(8)).toBeCloseTo(0, 12)
    expect(a1(4)).toBeCloseTo(0, 12)
    expect(a1(8)).toBeCloseTo(0, 12)

    const params = { x0: 0.2, v0: -0.1 }
    expect(posicion(4, params)).toBeCloseTo(0.2 - 0.4 + 2, 8)
    expect(posicion(8, params)).toBeCloseTo(0.2 - 0.8, 8)
    expect(velocidad(4, params)).toBeCloseTo(-0.1, 8)
    expect(velocidad(8, params)).toBeCloseTo(-0.1, 8)
  })

  it('la derivada numérica de x es v, y la de v es a', () => {
    const params = { x0: 0.4, v0: -0.2 }
    const dt = 1e-4

    for (const t of [1, 3, 5, 7, 9]) {
      const vx = (posicion(t + dt, params) - posicion(t - dt, params)) / (2 * dt)
      const av = (velocidad(t + dt, params) - velocidad(t - dt, params)) / (2 * dt)
      expect(vx).toBeCloseTo(velocidad(t, params), 5)
      expect(av).toBeCloseTo(aceleracion(t), 4)
    }
  })

  it('nombra las etapas del perfil y el tramo final', () => {
    expect(etapa(1, { v0: 0 })).toBe('Aceleración de ida')
    expect(etapa(3, { v0: 0 })).toBe('Frenado de ida')
    expect(etapa(5, { v0: 0 })).toBe('Aceleración de vuelta')
    expect(etapa(7, { v0: 0 })).toBe('Frenado de vuelta')
    expect(etapa(9, { v0: 0 })).toBe('Reposo')
    expect(etapa(9, { v0: 0.5 })).toBe('Velocidad constante')
  })

  it('RK4 reproduce la analítica en los dos casos', () => {
    for (const params of [
      { x0: 0, v0: 0 },
      { x0: 0, v0: 0.5 },
      { x0: 1, v0: -0.25 },
    ]) {
      const { maxErrorX, maxErrorV } = compararConAnalitica(params, 10, 1e-3)
      expect(maxErrorX).toBeLessThan(1e-6)
      expect(maxErrorV).toBeLessThan(1e-6)
    }
  })

  it('con otros T y d el carro llega a d en T y vuelve al origen', () => {
    const casos = [
      { T: 2, d: 1 },
      { T: 6, d: 3 },
      { T: 5, d: 1.5 },
    ]

    for (const { T: periodo, d } of casos) {
      const { A: amplitud, omega } = derivar(periodo, d)
      expect(omega).toBeCloseTo((2 * Math.PI) / periodo, 12)
      expect(amplitud).toBeCloseTo((2 * Math.PI * d) / periodo ** 2, 12)

      const reposo = { T: periodo, d, x0: 0, v0: 0 }
      expect(posicion(periodo, reposo)).toBeCloseTo(d, 8)
      expect(posicion(2 * periodo, reposo)).toBeCloseTo(0, 8)
      expect(velocidad(periodo, reposo)).toBeCloseTo(0, 8)
      expect(velocidad(2 * periodo, reposo)).toBeCloseTo(0, 8)
      expect(aceleracion(2 * periodo + 0.5, reposo)).toBeCloseTo(0, 8)

      const mitad = periodo / 2
      const xMitad =
        (d / periodo) * mitad - (d / (2 * Math.PI)) * Math.sin((2 * Math.PI * mitad) / periodo)
      expect(posicion(mitad, reposo)).toBeCloseTo(xMitad, 8)
    }

    const corto = { T: 2, d: 1, x0: 0, v0: 0 }
    expect(posicion(2, corto)).toBeCloseTo(1, 10)
    expect(posicion(4, corto)).toBeCloseTo(0, 10)
    expect(etapa(0.4, corto)).toBe('Aceleración de ida')
    expect(etapa(1.2, corto)).toBe('Frenado de ida')
    expect(etapa(2.4, corto)).toBe('Aceleración de vuelta')
    expect(etapa(3.2, corto)).toBe('Frenado de vuelta')
    expect(etapa(5, corto)).toBe('Reposo')

    const conVelocidad = { T: 2, d: 1, x0: 0, v0: 0.5 }
    expect(posicion(2, conVelocidad)).toBeCloseTo(2, 8)
    expect(posicion(4, conVelocidad)).toBeCloseTo(2, 8)
    expect(velocidad(5, conVelocidad)).toBeCloseTo(0.5, 8)

    const { maxErrorX, maxErrorV } = compararConAnalitica({ T: 2, d: 1, x0: 0.2, v0: -0.1 }, 6, 1e-3)
    expect(maxErrorX).toBeLessThan(1e-6)
    expect(maxErrorV).toBeLessThan(1e-6)
  })

  it('la forma por tramos general coincide con los retardos', () => {
    function x1(t, periodo, d) {
      const s = Math.sin((2 * Math.PI * t) / periodo)
      if (t < periodo) return (d / periodo) * t - (d / (2 * Math.PI)) * s
      if (t < 2 * periodo) return 2 * d - (d / periodo) * t + (d / (2 * Math.PI)) * s
      return 0
    }

    for (const t of [0, 0.5, 1.25, 2, 3, 4, 5]) {
      const params = { T: 2, d: 1, x0: -0.4, v0: 0.2 }
      expect(posicion(t, params)).toBeCloseTo(params.x0 + params.v0 * t + x1(t, 2, 1), 8)
    }
  })

  it('formatea múltiplos de π y decimales en castellano', () => {
    expect(textoPi(Math.PI / 4)).toBe('π/4')
    expect(textoPi(Math.PI / 2)).toBe('π/2')
    expect(textoPi(Math.PI)).toBe('π')
    expect(textoPi((2 * Math.PI) / 3)).toBe('2π/3')
  })

  it('formatea en castellano y en LaTeX con coma decimal', () => {
    expect(formatEs(0.5, 1)).toBe('0,5')
    expect(formatEs(9e-17, 4)).toBe('0')
    expect(formatEs(1.2e-8, 6)).toBe('1,2e-8')
    expect(formatMath(0.5, 4)).toBe('0{,}5')
    expect(formatMath(-1.25, 4)).toBe('-1{,}25')
    expect(formatMath(2, 4)).toBe('2')
  })
})
