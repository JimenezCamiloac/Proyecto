// ============================================================
// Newton-Raphson para sistemas no lineales 2×2
// ============================================================
//
// Fórmula:  x^(k+1) = x^(k) − J(x^(k))⁻¹ · F(x^(k))
//
// F = [f1(x,y); f2(x,y)]
// J = [[∂f1/∂x, ∂f1/∂y],[∂f2/∂x, ∂f2/∂y]]
//
// J se invierte con la fórmula analítica 2×2:
//   J⁻¹ = (1/det)·[[d,−b],[−c,a]]  donde J = [[a,b],[c,d]]

import * as math from 'mathjs';
import type { FilaNR, Matrix, ResultadoNR } from './types';
import { invertir2x2 } from '../utils/matrixOps';
import { jacobianoALatex } from '../utils/format';

export type UnidadAngular = 'rad' | 'deg';

export interface OpcionesNR {
  expr1: string;
  expr2: string;
  x0: number;
  y0: number;
  tolerancia: number;
  maxIter: number;
  unidadAngular: UnidadAngular;
}

/** Factor de conversión a radianes */
function aRad(val: number, unidad: UnidadAngular): number {
  return unidad === 'deg' ? (val * Math.PI) / 180 : val;
}

/**
 * Convierte una expresión de math.js a LaTeX limpiando el resultado.
 */
function exprALatex(expr: math.MathNode): string {
  try {
    return expr.toTex({ parenthesis: 'auto' });
  } catch {
    return expr.toString();
  }
}

/**
 * Calcula la derivada numérica parcial de f respecto a la variable dada,
 * usando diferencias centradas con h = 1e-7.
 */
function derivadaNumerica(
  f: (x: number, y: number) => number,
  respX: boolean,
  x: number,
  y: number,
): number {
  const h = 1e-7;
  if (respX) {
    return (f(x + h, y) - f(x - h, y)) / (2 * h);
  }
  return (f(x, y + h) - f(x, y - h)) / (2 * h);
}

/**
 * Ejecuta Newton-Raphson para el sistema {f1=0, f2=0} en 2D.
 */
export function newtonRaphson(opciones: OpcionesNR): ResultadoNR {
  const { expr1, expr2, x0, y0, tolerancia, maxIter, unidadAngular } = opciones;

  // ── Parsear expresiones ────────────────────────────────────
  let nodo1: math.MathNode;
  let nodo2: math.MathNode;
  try {
    nodo1 = math.parse(expr1);
    nodo2 = math.parse(expr2);
  } catch (e) {
    throw new Error(
      `Error al parsear las expresiones: ${(e as Error).message}. ` +
        `Verifica que la sintaxis sea correcta (usa * para multiplicar, ^ para potencias).`,
    );
  }

  // ── Intentar derivadas simbólicas ─────────────────────────
  let derivadasNumericas = false;
  let df1dx_node: math.MathNode | null = null;
  let df1dy_node: math.MathNode | null = null;
  let df2dx_node: math.MathNode | null = null;
  let df2dy_node: math.MathNode | null = null;

  try {
    df1dx_node = math.derivative(nodo1, 'x');
    df1dy_node = math.derivative(nodo1, 'y');
    df2dx_node = math.derivative(nodo2, 'x');
    df2dy_node = math.derivative(nodo2, 'y');
  } catch {
    derivadasNumericas = true;
  }

  // ── Construir funciones evaluables ────────────────────────
  /**
   * Evalúa una expresión de math.js en el punto (x, y).
   * Convierte grados a radianes si la unidad lo requiere.
   */
  function evaluar(nodo: math.MathNode, x: number, y: number): number {
    // Para funciones trigonométricas en grados, pre-convertir
    const scope: Record<string, number> = { x, y };
    if (unidadAngular === 'deg') {
      // math.js evalúa trig en radianes; convertir previamente
      scope['x'] = aRad(x, 'deg');
      scope['y'] = aRad(y, 'deg');
    }
    const resultado = nodo.evaluate(scope) as number;
    if (!isFinite(resultado)) throw new Error('Expresión produce un valor no finito.');
    return resultado;
  }

  const f1 = (x: number, y: number) => evaluar(nodo1, x, y);
  const f2 = (x: number, y: number) => evaluar(nodo2, x, y);

  // Funciones de derivadas (simbólicas o numéricas)
  const df1dx = derivadasNumericas
    ? (x: number, y: number) => derivadaNumerica(f1, true, x, y)
    : (x: number, y: number) => evaluar(df1dx_node!, x, y);

  const df1dy = derivadasNumericas
    ? (x: number, y: number) => derivadaNumerica(f1, false, x, y)
    : (x: number, y: number) => evaluar(df1dy_node!, x, y);

  const df2dx = derivadasNumericas
    ? (x: number, y: number) => derivadaNumerica(f2, true, x, y)
    : (x: number, y: number) => evaluar(df2dx_node!, x, y);

  const df2dy = derivadasNumericas
    ? (x: number, y: number) => derivadaNumerica(f2, false, x, y)
    : (x: number, y: number) => evaluar(df2dy_node!, x, y);

  // ── LaTeX del Jacobiano simbólico ─────────────────────────
  const jacobianoLatex = derivadasNumericas
    ? `J(x,y) = \\begin{pmatrix}\\frac{\\partial f_1}{\\partial x} & \\frac{\\partial f_1}{\\partial y} \\\\ \\frac{\\partial f_2}{\\partial x} & \\frac{\\partial f_2}{\\partial y}\\end{pmatrix} \\text{ (numéricas)}`
    : jacobianoALatex(
        exprALatex(df1dx_node!),
        exprALatex(df1dy_node!),
        exprALatex(df2dx_node!),
        exprALatex(df2dy_node!),
      );

  // ── Iteraciones ───────────────────────────────────────────
  const filas: FilaNR[] = [];
  let xk = x0;
  let yk = y0;

  for (let k = 1; k <= maxIter; k++) {
    // Evaluar F
    let F1: number, F2: number;
    try {
      F1 = f1(xk, yk);
      F2 = f2(xk, yk);
    } catch (e) {
      throw new Error(
        `Error al evaluar F en la iteración ${k} en (${xk}, ${yk}): ${(e as Error).message}`,
      );
    }

    // Evaluar J
    let j11: number, j12: number, j21: number, j22: number;
    try {
      j11 = df1dx(xk, yk);
      j12 = df1dy(xk, yk);
      j21 = df2dx(xk, yk);
      j22 = df2dy(xk, yk);
    } catch (e) {
      throw new Error(
        `Error al evaluar el Jacobiano en la iteración ${k}: ${(e as Error).message}`,
      );
    }

    const J: Matrix = [[j11, j12], [j21, j22]];

    // Invertir J (lanza error si det ≈ 0)
    let Jinv: Matrix;
    let detJ: number;
    try {
      const resultado = invertir2x2(J);
      Jinv = resultado.inv;
      detJ = resultado.det;
    } catch {
      throw new Error(
        `Jacobiano singular en la iteración ${k} en (${xk.toFixed(6)}, ${yk.toFixed(6)}). ` +
          `det(J) ≈ 0. Prueba otro punto inicial.`,
      );
    }

    // Paso: Δ = J⁻¹·F
    const delta = [
      Jinv[0][0] * F1 + Jinv[0][1] * F2,
      Jinv[1][0] * F1 + Jinv[1][1] * F2,
    ];

    const xNext = xk - delta[0];
    const yNext = yk - delta[1];
    const error = Math.max(Math.abs(delta[0]), Math.abs(delta[1]));

    filas.push({ k, xk, yk, f1: F1, f2: F2, J, detJ, Jinv, delta, error });

    xk = xNext;
    yk = yNext;

    if (error <= tolerancia) {
      return {
        filas,
        convergido: true,
        solucion: [xk, yk],
        jacobianoLatex,
        derivadasNumericas,
      };
    }

    // Detectar divergencia
    if (!isFinite(xk) || !isFinite(yk) || Math.abs(xk) > 1e10 || Math.abs(yk) > 1e10) {
      return {
        filas,
        convergido: false,
        solucion: [xk, yk],
        jacobianoLatex,
        derivadasNumericas,
      };
    }
  }

  return {
    filas,
    convergido: false,
    solucion: [xk, yk],
    jacobianoLatex,
    derivadasNumericas,
  };
}
