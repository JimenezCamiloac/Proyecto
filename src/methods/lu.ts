// ============================================================
// Factorización LU con y sin pivoteo parcial
// ============================================================
//
// Convención: A = L·U donde
//   L es triangular inferior con 1 en la diagonal.
//   U es triangular superior (resultado del escalonamiento).
//
// Para cada pivote p y fila q > p:
//   λ = U[q][p] / U[p][p]
//   U[q] = U[q] − λ·U[p]   (equivalente a fq += (−λ)·fp)
//   L[q][p] = λ             (multiplicador guardado en L)
//
// La descripción de paso sigue la notación del enunciado:
//   "f{q+1} += {−λ}·f{p+1} → L{q+1}{p+1} = {λ}"

import type { LUResult, LUStep, Matrix, Vector } from './types';
import {
  copiarMatriz,
  identidad,
  multiplicarMatrizVector,
  restarVectores,
  multiplicarMatrices,
} from '../utils/matrixOps';
import { fmt } from '../utils/format';

/** Opciones de entrada para factorizarLU */
export interface OpcionesLU {
  A: Matrix;
  b: Vector;
  /** Si es true, aplica pivoteo parcial cuando el pivote es cero o muy pequeño */
  usarPivoteo?: boolean;
  /** Si es true, calcula A⁻¹ al final */
  calcularInversa?: boolean;
}

/**
 * Realiza la factorización A = L·U y resuelve A·x = b mostrando cada paso.
 *
 * @throws Error con mensaje en español si el pivote es cero y no se usa pivoteo.
 */
export function factorizarLU(opciones: OpcionesLU): LUResult {
  const { A, b, usarPivoteo = false, calcularInversa = false } = opciones;
  const n = A.length;

  // Copias de trabajo
  let U = copiarMatriz(A);
  let L = identidad(n);
  let P = identidad(n); // Permutación acumulada
  let intercambios = 0;

  const pasos: LUStep[] = [];

  // ── Fase 1: Escalonamiento (eliminación de Gauss) ─────────
  for (let p = 0; p < n - 1; p++) {
    // Pivoteo parcial: buscar la fila con mayor |U[q][p]| para q ≥ p
    if (usarPivoteo) {
      let maxVal = Math.abs(U[p][p]);
      let maxFila = p;
      for (let q = p + 1; q < n; q++) {
        if (Math.abs(U[q][p]) > maxVal) {
          maxVal = Math.abs(U[q][p]);
          maxFila = q;
        }
      }
      if (maxFila !== p) {
        // Intercambiar filas en U
        [U[p], U[maxFila]] = [U[maxFila], U[p]];
        // Intercambiar filas en P
        [P[p], P[maxFila]] = [P[maxFila], P[p]];
        // Intercambiar las columnas ya calculadas de L (j < p)
        for (let j = 0; j < p; j++) {
          [L[p][j], L[maxFila][j]] = [L[maxFila][j], L[p][j]];
        }
        intercambios++;

        // Registrar el intercambio como paso
        pasos.push({
          descripcion: `Intercambio de filas f${p + 1} ↔ f${maxFila + 1} (pivoteo parcial)`,
          U: copiarMatriz(U),
          L: copiarMatriz(L),
        });
      }
    }

    // Verificar pivote
    if (Math.abs(U[p][p]) < 1e-14) {
      throw new Error(
        `Pivote en posición (${p + 1},${p + 1}) es cero o casi cero.` +
          ` Activa el pivoteo parcial para continuar.`,
      );
    }

    // Eliminación hacia abajo
    for (let q = p + 1; q < n; q++) {
      const lambda = U[q][p] / U[p][p];
      if (Math.abs(lambda) < 1e-15) continue; // fila ya tiene cero

      // Actualizar fila q de U: fq = fq − λ·fp
      for (let j = p; j < n; j++) {
        U[q][j] -= lambda * U[p][j];
      }
      // Guardar multiplicador en L
      L[q][p] = lambda;

      // Descripción legible (notación del enunciado)
      const lambdaStr = fmt(lambda, 4);
      const negLambdaStr = fmt(-lambda, 4);
      pasos.push({
        descripcion: `f${q + 1} += ${negLambdaStr}·f${p + 1}  →  L${q + 1}${p + 1} = ${lambdaStr}`,
        U: copiarMatriz(U),
        L: copiarMatriz(L),
      });
    }
  }

  // Verificar el último pivote
  if (Math.abs(U[n - 1][n - 1]) < 1e-14) {
    throw new Error(
      `El sistema es singular: pivote en posición (${n},${n}) es cero.` +
        ` No existe solución única.`,
    );
  }

  // ── Fase 2: Sustitución hacia adelante L·y = b ────────────
  // Si se aplicó pivoteo, permutar b: pb = P·b
  const pb: Vector = usarPivoteo
    ? multiplicarMatrizVector(P, b)
    : [...b];

  const y: Vector = new Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    let suma = 0;
    for (let j = 0; j < i; j++) suma += L[i][j] * y[j];
    y[i] = pb[i] - suma; // L[i][i] = 1 siempre
  }

  // ── Fase 3: Sustitución hacia atrás U·x = y ───────────────
  const x: Vector = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let suma = 0;
    for (let j = i + 1; j < n; j++) suma += U[i][j] * x[j];
    x[i] = (y[i] - suma) / U[i][i];
  }

  // ── Fase 4: Determinante ───────────────────────────────────
  // det(A) = det(L)·det(U) = 1·∏ U[i][i], con signo por intercambios
  let det = 1;
  for (let i = 0; i < n; i++) det *= U[i][i];
  if (intercambios % 2 !== 0) det = -det;

  // ── Fase 5: Residuo ────────────────────────────────────────
  const Ax = multiplicarMatrizVector(A, x);
  const residuo = restarVectores(b, Ax);

  // ── Fase 6 (opcional): Inversa A⁻¹ = U⁻¹·L⁻¹ ─────────────
  let inversa: Matrix | undefined;
  if (calcularInversa) {
    inversa = calcularInversaLU(L, U, n);
  }

  return {
    L,
    U,
    P: usarPivoteo ? P : undefined,
    pasos,
    y,
    x,
    det,
    residuo,
    inversa,
    intercambios,
  };
}

/**
 * Calcula A⁻¹ resolviendo A·X = I columna a columna usando L y U ya conocidas.
 */
function calcularInversaLU(L: Matrix, U: Matrix, n: number): Matrix {
  const inv: Matrix = identidad(n);
  for (let col = 0; col < n; col++) {
    const e: Vector = Array.from({ length: n }, (_, i) => (i === col ? 1 : 0));

    // Sustitución hacia adelante
    const y: Vector = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      let suma = 0;
      for (let j = 0; j < i; j++) suma += L[i][j] * y[j];
      y[i] = e[i] - suma;
    }

    // Sustitución hacia atrás
    const x: Vector = new Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) {
      let suma = 0;
      for (let j = i + 1; j < n; j++) suma += U[i][j] * x[j];
      x[i] = (y[i] - suma) / U[i][i];
    }

    for (let i = 0; i < n; i++) inv[i][col] = x[i];
  }
  return inv;
}

/** Verifica la factorización: comprueba que L·U ≈ A (o P·A si hubo pivoteo) */
export function verificarFactorizacion(
  L: Matrix,
  U: Matrix,
  A: Matrix,
  P?: Matrix,
): number {
  const LU = multiplicarMatrices(L, U);
  const objetivo = P ? multiplicarMatrices(P, A) : A;
  let errorMax = 0;
  for (let i = 0; i < A.length; i++)
    for (let j = 0; j < A.length; j++)
      errorMax = Math.max(errorMax, Math.abs(LU[i][j] - objetivo[i][j]));
  return errorMax;
}
