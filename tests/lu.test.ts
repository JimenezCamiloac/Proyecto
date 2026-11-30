// ============================================================
// Pruebas unitarias — Factorización LU
// ============================================================

import { describe, it, expect } from 'vitest';
import { factorizarLU } from '../src/methods/lu';

/** Tolerancia para comparar valores de coma flotante */
const TOL = 1e-4;

function cercano(a: number, b: number, tol = TOL): boolean {
  return Math.abs(a - b) <= tol;
}

function matrizCercana(A: number[][], B: number[][], tol = TOL): boolean {
  return A.every((fila, i) => fila.every((val, j) => cercano(val, B[i][j], tol)));
}

// ── Caso de prueba 1: solución completa ──────────────────────
describe('Factorización LU — Caso 1', () => {
  const A = [[2,-3,1],[-4,9,2],[6,-12,-2]];
  const b = [3, 4, -2];

  const resultado = factorizarLU({ A, b });

  it('L es triangular inferior con 1 en la diagonal', () => {
    const L = resultado.L;
    // Diagonal = 1
    expect(cercano(L[0][0], 1)).toBe(true);
    expect(cercano(L[1][1], 1)).toBe(true);
    expect(cercano(L[2][2], 1)).toBe(true);
    // Triángulo superior = 0
    expect(cercano(L[0][1], 0)).toBe(true);
    expect(cercano(L[0][2], 0)).toBe(true);
    expect(cercano(L[1][2], 0)).toBe(true);
  });

  it('L tiene los valores correctos', () => {
    const Lesperada = [[1,0,0],[-2,1,0],[3,-1,1]];
    expect(matrizCercana(resultado.L, Lesperada)).toBe(true);
  });

  it('U tiene los valores correctos', () => {
    const Uesperada = [[2,-3,1],[0,3,4],[0,0,-1]];
    expect(matrizCercana(resultado.U, Uesperada)).toBe(true);
  });

  it('y (sustitución hacia adelante) es correcto', () => {
    const yEsperada = [3, 10, -1];
    yEsperada.forEach((v, i) => expect(cercano(resultado.y[i], v)).toBe(true));
  });

  it('x (solución) es correcto', () => {
    const xEsperada = [4, 2, 1];
    xEsperada.forEach((v, i) => expect(cercano(resultado.x[i], v)).toBe(true));
  });

  it('residuo b−Ax es casi cero', () => {
    resultado.residuo.forEach(r => expect(Math.abs(r)).toBeLessThan(TOL));
  });

  it('determinante es correcto', () => {
    // det = U[0][0]·U[1][1]·U[2][2] = 2·3·(−1) = −6
    expect(cercano(resultado.det, -6)).toBe(true);
  });
});

// ── Caso de prueba 2: solo factorización ─────────────────────
describe('Factorización LU — Caso 2', () => {
  const A = [[-2,4,-1],[4,-5,4],[-6,-3,-14]];
  const b = [0, 0, 0];

  const resultado = factorizarLU({ A, b });

  it('U tiene los valores correctos', () => {
    const Uesperada = [[-2,4,-1],[0,3,2],[0,0,-1]];
    expect(matrizCercana(resultado.U, Uesperada)).toBe(true);
  });

  it('L tiene los valores correctos', () => {
    const Lesperada = [[1,0,0],[-2,1,0],[3,-5,1]];
    expect(matrizCercana(resultado.L, Lesperada)).toBe(true);
  });
});

// ── Pivote cero sin pivoteo → error ──────────────────────────
describe('Factorización LU — Pivote cero', () => {
  it('lanza error cuando hay pivote cero y no se usa pivoteo', () => {
    const A = [[0,2,1],[2,1,-1],[4,-3,2]];
    const b = [5, 3, 1];
    expect(() => factorizarLU({ A, b, usarPivoteo: false })).toThrow();
  });

  it('resuelve correctamente con pivoteo parcial', () => {
    const A = [[0,2,1],[2,1,-1],[4,-3,2]];
    const b = [5, 3, 1];
    const resultado = factorizarLU({ A, b, usarPivoteo: true });
    // El residuo debe ser casi cero
    resultado.residuo.forEach(r => expect(Math.abs(r)).toBeLessThan(TOL));
  });
});

// ── Cálculo de inversa ────────────────────────────────────────
describe('Factorización LU — Inversa', () => {
  it('A·A⁻¹ ≈ I', () => {
    const A = [[2,-3,1],[-4,9,2],[6,-12,-2]];
    const b = [0, 0, 0];
    const resultado = factorizarLU({ A, b, calcularInversa: true });
    expect(resultado.inversa).toBeDefined();

    const n = A.length;
    const AI = resultado.inversa!;
    // Calcular A·A⁻¹ manualmente
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const val = A[i].reduce((acc, _, k) => acc + A[i][k] * AI[k][j], 0);
        const esperado = i === j ? 1 : 0;
        expect(Math.abs(val - esperado)).toBeLessThan(TOL);
      }
    }
  });
});
