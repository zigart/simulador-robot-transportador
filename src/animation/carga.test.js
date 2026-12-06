import { describe, expect, it } from 'vitest'
import { posicion } from '../laplace/solver.js'
import { DROPOFF_X, estadoCaja, planificarCarga } from './carga.js'

describe('caja del depósito', () => {
  it('en reposo la lleva hasta la bahía y la deja', () => {
    const params = { x0: 0, v0: 0 }
    const plan = planificarCarga(params, 10)

    expect(plan.grabT).toBe(0)
    expect(plan.dropT).toBeGreaterThan(3.2)
    expect(plan.dropT).toBeLessThan(4.2)

    const ida = estadoCaja(plan, 2, params)
    expect(ida.carrying).toBe(true)
    expect(ida.boxX).toBeCloseTo(posicion(2, params), 8)

    const fin = estadoCaja(plan, 8, params)
    expect(fin.delivered).toBe(true)
    expect(fin.carrying).toBe(false)
    expect(fin.boxX).toBe(DROPOFF_X)
  })

  it('con v₀ = 0,5 no se detiene en la bahía y se queda con la caja', () => {
    const params = { x0: 0, v0: 0.5 }
    const plan = planificarCarga(params, 10)

    expect(plan.grabT).toBe(0)
    expect(plan.dropT).toBeNull()

    const lejos = estadoCaja(plan, 9, params)
    expect(lejos.carrying).toBe(true)
    expect(lejos.delivered).toBe(false)
    expect(lejos.boxX).toBeCloseTo(posicion(9, params), 8)
    expect(lejos.boxX).toBeGreaterThan(DROPOFF_X)
  })

  it('con T = 2 s y d = 1 m deja la caja en x = 1', () => {
    const params = { T: 2, d: 1, x0: 0, v0: 0 }
    const plan = planificarCarga(params, 5)

    expect(plan.grabT).toBe(0)
    expect(plan.dropoff).toBe(1)
    expect(plan.dropT).toBeGreaterThan(1.5)
    expect(plan.dropT).toBeLessThan(2.3)

    const fin = estadoCaja(plan, 4, params)
    expect(fin.delivered).toBe(true)
    expect(fin.boxX).toBe(1)
  })

  it('con x(0) = 1 deja la caja en x(0)+d = 3 y vuelve al retiro', () => {
    const params = { T: 4, d: 2, x0: 1, v0: 0 }
    const plan = planificarCarga(params, 10)

    expect(plan.retiro).toBe(1)
    expect(plan.dropoff).toBe(3)
    expect(plan.grabT).toBe(0)
    expect(plan.dropT).toBeGreaterThan(3.2)
    expect(plan.dropT).toBeLessThan(4.2)

    const fin = estadoCaja(plan, 8, params)
    expect(fin.delivered).toBe(true)
    expect(fin.boxX).toBe(3)
    expect(posicion(4, params)).toBeCloseTo(3, 8)
    expect(posicion(8, params)).toBeCloseTo(1, 8)
  })

  it('con x(0) negativo o grande el viaje se corre igual', () => {
    for (const x0 of [-4, 40]) {
      const params = { T: 4, d: 2, x0, v0: 0 }
      const plan = planificarCarga(params, 10)
      expect(plan.retiro).toBe(x0)
      expect(plan.dropoff).toBe(x0 + 2)
      expect(plan.dropT).toBeGreaterThan(3.2)
      expect(plan.dropT).toBeLessThan(4.2)
      expect(estadoCaja(plan, 8, params).boxX).toBe(x0 + 2)
    }
  })

  it('con x(0) = 1 y v₀ = 0,5 se pasa de la entrega y no deja la caja', () => {
    const params = { T: 4, d: 2, x0: 1, v0: 0.5 }
    const plan = planificarCarga(params, 10)

    expect(plan.dropoff).toBe(3)
    expect(plan.dropT).toBeNull()

    const lejos = estadoCaja(plan, 9, params)
    expect(lejos.carrying).toBe(true)
    expect(lejos.delivered).toBe(false)
    expect(lejos.boxX).toBeGreaterThan(3)
  })
})
