// ============================================================
// Método SOR (Successive Over-Relaxation)
// ============================================================
//
// Fórmula:
//   X_i^(k+1) = (1−ω)·X_i^(k) + (ω/A_ii)·[B_i − Σ_{j<i} A_ij·X_j^(k+1) − Σ_{j>i} A_ij·X_j^(k)]
//
// Casos especiales:
//   ω = 1  → Gauss-Seidel
//   0 < ω < 1 → Subrelajación
//   1 < ω < 2 → Sobrerrelajación

import type { FilaIteracion, Matrix, ResultadoIterativo, Vector } from './types';
import { esDiagonalmenteDominante, normaInfinita } from '../utils/matrixOps';

export interface OpcionesSOR {
  A: Matrix;
  b: Vector;
  x0: Vector;
  omega: number;
  tolerancia: number;
  maxIter: number;
}

/**
 * Ejecuta el método SOR.
 * Lanza error si ω está fuera del intervalo (0, 2).
 */
export function sor(opciones: OpcionesSOR): ResultadoIterativo {
  const { A, b, x0, omega, tolerancia, maxIter } = opciones;
  const n = A.length;

  if (omega <= 0 || omega >= 2) {
    throw new Error(
      `El parámetro ω = ${omega} está fuera del intervalo válido (0, 2).`,
    );
  }

  for (let i = 0; i < n; i++) {
    if (Math.abs(A[i][i]) < 1e-15) {
      throw new Error(
        `El elemento diagonal A[${i + 1}][${i + 1}] es cero. SOR no puede aplicarse.`,
      );
    }
  }

  const diagDominante = esDiagonalmenteDominante(A);
  const filas: FilaIteracion[] = [];
  let x = [...x0];

  for (let k = 1; k <= maxIter; k++) {
    const xOld = [...x];

    for (let i = 0; i < n; i++) {
      // Suma Gauss-Seidel (usa x actualizado para j < i)
      let suma = 0;
      for (let j = 0; j < n; j++) {
        if (j !== i) suma += A[i][j] * x[j];
      }
      const xGs = (b[i] - suma) / A[i][i];
      // Combinación SOR
      x[i] = (1 - omega) * xOld[i] + omega * xGs;
    }

    // Error absoluto (criterio max|xNew − xOld|)
    const errores = x.map((val, i) => Math.abs(val - xOld[i]));
    const errorMax = Math.max(...errores);

    filas.push({ k, x: [...x], errores, errorMax });

    if (normaInfinita(x) > 1e10) {
      return {
        filas,
        convergido: false,
        solucion: [...x],
        iteraciones: k,
        esDiagDominante: diagDominante,
      };
    }

    if (errorMax <= tolerancia) {
      return {
        filas,
        convergido: true,
        solucion: [...x],
        iteraciones: k,
        esDiagDominante: diagDominante,
      };
    }
  }

  return {
    filas,
    convergido: false,
    solucion: [...x],
    iteraciones: maxIter,
    esDiagDominante: diagDominante,
  };
}
