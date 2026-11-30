// ============================================================
// Utilidades de formateo numérico y conversión a LaTeX
// ============================================================

import type { Matrix, Vector } from '../methods/types';

/**
 * Formatea un número con exactamente `decimales` cifras decimales.
 * Elimina el signo negativo en cero para evitar "−0.000000".
 */
export function fmt(n: number, decimales = 6): string {
  // Object.is distingue −0 de +0
  const valor = Object.is(n, -0) ? 0 : n;
  return valor.toFixed(decimales);
}

/**
 * Convierte una matriz a código LaTeX (entorno pmatrix).
 * Ejemplo: [[1,0],[0,1]] → \begin{pmatrix}1&0\\0&1\end{pmatrix}
 */
export function matrizALatex(M: Matrix, decimales = 6): string {
  const filas = M.map(fila => fila.map(v => fmt(v, decimales)).join(' & '));
  return `\\begin{pmatrix}${filas.join(' \\\\ ')}\\end{pmatrix}`;
}

/**
 * Convierte un vector columna a código LaTeX (pmatrix de una columna).
 */
export function vectorALatex(v: Vector, decimales = 6): string {
  const entradas = v.map(val => fmt(val, decimales)).join(' \\\\ ');
  return `\\begin{pmatrix}${entradas}\\end{pmatrix}`;
}

/**
 * Genera el LaTeX del Jacobiano 2×2 con expresiones simbólicas.
 * Recibe las cuatro expresiones como strings de LaTeX.
 */
export function jacobianoALatex(
  df1dx: string,
  df1dy: string,
  df2dx: string,
  df2dy: string,
): string {
  return `J(x,y) = \\begin{pmatrix}${df1dx} & ${df1dy} \\\\ ${df2dx} & ${df2dy}\\end{pmatrix}`;
}

/**
 * Serializa el contenido de resultados a texto plano para copiar al portapapeles.
 * Recibe el ID del contenedor HTML.
 */
export function contenedorATexto(elementoId: string): string {
  const el = document.getElementById(elementoId);
  if (!el) return '';
  return el.innerText ?? el.textContent ?? '';
}
