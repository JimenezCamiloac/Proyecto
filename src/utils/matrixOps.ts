// ============================================================
// Operaciones matriciales auxiliares
// ============================================================

import type { Matrix, Vector } from '../methods/types';

/** Crea una copia profunda de una matriz */
export function copiarMatriz(M: Matrix): Matrix {
  return M.map(fila => [...fila]);
}

/** Crea una matriz identidad de tamaño n */
export function identidad(n: number): Matrix {
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  );
}

/** Multiplica dos matrices A·B */
export function multiplicarMatrices(A: Matrix, B: Matrix): Matrix {
  const n = A.length;
  const m = B[0].length;
  const p = B.length;
  const C: Matrix = Array.from({ length: n }, () => new Array(m).fill(0));
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++)
      for (let k = 0; k < p; k++)
        C[i][j] += A[i][k] * B[k][j];
  return C;
}

/** Multiplica una matriz A por un vector v → A·v */
export function multiplicarMatrizVector(A: Matrix, v: Vector): Vector {
  return A.map(fila => fila.reduce((acc, val, j) => acc + val * v[j], 0));
}

/** Resta dos vectores: a − b */
export function restarVectores(a: Vector, b: Vector): Vector {
  return a.map((val, i) => val - b[i]);
}

/** Norma infinita de un vector: max |xᵢ| */
export function normaInfinita(v: Vector): number {
  return Math.max(...v.map(Math.abs));
}

/** Traspone una matriz */
export function trasponer(M: Matrix): Matrix {
  const n = M.length;
  const m = M[0].length;
  return Array.from({ length: m }, (_, i) =>
    Array.from({ length: n }, (_, j) => M[j][i]),
  );
}

/**
 * Inversión 2×2 exacta usando la fórmula analítica.
 * J⁻¹ = (1/det)·[[d, −b],[−c, a]]  para J = [[a,b],[c,d]]
 * Lanza error si |det| < umbral.
 */
export function invertir2x2(J: Matrix): { inv: Matrix; det: number } {
  const [[a, b], [c, d]] = J;
  const det = a * d - b * c;
  if (Math.abs(det) < 1e-14) {
    throw new Error('Jacobiano singular (det ≈ 0)');
  }
  const inv: Matrix = [
    [d / det, -b / det],
    [-c / det, a / det],
  ];
  return { inv, det };
}

/**
 * Verifica dominancia diagonal estricta:
 * |a_ii| > Σ_{j≠i} |a_ij| para toda fila i.
 * Devuelve true si se cumple en TODAS las filas.
 */
export function esDiagonalmenteDominante(A: Matrix): boolean {
  return A.every((fila, i) => {
    const sumaCols = fila.reduce((acc, val, j) => acc + (j !== i ? Math.abs(val) : 0), 0);
    return Math.abs(fila[i]) > sumaCols;
  });
}

/**
 * Intenta reordenar las filas de A (y el correspondiente b) para
 * que el sistema sea diagonalmente dominante.
 * Estrategia: asignación greedy — para cada posición diagonal i elige
 * la fila sin asignar que maximice |a_ij| para la columna j = i.
 * Devuelve los índices originales de las filas en el nuevo orden.
 */
export function reordenarDiagDominante(
  A: Matrix,
  b: Vector,
): { A: Matrix; b: Vector; indices: number[] } {
  const n = A.length;
  const usadas = new Set<number>();
  const indices: number[] = [];

  for (let col = 0; col < n; col++) {
    let mejorFila = -1;
    let mejorVal = -Infinity;
    for (let fila = 0; fila < n; fila++) {
      if (usadas.has(fila)) continue;
      const val = Math.abs(A[fila][col]);
      if (val > mejorVal) {
        mejorVal = val;
        mejorFila = fila;
      }
    }
    usadas.add(mejorFila);
    indices.push(mejorFila);
  }

  const nuevaA: Matrix = indices.map(i => [...A[i]]);
  const nuevaB: Vector = indices.map(i => b[i]);
  return { A: nuevaA, b: nuevaB, indices };
}
