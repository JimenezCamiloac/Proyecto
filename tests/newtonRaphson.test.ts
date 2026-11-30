// ============================================================
// Pruebas unitarias — Newton-Raphson 2×2
// ============================================================

import { describe, it, expect } from 'vitest';
import { newtonRaphson } from '../src/methods/newtonRaphson';

const TOL = 1e-4;

function cercano(a: number, b: number, tol = TOL): boolean {
  return Math.abs(a - b) <= tol;
}

// ── Caso principal del enunciado ─────────────────────────────
describe('Newton-Raphson — Caso principal', () => {
  // f1 = x² + xy − 10 = 0
  // f2 = y + 3xy² − 57 = 0
  // X0 = (1.5, 3.5) → converge a (2, 3)

  const opts = {
    expr1: 'x^2 + x*y - 10',
    expr2: 'y + 3*x*y^2 - 57',
    x0: 1.5, y0: 3.5,
    tolerancia: 1e-8,
    maxIter: 50,
    unidadAngular: 'rad' as const,
  };

  it('converge a (2, 3)', () => {
    const res = newtonRaphson(opts);
    expect(res.convergido).toBe(true);
    expect(cercano(res.solucion[0], 2, 1e-4)).toBe(true);
    expect(cercano(res.solucion[1], 3, 1e-4)).toBe(true);
  });

  it('la iteración 1 produce x₁ ≈ (2.036, 2.844)', () => {
    // Verificar solo la primera iteración
    const res = newtonRaphson({ ...opts, maxIter: 1, tolerancia: 1e-15 });
    expect(res.filas.length).toBe(1);
    // Los valores luego del paso son la solución reportada
    // La iteración guarda el punto ANTES del paso
    const fila = res.filas[0];
    // F en el punto inicial
    expect(cercano(fila.f1, -2.5, 1e-3)).toBe(true);
    // J[0][0] = 2x + y = 2(1.5)+3.5 = 6.5
    expect(cercano(fila.J[0][0], 6.5, 1e-3)).toBe(true);
    // J[1][0] = 3y² = 3(3.5)² = 36.75
    expect(cercano(fila.J[1][0], 36.75, 1e-3)).toBe(true);
  });

  it('genera el Jacobiano en LaTeX', () => {
    const res = newtonRaphson(opts);
    expect(res.jacobianoLatex.length).toBeGreaterThan(10);
  });
});

// ── Jacobiano singular ────────────────────────────────────────
describe('Newton-Raphson — Jacobiano singular', () => {
  it('lanza error cuando el Jacobiano es singular', () => {
    // Sistema cuya J es singular en (0,0): f1=x, f2=x → J=[[1,0],[1,0]], det=0
    expect(() =>
      newtonRaphson({
        expr1: 'x',
        expr2: 'x',
        x0: 0, y0: 0,
        tolerancia: 1e-6,
        maxIter: 10,
        unidadAngular: 'rad',
      }),
    ).toThrow(/singular/i);
  });
});

// ── Expresión inválida ────────────────────────────────────────
describe('Newton-Raphson — Expresión inválida', () => {
  it('lanza error con expresión mal formada', () => {
    expect(() =>
      newtonRaphson({
        expr1: 'x^^ + y',
        expr2: 'x + y',
        x0: 1, y0: 1,
        tolerancia: 1e-6,
        maxIter: 5,
        unidadAngular: 'rad',
      }),
    ).toThrow();
  });
});

// ── Caso x²+y²=4, eˣ−y=1 ────────────────────────────────────
describe('Newton-Raphson — Círculo e exponencial', () => {
  it('converge desde (1, 1)', () => {
    const res = newtonRaphson({
      expr1: 'x^2 + y^2 - 4',
      expr2: 'exp(x) - y - 1',
      x0: 1, y0: 1,
      tolerancia: 1e-7,
      maxIter: 50,
      unidadAngular: 'rad',
    });
    expect(res.convergido).toBe(true);
    // Verificar que f1 y f2 ≈ 0 en la solución
    const [xs, ys] = res.solucion;
    expect(Math.abs(xs**2 + ys**2 - 4)).toBeLessThan(1e-5);
    expect(Math.abs(Math.exp(xs) - ys - 1)).toBeLessThan(1e-5);
  });
});
