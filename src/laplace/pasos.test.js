import { describe, expect, it } from 'vitest'
import { armarPasos } from './pasos.js'

function formulas(pasos) {
  return pasos.flatMap((paso) => paso.formulas).join('\n')
}

describe('pasos de Laplace con T y d', () => {
  it('con T = 4 y d = 2 recupera A = π/4, ω = π/2 y los tramos del enunciado', () => {
    const texto = formulas(armarPasos({ T: 4, d: 2, x0: 0, v0: 0 }))

    expect(texto).toContain('T=4\\ \\mathrm{s}')
    expect(texto).toContain('d=2\\ \\mathrm{m}')
    expect(texto).toContain('\\omega=\\frac{2\\pi}{T}=\\frac{\\pi}{2}')
    expect(texto).toContain('A=\\frac{2\\pi d}{T^{2}}=\\frac{\\pi}{4}')
    expect(texto).toContain('(1-e^{-4s})^2\\frac{(\\pi/4)(\\pi/2)}{s^2(s^2+(\\pi/2)^2)}')
    expect(texto).toContain(
      'f(t)=\\frac{A}{\\omega}t-\\frac{A}{\\omega^2}\\operatorname{sen}(\\omega t)=\\frac{d}{T}t-\\frac{d}{2\\pi}\\operatorname{sen}\\frac{2\\pi t}{T}',
    )
    expect(texto).toContain(
      'f(t)=\\frac{t}{2}-\\frac{1}{\\pi}\\operatorname{sen}\\frac{\\pi t}{2}',
    )
    expect(texto).toContain(
      '\\frac{t}{2}-\\frac{1}{\\pi}\\operatorname{sen}\\frac{\\pi t}{2} & 0\\le t<4',
    )
    expect(texto).toContain(
      '4-\\frac{t}{2}+\\frac{1}{\\pi}\\operatorname{sen}\\frac{\\pi t}{2} & 4\\le t<8',
    )
    expect(texto).toContain('x(4)=2')
    expect(texto).toContain('x(8)=0')
  })

  it('con T = 2 y d = 1 muestra esos datos y A = ω = π', () => {
    const pasos = armarPasos({ T: 2, d: 1, x0: 0, v0: 0 })
    const texto = formulas(pasos)

    expect(texto).toContain('T=2\\ \\mathrm{s}')
    expect(texto).toContain('d=1\\ \\mathrm{m}')
    expect(texto).toContain('\\omega=\\frac{2\\pi}{T}=\\pi')
    expect(texto).toContain('A=\\frac{2\\pi d}{T^{2}}=\\frac{\\pi}{2}')
    expect(pasos.at(-1).title).toBe('8. Qué queda para t ≥ 4 s')
    expect(texto).toContain('x(2)=1')
    expect(texto).toContain('x(4)=0')
  })

  it('sustituye x(0) y x′(0) del usuario', () => {
    const texto = formulas(armarPasos({ T: 4, d: 2, x0: 0, v0: 0.5 }))
    expect(texto).toContain("x'(0)=0{,}5")
    expect(texto).toContain('x(4)=4')
    expect(texto).toContain('x(8)=4')
  })
})
