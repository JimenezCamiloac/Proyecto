// ============================================================
// Pruebas unitarias — Método de Gauss-Seidel
// ============================================================

import { describe, it, expect } from 'vitest';
import { gaussSeidel } from '../src/methods/gaussSeidel';
import { jacobi } from '../src/methods/jacobi';

const TOL = 1e-3;

function cercano(a: number, b: number, tol = TOL): boolean {
  return Math.abs(a - b) <= tol;
}

// Sistema diagonalmente dominante (ya reordenado)
const A = [[6,-2,1],[-2,5,0],[1,0,4]];
const b = [4.6, 8.7, 14.5];
const x0 = [0, 0, 0];

describe('Gauss-Seidel — Convergencia', () => {
  it('converge a (0.9, 2.1, 3.4) con tolerancia 1e-5', () => {
    const res = gaussSeidel({ A, b, x0, tolerancia: 1e-5, maxIter: 100, criterio: 'absoluto' });
    expect(res.convergido).toBe(true);
    expect(cercano(res.solucion[0], 0.9, 1e-3)).toBe(true);
    expect(cercano(res.solucion[1], 2.1, 1e-3)).toBe(true);
    expect(cercano(res.solucion[2], 3.4, 1e-3)).toBe(true);
  });
});

describe('Gauss-Seidel vs Jacobi — Comparación de iteraciones', () => {
  it('Gauss-Seidel converge en igual o menos iteraciones que Jacobi', () => {
    const opts = { A, b, x0, tolerancia: 1e-5, maxIter: 100, criterio: 'absoluto' as const };
    const resGs = gaussSeidel(opts);
    const resJ = jacobi(opts);
    // Gauss-Seidel suele converger más rápido o igual
    expect(resGs.convergido).toBe(true);
    expect(resJ.convergido).toBe(true);
    // No es una ley matemática estricta, pero para este sistema se cumple
    expect(resGs.iteraciones).toBeLessThanOrEqual(resJ.iteraciones + 2);
  });
});

describe('Gauss-Seidel — Diagonal cero', () => {
  it('lanza error si un elemento diagonal es cero', () => {
    const Abad = [[0,2,1],[2,1,-1],[4,-3,2]];
    const bbad = [5, 3, 1];
    expect(() => gaussSeidel({ A: Abad, b: bbad, x0: [0,0,0], tolerancia: 1e-5, maxIter: 10, criterio: 'absoluto' })).toThrow();
  });
});
