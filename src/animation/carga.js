import { D, posicion, velocidad } from '../laplace/solver.js'

export const PICKUP_X = 0
export const DROPOFF_X = D
const GRAB_RADIUS = 0.18
const DROP_RADIUS = 0.22
const DROP_SPEED = 0.08

/**
 * Recorre la trayectoria una sola vez.
 * La caja se engancha al pasar por el retiro y se suelta si el carro
 * llega casi detenido a la bahía de los 2 m. Si no frena ahí, se la lleva.
 */
export function planificarCarga(params, tf) {
  const steps = Math.max(1, Math.ceil(tf / 0.01))
  let grabT = null
  let dropT = null

  for (let i = 0; i <= steps; i += 1) {
    const t = (tf * i) / steps
    const x = posicion(t, params)
    const v = velocidad(t, params)

    if (grabT == null && Math.abs(x - PICKUP_X) <= GRAB_RADIUS) {
      grabT = t
    }

    if (
      grabT != null &&
      Math.abs(x - DROPOFF_X) <= DROP_RADIUS &&
      Math.abs(v) <= DROP_SPEED
    ) {
      dropT = t
      break
    }
  }

  return { grabT, dropT }
}

export function estadoCaja(plan, t, params) {
  const x = posicion(t, params)
  const carrying =
    plan.grabT != null && t >= plan.grabT && (plan.dropT == null || t < plan.dropT)
  const delivered = plan.dropT != null && t >= plan.dropT

  let boxX = PICKUP_X
  if (delivered) boxX = DROPOFF_X
  else if (carrying) boxX = x

  return { carrying, delivered, boxX }
}
