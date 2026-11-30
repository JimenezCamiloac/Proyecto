// ============================================================
// Tipos compartidos entre todos los módulos de métodos numéricos
// ============================================================

/** Matriz densa (arreglo de arreglos de números) */
export type Matrix = number[][];

/** Vector de números */
export type Vector = number[];

// ── Factorización LU ─────────────────────────────────────────

/** Un paso de eliminación gaussiana durante la factorización LU */
export interface LUStep {
  /** Descripción legible, p. ej. "f₂ += 2·f₁ → L₂₁ = −2" */
  descripcion: string;
  /** Instantánea de U en ese momento */
  U: Matrix;
  /** Instantánea de L en ese momento */
  L: Matrix;
}

/** Resultado completo de la factorización LU */
export interface LUResult {
  L: Matrix;
  U: Matrix;
  /** Matriz de permutación (solo con pivoteo parcial) */
  P?: Matrix;
  /** Pasos de eliminación */
  pasos: LUStep[];
  /** Vector y tal que L·y = b */
  y: Vector;
  /** Solución x tal que U·x = y */
  x: Vector;
  /** det(A) = ∏ U[i][i] (con signo por intercambios) */
  det: number;
  /** Residuo b − A·x */
  residuo: Vector;
  /** A⁻¹ (calculada solo si se pide) */
  inversa?: Matrix;
  /** Número de intercambios de filas (para el signo del determinante) */
  intercambios: number;
}

// ── Métodos iterativos (Jacobi, Gauss-Seidel, SOR) ───────────

/** Fila de una iteración en métodos iterativos */
export interface FilaIteracion {
  k: number;
  /** Valores de las incógnitas en la iteración k */
  x: Vector;
  /** Error por variable */
  errores: Vector;
  /** Error máximo en esta iteración */
  errorMax: number;
}

/** Resultado de un método iterativo */
export interface ResultadoIterativo {
  filas: FilaIteracion[];
  convergido: boolean;
  solucion: Vector;
  iteraciones: number;
  /** ¿El sistema tiene dominancia diagonal estricta? */
  esDiagDominante: boolean;
  /** Índices de filas tras el reordenamiento (si se aplicó) */
  indicesReordenados?: number[];
}

// ── Newton-Raphson ────────────────────────────────────────────

/** Fila de una iteración de Newton-Raphson 2×2 */
export interface FilaNR {
  k: number;
  xk: number;
  yk: number;
  f1: number;
  f2: number;
  J: Matrix;      // 2×2
  detJ: number;
  Jinv: Matrix;   // 2×2
  delta: Vector;  // [Δx, Δy]
  error: number;
}

/** Resultado completo de Newton-Raphson */
export interface ResultadoNR {
  filas: FilaNR[];
  convergido: boolean;
  solucion: Vector;  // [x, y]
  /** Código LaTeX del Jacobiano simbólico para renderizarlo antes de iterar */
  jacobianoLatex: string;
  /** ¿Se usaron derivadas numéricas en lugar de simbólicas? */
  derivadasNumericas: boolean;
}
