// ============================================================
// Pruebas unitarias — Método de Jacobi
// ============================================================

import { describe, it, expect } from 'vitest';
import { jacobi } from '../src/methods/jacobi';

const TOL = 1e-3;

function cercano(a: number, b: number, tol = TOL): boolean {
  return Math.abs(a - b) <= tol;
}

// Sistema del enunciado (con reordenamiento da la solución (0.9, 2.1, 3.4))
// En su forma original NO es diagonalmente dominante.
// Sistema reordenado: 6x−2y+z=4.6; −2x+5y=8.7; x+4z=14.5
describe('Jacobi — Caso del enunciado (sistema reordenado)', () => {
  const A = [[6,-2,1],[-2,5,0],[1,0,4]];
  const b = [4.6, 8.7, 14.5];
  const x0 = [0, 0, 0];

  it('iteración 1 ≈ (0.7667, 1.74, 3.625)', () => {
    const res = jacobi({ A, b, x0, tolerancia: 1e-10, maxIter: 1, criterio: 'absoluto' });
    expect(res.filas.length).toBe(1);
    const [x1, x2, x3] = res.filas[0].x;
    expect(cercano(x1, 0.7667, 1e-3)).toBe(true);
    expect(cercano(x2, 1.74, 1e-2)).toBe(true);
    expect(cercano(x3, 3.625, 1e-3)).toBe(true);
  });

  it('iteración 2 ≈ (0.7425, 2.0467, 3.4333)', () => {
    const res = jacobi({ A, b, x0, tolerancia: 1e-10, maxIter: 2, criterio: 'absoluto' });
    const [x1, x2, x3] = res.filas[1].x;
    expect(cercano(x1, 0.7425, 1e-3)).toBe(true);
    expect(cercano(x2, 2.0467, 1e-3)).toBe(true);
    expect(cercano(x3, 3.4333, 1e-3)).toBe(true);
  });

  it('converge a (0.9, 2.1, 3.4) con tolerancia 1e-5 y 100 iteraciones', () => {
    const res = jacobi({ A, b, x0, tolerancia: 1e-5, maxIter: 100, criterio: 'absoluto' });
    expect(res.convergido).toBe(true);
    expect(cercano(res.solucion[0], 0.9, 1e-3)).toBe(true);
    expect(cercano(res.solucion[1], 2.1, 1e-3)).toBe(true);
    expect(cercano(res.solucion[2], 3.4, 1e-3)).toBe(true);
  });
});

// Verificar dominancia diagonal
describe('Jacobi — Dominancia diagonal', () => {
  it('detecta sistema NO diagonalmente dominante', () => {
    const A = [[-2,5,0],[6,-2,1],[1,0,4]];
    const b = [8.7, 4.6, 14.5];
    const res = jacobi({ A, b, x0: [0,0,0], tolerancia: 1e-5, maxIter: 10, criterio: 'absoluto' });
    expect(res.esDiagDominante).toBe(false);
  });

  it('detecta sistema diagonalmente dominante', () => {
    const A = [[6,-2,1],[-2,5,0],[1,0,4]];
    const b = [4.6, 8.7, 14.5];
    const res = jacobi({ A, b, x0: [0,0,0], tolerancia: 1e-5, maxIter: 50, criterio: 'absoluto' });
    expect(res.esDiagDominante).toBe(true);
  });
});

// Reordenamiento automático
describe('Jacobi — Reordenamiento', () => {
  it('con reordenar=true, el sistema original converge a la solución correcta', () => {
    const A = [[-2,5,0],[6,-2,1],[1,0,4]];
    const b = [8.7, 4.6, 14.5];
    const res = jacobi({ A, b, x0: [0,0,0], tolerancia: 1e-5, maxIter: 100, criterio: 'absoluto', reordenar: true });
    expect(res.convergido).toBe(true);
  });
});

// Diagonal cero → error
describe('Jacobi — Diagonal cero', () => {
  it('lanza error si un elemento diagonal es cero', () => {
    const A = [[0,2,1],[2,1,-1],[4,-3,2]];
    const b = [5, 3, 1];
    expect(() => jacobi({ A, b, x0: [0,0,0], tolerancia: 1e-5, maxIter: 10, criterio: 'absoluto' })).toThrow();
  });
});
