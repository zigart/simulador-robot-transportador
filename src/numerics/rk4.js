import { aceleracion, posicion, velocidad } from '../laplace/solver.js'

/**
 * Integra x' = v, v' = a(t) con RK4.
 * a(t) es el miembro derecho de la EDO; no usa la fórmula cerrada de x ni de v.
 */
export function integrarRK4(params, tf, dt = 1e-3) {
  const steps = Math.max(1, Math.ceil(tf / dt))
  const h = tf / steps

  let x = params.x0
  let v = params.v0
  let t = 0

  const trayectoria = [{ t, x, v }]

  for (let i = 0; i < steps; i += 1) {
    const k1x = v
    const k1v = aceleracion(t, params)

    const k2x = v + 0.5 * h * k1v
    const k2v = aceleracion(t + 0.5 * h, params)

    const k3x = v + 0.5 * h * k2v
    const k3v = aceleracion(t + 0.5 * h, params)

    const k4x = v + h * k3v
    const k4v = aceleracion(t + h, params)

    x += (h / 6) * (k1x + 2 * k2x + 2 * k3x + k4x)
    v += (h / 6) * (k1v + 2 * k2v + 2 * k3v + k4v)
    t = Math.min(tf, t + h)

    trayectoria.push({ t, x, v })
  }

  return trayectoria
}

export function compararConAnalitica(params, tf, dt = 1e-3) {
  const trayectoria = integrarRK4(params, tf, dt)
  let maxErrorX = 0
  let maxErrorV = 0

  for (const sample of trayectoria) {
    const xExacta = posicion(sample.t, params)
    const vExacta = velocidad(sample.t, params)
    maxErrorX = Math.max(maxErrorX, Math.abs(sample.x - xExacta))
    maxErrorV = Math.max(maxErrorV, Math.abs(sample.v - vExacta))
  }

  const orden = maxErrorX > 0 ? Math.floor(-Math.log10(maxErrorX)) : 16

  return {
    trayectoria,
    maxErrorX,
    maxErrorV,
    orden,
  }
}
