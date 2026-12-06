import { D_DEFAULT, posicion, velocidad } from '../laplace/solver.js'

export const PICKUP_X = 0
export const DROPOFF_X = D_DEFAULT
const GRAB_RADIUS = 0.18
const DROP_RADIUS = 0.22
const DROP_SPEED = 0.08

/** Radio de la bahía: el de 0,22 m del caso d = 2, y más chico si el viaje es corto. */
export function radioEntrega(d) {
  return Math.min(DROP_RADIUS, Math.max(0.05, d * 0.15))
}

/** El retiro está en x(0) y la entrega en x(0)+d. Con x(0)=0 coinciden con 0 y d. */
export function bahias(params = {}) {
  const retiro = Number.isFinite(params.x0) ? params.x0 : PICKUP_X
  const distancia = Number.isFinite(params.d) && params.d > 0 ? params.d : D_DEFAULT
  return { retiro, entrega: retiro + distancia, d: distancia }
}

/**
 * Recorre la trayectoria una sola vez.
 * La caja se engancha al pasar por el retiro x(0) y se suelta si el carro
 * llega casi detenido a la entrega x(0)+d. Si no frena ahí, se la lleva.
 */
export function planificarCarga(params, tf) {
  const { retiro, entrega, d } = bahias(params)
  const periodo = Number.isFinite(params.T) && params.T > 0 ? params.T : 4
  const dropRadius = radioEntrega(d)
  const steps = Math.max(1, Math.ceil(tf / 0.01))
  let grabT = null
  let dropT = null

  const puedeSoltar = (t) => {
    const x = posicion(t, params)
    const v = velocidad(t, params)
    return Math.abs(x - entrega) <= dropRadius && Math.abs(v) <= DROP_SPEED
  }

  for (let i = 0; i <= steps; i += 1) {
    const t = (tf * i) / steps
    const x = posicion(t, params)

    if (grabT == null && Math.abs(x - retiro) <= GRAB_RADIUS) {
      grabT = t
    }

    if (grabT != null && puedeSoltar(t)) {
      dropT = t
      break
    }
  }

  if (grabT != null && dropT == null && periodo <= tf && puedeSoltar(periodo)) {
    dropT = periodo
  }

  return { grabT, dropT, dropoff: entrega, retiro }
}

export function estadoCaja(plan, t, params) {
  const lugares = bahias(params)
  const retiro = plan.retiro ?? lugares.retiro
  const dropoff = plan.dropoff ?? lugares.entrega
  const x = posicion(t, params)
  const carrying =
    plan.grabT != null && t >= plan.grabT && (plan.dropT == null || t < plan.dropT)
  const delivered = plan.dropT != null && t >= plan.dropT

  let boxX = retiro
  if (delivered) boxX = dropoff
  else if (carrying) boxX = x

  return { carrying, delivered, boxX }
}
