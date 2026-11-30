// ============================================================
// Método de Gauss-Seidel para sistemas lineales
// ============================================================
//
// Diferencia con Jacobi: usa los valores YA actualizados en la
// misma iteración para los índices j < i.
//
// Fórmula:
//   X_i^(k+1) = (B_i − Σ_{j<i} A_ij·X_j^(k+1) − Σ_{j>i} A_ij·X_j^(k)) / A_ii

import type { FilaIteracion, Matrix, ResultadoIterativo, Vector } from './types';
import {
  esDiagonalmenteDominante,
  normaInfinita,
  reordenarDiagDominante,
} from '../utils/matrixOps';
import type { CriterioParada } from './jacobi';
import type { OpcionesIterativo } from './jacobi';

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
 * Ejecuta el método de Gauss-Seidel.
 */
export function gaussSeidel(opciones: OpcionesIterativo): ResultadoIterativo {
  let { A, b, x0, tolerancia, maxIter, criterio, reordenar = false } = opciones;
  const n = A.length;

  let indicesReordenados: number[] | undefined;

  if (reordenar) {
    const resultado = reordenarDiagDominante(A, b);
    A = resultado.A;
    b = resultado.b;
    indicesReordenados = resultado.indices;
  }

  for (let i = 0; i < n; i++) {
    if (Math.abs(A[i][i]) < 1e-15) {
      throw new Error(
        `El elemento diagonal A[${i + 1}][${i + 1}] es cero. ` +
          `El método de Gauss-Seidel no puede aplicarse sin reordenar filas.`,
      );
    }
  }

  const diagDominante = esDiagonalmenteDominante(A);
  const filas: FilaIteracion[] = [];

  let x = [...x0];

  for (let k = 1; k <= maxIter; k++) {
    const xOld = [...x];
    // Gauss-Seidel actualiza x en el lugar (in-place)
    for (let i = 0; i < n; i++) {
      let suma = 0;
      for (let j = 0; j < n; j++) {
        if (j !== i) suma += A[i][j] * x[j]; // x[j] ya actualizado si j < i
      }
      x[i] = (b[i] - suma) / A[i][i];
    }

    const errores = calcularErrores(x, xOld, criterio);
    const errorMax = Math.max(...errores);

    filas.push({ k, x: [...x], errores, errorMax });

    if (normaInfinita(x) > 1e10) {
      return {
        filas,
        convergido: false,
        solucion: [...x],
        iteraciones: k,
        esDiagDominante: diagDominante,
        indicesReordenados,
      };
    }

    if (errorMax <= tolerancia) {
      return {
        filas,
        convergido: true,
        solucion: [...x],
        iteraciones: k,
        esDiagDominante: diagDominante,
        indicesReordenados,
      };
    }
  }

  return {
    filas,
    convergido: false,
    solucion: [...x],
    iteraciones: maxIter,
    esDiagDominante: diagDominante,
    indicesReordenados,
  };
}
