// ============================================================
// Método de Jacobi para sistemas lineales
// ============================================================
//
// Fórmula:
//   X_i^(k+1) = (B_i − Σ_{j≠i} A_ij·X_j^(k)) / A_ii
//
// Todas las componentes de la iteración k+1 se calculan usando
// exclusivamente los valores de la iteración k.

import type { FilaIteracion, Matrix, ResultadoIterativo, Vector } from './types';
import {
  esDiagonalmenteDominante,
  normaInfinita,
  reordenarDiagDominante,
} from '../utils/matrixOps';

export type CriterioParada = 'porcentual' | 'absoluto';

export interface OpcionesIterativo {
  A: Matrix;
  b: Vector;
  x0: Vector;
  tolerancia: number;
  maxIter: number;
  criterio: CriterioParada;
  /** Si es true, intenta reordenar filas para dominancia diagonal antes de iterar */
  reordenar?: boolean;
}

/**
 * Calcula el error entre dos vectores según el criterio elegido.
 * - 'porcentual': |xNew − xOld| / |xNew| · 100  (si |xNew| > 0)
 * - 'absoluto':   |xNew − xOld|
 */
function calcularErrores(
  xNew: Vector,
  xOld: Vector,
  criterio: CriterioParada,
): Vector {
  return xNew.map((val, i) => {
    const diff = Math.abs(val - xOld[i]);
    if (criterio === 'porcentual') {
      return Math.abs(val) > 1e-15 ? (diff / Math.abs(val)) * 100 : diff;
    }
    return diff;
  });
}

/**
 * Ejecuta el método de Jacobi.
 *
 * Si `reordenar = true`, intenta permutar filas para maximizar la diagonal.
 * Lanza error si algún elemento diagonal es cero.
 */
export function jacobi(opciones: OpcionesIterativo): ResultadoIterativo {
  let { A, b, x0, tolerancia, maxIter, criterio, reordenar = false } = opciones;
  const n = A.length;

  let indicesReordenados: number[] | undefined;

  // Reordenamiento opcional
  if (reordenar) {
    const resultado = reordenarDiagDominante(A, b);
    A = resultado.A;
    b = resultado.b;
    indicesReordenados = resultado.indices;
  }

  // Verificar que no haya ceros en la diagonal
  for (let i = 0; i < n; i++) {
    if (Math.abs(A[i][i]) < 1e-15) {
      throw new Error(
        `El elemento diagonal A[${i + 1}][${i + 1}] es cero. ` +
          `El método de Jacobi no puede aplicarse sin reordenar filas.`,
      );
    }
  }

  const diagDominante = esDiagonalmenteDominante(A);
  const filas: FilaIteracion[] = [];

  let xOld = [...x0];

  for (let k = 1; k <= maxIter; k++) {
    const xNew: Vector = new Array(n).fill(0);

    for (let i = 0; i < n; i++) {
      let suma = 0;
      for (let j = 0; j < n; j++) {
        if (j !== i) suma += A[i][j] * xOld[j]; // usa solo xOld (Jacobi)
      }
      xNew[i] = (b[i] - suma) / A[i][i];
    }

    const errores = calcularErrores(xNew, xOld, criterio);
    const errorMax = Math.max(...errores);

    filas.push({ k, x: [...xNew], errores, errorMax });

    // Verificar divergencia
    if (normaInfinita(xNew) > 1e10) {
      return {
        filas,
        convergido: false,
        solucion: xNew,
        iteraciones: k,
        esDiagDominante: diagDominante,
        indicesReordenados,
      };
    }

    // Criterio de convergencia: TODAS las variables deben cumplir
    if (errorMax <= tolerancia) {
      return {
        filas,
        convergido: true,
        solucion: xNew,
        iteraciones: k,
        esDiagDominante: diagDominante,
        indicesReordenados,
      };
    }

    xOld = xNew;
  }

  // Se agotaron las iteraciones
  return {
    filas,
    convergido: false,
    solucion: xOld,
    iteraciones: maxIter,
    esDiagDominante: diagDominante,
    indicesReordenados,
  };
}
