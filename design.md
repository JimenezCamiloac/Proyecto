# Diseño técnico — Calculadora de Métodos Numéricos

**Versión:** 1.0

---

## 1. Arquitectura general

```
┌─────────────────────────────────────────────────────────────┐
│                        Navegador                            │
│                                                             │
│  ┌────────────────────────────────────────────────────────┐ │
│  │                   React App (Vite)                     │ │
│  │                                                        │ │
│  │  ┌──────────────┐    ┌───────────────────────────────┐ │ │
│  │  │  /components │    │        /methods               │ │ │
│  │  │  (UI pura)   │◄──►│  (lógica numérica pura TS)   │ │ │
│  │  └──────────────┘    └───────────────────────────────┘ │ │
│  │         │                        │                     │ │
│  │  ┌──────▼──────┐        ┌────────▼──────┐             │ │
│  │  │   KaTeX     │        │   math.js      │             │ │
│  │  │  (render)   │        │  (parse+deriv) │             │ │
│  │  └─────────────┘        └───────────────┘             │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

**Principio de separación:** los archivos en `/src/methods/` son funciones TypeScript
puras (sin JSX, sin DOM). Reciben datos y devuelven estructuras de resultado que los
componentes renderizan. Esto permite probar la lógica con Vitest sin montar React.

---

## 2. Estructura de directorios

```
proyecto/
├── public/
│   └── favicon.svg
├── src/
│   ├── main.tsx                  # punto de entrada React
│   ├── App.tsx                   # layout raíz + enrutamiento de pestañas
│   ├── index.css                 # Tailwind base + variables CSS
│   │
│   ├── components/               # UI
│   │   ├── Layout/
│   │   │   ├── Header.tsx
│   │   │   └── TabBar.tsx
│   │   ├── common/
│   │   │   ├── MatrixInput.tsx   # cuadrícula editable n×n
│   │   │   ├── VectorInput.tsx   # vector n×1
│   │   │   ├── MatrixDisplay.tsx # render KaTeX de matriz
│   │   │   ├── StepTable.tsx     # tabla de iteraciones
│   │   │   ├── ErrorMessage.tsx
│   │   │   ├── DecimalSelector.tsx
│   │   │   └── ExportButton.tsx
│   │   │
│   │   ├── LU/
│   │   │   ├── LUForm.tsx
│   │   │   └── LUResult.tsx
│   │   ├── Jacobi/
│   │   │   ├── JacobiForm.tsx
│   │   │   └── JacobiResult.tsx
│   │   ├── GaussSeidel/
│   │   │   ├── GaussSeidelForm.tsx
│   │   │   └── GaussSeidelResult.tsx
│   │   ├── SOR/
│   │   │   ├── SORForm.tsx
│   │   │   └── SORResult.tsx
│   │   └── NewtonRaphson/
│   │       ├── NRForm.tsx
│   │       └── NRResult.tsx
│   │
│   ├── methods/                  # lógica numérica pura
│   │   ├── types.ts              # tipos compartidos
│   │   ├── lu.ts
│   │   ├── jacobi.ts
│   │   ├── gaussSeidel.ts
│   │   ├── sor.ts
│   │   └── newtonRaphson.ts
│   │
│   └── utils/
│       ├── matrixOps.ts          # operaciones matriciales auxiliares
│       ├── format.ts             # formateo de números con N decimales
│       └── export.ts             # PDF / texto
│
├── tests/
│   ├── lu.test.ts
│   ├── jacobi.test.ts
│   ├── gaussSeidel.test.ts
│   ├── sor.test.ts
│   └── newtonRaphson.test.ts
│
├── index.html
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── package.json
└── README.md
```

---

## 3. Tipos compartidos (`methods/types.ts`)

```typescript
// Matriz densa representada como arreglo de arreglos
export type Matrix = number[][];
export type Vector = number[];

// Resultado de factorización LU
export interface LUResult {
  L: Matrix;
  U: Matrix;
  P?: Matrix;           // permutación (con pivoteo)
  steps: LUStep[];      // operaciones de fila
  y: Vector;            // L·y = b
  x: Vector;            // U·x = y
  det: number;
  residual: Vector;     // b − A·x
  inverse?: Matrix;     // A⁻¹ (opcional)
}

export interface LUStep {
  description: string;  // "f2 += 2·f1 → L₂₁ = −2"
  L: Matrix;            // snapshot de L en ese momento
  U: Matrix;            // snapshot de U en ese momento
}

// Fila de iteración para métodos iterativos
export interface IterationRow {
  k: number;
  x: Vector;
  errors: Vector;       // error por variable
  maxError: number;
}

// Resultado de Jacobi / Gauss-Seidel / SOR
export interface IterativeResult {
  rows: IterationRow[];
  converged: boolean;
  solution: Vector;
  iterations: number;
  isDiagDominant: boolean;
  reorderedIndices?: number[]; // índices de filas tras reordenamiento
}

// Resultado de Newton-Raphson
export interface NRIterationRow {
  k: number;
  x: number;
  y: number;
  f1: number;
  f2: number;
  J: Matrix;            // 2×2
  detJ: number;
  Jinv: Matrix;         // 2×2
  delta: Vector;        // paso [Δx, Δy]
  error: number;
}

export interface NRResult {
  rows: NRIterationRow[];
  converged: boolean;
  solution: Vector;     // [x, y]
  jacobianLatex: string; // J renderizable con KaTeX
}
```

---

## 4. Diseño de cada módulo de método

### 4.1 `lu.ts`

**Función principal:**
```typescript
function factorizarLU(
  A: Matrix,
  b: Vector,
  usarPivoteo: boolean
): LUResult
```

**Algoritmo:**
1. Copiar A → U; inicializar L = I.
2. Para cada columna pivote p = 0…n-2:
   a. Si `|U[p][p]| < ε` y `usarPivoteo = false` → lanzar error con mensaje descriptivo.
   b. Si `usarPivoteo = true` → buscar fila con máximo |U[q][p]| para q ≥ p; intercambiar filas en U y registrar en P.
   c. Para cada fila q = p+1…n-1:
      - λ = U[q][p] / U[p][p]
      - U[q] += (−λ)·U[p]   (hace 0 el elemento)
      - L[q][p] = λ          (guarda el multiplicador)
      - Registrar LUStep: `"f${q+1} += ${fmt(−λ)}·f${p+1} → L${q+1}${p+1} = ${fmt(λ)}"`
3. Sustitución hacia adelante: resolver L·y = b.
4. Sustitución hacia atrás: resolver U·x = y.
5. det = ∏ U[i][i] (negado por cada intercambio si hay pivoteo).
6. Residuo = b − A·x.
7. Si se pide A⁻¹: calcular U⁻¹·L⁻¹ por sustitución.

**Nota de signo en L:** el multiplicador que se guarda en L es λ = U[q][p]/U[p][p]
(positivo cuando los elementos tienen el mismo signo). La operación de fila es
U[q] = U[q] − λ·U[p], equivalente a fq += (−λ)·fp. La convención del enunciado
es L[q][p] = −(−λ) = λ, lo que produce la factorización estándar.

### 4.2 `jacobi.ts`

**Función principal:**
```typescript
function jacobi(
  A: Matrix,
  b: Vector,
  x0: Vector,
  tolerancia: number,
  maxIter: number,
  criterio: 'porcentual' | 'absoluto'
): IterativeResult
```

**Algoritmo:**
1. Verificar dominancia diagonal; marcar `isDiagDominant`.
2. Para k = 1…maxIter:
   - Para i = 0…n-1: `xNew[i] = (b[i] − Σⱼ≠ᵢ A[i][j]·xOld[j]) / A[i][i]`
   - Calcular errores por variable según criterio.
   - Registrar IterationRow.
   - Si todos los errores ≤ tolerancia → break.
   - `xOld = xNew`.
3. Detectar divergencia: si ‖xNew‖∞ > 1e10 → break con mensaje.

**Reordenamiento:** función auxiliar `reordenarDiagDom(A, b): {A, b, indices}` que
intenta permutar filas para maximizar |aᵢᵢ|. Usa una asignación greedy: ordena
las filas por el valor |aᵢᵢ| descendente.

### 4.3 `gaussSeidel.ts`

**Función principal:** misma firma que `jacobi`. Diferencia:
```
// Jacobi:   xNew[i] usa xOld para todo j
// G-Seidel: xNew[i] usa xNew[j] para j < i (ya calculados en esta iteración)
```

### 4.4 `sor.ts`

**Función principal:**
```typescript
function sor(
  A: Matrix,
  b: Vector,
  x0: Vector,
  omega: number,
  tolerancia: number,
  maxIter: number
): IterativeResult
```
Aplica la fórmula SOR; valida 0 < ω < 2.

### 4.5 `newtonRaphson.ts`

**Función principal:**
```typescript
function newtonRaphson(
  expr1: string,
  expr2: string,
  x0: number,
  y0: number,
  tolerancia: number,
  maxIter: number,
  unidadAngular: 'rad' | 'deg'
): NRResult
```

**Algoritmo:**
1. Parsear expr1 y expr2 con `math.parse()`.
2. Calcular derivadas simbólicas con `math.derivative()` para ∂f₁/∂x, ∂f₁/∂y,
   ∂f₂/∂x, ∂f₂/∂y. Si falla → derivadas numéricas (diferencias centradas, h=1e-7).
3. Construir string LaTeX del Jacobiano para mostrarlo antes de iterar.
4. Para k = 1…maxIter:
   - Evaluar F = [f₁(xₖ,yₖ), f₂(xₖ,yₖ)].
   - Evaluar J (2×2).
   - det = J[0][0]·J[1][1] − J[0][1]·J[1][0].
   - Si |det| < 1e-12 → error "Jacobiano singular".
   - J⁻¹ = (1/det)·[[J[1][1],−J[0][1]],[−J[1][0],J[0][0]]].
   - Δ = J⁻¹·F.
   - xₖ₊₁ = xₖ − Δ[0]; yₖ₊₁ = yₖ − Δ[1].
   - error = max(|Δ[0]|, |Δ[1]|).
   - Si error ≤ tolerancia → break.

---

## 5. Componentes de UI clave

### 5.1 `MatrixInput`
- Props: `n`, `values: number[][]`, `onChange`.
- Renderiza una cuadrícula de inputs tipo `number`.
- Resalta en rojo los campos inválidos.

### 5.2 `MatrixDisplay`
- Props: `matrix: number[][]`, `label?: string`, `decimals: number`.
- Usa KaTeX para renderizar la matriz entre corchetes.
- Variante `VectorDisplay` para vectores columna.

### 5.3 `StepTable`
- Props: `rows: IterationRow[]`, `varNames: string[]`, `decimals: number`.
- Tabla HTML con columnas fijas: k, x₁…xₙ, e₁…eₙ, error max.
- Encabezados con subíndices via KaTeX inline.
- Scroll horizontal en pantallas pequeñas.

### 5.4 `ExportButton`
- Usa la biblioteca `jspdf` (añadida al proyecto) para capturar el HTML
  del contenedor de resultados y generar un PDF.
- Alternativa: botón "Copiar texto" que serializa la tabla a texto plano.

### 5.5 `TabBar`
- Tabs: LU | Jacobi | Gauss-Seidel | SOR | Newton-Raphson.
- Estado activo en `App.tsx` via `useState`.

---

## 6. Gestión de estado

No se usa ninguna librería externa de estado (sin Redux, sin Zustand).

Cada formulario de método mantiene su propio estado local con `useState`:
- `matrixA`, `vectorB`, `params`, `result`, `error`, `loading`.

`App.tsx` solo mantiene `activeTab` y `decimals` (selector global).

---

## 7. Renderizado de fórmulas

- Se usa `react-katex` (wrapper de KaTeX para React).
- Las matrices se convierten a LaTeX con una función auxiliar `matrixToLatex(M)`
  en `utils/format.ts`.
- Los pasos LU se muestran como texto enriquecido con subíndices HTML
  (`<sub>`) en lugar de KaTeX para mayor legibilidad.

---

## 8. Pruebas unitarias (Vitest)

Cada archivo de test importa la función pura del método y verifica:
1. El caso de prueba del enunciado (resultado esperado con tolerancia 1e-4).
2. Manejo de error para pivote cero (LU) o diagonal cero (iterativos).
3. Detección de no convergencia (Jacobi/Gauss-Seidel con sistema no diagonalmente
   dominante que diverge).

Configuración: `vitest.config.ts` extiende `vite.config.ts`.

---

## 9. Paleta de colores y tipografía

| Uso                  | Color (Tailwind)        |
|----------------------|-------------------------|
| Fondo principal      | `bg-gray-50`            |
| Fondo tarjeta        | `bg-white`              |
| Acento primario      | `blue-600`              |
| Acento secundario    | `indigo-500`            |
| Error                | `red-600`               |
| Advertencia          | `yellow-600`            |
| Éxito                | `green-600`             |
| Texto principal      | `gray-900`              |
| Texto secundario     | `gray-500`              |

Fuente: `Inter` (Google Fonts) para la interfaz; `JetBrains Mono` para los
valores numéricos en tablas.

---

## 10. Despliegue

El build de Vite produce un directorio `dist/` con activos estáticos.

- **Vercel:** conectar repositorio en vercel.com; configurar `Build Command = npm run build`
  y `Output Directory = dist`. Despliegue automático en cada push a `main`.
- **Netlify:** `netlify.toml` con `[build] command = "npm run build"` y
  `publish = "dist"`.
- **GitHub Pages:** acción `.github/workflows/deploy.yml` que ejecuta el build
  y publica `dist/` en la rama `gh-pages` con `peaceiris/actions-gh-pages`.
