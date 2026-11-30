// ============================================================
// Pruebas unitarias — Método SOR
// ============================================================

import { describe, it, expect } from 'vitest';
import { sor } from '../src/methods/sor';

const TOL = 1e-3;

function cercano(a: number, b: number, tol = TOL): boolean {
  return Math.abs(a - b) <= tol;
}

describe('SOR — Caso del enunciado (ω=1.25)', () => {
  const A = [[4,3,0],[3,4,-1],[0,-1,4]];
  const b = [24, 30, -24];
  const x0 = [1, 1, 1];

  it('converge a (3, 4, −5)', () => {
    const res = sor({ A, b, x0, omega: 1.25, tolerancia: 1e-5, maxIter: 200 });
    expect(res.convergido).toBe(true);
    expect(cercano(res.solucion[0], 3)).toBe(true);
    expect(cercano(res.solucion[1], 4)).toBe(true);
    expect(cercano(res.solucion[2], -5)).toBe(true);
  });
});

describe('SOR — Validación de ω', () => {
  const A = [[4,3,0],[3,4,-1],[0,-1,4]];
  const b = [24, 30, -24];
  const x0 = [1, 1, 1];

  it('lanza error para ω ≤ 0', () => {
    expect(() => sor({ A, b, x0, omega: 0, tolerancia: 1e-5, maxIter: 10 })).toThrow();
  });

  it('lanza error para ω ≥ 2', () => {
    expect(() => sor({ A, b, x0, omega: 2, tolerancia: 1e-5, maxIter: 10 })).toThrow();
  });

  it('con ω = 1 produce los mismos resultados que Gauss-Seidel (hasta tolerancia)', () => {
    // Usamos el mismo sistema convergente
    const resGs = sor({ A, b, x0, omega: 1.0, tolerancia: 1e-6, maxIter: 200 });
    expect(resGs.convergido).toBe(true);
    expect(cercano(resGs.solucion[0], 3)).toBe(true);
    expect(cercano(resGs.solucion[1], 4)).toBe(true);
    expect(cercano(resGs.solucion[2], -5)).toBe(true);
  });
});
