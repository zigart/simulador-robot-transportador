import { useMemo } from 'react'
import {
  Chart as ChartJS,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from 'chart.js'
import { Line } from 'react-chartjs-2'
import { formatEs, serieTemporal } from '../laplace/solver.js'

ChartJS.register(LineElement, LinearScale, PointElement, Tooltip, Legend)

function refLine(label, color, dash, x, yMin, yMax) {
  return {
    label,
    role: 'ref',
    data: [
      { x, y: yMin },
      { x, y: yMax },
    ],
    borderColor: color,
    borderDash: dash,
    borderWidth: 1.5,
    pointRadius: 0,
    pointHitRadius: 0,
  }
}

function marcasTiempo(T, tf, yMin, yMax) {
  const marcas = [
    [T / 2, '#7c3aed', [4, 4]],
    [T, '#d97706', [6, 4]],
    [(3 * T) / 2, '#7c3aed', [4, 4]],
    [2 * T, '#c2410c', [6, 4]],
  ]

  return marcas
    .filter(([t]) => t > 0 && t <= tf + 1e-9)
    .map(([t, color, dash]) => refLine(`t = ${formatEs(t, 2)} s`, color, dash, t, yMin, yMax))
}

function makeChart(label, color, series, key, yLabel, tf, T) {
  const values = series.map((point) => point[key])
  const yMin = Math.min(...values, 0)
  const yMax = Math.max(...values, 0)
  const pad = yMax === yMin ? 0.5 : 0

  return {
    data: {
      datasets: [
        {
          label,
          data: series.map((point) => ({ x: point.t, y: point[key] })),
          borderColor: color,
          backgroundColor: color,
          borderWidth: 2.5,
          pointRadius: 0,
          tension: 0.05,
        },
        ...marcasTiempo(T, tf, yMin - pad, yMax + pad),
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            boxWidth: 12,
            font: { size: 11 },
            filter: (item) => item.datasetIndex === 0,
          },
        },
        tooltip: {
          filter: (item) => item.datasetIndex === 0,
          callbacks: {
            title: (items) => `t = ${formatEs(items[0].parsed.x, 2)} s`,
            label: (item) => `${item.dataset.label}: ${formatEs(item.parsed.y, 3)}`,
          },
        },
      },
      scales: {
        x: {
          type: 'linear',
          title: { display: true, text: 't (s)' },
          min: 0,
          max: tf,
          ticks: { maxTicksLimit: 8, callback: (value) => formatEs(Number(value), 1) },
        },
        y: {
          title: { display: true, text: yLabel },
          ticks: { maxTicksLimit: 6, callback: (value) => formatEs(Number(value), 2) },
        },
      },
    },
  }
}

function Charts({ T, d, x0, v0, tf }) {
  const series = useMemo(() => serieTemporal({ T, d, x0, v0 }, tf, 0.02), [T, d, x0, v0, tf])
  const aChart = makeChart('a(t)', '#dc2626', series, 'a', 'a (m/s²)', tf, T)
  const vChart = makeChart('v(t)', '#1d4ed8', series, 'v', 'v (m/s)', tf, T)
  const xChart = makeChart('x(t)', '#15803d', series, 'x', 'x (m)', tf, T)
  const tiempos = [T / 2, T, (3 * T) / 2, 2 * T].filter((t) => t > 0 && t <= tf + 1e-9)

  return (
    <section className="panel">
      <div className="section-heading">
        <h2>Gráficos</h2>
        <p>
          Aceleración, velocidad y posición. Las líneas marcan t = T/2, t = T, t = 3T/2 y t = 2T
          {tiempos.length > 0 ? ` (${tiempos.map((t) => `${formatEs(t, 2)} s`).join(', ')})` : ''}.
        </p>
      </div>
      <div className="charts-stack">
        <div className="chart-box">
          <h3>Aceleración a(t)</h3>
          <div className="chart-canvas">
            <Line data={aChart.data} options={aChart.options} />
          </div>
        </div>
        <div className="chart-box">
          <h3>Velocidad v(t)</h3>
          <div className="chart-canvas">
            <Line data={vChart.data} options={vChart.options} />
          </div>
        </div>
        <div className="chart-box">
          <h3>Posición x(t)</h3>
          <div className="chart-canvas">
            <Line data={xChart.data} options={xChart.options} />
          </div>
        </div>
      </div>
    </section>
  )
}

export default Charts
