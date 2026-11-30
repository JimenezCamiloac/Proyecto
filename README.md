# Calculadora de Métodos Numéricos

Aplicación web estática que resuelve sistemas de ecuaciones mostrando el procedimiento completo paso a paso. Desarrollada para la asignatura de Métodos Numéricos del Politécnico Colombiano Jaime Isaza Cadavid.

## Métodos implementados

| Método | Tipo |
|--------|------|
| Factorización LU (con y sin pivoteo parcial) | Sistema lineal |
| Jacobi | Sistema lineal (iterativo) |
| Gauss-Seidel | Sistema lineal (iterativo) |
| SOR (Successive Over-Relaxation) | Sistema lineal (iterativo) |
| Newton-Raphson 2×2 | Sistema no lineal |

---

## Requisitos

- [Node.js](https://nodejs.org/) ≥ 18 (con npm)
- Navegador moderno (Chrome, Firefox, Edge, Safari)

---

## Ejecución local

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar el servidor de desarrollo
npm run dev
```

Abre `http://localhost:5173` en tu navegador.

---

## Pruebas unitarias

```bash
# Ejecutar una vez
npm test

# Modo observador (re-ejecuta al guardar)
npm run test:watch
```

Los tests están en la carpeta `/tests/` y cubren los casos de prueba del enunciado de cada método.

---

## Build de producción

```bash
npm run build
```

El directorio `dist/` generado contiene todos los archivos estáticos listos para desplegar.

---

## Despliegue

### Vercel (recomendado)

1. Sube el proyecto a un repositorio de GitHub.
2. Ve a [vercel.com](https://vercel.com) e importa el repositorio.
3. Vercel detecta Vite automáticamente. Configuración:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Haz clic en **Deploy**. Cada push a `main` desplegará automáticamente.

### Netlify

1. Sube el proyecto a GitHub.
2. Ve a [app.netlify.com](https://app.netlify.com) → **Add new site** → **Import from Git**.
3. Configuración:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. Haz clic en **Deploy site**.

Alternativamente, arrastra y suelta la carpeta `dist/` en [app.netlify.com](https://app.netlify.com/drop) para un despliegue inmediato sin cuenta.

### GitHub Pages

1. Instala el paquete de despliegue:
   ```bash
   npm install --save-dev gh-pages
   ```

2. Agrega en `vite.config.ts` la propiedad `base`:
   ```ts
   export default defineConfig({
     base: '/nombre-del-repositorio/',
     // ...
   });
   ```

3. Agrega en `package.json`:
   ```json
   "scripts": {
     "deploy": "npm run build && gh-pages -d dist"
   }
   ```

4. Ejecuta:
   ```bash
   npm run deploy
   ```

5. En tu repositorio de GitHub, ve a **Settings → Pages** y configura la fuente como la rama `gh-pages`.

---

## Estructura del proyecto

```
src/
├── methods/          # Lógica numérica pura (TypeScript, sin JSX)
│   ├── types.ts      # Tipos compartidos
│   ├── lu.ts         # Factorización LU
│   ├── jacobi.ts     # Método de Jacobi
│   ├── gaussSeidel.ts
│   ├── sor.ts
│   └── newtonRaphson.ts
├── components/       # Componentes React
│   ├── Layout/
│   ├── common/       # MatrixInput, StepTable, AlertMessage, etc.
│   ├── LU/
│   ├── Jacobi/
│   ├── GaussSeidel/
│   ├── SOR/
│   └── NewtonRaphson/
└── utils/            # Formato, operaciones matriciales, exportación
tests/                # Pruebas unitarias (Vitest)
```

---

## Notas de uso

- **Factorización LU:** activa la opción "Pivoteo parcial" si el sistema tiene un pivote cero en la diagonal.
- **Newton-Raphson:** escribe cada función igualada a cero. Usa `*` para multiplicar, `^` para potencias, `sin`, `cos`, `exp`, `sqrt`, `ln` para funciones estándar.
- **Selector de decimales:** controla cuántas cifras decimales se muestran en todos los resultados (en el encabezado).
- **Exportar:** el botón genera un PDF del área de resultados o copia el texto al portapapeles.
