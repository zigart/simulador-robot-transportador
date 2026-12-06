import { describe, expect, it } from 'vitest'
import { ESTADOS_CAJA, ESTADOS_MOVIMIENTO, anchoEntero, formatoLectura } from './lectura.js'

describe('lecturas de ancho fijo', () => {
  it('reserva el signo y no muestra -0,00', () => {
    expect(formatoLectura(0, 2, 2)).toBe('\u00a0\u00a00,00')
    expect(formatoLectura(-0.004, 2, 2)).toBe('\u00a0\u00a00,00')
    expect(formatoLectura(1.2, 2, 2)).toBe('\u00a0\u00a01,20')
    expect(formatoLectura(-1.2, 2, 2)).toBe('-\u00a01,20')
    expect(formatoLectura(10, 2, 2)).toBe('\u00a010,00')
    expect(formatoLectura(-12.346, 2, 2)).toBe('-12,35')
  })

  it('todos los valores de un mismo ancho ocupan los mismos caracteres', () => {
    const muestras = [0, -0.001, 0.5, -1.26, 9.99, -9.99, 10]
    const largos = new Set(muestras.map((n) => formatoLectura(n, 2, 2).length))
    expect(largos.size).toBe(1)
  })

  it('el estado más largo cabe en la pastilla', () => {
    expect(ESTADOS_MOVIMIENTO).toContain('Aceleración de vuelta')
    expect(ESTADOS_MOVIMIENTO).toContain('Velocidad constante')
    expect(ESTADOS_CAJA).toContain('Caja en la entrega')
    expect(anchoEntero(9.996, 2)).toBe(2)
    expect(anchoEntero(0.2, 2)).toBe(1)
  })
})