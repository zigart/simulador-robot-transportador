import { D_DEFAULT, D_MAX, T_DEFAULT, T_MAX, TF_MAX, tfPorDefecto } from '../laplace/solver.js'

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

export function estadoInicial(periodo = T_DEFAULT) {
  return {
    T: periodo,
    d: D_DEFAULT,
    x0: 0,
    v0: 0,
    tf: tfPorDefecto(periodo),
  }
}

/** Sin datos en la dirección: el caso de reposo, no lo que el navegador recuerde del formulario. */
export function visitaSinDatos(search = '') {
  const raw = search.startsWith('?') ? search.slice(1) : search
  return raw.trim() === ''
}

function dentro(value, min, max) {
  return value != null && value >= min && value <= max
}

function periodoValido(value) {
  return value != null && value > 0 && value <= T_MAX
}

function distanciaValida(value) {
  return value != null && value > 0 && value <= D_MAX
}

export function leerQuery(search = '') {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
  const base = estadoInicial()
  const T = parseDecimal(params.get('T'))
  const d = parseDecimal(params.get('d'))
  const x0 = parseDecimal(params.get('x0'))
  const v0 = parseDecimal(params.get('v0'))
  const tf = parseDecimal(params.get('tf'))
  const periodo = periodoValido(T) ? T : base.T
  const distancia = distanciaValida(d) ? d : base.d

  return {
    T: periodo,
    d: distancia,
    x0: dentro(x0, -20, 20) ? x0 : base.x0,
    v0: dentro(v0, -5, 5) ? v0 : base.v0,
    tf: tf != null && tf > 0 && tf <= TF_MAX ? tf : tfPorDefecto(periodo),
  }
}

export function construirQuery(estado) {
  const params = new URLSearchParams()
  params.set('T', String(estado.T))
  params.set('d', String(estado.d))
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

export function validarEntrada(draft) {
  const errors = {}
  const T = parseDecimal(draft.T)
  const d = parseDecimal(draft.d)
  const x0 = parseDecimal(draft.x0)
  const v0 = parseDecimal(draft.v0)
  const tf = parseDecimal(draft.tf)

  if (T == null) errors.T = 'Ingresá un número. Podés usar coma decimal.'
  else if (!(T > 0) || T > T_MAX) errors.T = `T tiene que ser mayor que 0 y hasta ${T_MAX} s.`

  if (d == null) errors.d = 'Ingresá un número. Podés usar coma decimal.'
  else if (!(d > 0) || d > D_MAX) errors.d = `d tiene que ser mayor que 0 y hasta ${D_MAX} m.`

  if (x0 == null) errors.x0 = 'Ingresá un número. Podés usar coma decimal.'
  else if (x0 < -20 || x0 > 20) errors.x0 = 'Tiene que estar entre −20 y 20 m.'

  if (v0 == null) errors.v0 = 'Ingresá un número. Podés usar coma decimal.'
  else if (v0 < -5 || v0 > 5) errors.v0 = 'Tiene que estar entre −5 y 5 m/s.'

  if (tf == null || !(tf > 0) || tf > TF_MAX) {
    errors.tf = `Tiene que ser mayor que 0 y hasta ${TF_MAX} s.`
  }

  const isValid = Object.keys(errors).length === 0

  return {
    errors,
    isValid,
    estado: isValid ? { T, d, x0, v0, tf } : null,
  }
}

/**
 * Si el tiempo final sigue siendo 2,5·T (el usuario no lo tocó), al cambiar T
 * se actualiza solo. Si lo escribió a mano, se queda. Un T vacío en el medio
 * de la edición no corta ese seguimiento.
 */
export function alCambiarCampo(draft, key, value) {
  const next = { ...draft, [key]: value }
  if (key === 'tf') {
    next.tfAutomatico = false
    return next
  }
  if (key !== 'T') return next

  const prevT = parseDecimal(draft.T)
  const nextT = parseDecimal(value)
  const prevTf = parseDecimal(draft.tf)
  const seguiaAlPeriodo =
    draft.tfAutomatico === true ||
    (prevT != null &&
      prevT > 0 &&
      prevTf != null &&
      Math.abs(prevTf - tfPorDefecto(prevT)) < 1e-6)

  next.tfAutomatico = seguiaAlPeriodo
  if (seguiaAlPeriodo && nextT != null && nextT > 0 && nextT <= T_MAX) {
    next.tf = toInputString(tfPorDefecto(nextT))
  }

  return next
}
