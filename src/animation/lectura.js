export const ESTADOS_MOVIMIENTO = [
  'Aceleración de ida',
  'Frenado de ida',
  'Aceleración de vuelta',
  'Frenado de vuelta',
  'Reposo',
  'Velocidad constante',
]

export const ESTADOS_CAJA = ['Caja en la entrega', 'Caja en el carro', 'Caja en el retiro']

/** Siempre el mismo largo: signo reservado, coma decimal y sin −0,00. */
export function formatoLectura(value, digits, enteros) {
  const escala = 10 ** digits
  const redondeado = Number.isFinite(value) ? Math.round(value * escala) / escala : 0
  const n = Math.abs(redondeado) < 0.5 / escala ? 0 : redondeado
  const negativo = n < 0
  const [entero, frac] = Math.abs(n).toFixed(digits).split('.')
  const cuerpo = `${entero.padStart(enteros, '\u00a0')},${frac}`
  return `${negativo ? '-' : '\u00a0'}${cuerpo}`
}

export function anchoEntero(maxAbs, digits) {
  const holgura = 0.5 * 10 ** -digits
  const mag = Math.abs(Number.isFinite(maxAbs) ? maxAbs : 0) + holgura
  return Math.max(1, String(Math.floor(mag)).length)
}
