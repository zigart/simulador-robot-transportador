import { TF_DEFAULT, TF_MAX } from '../laplace/solver.js'

export function parseDecimal(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null
  }

  if (typeof value !== 'string') return null

  const normalized = value.trim().replace(',', '.')
  if (normalized === '' || normalized === '-' || normalized === '.' || normalized === '-.') {
    return null
  }

  const parsed = Number(normalized)
  return Number.isFinite(parsed) ? parsed : null
}

export function estadoInicial() {
  return { x0: 0, v0: 0, tf: TF_DEFAULT }
}

function dentro(value, min, max) {
  return value != null && value >= min && value <= max
}

export function leerQuery(search = '') {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
  const base = estadoInicial()
  const x0 = parseDecimal(params.get('x0'))
  const v0 = parseDecimal(params.get('v0'))
  const tf = parseDecimal(params.get('tf'))

  return {
    x0: dentro(x0, -20, 20) ? x0 : base.x0,
    v0: dentro(v0, -5, 5) ? v0 : base.v0,
    tf: tf != null && tf > 0 && tf <= TF_MAX ? tf : base.tf,
  }
}

export function construirQuery(estado) {
  const params = new URLSearchParams()
  params.set('x0', String(estado.x0))
  params.set('v0', String(estado.v0))
  params.set('tf', String(estado.tf))
  return `?${params.toString()}`
}

export function sincronizarUrl(estado) {
  const next = `${window.location.pathname}${construirQuery(estado)}`
  window.history.replaceState({}, '', next)
}

export function toInputString(value) {
  if (!Number.isFinite(value)) return ''
  return String(value).replace('.', ',')
}
