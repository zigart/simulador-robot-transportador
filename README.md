# Carro en una guía · Laplace

Simulador web, 100 % en el navegador, del carro que sale por una guía recta, recorre una distancia d y vuelve. La aceleración es senoidal y la ecuación diferencial se resuelve con la transformada de Laplace.

La aplicación muestra los pasos, los gráficos de a(t), v(t) y x(t), la animación, las métricas y una verificación independiente con Runge–Kutta 4.

Los datos del problema son T (tiempo de ida), d (distancia de entrega), x(0) y x′(0). De T y d salen

- ω = 2π/T
- A = 2πd/T²

así el carro llega justo a d en el instante T. Con los valores de fábrica T = 4 s y d = 2 m queda ω = π/2 y A = π/4. Al abrir la página, sin parámetros en la dirección, el carro parte del reposo: x(0) = 0 y x′(0) = 0. El tiempo final arranca en 2,5·T. **Simular** copia ese estado a la query `?T=4&d=2&x0=0&v0=0&tf=10`. El botón **v₀ = 0,5** es aparte: deja T, d y x(0) en los valores de fábrica y pone x′(0) = 0,5 m/s. Esa velocidad también se puede pasar en la dirección (`v0=0.5`); no es el estado de entrada.

## Desarrollo local

```bash
npm install
npm run dev
```

Con host explícito:

```bash
npm run dev -- --host 127.0.0.1
```

y entrá a `http://127.0.0.1:5173/`.

## Build de producción

```bash
npm run build
```

## Tests

```bash
npm test
```

## GitHub Pages

El sitio publicado está en `docs/` (salida de `vite build --outDir docs`). GitHub Pages, con origen la rama `main` y carpeta `/docs`, lo sirve en `https://zigart.github.io/simulador-robot-transportador/`.

Si Pages sigue apuntando a la raíz del repo, el `index.html` de desarrollo pide `/src/main.jsx` y la página queda en blanco. En [Settings → Pages](https://github.com/zigart/simulador-robot-transportador/settings/pages) elegí **Deploy from a branch**, rama **main**, carpeta **/docs**.

## Casos del trabajo

- **Reposo** (entra así, T = 4 s, d = 2 m): x(0) = 0, x′(0) = 0. En 0 ≤ t < 4, x = t/2 − (1/π) sen(πt/2); en 4 ≤ t < 8, x = 4 − t/2 + (1/π) sen(πt/2); para t ≥ 8, x = 0. Llega a x(4) = 2 m y vuelve a x(8) = 0. En el camino, x(2) = 1 m y x(6) = 1 m.
- **v₀ = 0,5**: x(t) = 0,5 t + x₁(t). Para t ≥ 8 s sigue con x(t) = 0,5 t y no se detiene.
- **General**: x(t) = x(0) + x′(0)·t + x₁(t).
