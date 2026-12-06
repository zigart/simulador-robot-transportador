# Carro en una guía · Laplace

Simulador web, 100 % en el navegador, del carro que sale por una guía recta, recorre 2 m y vuelve. La aceleración es senoidal y la ecuación diferencial se resuelve con la transformada de Laplace.

La aplicación muestra los pasos, los gráficos de a(t), v(t) y x(t), la animación, las métricas y una verificación independiente con Runge–Kutta 4.

El modelo está fijo:

- A = π/4 m/s²
- ω = π/2 rad/s
- T = 4 s
- d = 2 m

Solo se editan las condiciones iniciales x(0) y x′(0). El botón **v₀ = 0,5** carga el segundo ejemplo. La dirección puede compartir el estado con `?x0=&v0=&tf=`.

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

- **Reposo** (entra así): x(0) = 0, x′(0) = 0. En 0 ≤ t < 4, x = t/2 − (1/π) sen(πt/2); en 4 ≤ t < 8, x = 4 − t/2 + (1/π) sen(πt/2); para t ≥ 8, x = 0. Llega a x(4) = 2 m y vuelve a x(8) = 0.
- **v₀ = 0,5**: x(t) = 0,5 t + x₁(t). Para t ≥ 8 s sigue con x(t) = 0,5 t y no se detiene.
- **General**: x(t) = x(0) + x′(0)·t + x₁(t).
