import { describe, expect, it } from 'vitest'
import { D_DEFAULT, D_MAX, T_DEFAULT, T_MAX, TF_DEFAULT, TF_MAX } from '../laplace/solver.js'
import {
  alCambiarCampo,
  construirQuery,
  estadoInicial,
  leerQuery,
  parseDecimal,
  toInputString,
  validarEntrada,
  visitaSinDatos,
} from './query.js'

describe('query de los datos del problema', () => {
  it('el estado por defecto es reposo en el origen y no precarga v0 = 0,5', () => {
    const reposo = { T: 4, d: 2, x0: 0, v0: 0, tf: 10 }

    expect(T_DEFAULT).toBe(4)
    expect(D_DEFAULT).toBe(2)
    expect(TF_DEFAULT).toBe(10)
    expect(estadoInicial()).toEqual(reposo)

    for (const search of ['', '?', '?T=', '?d=', '?x0=', '?v0=', '?tf=']) {
      expect(leerQuery(search)).toEqual(reposo)
    }

    expect(toInputString(reposo.v0)).toBe('0')
    expect(construirQuery(reposo)).toBe('?T=4&d=2&x0=0&v0=0&tf=10')
    expect(visitaSinDatos('')).toBe(true)
    expect(visitaSinDatos('?')).toBe(true)
    expect(visitaSinDatos('?T=8&d=14&v0=0.5')).toBe(false)
    expect(leerQuery('?v0=0.5')).toMatchObject({ T: 4, d: 2, x0: 0, v0: 0.5, tf: 10 })
    expect(leerQuery('?v0=0,5').v0).toBe(0.5)
  })

  it('acepta coma decimal y redondea el viaje de ida', () => {
    expect(parseDecimal('0,5')).toBe(0.5)
    expect(parseDecimal('-1,25')).toBe(-1.25)
    expect(parseDecimal('')).toBeNull()
    expect(parseDecimal('no')).toBeNull()
    expect(toInputString(0.5)).toBe('0,5')
  })

  it('lee T y d, e ignora modo, carga, A y ω', () => {
    const estado = leerQuery('?modo=ida&carga=dt&d=9&T=2&A=3&omega=1&x0=1,5&v0=-0,25&tf=12')
    expect(estado).toEqual({ T: 2, d: 9, x0: 1.5, v0: -0.25, tf: 12 })
    expect(estado).not.toHaveProperty('modo')
    expect(estado).not.toHaveProperty('carga')
    expect(estado).not.toHaveProperty('A')
  })

  it('si T viene sin tf, el tiempo final es 2,5 T', () => {
    expect(leerQuery('?T=2&d=1')).toEqual({ T: 2, d: 1, x0: 0, v0: 0, tf: 5 })
    expect(leerQuery('?T=8').tf).toBe(20)
    expect(leerQuery('?T=2&tf=12').tf).toBe(12)
  })

  it('descarta tf, x0, v0, T o d fuera de rango', () => {
    expect(leerQuery('?tf=0').tf).toBe(TF_DEFAULT)
    expect(leerQuery('?tf=-4').tf).toBe(TF_DEFAULT)
    expect(leerQuery('?tf=999').tf).toBe(TF_DEFAULT)
    expect(leerQuery('?x0=80').x0).toBe(0)
    expect(leerQuery('?v0=9').v0).toBe(0)
    expect(leerQuery('?T=0').T).toBe(T_DEFAULT)
    expect(leerQuery('?T=-2').T).toBe(T_DEFAULT)
    expect(leerQuery(`?T=${T_MAX + 1}`).T).toBe(T_DEFAULT)
    expect(leerQuery('?d=0').d).toBe(D_DEFAULT)
    expect(leerQuery('?d=-1').d).toBe(D_DEFAULT)
    expect(leerQuery(`?d=${D_MAX + 5}`).d).toBe(D_DEFAULT)
  })

  it('ida y vuelta de la query conservan T, d y las condiciones', () => {
    const estado = { T: 4, d: 2, x0: 0, v0: 0.5, tf: 10 }
    expect(construirQuery(estado)).toBe('?T=4&d=2&x0=0&v0=0.5&tf=10')
    expect(leerQuery(construirQuery(estado))).toEqual(estado)
  })

  it('valida T > 0 y d > 0 con un mensaje en castellano', () => {
    const vacio = validarEntrada({ T: '', d: '', x0: '0', v0: '0', tf: '10' })
    expect(vacio.errors.T).toMatch(/número/i)
    expect(vacio.errors.d).toMatch(/número/i)
    expect(vacio.isValid).toBe(false)

    const noPositivo = validarEntrada({ T: '0', d: '-2', x0: '0', v0: '0', tf: '10' })
    expect(noPositivo.errors.T).toMatch(/mayor que 0/i)
    expect(noPositivo.errors.d).toMatch(/mayor que 0/i)

    const ok = validarEntrada({ T: '4', d: '2', x0: '0', v0: '0,5', tf: '10' })
    expect(ok.isValid).toBe(true)
    expect(ok.estado).toEqual({ T: 4, d: 2, x0: 0, v0: 0.5, tf: 10 })

    const tope = validarEntrada({ T: String(T_MAX), d: String(D_MAX), x0: '0', v0: '0', tf: String(TF_MAX) })
    expect(tope.isValid).toBe(true)
  })

  it('si tf sigue siendo 2,5·T, cambiar T lo actualiza', () => {
    const seguido = alCambiarCampo({ T: '4', d: '2', x0: '0', v0: '0', tf: '10' }, 'T', '8')
    expect(seguido.T).toBe('8')
    expect(seguido.tf).toBe('20')
    expect(seguido.d).toBe('2')

    const escrito = alCambiarCampo({ T: '4', d: '2', x0: '0', v0: '0', tf: '12' }, 'T', '8')
    expect(escrito.tf).toBe('12')

    const vacio = alCambiarCampo({ T: '4', d: '2', x0: '0', v0: '0', tf: '10' }, 'T', '')
    const reescrito = alCambiarCampo(vacio, 'T', '2')
    expect(reescrito.tf).toBe('5')

    const aMano = alCambiarCampo({ T: '4', d: '2', x0: '0', v0: '0', tf: '10' }, 'tf', '12')
    const despues = alCambiarCampo(aMano, 'T', '8')
    expect(despues.tf).toBe('12')
  })
})
