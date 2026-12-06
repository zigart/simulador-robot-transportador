import { describe, expect, it } from 'vitest'
import { TF_DEFAULT } from '../laplace/solver.js'
import { construirQuery, leerQuery, parseDecimal, toInputString } from './query.js'

describe('query de condiciones iniciales', () => {
  it('arranca en reposo si no hay parámetros', () => {
    expect(leerQuery('')).toEqual({ x0: 0, v0: 0, tf: TF_DEFAULT })
    expect(leerQuery('?')).toEqual({ x0: 0, v0: 0, tf: TF_DEFAULT })
  })

  it('acepta coma decimal y redondea el viaje de ida', () => {
    expect(parseDecimal('0,5')).toBe(0.5)
    expect(parseDecimal('-1,25')).toBe(-1.25)
    expect(parseDecimal('')).toBeNull()
    expect(parseDecimal('no')).toBeNull()
    expect(toInputString(0.5)).toBe('0,5')
  })

  it('ignora modo, carga, A, ω, d y T', () => {
    const estado = leerQuery('?modo=ida&carga=dt&d=9&T=2&A=3&omega=1&x0=1,5&v0=-0,25&tf=12')
    expect(estado).toEqual({ x0: 1.5, v0: -0.25, tf: 12 })
    expect(estado).not.toHaveProperty('modo')
    expect(estado).not.toHaveProperty('carga')
  })

  it('descarta tf, x0 o v0 fuera de rango', () => {
    expect(leerQuery('?tf=0').tf).toBe(TF_DEFAULT)
    expect(leerQuery('?tf=-4').tf).toBe(TF_DEFAULT)
    expect(leerQuery('?tf=999').tf).toBe(TF_DEFAULT)
    expect(leerQuery('?x0=80').x0).toBe(0)
    expect(leerQuery('?v0=9').v0).toBe(0)
  })

  it('ida y vuelta de la query conservan los tres números', () => {
    const estado = { x0: 0, v0: 0.5, tf: 10 }
    expect(leerQuery(construirQuery(estado))).toEqual(estado)
  })
})
